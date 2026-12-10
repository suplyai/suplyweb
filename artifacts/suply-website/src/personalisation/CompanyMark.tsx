import React from "react";

/** The company's favicon, or its initial when no usable icon was found. */
export function CompanyMark({
  favicon,
  initial,
  size = 28,
  tone = "light",
}: {
  favicon: string | null;
  initial: string;
  size?: number;
  tone?: "light" | "dark";
}) {
  const [broken, setBroken] = React.useState(false);
  React.useEffect(() => setBroken(false), [favicon]);
  const box = { width: size, height: size };
  if (favicon && !broken) {
    return (
      <span className="inline-flex items-center justify-center rounded-[7px] bg-suply-white overflow-hidden shrink-0" style={box}>
        <img
          src={favicon}
          alt=""
          width={size - 6}
          height={size - 6}
          className="object-contain"
          style={{ width: size - 6, height: size - 6 }}
          onError={() => setBroken(true)}
        />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center rounded-[7px] font-display shrink-0 ${
        tone === "light" ? "bg-suply-mint text-suply-black" : "bg-suply-black text-suply-white"
      }`}
      style={{ ...box, fontSize: Math.round(size * 0.55) }}
    >
      {initial}
    </span>
  );
}
