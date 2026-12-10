/**
 * SSRF-safe HTTP(S) fetcher for visitor-supplied URLs.
 *
 * - Only http/https, default ports, hostnames (no IP literals, no single-label
 *   or internal names, no credentials).
 * - Every resolved address is checked against private/reserved ranges at
 *   connect time (custom `lookup`), so DNS rebinding can't swap in an internal
 *   address after validation.
 * - Redirects are followed manually and every hop is re-validated.
 * - Hard limits on time, body size and redirect count.
 */
import http from "node:http";
import https from "node:https";
import dns from "node:dns";
import net from "node:net";
import zlib from "node:zlib";
import type { LookupFunction } from "node:net";

export class SafeFetchError extends Error {
  constructor(
    message: string,
    readonly code:
      | "invalid_url"
      | "blocked_address"
      | "dns_failed"
      | "timeout"
      | "too_large"
      | "too_many_redirects"
      | "http_error"
      | "network_error"
      | "unsupported_content",
    readonly status?: number,
  ) {
    super(message);
  }
}

const blockList = new net.BlockList();
// IPv4 special-purpose ranges (RFC 6890 and friends)
for (const [addr, prefix] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
] as const) {
  blockList.addSubnet(addr, prefix, "ipv4");
}
// IPv6 special-purpose ranges
for (const [addr, prefix] of [
  ["::", 128],
  ["::1", 128],
  // IPv4-mapped (::ffff:0:0/96) and NAT64 (64:ff9b::/96) are deliberately not
  // listed: BlockList would then match every IPv4 address. embeddedIPv4()
  // checks their embedded v4 address against the v4 list instead.
  ["64:ff9b:1::", 48],
  ["100::", 64],
  ["2001::", 23],
  ["2001:db8::", 32],
  ["2002::", 16],
  ["fc00::", 7],
  ["fe80::", 10],
  ["fec0::", 10],
  ["ff00::", 8],
] as const) {
  blockList.addSubnet(addr, prefix, "ipv6");
}

function embeddedIPv4(address: string): string | null {
  const lower = address.toLowerCase();
  const m = lower.match(/^(?:::ffff:|64:ff9b::)(\d+\.\d+\.\d+\.\d+)$/);
  if (m) return m[1];
  const hex = lower.match(/^(?:::ffff:|64:ff9b::)([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
  if (hex) {
    const hi = parseInt(hex[1], 16);
    const lo = parseInt(hex[2], 16);
    return `${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`;
  }
  return null;
}

export function isPublicAddress(address: string): boolean {
  const family = net.isIP(address);
  if (family === 4) return !blockList.check(address, "ipv4");
  if (family === 6) {
    const v4 = embeddedIPv4(address);
    if (v4) return !blockList.check(v4, "ipv4");
    return !blockList.check(address, "ipv6");
  }
  return false;
}

const BLOCKED_HOST_SUFFIXES = [
  ".localhost",
  ".local",
  ".internal",
  ".intranet",
  ".lan",
  ".home",
  ".corp",
  ".arpa",
  ".test",
  ".invalid",
  ".example",
];

/** Accepts a bare domain or a full URL; returns a normalised https/http URL. */
export function normaliseCompanyUrl(input: string): URL {
  const trimmed = input.trim();
  if (!trimmed || trimmed.length > 2048) {
    throw new SafeFetchError("Enter a company website.", "invalid_url");
  }
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    throw new SafeFetchError("That doesn't look like a website address.", "invalid_url");
  }
  assertFetchableUrl(url);
  return url;
}

export function assertFetchableUrl(url: URL): void {
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new SafeFetchError("Only http and https addresses are supported.", "invalid_url");
  }
  if (url.username || url.password) {
    throw new SafeFetchError("Addresses with credentials are not supported.", "invalid_url");
  }
  if (url.port && url.port !== "80" && url.port !== "443") {
    throw new SafeFetchError("Only standard web ports are supported.", "invalid_url");
  }
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  if (!host || net.isIP(host.replace(/^\[|\]$/g, "")) !== 0) {
    throw new SafeFetchError("Enter a domain name rather than an IP address.", "invalid_url");
  }
  if (!host.includes(".") || host === "localhost") {
    throw new SafeFetchError("Enter a public website address.", "invalid_url");
  }
  if (BLOCKED_HOST_SUFFIXES.some((s) => host.endsWith(s))) {
    throw new SafeFetchError("Enter a public website address.", "invalid_url");
  }
  if (!/^[a-z0-9.-]+$/.test(host) || host.split(".").some((l) => !l || l.length > 63)) {
    throw new SafeFetchError("That doesn't look like a website address.", "invalid_url");
  }
}

/** DNS lookup that refuses to hand back any non-public address. */
const safeLookup: LookupFunction = (hostname, options, callback) => {
  dns.lookup(hostname, { ...(options as dns.LookupOptions), all: true }, (err, addresses) => {
    if (err) {
      (callback as (e: NodeJS.ErrnoException) => void)(err);
      return;
    }
    const list = addresses as dns.LookupAddress[];
    if (!list.length || list.some((a) => !isPublicAddress(a.address))) {
      const e = new Error(`Blocked non-public address for ${hostname}`) as NodeJS.ErrnoException;
      e.code = "EBLOCKED";
      (callback as (e: NodeJS.ErrnoException) => void)(e);
      return;
    }
    if ((options as dns.LookupOptions).all) {
      (callback as (e: null, a: dns.LookupAddress[]) => void)(null, list);
    } else {
      (callback as (e: null, a: string, f: number) => void)(null, list[0].address, list[0].family);
    }
  });
};

const httpAgent = new http.Agent({ keepAlive: false, lookup: safeLookup } as http.AgentOptions);
const httpsAgent = new https.Agent({ keepAlive: false, lookup: safeLookup } as https.AgentOptions);

export interface SafeFetchOptions {
  timeoutMs?: number;
  maxBytes?: number;
  maxRedirects?: number;
  accept?: string;
  /** Lower-case content-type prefixes allowed for the final response. */
  allowedTypes?: string[];
  signal?: AbortSignal;
}

export interface SafeFetchResult {
  url: string; // final URL after redirects
  status: number;
  contentType: string;
  body: Buffer;
}

const USER_AGENT =
  "Mozilla/5.0 (compatible; SuplyBot/1.0; +https://suply.co) AppleWebKit/537.36 (KHTML, like Gecko)";

function requestOnce(
  url: URL,
  opts: Required<Pick<SafeFetchOptions, "timeoutMs" | "maxBytes" | "accept">> & { signal?: AbortSignal },
): Promise<{ status: number; headers: http.IncomingHttpHeaders; body: Buffer }> {
  return new Promise((resolve, reject) => {
    const mod = url.protocol === "https:" ? https : http;
    const req = mod.request(
      url,
      {
        method: "GET",
        agent: url.protocol === "https:" ? httpsAgent : httpAgent,
        headers: {
          "user-agent": USER_AGENT,
          accept: opts.accept,
          "accept-encoding": "gzip, deflate, br",
          "accept-language": "en,es;q=0.8,*;q=0.5",
        },
        timeout: opts.timeoutMs,
        signal: opts.signal,
      },
      (res) => {
        const status = res.statusCode ?? 0;
        if (status >= 300 && status < 400 && res.headers.location) {
          res.resume();
          resolve({ status, headers: res.headers, body: Buffer.alloc(0) });
          return;
        }
        const declared = Number(res.headers["content-length"] ?? 0);
        if (declared && declared > opts.maxBytes * 4) {
          res.destroy();
          reject(new SafeFetchError("Response too large", "too_large"));
          return;
        }
        const encoding = String(res.headers["content-encoding"] ?? "").toLowerCase();
        let stream: NodeJS.ReadableStream = res;
        if (encoding.includes("br")) stream = res.pipe(zlib.createBrotliDecompress());
        else if (encoding.includes("gzip")) stream = res.pipe(zlib.createGunzip());
        else if (encoding.includes("deflate")) stream = res.pipe(zlib.createInflate());
        const chunks: Buffer[] = [];
        let size = 0;
        let truncated = false;
        stream.on("data", (chunk: Buffer) => {
          if (truncated) return;
          size += chunk.length;
          if (size > opts.maxBytes) {
            // Keep what we have: enough for text extraction. Stop reading.
            chunks.push(chunk.subarray(0, chunk.length - (size - opts.maxBytes)));
            truncated = true;
            res.destroy();
            resolve({ status, headers: res.headers, body: Buffer.concat(chunks) });
            return;
          }
          chunks.push(chunk);
        });
        stream.on("end", () => {
          if (!truncated) resolve({ status, headers: res.headers, body: Buffer.concat(chunks) });
        });
        stream.on("error", (e) => {
          if (!truncated) reject(new SafeFetchError(`Read failed: ${e.message}`, "network_error"));
        });
      },
    );
    req.on("timeout", () => {
      req.destroy(new SafeFetchError("Timed out", "timeout"));
    });
    req.on("error", (e: NodeJS.ErrnoException) => {
      if (e instanceof SafeFetchError) reject(e);
      else if (e.code === "EBLOCKED") reject(new SafeFetchError("Address is not public", "blocked_address"));
      else if (e.code === "ENOTFOUND" || e.code === "EAI_AGAIN")
        reject(new SafeFetchError("Domain not found", "dns_failed"));
      else if (e.name === "AbortError") reject(new SafeFetchError("Aborted", "timeout"));
      else reject(new SafeFetchError(e.message || "Network error", "network_error"));
    });
    req.end();
  });
}

export async function safeFetch(input: URL | string, options: SafeFetchOptions = {}): Promise<SafeFetchResult> {
  const timeoutMs = options.timeoutMs ?? 8000;
  const maxBytes = options.maxBytes ?? 1_500_000;
  const maxRedirects = options.maxRedirects ?? 5;
  const accept = options.accept ?? "text/html,application/xhtml+xml;q=0.9,*/*;q=0.5";
  const deadline = Date.now() + timeoutMs;

  let url = typeof input === "string" ? new URL(input) : new URL(input.toString());
  for (let hop = 0; hop <= maxRedirects; hop++) {
    assertFetchableUrl(url);
    const remaining = deadline - Date.now();
    if (remaining <= 0) throw new SafeFetchError("Timed out", "timeout");
    const res = await requestOnce(url, { timeoutMs: remaining, maxBytes, accept, signal: options.signal });
    if (res.status >= 300 && res.status < 400 && res.headers.location) {
      url = new URL(String(res.headers.location), url);
      continue;
    }
    if (res.status < 200 || res.status >= 300) {
      throw new SafeFetchError(`HTTP ${res.status}`, "http_error", res.status);
    }
    const contentType = String(res.headers["content-type"] ?? "").toLowerCase();
    if (options.allowedTypes && !options.allowedTypes.some((t) => contentType.startsWith(t))) {
      throw new SafeFetchError(`Unsupported content type ${contentType}`, "unsupported_content");
    }
    return { url: url.toString(), status: res.status, contentType, body: res.body };
  }
  throw new SafeFetchError("Too many redirects", "too_many_redirects");
}
