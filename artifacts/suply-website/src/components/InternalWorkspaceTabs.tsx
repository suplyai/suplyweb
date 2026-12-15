import React from "react";

type Workspace = "presentations" | "pilots" | "outbound" | "lookups" | "claims";

interface InternalWorkspaceTabsProps {
  active: Workspace;
  onNavigate: (path: string) => void;
}

const tabs: Array<{ id: Workspace; label: string; path: string }> = [
  { id: "presentations", label: "Presentations", path: "/admin/presentations" },
  { id: "pilots", label: "Pilot Command", path: "/admin/pilots" },
  { id: "outbound", label: "Outbound", path: "/admin/outbound" },
  { id: "lookups", label: "Lookups", path: "/admin/lookups" },
  { id: "claims", label: "Claims ROI", path: "/admin/claims" },
];

export default function InternalWorkspaceTabs({ active, onNavigate }: InternalWorkspaceTabsProps) {
  return (
    <nav
      aria-label="Internal workspace"
      className="inline-flex max-w-full items-center overflow-x-auto rounded-[10px] bg-suply-black/[0.06] p-1"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === active;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onNavigate(tab.path)}
            aria-current={isActive ? "page" : undefined}
            className={`shrink-0 whitespace-nowrap rounded-[7px] px-3 py-1.5 font-sans text-[12px] font-semibold transition-colors ${
              isActive
                ? "bg-suply-black text-suply-white shadow-sm"
                : "text-suply-black/55 hover:text-suply-black"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </nav>
  );
}