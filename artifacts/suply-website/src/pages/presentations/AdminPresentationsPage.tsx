import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth, useClerk } from "@clerk/react";
import { useLocation } from "wouter";
import { commodities, commodityLabel, type CommodityCode } from "@workspace/api-zod";
import { LayoutTemplate, Plus, Search } from "lucide-react";
import InternalWorkspaceTabs from "../../components/InternalWorkspaceTabs";

// ── Types ────────────────────────────────────────────────────────────────────

interface Row {
  id: number;
  slug: string;
  title: string;
  password: string;
  componentKey: string;
  language: string;
  deckType: string;
  customerName: string | null;
  commodity: CommodityCode | null;
  industry: string | null;
  accountManagerName: string | null;
  dhlTrackingNumber: string | null;
  logoUrl: string | null;
  coverImageUrl: string | null;
  deviceCount: number | null;
  focusMode: string | null;
  createdAt: string;
  linkedPilotId: number | null;
  pilotConfirmedAt: string | null;
  pilotConfirmationNotificationStatus: "pending" | "sent" | "failed" | null;
  openCount: number;
  lastOpenedAt: string | null;
}

interface PilotConfirmationDetails {
  contactName: string;
  deliveryAddress: string;
  phone: string;
  language: string;
  confirmedAt: string;
  notificationStatus: "pending" | "sent" | "failed";
}

interface ViewRow {
  id: number;
  openedAt: string;
  country: string | null;
  city: string | null;
  ip: string | null;
  userAgent: string | null;
}

interface TeamMember {
  id: number;
  email: string;
  role: "admin" | "member";
  active: boolean;
}

interface TeamMemberRow extends TeamMember {
  createdAt: string;
  lastSignedInAt: string | null;
}

interface CreateForm {
  template: "proposal";
  customerName: string;
  commodity: CommodityCode;
  accountManagerName: string;
  slug: string;
  password: string;
  language: "en" | "es";
  focusMode: "air" | "sea" | "road";
  deviceCount: string;
  dhlTrackingNumber: string;
  logoUrl: string;
  coverImageUrl: string;
}

const DEFAULT_ACCESS_CODE = "1471";

const EMPTY_CREATE: CreateForm = {
  template: "proposal",
  customerName: "",
  commodity: "flowers",
  accountManagerName: "",
  slug: "",
  password: DEFAULT_ACCESS_CODE,
  language: "es",
  focusMode: "air",
  deviceCount: "5",
  dhlTrackingNumber: "",
  logoUrl: "",
  coverImageUrl: "",
};

// ── Helpers ──────────────────────────────────────────────────────────────────

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

function autoTitle(customerName: string, language: "en" | "es", deckType: "proposal" | "pilot" = "proposal"): string {
  if (!customerName.trim()) return "";
  if (deckType === "proposal") {
    return language === "es"
      ? `Suply × ${customerName} — Inteligencia para cada envío`
      : `Suply × ${customerName} — Intelligence for every shipment`;
  }
  return language === "es"
    ? `Suply × ${customerName} — Bienvenido a su piloto Suply`
    : `Suply × ${customerName} — Welcome to your Suply pilot`;
}

function fmtFriendly(d: string) {
  const date = new Date(d);
  const now = new Date();
  const time = date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const startOfDay = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diffDays = Math.round((startOfDay(now) - startOfDay(date)) / 86400000);
  if (diffDays === 0) return `today at ${time}`;
  if (diffDays === 1) return `yesterday at ${time}`;
  return `${date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} at ${time}`;
}

function viewLine(v: ViewRow) {
  const place = v.city ? (v.country ? `${v.city}, ${v.country}` : v.city) : v.country;
  return place ? `Opened in ${place} ${fmtFriendly(v.openedAt)}` : `Opened ${fmtFriendly(v.openedAt)}`;
}

function fmt(d: string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleString("en-GB", {
    day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

function normalizeSearchValue(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function dhlTrackingUrl(trackingNumber: string) {
  return `https://www.dhl.com/global-en/home/tracking.html?tracking-id=${encodeURIComponent(trackingNumber.trim())}`;
}

async function copyTextToClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    textarea.remove();
    if (!copied) throw new Error("Clipboard access was unavailable.");
  }
}

type EmailLanguage = "en" | "es";

function launchEmail(row: Row, firstName: string, trackingNumber: string, language: EmailLanguage) {
  const deviceCount = row.deviceCount ?? 5;
  const presentationUrl = `https://suply.ai/${row.slug}`;

  if (language === "es") {
    const deviceLabel = deviceCount === 1 ? "dispositivo" : "dispositivos";

    return `Hola ${firstName.trim()},

Te damos la bienvenida a Suply y gracias por acompañarnos en este piloto.

Es posible que ya hayas usado sensores anteriormente. Este piloto no se trata de recopilar más datos, sino de convertir los datos de tus embarques en información que ayude a tu equipo a entender qué ocurrió, dónde ocurrió, por qué ocurrió y qué hacer después.

Nuestro objetivo es sencillo: ayudarte a identificar riesgos, reducir pérdidas, fortalecer reclamaciones y tomar mejores decisiones operativas en toda tu cadena de suministro.

Ya enviamos tus primeros ${deviceCount} ${deviceLabel} Suply por DHL.

Rastrea tu envío: ${dhlTrackingUrl(trackingNumber)}
Número de rastreo DHL: ${trackingNumber.trim()}

Para que conozcas mejor el piloto y lo que estamos construyendo, preparamos una breve presentación que cubre:

Cómo funcionará el piloto
Cómo Suply captura e interpreta los eventos de los embarques
Cómo la inteligencia de embarques puede respaldar a los equipos de operaciones, calidad y reclamaciones
Cómo se verá el éxito durante el piloto

Presentación: ${presentationUrl}
Código de acceso: ${row.password}

Nos emociona mostrarte lo que es posible cuando los datos de los embarques se convierten en información accionable.

Si tienes alguna pregunta, simplemente responde a este correo y con gusto te ayudaremos.

Saludos cordiales,
${row.accountManagerName?.trim() || "El equipo de Suply"}`;
  }

  const deviceLabel = deviceCount === 1 ? "device" : "devices";

  return `Hi ${firstName.trim()},

Welcome to Suply, and thank you for partnering with us on this pilot.

You've likely used sensors before. This pilot isn't about collecting more data—it's about turning shipment data into intelligence that helps your team understand what happened, where it happened, why it happened, and what to do next.

Our goal is simple: help you uncover risks, reduce losses, strengthen claims, and make better operational decisions across your supply chain.

We've already shipped your first ${deviceCount} Suply ${deviceLabel} via DHL.

Track your shipment: ${dhlTrackingUrl(trackingNumber)}
DHL tracking number: ${trackingNumber.trim()}

To give you a better understanding of the pilot and what we're building, we've prepared a short presentation covering:

How the pilot will run
How Suply captures and interprets shipment events
How shipment intelligence can support operations, quality, and claims teams
What success looks like during the pilot

Presentation: ${presentationUrl}
Access Code: ${row.password}

We're excited to show you what's possible when shipment data becomes actionable intelligence.

If you have any questions, simply reply to this email and we'll be happy to help.

Best regards,
${row.accountManagerName?.trim() || "The Suply team"}`;
}

// ── Sub-components ───────────────────────────────────────────────────────────

/** Image upload field with preview. type="logo" shows it inverted-white on dark. */
function ImageUpload({
  label,
  hint,
  value,
  onChange,
  type,
}: {
  label: string;
  hint: string;
  value: string;
  onChange: (url: string) => void;
  type: "logo" | "cover";
}) {
  const [uploading, setUploading] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (!file) return;
    setErr(null);
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/presentations/admin/upload", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Upload failed");
      onChange(data.url as string);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <p className="font-sans text-[13px] text-suply-black/50 mb-1.5">{label}</p>
      <div className="flex items-start gap-3">
        {/* Upload button */}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="shrink-0 border border-suply-black/15 rounded-[10px] px-4 py-2.5 font-sans font-semibold text-[13px] hover:bg-suply-black/5 transition-colors disabled:opacity-40"
        >
          {uploading ? "Uploading…" : value ? "Replace" : "Upload"}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleFile(f);
            e.target.value = "";
          }}
        />

        {/* Preview */}
        {value && (
          <div
            className={`rounded-[10px] overflow-hidden flex items-center justify-center shrink-0 ${
              type === "logo"
                ? "bg-suply-black w-[120px] h-[52px] px-3"
                : "w-[120px] h-[52px]"
            }`}
          >
            <img
              src={value}
              alt={label}
              className={`max-h-full max-w-full object-contain ${
                type === "logo" ? "brightness-0 invert" : ""
              }`}
            />
          </div>
        )}

        {!value && (
          <p className="font-sans text-[13px] text-suply-black/35 pt-2.5">{hint}</p>
        )}
      </div>
      {err && <p className="mt-1.5 font-sans text-[12px] text-red-500">{err}</p>}
    </div>
  );
}

// ── Shared input style ────────────────────────────────────────────────────────

const input =
  "w-full border border-suply-black/15 rounded-[10px] px-4 py-2.5 font-sans text-[15px] text-suply-black outline-none focus:border-suply-black transition-colors bg-white";
const selectCls =
  "border border-suply-black/15 rounded-[10px] px-4 py-2.5 font-sans text-[15px] text-suply-black outline-none focus:border-suply-black transition-colors bg-white";

// ── Main component ────────────────────────────────────────────────────────────

export default function AdminPresentationsPage() {
  const { isLoaded: authLoaded, isSignedIn } = useAuth();
  const { signOut } = useClerk();
  const [, setLocation] = useLocation();
  const [accessState, setAccessState] = React.useState<"checking" | "allowed" | "denied" | "signedOut">("checking");
  const [member, setMember] = React.useState<TeamMember | null>(null);
  const [rows, setRows] = React.useState<Row[]>([]);
  const [selectedRowId, setSelectedRowId] = React.useState<number | null>(null);
  const [mobileWorkspace, setMobileWorkspace] = React.useState<"list" | "detail">("list");
  const [loading, setLoading] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState<number | null>(null);
  const [expanded, setExpanded] = React.useState<number | null>(null);
  const [views, setViews] = React.useState<Record<number, ViewRow[]>>({});
  const [editing, setEditing] = React.useState<Row | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [creating, setCreating] = React.useState(false);
  const [createForm, setCreateForm] = React.useState<CreateForm>(EMPTY_CREATE);
  const [createBusy, setCreateBusy] = React.useState(false);
  const [saveBusy, setSaveBusy] = React.useState(false);
  const [emailDraft, setEmailDraft] = React.useState<Row | null>(null);
  const [emailFirstName, setEmailFirstName] = React.useState("");
  const [emailTrackingNumber, setEmailTrackingNumber] = React.useState("");
  const [emailLanguage, setEmailLanguage] = React.useState<EmailLanguage>("en");
  const [emailBusy, setEmailBusy] = React.useState(false);
  const [emailCopied, setEmailCopied] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [managerFilter, setManagerFilter] = React.useState("all");
  const [teamOpen, setTeamOpen] = React.useState(false);
  const [teamMembers, setTeamMembers] = React.useState<TeamMemberRow[]>([]);
  const [teamBusy, setTeamBusy] = React.useState(false);
  const [newMemberEmail, setNewMemberEmail] = React.useState("");
  const [newMemberRole, setNewMemberRole] = React.useState<"admin" | "member">("member");
  const [pilotSource, setPilotSource] = React.useState<Row | null>(null);
  const [pilotFamily, setPilotFamily] = React.useState<"echo" | "pulse">("echo");
  const [pilotShipmentMode, setPilotShipmentMode] = React.useState<"air" | "ocean">("air");
  const [pilotDeviceCount, setPilotDeviceCount] = React.useState("5");
  const [pilotOwner, setPilotOwner] = React.useState("");
  const [pilotBusy, setPilotBusy] = React.useState(false);
  const [confirmationDetails, setConfirmationDetails] = React.useState<{
    row: Row;
    data: PilotConfirmationDetails | null;
  } | null>(null);

  const isAdmin = member?.role === "admin";

  const authedFetch = React.useCallback(
    (path: string, init?: RequestInit) =>
      fetch(path, {
        ...init,
        headers: {
          ...(init?.headers ?? {}),
          "Content-Type": "application/json",
        },
      }),
    [],
  );

  React.useEffect(() => {
    sessionStorage.removeItem("suply-presentations-admin");
  }, []);

  React.useEffect(() => {
    if (!authLoaded) return;
    if (!isSignedIn) {
      setMember(null);
      setAccessState("signedOut");
      return;
    }

    let cancelled = false;
    setAccessState("checking");
    void (async () => {
      try {
        const res = await fetch("/api/internal/session");
        const data = await res.json();
        if (cancelled) return;
        if (res.ok) {
          setMember(data.member as TeamMember);
          setAccessState("allowed");
        } else if (res.status === 401) {
          setMember(null);
          setAccessState("signedOut");
        } else {
          setNotice(data.error ?? "Your account is not approved for this area.");
          setAccessState("denied");
        }
      } catch {
        if (!cancelled) {
          setNotice("We could not verify team access. Please try again.");
          setAccessState("denied");
        }
      }
    })();
    return () => { cancelled = true; };
  }, [authLoaded, isSignedIn]);

  const load = React.useCallback(async () => {
    if (accessState !== "allowed") return;
    setLoading(true);
    try {
      const res = await authedFetch("/api/presentations/admin/list");
      if (res.status === 401) {
        setMember(null);
        setAccessState("signedOut");
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error ?? "Could not load presentations.");
        return;
      }
      const presentations = data.presentations ?? [];
      setRows(presentations);
      setSelectedRowId((current) =>
        presentations.some((presentation: Row) => presentation.id === current)
          ? current
          : presentations[0]?.id ?? null,
      );
    } finally {
      setLoading(false);
    }
  }, [accessState, authedFetch]);

  React.useEffect(() => { void load(); }, [load]);

  const managerOptions = React.useMemo(
    () =>
      Array.from(
        new Set(
          rows
            .map((row) => row.accountManagerName?.trim())
            .filter((name): name is string => Boolean(name)),
        ),
      ).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" })),
    [rows],
  );

  const filteredRows = React.useMemo(() => {
    const query = normalizeSearchValue(searchQuery);
    const selectedManager = normalizeSearchValue(managerFilter);

    return rows.filter((row) => {
      const matchesSearch =
        !query ||
        [row.title, row.slug, row.customerName ?? "", commodityLabel(row.commodity, row.industry), row.accountManagerName ?? ""].some(
          (value) => normalizeSearchValue(value).includes(query),
        );
      const managerName = normalizeSearchValue(row.accountManagerName ?? "");
      const matchesManager =
        selectedManager === "all" ||
        (selectedManager === "unassigned" ? !managerName : managerName === selectedManager);

      return matchesSearch && matchesManager;
    });
  }, [managerFilter, rows, searchQuery]);

  const selectedRow = React.useMemo(
    () => filteredRows.find((row) => row.id === selectedRowId) ?? null,
    [filteredRows, selectedRowId],
  );

  const loadTeam = React.useCallback(async () => {
    if (!isAdmin) return;
    const res = await authedFetch("/api/internal/team-members");
    const data = await res.json();
    if (!res.ok) {
      setNotice(data.error ?? "Could not load team access.");
      return;
    }
    setTeamMembers(data.members ?? []);
  }, [authedFetch, isAdmin]);

  React.useEffect(() => {
    if (accessState === "allowed" && isAdmin) void loadTeam();
  }, [accessState, isAdmin, loadTeam]);

  const addTeamMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberEmail.trim()) return;
    setTeamBusy(true);
    try {
      const res = await authedFetch("/api/internal/team-members", {
        method: "POST",
        body: JSON.stringify({ email: newMemberEmail.trim(), role: newMemberRole }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error ?? "Could not add team access.");
        return;
      }
      setNewMemberEmail("");
      setNewMemberRole("member");
      await loadTeam();
    } finally {
      setTeamBusy(false);
    }
  };

  const updateTeamMember = async (id: number, patch: Partial<Pick<TeamMember, "role" | "active">>) => {
    setTeamBusy(true);
    try {
      const res = await authedFetch(`/api/internal/team-members/${id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error ?? "Could not update team access.");
        return;
      }
      await loadTeam();
    } finally {
      setTeamBusy(false);
    }
  };

  const copyLink = async (row: Row) => {
    await navigator.clipboard.writeText(`${window.location.origin}/${row.slug}`);
    setCopiedId(row.id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const toggleViews = async (row: Row) => {
    if (expanded === row.id) { setExpanded(null); return; }
    setExpanded(row.id);
    if (!views[row.id]) {
      const res = await authedFetch(`/api/presentations/admin/${row.id}/views`);
      const data = await res.json();
      setViews((v) => ({ ...v, [row.id]: data.views ?? [] }));
    }
  };

  const openConfirmationDetails = async (row: Row) => {
    setConfirmationDetails({ row, data: null });
    try {
      const res = await authedFetch(`/api/presentations/admin/${row.id}/pilot-confirmation`);
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error ?? "Could not load confirmation details.");
        setConfirmationDetails(null);
        return;
      }
      setConfirmationDetails({ row, data: data.confirmation as PilotConfirmationDetails });
    } catch {
      setNotice("Could not load confirmation details.");
      setConfirmationDetails(null);
    }
  };

  // ── Create ─────────────────────────────────────────────────────────────────

  const openCreate = () => {
    setCreateForm(EMPTY_CREATE);
    setCreating(true);
    setMobileWorkspace("detail");
    setNotice(null);
  };

  const updateCreate = (patch: Partial<CreateForm>) => {
    setCreateForm((f) => {
      const next = { ...f, ...patch };
      // Auto-derive slug when customer name changes (unless user has manually edited)
      if ("customerName" in patch) {
        next.slug = toSlug(next.customerName);
      }
      return next;
    });
  };

  const submitCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateBusy(true);
    setNotice(null);
    try {
      const title = autoTitle(createForm.customerName, createForm.language, "proposal");
      const res = await authedFetch("/api/presentations/admin/create", {
        method: "POST",
        body: JSON.stringify({
          slug: createForm.slug,
          title,
          password: createForm.password,
          componentKey: "proposal",
          language: createForm.language,
          deckType: "proposal",
          customerName: createForm.customerName,
          commodity: createForm.commodity,
          accountManagerName: createForm.accountManagerName,
          dhlTrackingNumber: null,
          logoUrl: createForm.logoUrl || null,
          coverImageUrl: createForm.coverImageUrl || null,
          deviceCount: parseInt(createForm.deviceCount, 10) || 5,
          focusMode: null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error ?? "Could not create.");
        return;
      }
      setCreating(false);
      setCreateForm(EMPTY_CREATE);
      setSelectedRowId((data.presentation as Row | undefined)?.id ?? null);
      void load();
    } finally {
      setCreateBusy(false);
    }
  };

  // ── Edit ───────────────────────────────────────────────────────────────────

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaveBusy(true);
    setNotice(null);
    try {
      const isPilot = editing.deckType === "pilot";
      const isSuplyDeck = editing.deckType === "pilot" || editing.deckType === "proposal";
      const body: Record<string, unknown> = {
        slug: editing.slug,
        title: editing.title,
        password: editing.password,
      };
      if (isSuplyDeck) {
        Object.assign(body, {
          language: editing.language,
          customerName: editing.customerName,
          accountManagerName: editing.accountManagerName,
          logoUrl: editing.logoUrl,
          coverImageUrl: editing.coverImageUrl,
          deviceCount: editing.deviceCount ?? 5,
        });
        if (editing.commodity) body.commodity = editing.commodity;
      }
      if (isPilot) {
        Object.assign(body, {
          dhlTrackingNumber: editing.dhlTrackingNumber?.trim() || null,
          deviceCount: editing.deviceCount,
          focusMode: editing.focusMode,
        });
      }
      const res = await authedFetch(`/api/presentations/admin/${editing.id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) { setNotice(data.error ?? "Could not save."); return; }
      setEditing(null);
      void load();
    } finally {
      setSaveBusy(false);
    }
  };

  const openPilotHandoff = (row: Row) => {
    setPilotSource(row);
    setPilotFamily("echo");
    setPilotShipmentMode("air");
    setPilotDeviceCount(String(row.deviceCount ?? 5));
    setPilotOwner(row.accountManagerName ?? member?.email ?? "");
    setNotice(null);
  };

  const createPilotFromProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pilotSource) return;
    setPilotBusy(true);
    setNotice(null);
    try {
      const res = await authedFetch("/api/internal/pilots/from-proposal", {
        method: "POST",
        body: JSON.stringify({
          proposalPresentationId: pilotSource.id,
          deviceFamily: pilotFamily,
          shipmentMode: pilotFamily === "pulse" ? "ocean" : pilotShipmentMode,
          deviceCount: parseInt(pilotDeviceCount, 10) || 5,
          internalOwner: pilotOwner.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error ?? "Could not create the pilot handoff.");
        return;
      }
      setPilotSource(null);
      await load();
      setLocation("/admin/pilots");
    } finally {
      setPilotBusy(false);
    }
  };

  const remove = async (row: Row) => {
    if (!window.confirm(`Delete "${row.title}" (/${row.slug})? This also deletes its open history.`)) return;
    const res = await authedFetch(`/api/presentations/admin/${row.id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      setNotice(data.error ?? "Could not delete this presentation.");
      return;
    }
    setSelectedRowId(null);
    void load();
  };

  const openLaunchEmail = (row: Row) => {
    setEmailDraft(row);
    setEmailFirstName("");
    setEmailTrackingNumber(row.dhlTrackingNumber ?? "");
    setEmailLanguage(row.language === "es" ? "es" : "en");
    setEmailCopied(false);
    setNotice(null);
  };

  const copyLaunchEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailDraft) return;
    const firstName = emailFirstName.trim();
    const trackingNumber = emailTrackingNumber.trim();
    if (!firstName || !trackingNumber) return;

    setEmailBusy(true);
    setNotice(null);
    try {
      let row = emailDraft;
      if (trackingNumber !== (row.dhlTrackingNumber ?? "")) {
        const res = await authedFetch(`/api/presentations/admin/${row.id}`, {
          method: "PATCH",
          body: JSON.stringify({ dhlTrackingNumber: trackingNumber }),
        });
        const data = await res.json();
        if (!res.ok) {
          setNotice(data.error ?? "Could not save the DHL tracking number.");
          return;
        }
        row = data.presentation as Row;
        setEmailDraft(row);
        setRows((current) => current.map((item) => (item.id === row.id ? { ...item, ...row } : item)));
      }
      await copyTextToClipboard(launchEmail(row, firstName, trackingNumber, emailLanguage));
      setEmailCopied(true);
    } catch {
      setNotice("Could not copy the launch email. Please try again.");
    } finally {
      setEmailBusy(false);
    }
  };

  const logout = () => signOut({ redirectUrl: import.meta.env.BASE_URL });

  if (!authLoaded || accessState === "checking") {
    return (
      <div className="fixed inset-0 bg-suply-black text-suply-white flex items-center justify-center px-6">
        <div className="w-full max-w-[440px]">
          <img src="/logo_white (1).png" alt="Suply" className="h-[28px] w-auto mb-10" />
          <p className="font-display text-[12px] tracking-[0.18em] uppercase text-suply-mint mb-4">Team access</p>
          <p className="font-sans text-[16px] text-suply-white/60">Checking your secure team session…</p>
        </div>
      </div>
    );
  }

  if (accessState === "signedOut") {
    return (
      <div className="fixed inset-0 bg-suply-black text-suply-white flex flex-col">
        <div className="px-6 lg:px-10 py-6">
          <a href="/"><img src="/logo_white (1).png" alt="Suply" className="h-[26px] w-auto" /></a>
        </div>
        <div className="flex-1 flex items-center justify-center px-6">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-[440px]">
            <span className="block font-display text-[12px] tracking-[0.18em] uppercase text-suply-mint mb-5">Team only</span>
            <h1 className="font-display font-extrabold uppercase leading-[1.02] text-[36px] mb-4">Suply team workspace</h1>
            <p className="font-sans text-[16px] leading-[1.6] text-suply-white/60 mb-8">
              Sign in with your approved work email to manage client presentations and pilot materials.
            </p>
            <button
              onClick={() => setLocation("/sign-in")}
              className="bg-suply-mint text-suply-black font-sans font-semibold text-[14px] rounded-[12px] px-7 py-3.5 hover:bg-suply-mint/85 transition-colors"
            >
              Sign in securely
            </button>
          </motion.div>
        </div>
      </div>
    );
  }

  if (accessState === "denied") {
    return (
      <div className="fixed inset-0 bg-suply-black text-suply-white flex flex-col">
        <div className="px-6 lg:px-10 py-6">
          <a href="/"><img src="/logo_white (1).png" alt="Suply" className="h-[26px] w-auto" /></a>
        </div>
        <div className="flex-1 flex items-center justify-center px-6">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-[500px]">
            <span className="block font-display text-[12px] tracking-[0.18em] uppercase text-suply-mint mb-5">Access not approved</span>
            <h1 className="font-display font-extrabold uppercase leading-[1.02] text-[36px] mb-4">This area is for the Suply team</h1>
            <p className="font-sans text-[16px] leading-[1.6] text-suply-white/60 mb-8">
              Your account is signed in but has not been granted access to the internal workspace. Ask a Suply administrator to add your verified work email.
            </p>
            {notice && <p className="mb-5 font-sans text-[14px] text-red-300">{notice}</p>}
            <button
              onClick={logout}
              className="border border-suply-white/25 text-suply-white font-sans font-semibold text-[14px] rounded-[12px] px-6 py-3 hover:bg-suply-white/10 transition-colors"
            >
              Sign out
            </button>
          </motion.div>
        </div>
      </div>
    );
  }

  // ── Dashboard ───────────────────────────────────────────────────────────────

  return (
    <div className="h-[100dvh] flex flex-col overflow-hidden bg-suply-off-white text-suply-black">
      {/* Internal workspace navigation */}
      <header className="flex-shrink-0 min-h-16 border-b border-suply-black/10 bg-white px-5 py-3 sm:px-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 z-20">
          <div className="flex items-center gap-5">
            <a href="/">
              <img src="/logo_white (1).png" alt="Suply" className="h-[24px] w-auto" style={{ filter: "invert(1)" }} />
            </a>
            <InternalWorkspaceTabs active="presentations" onNavigate={setLocation} />
          </div>
          <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
            <span className="hidden sm:block font-sans text-[12px] text-suply-black/55">
              {member?.email} <span className="ml-1 rounded-full bg-suply-mint px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-suply-black">{member?.role}</span>
            </span>
            {isAdmin && (
              <button
                onClick={() => {
                  setTeamOpen((open) => !open);
                  setMobileWorkspace("detail");
                }}
                className="font-sans text-[13px] font-semibold text-suply-black/65 hover:text-suply-black transition-colors"
                data-testid="button-toggle-team-access"
              >
                {teamOpen ? "Close team access" : "Team access"}
              </button>
            )}
            <button onClick={logout}
              className="font-sans text-[13px] text-suply-black/50 hover:text-suply-black transition-colors"
              data-testid="button-sign-out">
              Sign out
            </button>
          </div>
      </header>

      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Presentation master list */}
        <aside className={`w-full md:w-[360px] shrink-0 bg-white border-r border-suply-black/10 flex-col z-10 ${
          mobileWorkspace === "detail" || creating ? "hidden md:flex" : "flex"
        }`}>
          <div className="p-5 border-b border-suply-black/5 flex items-center justify-between bg-suply-off-white/50">
            <div>
              <p className="font-display text-[22px] font-bold uppercase tracking-tight">Presentations</p>
              <p className="mt-0.5 font-sans text-[12px] text-suply-black/45">{rows.length} total decks</p>
            </div>
            <button
              type="button"
              onClick={openCreate}
              className="p-1.5 rounded-md hover:bg-suply-black/10 text-suply-black transition-colors"
              title="New proposal deck"
              aria-label="New proposal deck"
              data-testid="button-new-proposal-deck"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>
          <div className="p-4 border-b border-suply-black/5 space-y-3">
            <label className="relative block">
              <span className="sr-only">Search presentations</span>
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-suply-black/40" />
              <input
                className="w-full bg-suply-off-white border border-transparent rounded-[10px] pl-10 pr-3 py-2.5 font-sans text-[14px] font-medium outline-none focus:border-suply-black/20 transition-colors placeholder:text-suply-black/40"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search presentations..."
                aria-label="Search presentations"
                data-testid="input-search-presentations"
              />
            </label>
            <label>
              <span className="sr-only">Filter by account manager</span>
              <select
                className="w-full bg-white border border-suply-black/10 rounded-[10px] px-3 py-2 font-sans text-[13px] text-suply-black outline-none focus:border-suply-black/30"
                value={managerFilter}
                onChange={(e) => setManagerFilter(e.target.value)}
                aria-label="Filter by account manager"
                data-testid="select-presentation-manager"
              >
                <option value="all">All account managers</option>
                {managerOptions.map((manager) => (
                  <option key={manager} value={manager}>{manager}</option>
                ))}
                <option value="unassigned">Unassigned</option>
              </select>
            </label>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
            {filteredRows.map((row) => {
              const isSelected = row.id === selectedRowId;
              return (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => {
                    setSelectedRowId(row.id);
                    setCreating(false);
                    setEditing(null);
                    setMobileWorkspace("detail");
                  }}
                  className={`w-full text-left rounded-[12px] border p-4 transition-all ${
                    isSelected
                      ? "bg-suply-mint border-suply-mint shadow-sm"
                      : "bg-white border-transparent hover:border-suply-black/10 hover:bg-suply-black/[0.02]"
                  }`}
                  data-testid={`button-select-presentation-${row.id}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 truncate font-sans text-[15px] font-bold text-suply-black">
                      {row.customerName?.trim() || row.title}
                    </p>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 font-sans text-[9px] font-extrabold uppercase tracking-wide ${
                      row.deckType === "proposal" ? "bg-suply-black text-suply-white" : "bg-suply-mint text-suply-black border border-suply-black/10"
                    }`}>
                      {row.deckType}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-3 font-sans text-[12px]">
                    <span className="min-w-0 truncate text-suply-black/55">
                      {commodityLabel(row.commodity, row.industry)}
                    </span>
                    <span className="shrink-0 font-semibold text-suply-black/45">{row.openCount} opens</span>
                  </div>
                </button>
              );
            })}
            {!loading && filteredRows.length === 0 && (
              <p className="px-3 py-8 text-center font-sans text-[13px] font-semibold text-suply-black/40">
                {rows.length === 0 ? "No presentations yet." : "No presentations match these filters."}
              </p>
            )}
          </div>
        </aside>

        {/* Selected presentation workspace */}
        <main className={`flex-1 min-w-0 overflow-y-auto bg-suply-off-white relative ${
          mobileWorkspace === "list" && !creating ? "hidden md:block" : "block"
        }`}>
        <div className="md:hidden px-5 pt-5">
          <button
            type="button"
            onClick={() => {
              setCreating(false);
              setEditing(null);
              setMobileWorkspace("list");
            }}
            className="font-sans text-[13px] font-semibold text-suply-black/65 hover:text-suply-black transition-colors"
            data-testid="button-show-presentation-list"
          >
            ← All presentations
          </button>
        </div>
        {notice && (
          <div className="mx-5 mt-4 rounded-[12px] bg-red-50 border border-red-200 text-red-700 px-5 py-4 text-[14px] font-sans" role="alert" data-testid="status-presentation-error">
            {notice}
            <button onClick={() => setNotice(null)} className="ml-3 underline text-[13px]">Dismiss</button>
          </div>
        )}

        {isAdmin && teamOpen && (
          <section className="mb-6 rounded-[16px] border border-suply-black/15 bg-suply-white p-5 sm:p-6">
            <div className="flex flex-col gap-1 mb-5">
              <p className="font-display text-[18px] uppercase">Team access</p>
              <p className="font-sans text-[13px] text-suply-black/55">
                Add approved work emails here. New team members can create a verified account, then sign in with that email.
              </p>
            </div>
            <form onSubmit={addTeamMember} className="flex flex-col sm:flex-row gap-3 mb-5">
              <input
                className={`${input} flex-1`}
                type="email"
                required
                placeholder="colleague@company.com"
                value={newMemberEmail}
                onChange={(e) => setNewMemberEmail(e.target.value)}
              />
              <select
                className={selectCls}
                value={newMemberRole}
                onChange={(e) => setNewMemberRole(e.target.value as "admin" | "member")}
                aria-label="Team role"
              >
                <option value="member">Team member</option>
                <option value="admin">Administrator</option>
              </select>
              <button
                type="submit"
                disabled={teamBusy || !newMemberEmail.trim()}
                className="bg-suply-black text-suply-white font-sans font-semibold text-[13px] rounded-[10px] px-4 py-2.5 hover:bg-suply-black/85 transition-colors disabled:opacity-40"
              >
                Add access
              </button>
            </form>
            <div className="divide-y divide-suply-black/10">
              {teamMembers.map((teamMember) => (
                <div key={teamMember.id} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-sans text-[14px] font-semibold">{teamMember.email}</p>
                    <p className="font-sans text-[12px] text-suply-black/45">
                      {teamMember.active ? "Active" : "Access removed"} · Last sign-in: {teamMember.lastSignedInAt ? fmt(teamMember.lastSignedInAt) : "Not yet"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      className="rounded-[8px] border border-suply-black/15 bg-white px-2.5 py-2 font-sans text-[12px]"
                      value={teamMember.role}
                      disabled={teamBusy}
                      onChange={(e) => void updateTeamMember(teamMember.id, { role: e.target.value as "admin" | "member" })}
                      aria-label={`Role for ${teamMember.email}`}
                    >
                      <option value="member">Team member</option>
                      <option value="admin">Administrator</option>
                    </select>
                    <button
                      type="button"
                      disabled={teamBusy || teamMember.id === member?.id}
                      onClick={() => void updateTeamMember(teamMember.id, { active: !teamMember.active })}
                      className="rounded-[8px] border border-suply-black/15 px-3 py-2 font-sans text-[12px] font-semibold text-suply-black/65 hover:border-suply-black/35 disabled:opacity-40"
                    >
                      {teamMember.active ? "Remove access" : "Restore access"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Create form ─────────────────────────────────────────────────────── */}
        <AnimatePresence>
          {creating && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="m-5 rounded-[16px] bg-suply-white border-2 border-suply-black p-6 sm:m-8 lg:m-10"
            >
              <p className="font-display font-extrabold uppercase text-[18px] mb-6">
                New proposal deck
              </p>
              <form onSubmit={submitCreate} className="flex flex-col gap-5">

                {/* Customer name */}
                <label className="flex flex-col gap-1.5">
                  <span className="font-sans text-[13px] text-suply-black/50">Customer name</span>
                  <input
                    className={input} required autoFocus
                    placeholder="e.g. Kiara Flowers"
                    value={createForm.customerName}
                    onChange={(e) => updateCreate({ customerName: e.target.value })}
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-sans text-[13px] text-suply-black/50">Account manager name</span>
                  <input
                    className={input} required
                    placeholder="e.g. Simon"
                    value={createForm.accountManagerName}
                    onChange={(e) => updateCreate({ accountManagerName: e.target.value })}
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-sans text-[13px] text-suply-black/50">
                    Commodity
                  </span>
                  <select
                    className={selectCls}
                    value={createForm.commodity}
                    onChange={(e) => updateCreate({ commodity: e.target.value as CommodityCode })}
                  >
                    {Object.entries(commodities).map(([code, definition]) => (
                      <option key={code} value={code}>{definition.label}</option>
                    ))}
                  </select>
                  <span className="font-sans text-[12px] text-suply-black/40">
                    Every commodity has a tailored proposal track. Flowers is the first available.
                  </span>
                </label>

                {/* Images */}
                <ImageUpload
                  label="Cover image"
                  hint="Full-bleed hero photo shown on the first slide"
                  value={createForm.coverImageUrl}
                  onChange={(url) => updateCreate({ coverImageUrl: url })}
                  type="cover"
                />
                <div>
                  <ImageUpload
                    label="Customer logo"
                    hint="Transparent PNG — will be shown white on dark backgrounds"
                    value={createForm.logoUrl}
                    onChange={(url) => updateCreate({ logoUrl: url })}
                    type="logo"
                  />
                  <p className="mt-1.5 font-sans text-[12px] text-suply-black/40">
                    Upload a transparent PNG for best results. The logo is automatically shown in white on dark slides.
                  </p>
                </div>

                {/* URL + code */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-sans text-[13px] text-suply-black/50">URL — suply.ai/…</span>
                    <input
                      className={input} required
                      placeholder="e.g. kiara"
                      value={createForm.slug}
                      onChange={(e) => setCreateForm((f) => ({ ...f, slug: e.target.value }))}
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-sans text-[13px] text-suply-black/50">Access code</span>
                    <div className="flex gap-2">
                      <input
                        className={input} required
                        placeholder="4-digit code"
                        value={createForm.password}
                        onChange={(e) => setCreateForm((f) => ({ ...f, password: e.target.value }))}
                      />
                      <button type="button" onClick={() => setCreateForm((f) => ({ ...f, password: DEFAULT_ACCESS_CODE }))}
                        className="shrink-0 border border-suply-black/15 rounded-[10px] px-3 font-sans text-[12px] font-semibold hover:bg-suply-black/5 transition-colors whitespace-nowrap">
                        Use 1471
                      </button>
                    </div>
                  </label>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-sans text-[13px] text-suply-black/50">Language</span>
                    <select className={selectCls} value={createForm.language}
                      onChange={(e) => updateCreate({ language: e.target.value as "en" | "es" })}>
                      <option value="es">Spanish (ES)</option>
                      <option value="en">English (EN)</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-sans text-[13px] text-suply-black/50">Pilot devices</span>
                    <input
                      className={input}
                      type="number"
                      min="1"
                      max="9999"
                      value={createForm.deviceCount}
                      onChange={(e) => updateCreate({ deviceCount: e.target.value })}
                    />
                    <span className="font-sans text-[12px] text-suply-black/40">
                      Shown in the customer’s pilot confirmation call to action.
                    </span>
                  </label>
                </div>

                {/* Preview of generated title */}
                {createForm.customerName && (
                  <p className="font-sans text-[12px] text-suply-black/40 -mt-2">
                    Deck title: <span className="text-suply-black/60 italic">{autoTitle(createForm.customerName, createForm.language, "proposal")}</span>
                  </p>
                )}

                {/* Actions */}
                <div className="flex gap-2 pt-1">
                  <button type="submit" disabled={createBusy || !createForm.customerName.trim() || !createForm.accountManagerName.trim() || !createForm.slug.trim() || !createForm.password.trim()}
                    className="bg-suply-black text-suply-white font-sans font-semibold text-[13px] rounded-[10px] px-6 py-2.5 hover:bg-suply-black/85 transition-colors disabled:opacity-40">
                    {createBusy ? "Creating…" : "Create presentation"}
                  </button>
                  <button type="button" onClick={() => { setCreating(false); setMobileWorkspace("list"); setNotice(null); }}
                    className="border border-suply-black/15 font-sans font-semibold text-[13px] rounded-[10px] px-5 py-2.5 hover:bg-suply-black/5 transition-colors">
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {loading && rows.length === 0 && (
          <p className="p-10 font-sans text-[14px] text-suply-black/50">Loading presentations…</p>
        )}

        {/* ── Selected presentation detail ───────────────────────────────────── */}
        <div className="min-h-full p-5 sm:p-8 lg:p-10">
          {selectedRow && !creating && [selectedRow].map((row) => (
            <div key={row.id} className="mx-auto max-w-[1400px] rounded-[16px] bg-suply-white border border-suply-black/10 p-6 lg:p-8 shadow-sm">

              {/* ── Edit form ─────────────────────────────────────────────────── */}
              {editing?.id === row.id ? (
                <form onSubmit={saveEdit} className="flex flex-col gap-4">
                  <p className="font-display font-extrabold uppercase text-[16px]">Edit presentation</p>

                  {/* Title */}
                  <label className="flex flex-col gap-1.5">
                    <span className="font-sans text-[13px] text-suply-black/50">Title</span>
                    <input className={input} value={editing.title}
                      onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
                  </label>

                  {/* Suply deck fields */}
                  {(editing.deckType === "pilot" || editing.deckType === "proposal") && (
                    <>
                      <label className="flex flex-col gap-1.5">
                        <span className="font-sans text-[13px] text-suply-black/50">Customer name</span>
                        <input className={input} value={editing.customerName ?? ""}
                          onChange={(e) => setEditing({ ...editing, customerName: e.target.value })} />
                      </label>
                      <label className="flex flex-col gap-1.5">
                        <span className="font-sans text-[13px] text-suply-black/50">Commodity</span>
                        <select
                          className={selectCls}
                          value={editing.commodity ?? ""}
                          onChange={(e) => setEditing({ ...editing, commodity: e.target.value as CommodityCode })}
                        >
                          {!editing.commodity && (
                            <option value="" disabled>
                              Historic: {editing.industry?.trim() || "Not classified"}
                            </option>
                          )}
                          {Object.entries(commodities).map(([code, definition]) => (
                            <option key={code} value={code}>{definition.label}</option>
                          ))}
                        </select>
                      </label>
                      <label className="flex flex-col gap-1.5">
                        <span className="font-sans text-[13px] text-suply-black/50">Account manager name</span>
                        <input className={input} required placeholder="e.g. Simon" value={editing.accountManagerName ?? ""}
                          onChange={(e) => setEditing({ ...editing, accountManagerName: e.target.value })} />
                      </label>
                      <label className="flex flex-col gap-1.5">
                        <span className="font-sans text-[13px] text-suply-black/50">DHL tracking number</span>
                        <input className={input} placeholder="Enter the DHL tracking number" value={editing.dhlTrackingNumber ?? ""}
                          onChange={(e) => setEditing({ ...editing, dhlTrackingNumber: e.target.value })} />
                      </label>

                      <ImageUpload
                        label="Cover image"
                        hint="Full-bleed hero photo"
                        value={editing.coverImageUrl ?? ""}
                        onChange={(url) => setEditing({ ...editing, coverImageUrl: url })}
                        type="cover"
                      />
                      <div>
                        <ImageUpload
                          label="Customer logo"
                          hint="Transparent PNG"
                          value={editing.logoUrl ?? ""}
                          onChange={(url) => setEditing({ ...editing, logoUrl: url })}
                          type="logo"
                        />
                        <p className="mt-1.5 font-sans text-[12px] text-suply-black/40">
                          Transparent PNG recommended. Logo is shown white on dark backgrounds.
                        </p>
                      </div>
                    </>
                  )}

                  {/* URL + code */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <label className="flex flex-col gap-1.5">
                      <span className="font-sans text-[13px] text-suply-black/50">URL — suply.ai/…</span>
                      <input className={input} value={editing.slug}
                        onChange={(e) => setEditing({ ...editing, slug: e.target.value })} />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="font-sans text-[13px] text-suply-black/50">Access code</span>
                      <input className={input} value={editing.password}
                        onChange={(e) => setEditing({ ...editing, password: e.target.value })} />
                    </label>
                  </div>

                  {/* Pilot-only: freight / devices / language */}
                  {editing.deckType === "pilot" && (
                    <div className="grid sm:grid-cols-3 gap-4">
                      <label className="flex flex-col gap-1.5">
                        <span className="font-sans text-[13px] text-suply-black/50">Freight type</span>
                        <select className={selectCls} value={editing.focusMode ?? "air"}
                          onChange={(e) => setEditing({ ...editing, focusMode: e.target.value })}>
                          <option value="air">Air freight</option>
                          <option value="sea">Sea freight</option>
                          <option value="road">Road freight</option>
                        </select>
                      </label>
                      <label className="flex flex-col gap-1.5">
                        <span className="font-sans text-[13px] text-suply-black/50">Pilot devices</span>
                        <input className={input} type="number" min="1" max="9999"
                          value={editing.deviceCount ?? 5}
                          onChange={(e) => setEditing({ ...editing, deviceCount: parseInt(e.target.value, 10) || 5 })} />
                      </label>
                      <label className="flex flex-col gap-1.5">
                        <span className="font-sans text-[13px] text-suply-black/50">Language</span>
                        <select className={selectCls} value={editing.language ?? "es"}
                          onChange={(e) => setEditing({ ...editing, language: e.target.value })}>
                          <option value="es">Spanish (ES)</option>
                          <option value="en">English (EN)</option>
                        </select>
                      </label>
                    </div>
                  )}
                  {editing.deckType === "proposal" && (
                    <div className="grid sm:grid-cols-2 gap-4">
                      <label className="flex flex-col gap-1.5">
                        <span className="font-sans text-[13px] text-suply-black/50">Language</span>
                        <select className={selectCls} value={editing.language ?? "es"}
                          onChange={(e) => setEditing({ ...editing, language: e.target.value })}>
                          <option value="es">Spanish (ES)</option>
                          <option value="en">English (EN)</option>
                        </select>
                      </label>
                      <label className="flex flex-col gap-1.5">
                        <span className="font-sans text-[13px] text-suply-black/50">Pilot devices</span>
                        <input
                          className={input}
                          type="number"
                          min="1"
                          max="9999"
                          value={editing.deviceCount ?? 5}
                          onChange={(e) => setEditing({ ...editing, deviceCount: parseInt(e.target.value, 10) || 5 })}
                        />
                      </label>
                    </div>
                  )}

                  <div className="flex gap-2 pt-1">
                    <button type="submit" disabled={saveBusy}
                      className="bg-suply-black text-suply-white font-sans font-semibold text-[13px] rounded-[10px] px-5 py-2.5 hover:bg-suply-black/85 transition-colors disabled:opacity-40">
                      {saveBusy ? "Saving…" : "Save"}
                    </button>
                    <button type="button" onClick={() => { setEditing(null); setNotice(null); }}
                      className="border border-suply-black/15 font-sans font-semibold text-[13px] rounded-[10px] px-5 py-2.5 hover:bg-suply-black/5 transition-colors">
                      Cancel
                    </button>
                  </div>
                </form>

              ) : (
                /* ── Card view ─────────────────────────────────────────────── */
                <>
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                    <div className="min-w-0 flex items-start gap-4">
                      {/* Logo thumbnail in card */}
                      {row.logoUrl && (
                        <div className="shrink-0 w-10 h-10 rounded-[8px] bg-suply-black flex items-center justify-center p-1.5">
                          <img src={row.logoUrl} alt="" className="max-h-full max-w-full object-contain brightness-0 invert" />
                        </div>
                      )}
                      <div>
                        <p className="font-display font-extrabold uppercase text-[18px] leading-[1.15] mb-0.5">
                          {row.title}
                        </p>
                        <p className="font-sans text-[13px] text-suply-black/50">
                          suply.ai/<span className="font-semibold text-suply-black/80">{row.slug}</span>
                          {" · "}code <span className="font-semibold text-suply-black/80">{row.password}</span>
                          {row.componentKey === "echo-pilot" && (
                            <span className="ml-2 inline-flex items-center rounded-full bg-suply-mint px-2 py-0.5 font-sans text-[10px] font-semibold text-suply-black uppercase tracking-wide">
                              Echo
                            </span>
                          )}
                          {row.componentKey === "pulse-pilot" && (
                            <span className="ml-2 inline-flex items-center rounded-full bg-suply-black text-suply-white px-2 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-wide">
                              Pulse
                            </span>
                          )}
                          {row.componentKey === "proposal" && (
                            <span className="ml-2 inline-flex items-center rounded-full bg-suply-black text-suply-white px-2 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-wide">
                              Proposal
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {row.deckType === "proposal" && row.pilotConfirmedAt && (
                        <button onClick={() => openPilotHandoff(row)}
                          className="bg-suply-black text-suply-white font-sans font-semibold text-[13px] rounded-[10px] px-4 py-2.5 hover:bg-suply-black/85 transition-colors">
                          Create pilot deck
                        </button>
                      )}
                      {row.deckType === "proposal" && row.pilotConfirmedAt && (
                        <button onClick={() => void openConfirmationDetails(row)}
                          className="border border-suply-black/15 font-sans font-semibold text-[13px] rounded-[10px] px-4 py-2.5 hover:bg-suply-black/5 transition-colors">
                          Delivery details
                        </button>
                      )}
                      {row.deckType === "pilot" && row.linkedPilotId == null && (
                        <button onClick={() => openLaunchEmail(row)}
                          className="bg-suply-black text-suply-white font-sans font-semibold text-[13px] rounded-[10px] px-4 py-2.5 hover:bg-suply-black/85 transition-colors">
                          Copy launch email
                        </button>
                      )}
                      {row.deckType === "pilot" && row.linkedPilotId != null && (
                        <button onClick={() => setLocation("/admin/pilots")}
                          className="bg-suply-black text-suply-white font-sans font-semibold text-[13px] rounded-[10px] px-4 py-2.5 hover:bg-suply-black/85 transition-colors">
                          Pilot command
                        </button>
                      )}
                      <button onClick={() => copyLink(row)}
                        className="bg-suply-mint text-suply-black font-sans font-semibold text-[13px] rounded-[10px] px-4 py-2.5 hover:bg-suply-mint/80 transition-colors">
                        {copiedId === row.id ? "Copied ✓" : "Copy link"}
                      </button>
                      <a href={`/${row.slug}`} target="_blank" rel="noreferrer"
                        className="border border-suply-black/15 font-sans font-semibold text-[13px] rounded-[10px] px-4 py-2.5 hover:bg-suply-black/5 transition-colors">
                        Open
                      </a>
                      <button onClick={() => setEditing(row)}
                        className="border border-suply-black/15 font-sans font-semibold text-[13px] rounded-[10px] px-4 py-2.5 hover:bg-suply-black/5 transition-colors">
                        Edit
                      </button>
                      {isAdmin && (
                        <button onClick={() => remove(row)}
                          className="border border-red-200 text-red-500 font-sans font-semibold text-[13px] rounded-[10px] px-4 py-2.5 hover:bg-red-50 transition-colors">
                          Delete
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Cover image strip */}
                  {row.coverImageUrl && (
                    <div className="rounded-[10px] overflow-hidden h-[80px] mb-4">
                      <img src={row.coverImageUrl} alt="" className="w-full h-full object-cover object-center" />
                    </div>
                  )}

                  {/* Pilot meta chips */}
                  {row.deckType === "pilot" && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {row.focusMode && (
                        <span className="rounded-full border border-suply-black/10 px-3 py-1 font-sans text-[12px] text-suply-black/60 capitalize">
                          {row.focusMode} freight
                        </span>
                      )}
                      {row.deviceCount != null && (
                        <span className="rounded-full border border-suply-black/10 px-3 py-1 font-sans text-[12px] text-suply-black/60">
                          {row.deviceCount} devices
                        </span>
                      )}
                      <span className="rounded-full border border-suply-black/10 px-3 py-1 font-sans text-[12px] text-suply-black/60 uppercase">
                        {row.language}
                      </span>
                      {row.dhlTrackingNumber && (
                        <span className="rounded-full border border-suply-black/10 px-3 py-1 font-sans text-[12px] text-suply-black/60">
                          DHL: {row.dhlTrackingNumber}
                        </span>
                      )}
                    </div>
                  )}
                  {row.deckType === "proposal" && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {(row.commodity || row.industry) && (
                        <span className="rounded-full bg-suply-mint px-3 py-1 font-sans text-[12px] text-suply-black">
                          {commodityLabel(row.commodity, row.industry)}
                        </span>
                      )}
                      <span className="rounded-full border border-suply-black/10 px-3 py-1 font-sans text-[12px] text-suply-black/60">
                        {row.deviceCount ?? 5} devices
                      </span>
                      <span className="rounded-full border border-suply-black/10 px-3 py-1 font-sans text-[12px] text-suply-black/60 uppercase">
                        {row.language}
                      </span>
                      <span className={`rounded-full px-3 py-1 font-sans text-[12px] ${
                        row.pilotConfirmedAt
                          ? "bg-suply-mint text-suply-black"
                          : "border border-suply-black/10 text-suply-black/60"
                      }`}>
                        {row.pilotConfirmedAt ? `Pilot confirmed ${fmt(row.pilotConfirmedAt)}` : "Awaiting pilot confirmation"}
                      </span>
                      {row.pilotConfirmedAt && row.pilotConfirmationNotificationStatus === "failed" && (
                        <span className="rounded-full bg-red-50 px-3 py-1 font-sans text-[12px] text-red-600">
                          Notification needs attention
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-suply-black/10 pt-4">
                    <p className="font-sans text-[13px] text-suply-black/60">
                      <span className="font-display font-extrabold text-[18px] text-suply-black mr-1.5">{row.openCount}</span>opens
                    </p>
                    <p className="font-sans text-[13px] text-suply-black/60">Last opened: {fmt(row.lastOpenedAt)}</p>
                    <button onClick={() => toggleViews(row)}
                      className="font-sans text-[13px] font-semibold text-suply-black/70 hover:text-suply-black transition-colors ml-auto">
                      {expanded === row.id ? "Hide history" : "View history"}
                    </button>
                  </div>
                  {expanded === row.id && (
                    <div className="mt-4 rounded-[12px] bg-suply-black/5 p-4 max-h-[260px] overflow-y-auto">
                      {(views[row.id] ?? []).length === 0 ? (
                        <p className="font-sans text-[13px] text-suply-black/50">No opens yet.</p>
                      ) : (
                        <table className="w-full font-sans text-[13px]">
                          <tbody>
                            {(views[row.id] ?? []).map((v) => (
                              <tr key={v.id} className="border-b border-suply-black/5 last:border-0">
                                <td className="py-2 pr-4">{viewLine(v)}</td>
                                <td className="py-2 text-right text-suply-black/50 whitespace-nowrap">{v.ip ?? ""}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          ))}
        </div>

        {!selectedRow && !loading && !creating && (
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center pointer-events-none opacity-40">
            <LayoutTemplate className="mb-4 h-16 w-16 text-suply-black/40" />
            <p className="font-display text-[24px] uppercase font-bold text-suply-black/60">
              {rows.length === 0 ? "Create a presentation to begin" : "Select a presentation to begin"}
            </p>
          </div>
        )}
        </main>
      </div>

      <AnimatePresence>
        {emailDraft && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-suply-black/50 px-5 py-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget && !emailBusy) setEmailDraft(null);
            }}
          >
            <motion.form
              onSubmit={copyLaunchEmail}
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              className="w-full max-w-[580px] rounded-[18px] bg-suply-white p-6 sm:p-8 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-5 mb-2">
                <div>
                  <p className="font-display font-extrabold uppercase text-[24px] leading-none">Copy launch email</p>
                  <p className="mt-2 font-sans text-[14px] text-suply-black/55">
                    A ready-to-send pilot welcome email for {emailDraft.customerName ?? emailDraft.title}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEmailDraft(null)}
                  disabled={emailBusy}
                  className="shrink-0 font-sans text-[14px] text-suply-black/50 hover:text-suply-black disabled:opacity-40"
                >
                  Close
                </button>
              </div>

              <div className="mt-6 flex flex-col gap-4">
                <fieldset className="flex flex-col gap-1.5">
                  <legend className="font-sans text-[13px] text-suply-black/50">Email language</legend>
                  <div className="flex flex-wrap gap-2">
                    {([
                      ["en", "English"],
                      ["es", "Spanish (Latin America)"],
                    ] as const).map(([language, label]) => (
                      <button
                        key={language}
                        type="button"
                        aria-pressed={emailLanguage === language}
                        onClick={() => {
                          setEmailLanguage(language);
                          setEmailCopied(false);
                        }}
                        className={`rounded-[9px] px-3 py-2 font-sans text-[13px] font-semibold transition-colors ${
                          emailLanguage === language
                            ? "bg-suply-black text-suply-white"
                            : "border border-suply-black/15 text-suply-black/65 hover:border-suply-black/35"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <span className="font-sans text-[12px] text-suply-black/40">
                    {emailDraft.language === "es"
                      ? "Spanish is selected because this presentation was created in Spanish."
                      : "English is selected because this presentation was created in English."}
                  </span>
                </fieldset>
                <label className="flex flex-col gap-1.5">
                  <span className="font-sans text-[13px] text-suply-black/50">Recipient’s first name</span>
                  <input
                    className={input}
                    required
                    autoFocus
                    placeholder="e.g. María"
                    value={emailFirstName}
                    onChange={(e) => {
                      setEmailFirstName(e.target.value);
                      setEmailCopied(false);
                    }}
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-sans text-[13px] text-suply-black/50">DHL tracking number</span>
                  <input
                    className={input}
                    required
                    placeholder="Enter the DHL tracking number"
                    value={emailTrackingNumber}
                    onChange={(e) => {
                      setEmailTrackingNumber(e.target.value);
                      setEmailCopied(false);
                    }}
                  />
                  <span className="font-sans text-[12px] text-suply-black/40">
                    This is saved to the presentation and reused next time.
                  </span>
                </label>
              </div>

              <div className="mt-6 rounded-[12px] bg-suply-mint/35 px-4 py-3 font-sans text-[13px] text-suply-black/70">
                Includes the DHL tracking link, device count, presentation link, access code, and {emailDraft.accountManagerName ?? "Suply"} sign-off.
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={emailBusy || !emailFirstName.trim() || !emailTrackingNumber.trim()}
                  className="bg-suply-black text-suply-white font-sans font-semibold text-[14px] rounded-[10px] px-5 py-3 hover:bg-suply-black/85 transition-colors disabled:opacity-40"
                >
                  {emailBusy
                    ? "Saving…"
                    : emailCopied
                      ? "Email copied ✓"
                      : emailLanguage === "es"
                        ? "Save & copy Spanish email"
                        : "Save & copy English email"}
                </button>
                <button
                  type="button"
                  onClick={() => setEmailDraft(null)}
                  disabled={emailBusy}
                  className="font-sans text-[14px] font-semibold text-suply-black/60 hover:text-suply-black disabled:opacity-40"
                >
                  Cancel
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {pilotSource && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-suply-black/50 px-5 py-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget && !pilotBusy) setPilotSource(null);
            }}
          >
            <motion.form
              onSubmit={createPilotFromProposal}
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              className="w-full max-w-[580px] rounded-[18px] bg-suply-white p-6 sm:p-8 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-5">
                <div>
                  <p className="font-display font-extrabold uppercase text-[24px] leading-none">Create pilot deck</p>
                  <p className="mt-2 font-sans text-[14px] text-suply-black/55">
                    Turn {pilotSource.customerName ?? pilotSource.title} from a proposal into an agreed pilot.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPilotSource(null)}
                  disabled={pilotBusy}
                  className="shrink-0 font-sans text-[14px] text-suply-black/50 hover:text-suply-black disabled:opacity-40"
                >
                  Close
                </button>
              </div>

              <div className="mt-6 flex flex-col gap-5">
                <fieldset className="flex flex-col gap-2">
                  <legend className="font-sans text-[13px] text-suply-black/50">Pilot device family</legend>
                  <div className="grid grid-cols-2 gap-3">
                    {([
                      ["echo", "Echo", "Shipment intelligence for air or ocean freight"],
                      ["pulse", "Pulse", "Ocean freight visibility"],
                    ] as const).map(([family, label, description]) => (
                      <button
                        key={family}
                        type="button"
                        aria-pressed={pilotFamily === family}
                        onClick={() => {
                          setPilotFamily(family);
                          if (family === "pulse") setPilotShipmentMode("ocean");
                        }}
                        className={`rounded-[12px] border p-4 text-left transition-colors ${
                          pilotFamily === family
                            ? "border-suply-black bg-suply-black text-suply-white"
                            : "border-suply-black/15 hover:border-suply-black/40"
                        }`}
                      >
                        <span className="block font-display text-[18px] uppercase">{label}</span>
                        <span className={`mt-1 block font-sans text-[12px] ${pilotFamily === family ? "text-suply-white/65" : "text-suply-black/50"}`}>
                          {description}
                        </span>
                      </button>
                    ))}
                  </div>
                </fieldset>

                <div className="grid sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-sans text-[13px] text-suply-black/50">Freight type</span>
                    {pilotFamily === "pulse" ? (
                      <div className="rounded-[10px] border border-suply-black/10 bg-suply-black/5 px-4 py-2.5 font-sans text-[15px] text-suply-black/50">
                        Ocean freight (Pulse)
                      </div>
                    ) : (
                      <select className={selectCls} value={pilotShipmentMode}
                        onChange={(e) => setPilotShipmentMode(e.target.value as "air" | "ocean")}>
                        <option value="air">Air freight</option>
                        <option value="ocean">Ocean freight</option>
                      </select>
                    )}
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-sans text-[13px] text-suply-black/50">Starting device count</span>
                    <input
                      className={input}
                      type="number"
                      min="1"
                      max="9999"
                      value={pilotDeviceCount}
                      onChange={(e) => setPilotDeviceCount(e.target.value)}
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="font-sans text-[13px] text-suply-black/50">Internal pilot owner</span>
                  <input
                    className={input}
                    required
                    placeholder="e.g. Simon"
                    value={pilotOwner}
                    onChange={(e) => setPilotOwner(e.target.value)}
                  />
                </label>
              </div>

              <div className="mt-6 rounded-[12px] bg-suply-mint/35 px-4 py-3 font-sans text-[13px] leading-relaxed text-suply-black/70">
                The proposal link, access code, and viewing history stay unchanged. This creates a separate concise pilot deck and opens its setup workspace next.
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={pilotBusy || !pilotOwner.trim() || !pilotDeviceCount}
                  className="bg-suply-black text-suply-white font-sans font-semibold text-[14px] rounded-[10px] px-5 py-3 hover:bg-suply-black/85 transition-colors disabled:opacity-40"
                >
                  {pilotBusy ? "Creating…" : `Create ${pilotFamily === "echo" ? "Echo" : "Pulse"} pilot deck`}
                </button>
                <button
                  type="button"
                  onClick={() => setPilotSource(null)}
                  disabled={pilotBusy}
                  className="font-sans text-[14px] font-semibold text-suply-black/60 hover:text-suply-black disabled:opacity-40"
                >
                  Cancel
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {confirmationDetails && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-suply-black/50 px-5 py-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setConfirmationDetails(null);
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              className="w-full max-w-[580px] rounded-[18px] bg-suply-white p-6 sm:p-8 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-5">
                <div>
                  <p className="font-display font-extrabold uppercase text-[24px] leading-none">Pilot confirmed</p>
                  <p className="mt-2 font-sans text-[14px] text-suply-black/55">
                    Private delivery details for {confirmationDetails.row.customerName ?? confirmationDetails.row.title}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmationDetails(null)}
                  className="shrink-0 font-sans text-[14px] text-suply-black/50 hover:text-suply-black"
                >
                  Close
                </button>
              </div>
              {confirmationDetails.data ? (
                <dl className="mt-7 space-y-5 font-sans">
                  <div>
                    <dt className="text-[12px] font-semibold uppercase tracking-[0.12em] text-suply-black/45">Contact</dt>
                    <dd className="mt-1 text-[16px] text-suply-black">{confirmationDetails.data.contactName}</dd>
                  </div>
                  <div>
                    <dt className="text-[12px] font-semibold uppercase tracking-[0.12em] text-suply-black/45">Telephone</dt>
                    <dd className="mt-1 text-[16px] text-suply-black">{confirmationDetails.data.phone}</dd>
                  </div>
                  <div>
                    <dt className="text-[12px] font-semibold uppercase tracking-[0.12em] text-suply-black/45">Delivery address</dt>
                    <dd className="mt-1 whitespace-pre-wrap text-[16px] leading-relaxed text-suply-black">{confirmationDetails.data.deliveryAddress}</dd>
                  </div>
                  <div className="grid grid-cols-2 gap-4 border-t border-suply-black/10 pt-5 text-[13px] text-suply-black/60">
                    <p>Confirmed: {fmt(confirmationDetails.data.confirmedAt)}</p>
                    <p className="text-right">Notification: {confirmationDetails.data.notificationStatus}</p>
                  </div>
                </dl>
              ) : (
                <p className="mt-7 font-sans text-[14px] text-suply-black/55">Loading private delivery details…</p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
