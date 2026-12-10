import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useAuth, useClerk } from "@clerk/react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, Plus, Check, Briefcase, Mail, Phone,
  MapPin, Globe, Edit2, ArrowRight, X, Trash2, 
  FileText, Send, Calendar, Box
} from "lucide-react";
import { format } from "date-fns";
import { useLocation } from "wouter";
import { commodities, commodityLabel, type CommodityCode } from "@workspace/api-zod";
import InternalWorkspaceTabs from "../../components/InternalWorkspaceTabs";

// ── Types ────────────────────────────────────────────────────────────────────

interface Contact {
  id: number;
  name: string;
  role: string | null;
  email: string | null;
  phone: string | null;
  isPrimary: boolean;
}

interface Activity {
  id: number;
  type: string;
  stage: string | null;
  note: string | null;
  actorEmail: string | null;
  occurredAt: string;
}

interface Presentation {
  id: number;
  slug: string;
  title: string;
  password?: string;
  language: string;
  accountManagerName: string | null;
  deviceCount: number | null;
  focusMode: string | null;
  dhlTrackingNumber: string | null;
}

const STAGES = ["agreed", "setup", "materials_ready", "email_sent", "live"] as const;
type PilotStage = typeof STAGES[number];

const STAGE_LABELS: Record<string, string> = {
  agreed: "Agreed",
  setup: "Setup",
  materials_ready: "Materials Ready",
  email_sent: "Email Sent",
  live: "Live"
};

interface Pilot {
  id: number;
  companyName: string;
  website: string | null;
  commodity: CommodityCode | null;
  industry: string | null;
  location: string | null;
  agreementDate: string | null;
  internalOwner: string | null;
  notes: string | null;
  currentStage: PilotStage;
  deviceFamily: "echo" | "pulse";
  shipmentMode: "air" | "ocean";
  deviceCount: number;
  accountManagerName: string | null;
  language: "en" | "es";
  dhlTrackingNumber: string | null;
  presentationId: number | null;
  presentation?: Presentation;
  contacts: Contact[];
  activities?: Activity[];
  welcomeEmailPreparedAt: string | null;
  welcomeEmailSentAt: string | null;
  createdAt: string;
}

// ── UI Components ────────────────────────────────────────────────────────────

const inputClass = "w-full bg-white border border-suply-black/10 rounded-[8px] px-3 py-2 text-[14px] font-sans text-suply-black outline-none focus:border-suply-black/40 transition-colors";
const labelClass = "block font-sans text-[12px] font-semibold text-suply-black/70 mb-1.5 uppercase tracking-wider";

function Button({ children, onClick, variant = "primary", className = "", type = "button", disabled = false, form, ...rest }: any) {
  const base = "inline-flex items-center justify-center rounded-[8px] font-sans font-semibold text-[13px] px-4 py-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-suply-black text-suply-mint hover:bg-suply-black/85",
    outline: "border border-suply-black/15 text-suply-black hover:bg-suply-black/5 bg-white",
    danger: "bg-red-500 text-white hover:bg-red-600",
  };
  return (
    <button type={type} onClick={onClick} className={`${base} ${variants[variant as keyof typeof variants]} ${className}`} disabled={disabled} form={form} {...rest}>
      {children}
    </button>
  );
}

const MintPanel = ({ title, action, children, className = "" }: any) => (
  <div className={`bg-suply-mint rounded-[16px] p-6 border border-suply-black/[0.04] shadow-sm flex flex-col ${className}`}>
    {(title || action) && (
      <div className="flex items-center justify-between mb-5 shrink-0">
        {title && <h3 className="font-display uppercase font-extrabold text-[20px] text-suply-black tracking-tight">{title}</h3>}
        {action && <div>{action}</div>}
      </div>
    )}
    <div className="flex-1 min-h-0">
      {children}
    </div>
  </div>
);

const ConfigItem = ({ label, value }: { label: string, value: any }) => (
  <div className="border-b border-suply-black/10 pb-2 mb-2">
    <div className="text-[11px] font-bold text-suply-black/50 uppercase tracking-wider mb-0.5">{label}</div>
    <div className="text-[14px] font-semibold text-suply-black">{value || "—"}</div>
  </div>
);

// ── Main Page ────────────────────────────────────────────────────────────────

export default function PilotsPage() {
  const { isLoaded: authLoaded, isSignedIn } = useAuth();
  const { signOut } = useClerk();
  const [, setLocation] = useLocation();
  
  const [accessState, setAccessState] = useState<"checking" | "allowed" | "denied" | "signedOut">("checking");
  const [member, setMember] = useState<any>(null);
  
  const [pilots, setPilots] = useState<Pilot[]>([]);
  const [presentations, setPresentations] = useState<Presentation[]>([]);
  const [selectedPilotId, setSelectedPilotId] = useState<number | null>(null);
  const [selectedPilot, setSelectedPilot] = useState<Pilot | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  
  const [search, setSearch] = useState("");
  
  const [creatingPilot, setCreatingPilot] = useState(false);
  const [editingPilot, setEditingPilot] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | "new" | null>(null);
  const [linkingPresentation, setLinkingPresentation] = useState(false);
  const [editingWelcomeEmail, setEditingWelcomeEmail] = useState(false);
  const [welcomeEmailBusy, setWelcomeEmailBusy] = useState(false);
  const [deletingPilot, setDeletingPilot] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const authedFetch = useCallback(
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

  const applyPilot = useCallback((pilot: Pilot) => {
    setSelectedPilot(pilot);
    setActivities(pilot.activities || []);
  }, []);

  const responseError = async (response: Response) => {
    const data = await response.json().catch(() => null);
    return typeof data?.error === "string" ? data.error : "Something went wrong. Please try again.";
  };

  useEffect(() => {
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
          setMember(data.member);
          setAccessState("allowed");
        } else if (res.status === 401) {
          setMember(null);
          setAccessState("signedOut");
        } else {
          setAccessState("denied");
        }
      } catch {
        if (!cancelled) setAccessState("denied");
      }
    })();
    return () => { cancelled = true; };
  }, [authLoaded, isSignedIn]);

  const loadPilots = useCallback(async () => {
    try {
      const res = await authedFetch("/api/internal/pilots");
      if (res.ok) {
        const data = await res.json();
        setPilots(data.pilots || []);
      }
    } catch(e) {}
  }, [authedFetch]);

  const loadPresentations = useCallback(async () => {
    try {
      const res = await authedFetch("/api/internal/presentations/options");
      if (res.ok) {
        const data = await res.json();
        setPresentations(data.presentations || []);
      }
    } catch(e) {}
  }, [authedFetch]);

  const loadPilot = useCallback(async (id: number) => {
    try {
      const res = await authedFetch(`/api/internal/pilots/${id}`);
      if (res.ok) {
        const data = await res.json();
        applyPilot(data.pilot);
      }
    } catch (e) {}
  }, [applyPilot, authedFetch]);

  useEffect(() => {
    if (accessState === "allowed") {
      loadPilots();
      loadPresentations();
    }
  }, [accessState, loadPilots, loadPresentations]);

  useEffect(() => {
    if (selectedPilotId) {
      loadPilot(selectedPilotId);
    } else {
      setSelectedPilot(null);
      setActivities([]);
    }
  }, [selectedPilotId, loadPilot]);

  const handleSavePilot = async (formData: any) => {
    setNotice(null);
    try {
      if (editingPilot && selectedPilot) {
        const res = await authedFetch(`/api/internal/pilots/${selectedPilot.id}`, {
          method: "PATCH",
          body: JSON.stringify(formData)
        });
        if (res.ok) {
          const data = await res.json();
          applyPilot(data.pilot);
          loadPilots();
          setEditingPilot(false);
        } else {
          setNotice(await responseError(res));
        }
      } else {
        const res = await authedFetch(`/api/internal/pilots`, {
          method: "POST",
          body: JSON.stringify(formData)
        });
        if (res.ok) {
          const data = await res.json();
          loadPilots();
          setSelectedPilotId(data.pilot.id);
          setCreatingPilot(false);
        } else {
          setNotice(await responseError(res));
        }
      }
    } catch {
      setNotice("Unable to save the pilot. Please check your connection and try again.");
    }
  };

  const handleSaveContact = async (formData: any) => {
    if (!selectedPilot) return;
    setNotice(null);
    try {
      const contactId = editingContact !== "new" ? editingContact?.id : null;
      const url = contactId 
        ? `/api/internal/pilots/${selectedPilot.id}/contacts/${contactId}`
        : `/api/internal/pilots/${selectedPilot.id}/contacts`;
      const res = await authedFetch(url, {
        method: contactId ? "PATCH" : "POST",
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        const data = await res.json();
        applyPilot(data.pilot);
        setEditingContact(null);
        } else {
          setNotice(await responseError(res));
      }
    } catch {
      setNotice("Unable to save the contact. Please check your connection and try again.");
    }
  };

  const handleDeleteContact = async (contactId: number) => {
    if (!selectedPilot) return;
    if (!window.confirm("Are you sure you want to remove this contact?")) return;
    setNotice(null);
    try {
      const res = await authedFetch(`/api/internal/pilots/${selectedPilot.id}/contacts/${contactId}`, {
        method: "DELETE"
      });
      if (res.ok) {
        const data = await res.json();
        applyPilot(data.pilot);
      } else {
        setNotice(await responseError(res));
      }
    } catch {
      setNotice("Unable to remove the contact. Please try again.");
    }
  };

  const handleDeletePilot = async () => {
    if (!selectedPilot || deletingPilot) return;
    const pilot = selectedPilot;
    const confirmed = window.confirm(
      `Delete ${pilot.companyName}'s pilot?\n\nThis permanently removes the pilot, its contacts, and its activity log. The linked presentation deck will stay available.`,
    );
    if (!confirmed) return;

    setDeletingPilot(true);
    setNotice(null);
    try {
      const res = await authedFetch(`/api/internal/pilots/${pilot.id}`, { method: "DELETE" });
      if (!res.ok) {
        setNotice(await responseError(res));
        return;
      }
      setSelectedPilotId(null);
      setSelectedPilot(null);
      setActivities([]);
      setEditingPilot(false);
      setNotice(`${pilot.companyName}'s pilot was deleted. Its presentation deck was kept.`);
      await loadPilots();
    } catch {
      setNotice("Unable to delete the pilot. Please try again.");
    } finally {
      setDeletingPilot(false);
    }
  };

  const handleAddNote = async (note: string) => {
    if (!selectedPilot) return;
    setNotice(null);
    try {
      const res = await authedFetch(`/api/internal/pilots/${selectedPilot.id}/notes`, {
        method: "POST",
        body: JSON.stringify({ note })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.activity) setActivities(prev => [data.activity, ...prev]);
      } else {
        setNotice(await responseError(res));
      }
    } catch {
      setNotice("Unable to add the note. Please try again.");
    }
  };

  const handleAdvanceStage = async (newStage: string) => {
    if (!selectedPilot) return;
    setNotice(null);
    try {
      const res = await authedFetch(`/api/internal/pilots/${selectedPilot.id}/complete-stage`, {
        method: "POST",
        body: JSON.stringify({ stage: newStage })
      });
      if (res.ok) {
        const data = await res.json();
        applyPilot(data.pilot);
        if (data.activity) setActivities(prev => [data.activity, ...prev]);
        loadPilots();
      } else {
        setNotice(await responseError(res));
      }
    } catch {
      setNotice("Unable to update the pilot stage. Please try again.");
    }
  };

  const handleLinkPresentation = async (presentationId: number) => {
    if (!selectedPilot) return;
    setNotice(null);
    try {
      const res = await authedFetch(`/api/internal/pilots/${selectedPilot.id}/presentation`, {
        method: "POST",
        body: JSON.stringify({ presentationId })
      });
      if (res.ok) {
        const data = await res.json();
        applyPilot(data.pilot);
        setLinkingPresentation(false);
        loadPilots();
        loadPresentations();
      } else {
        setNotice(await responseError(res));
      }
    } catch {
      setNotice("Unable to link the presentation. Please try again.");
    }
  };

  const handleCreatePresentation = async () => {
    if (!selectedPilot) return;
    setNotice(null);
    try {
      const res = await authedFetch(`/api/internal/pilots/${selectedPilot.id}/presentation`, {
        method: "POST",
        body: JSON.stringify({ create: true }),
      });
      if (res.ok) {
        const data = await res.json();
        applyPilot(data.pilot);
        setLinkingPresentation(false);
        loadPilots();
        loadPresentations();
      } else {
        setNotice(await responseError(res));
      }
    } catch {
      setNotice("Unable to create the presentation. Please try again.");
    }
  };

  const handleSaveWelcomeEmail = async (emailData: { language: "en" | "es"; dhlTrackingNumber: string; sentAt?: string }) => {
    if (!selectedPilot) return;
    setWelcomeEmailBusy(true);
    setNotice(null);
    try {
      const res = await authedFetch(`/api/internal/pilots/${selectedPilot.id}/welcome-email`, {
        method: "POST",
        body: JSON.stringify({
          language: emailData.language,
          dhlTrackingNumber: emailData.dhlTrackingNumber,
          sentAt: emailData.sentAt ? new Date(`${emailData.sentAt}T12:00:00`).toISOString() : null,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        applyPilot(data.pilot);
        setEditingWelcomeEmail(false);
        loadPilots();
      } else {
        setNotice(await responseError(res));
      }
    } catch {
      setNotice("Unable to save the welcome-email details. Please try again.");
    }
    setWelcomeEmailBusy(false);
  };

  if (!authLoaded || accessState === "checking") {
    return (
      <div className="fixed inset-0 bg-suply-black text-suply-white flex items-center justify-center px-6">
        <div className="w-full max-w-[440px]">
          <img src="/logo_white (1).png" alt="Suply" className="h-[28px] w-auto mb-10" />
          <p className="font-display text-[12px] tracking-[0.18em] uppercase text-suply-mint mb-4">Command Portal</p>
          <p className="font-sans text-[16px] text-suply-white/60">Verifying operations session…</p>
        </div>
      </div>
    );
  }

  if (accessState === "signedOut" || accessState === "denied") {
    return (
      <div className="fixed inset-0 bg-suply-black text-suply-white flex flex-col">
        <div className="px-6 lg:px-10 py-6">
          <a href="/"><img src="/logo_white (1).png" alt="Suply" className="h-[26px] w-auto" /></a>
        </div>
        <div className="flex-1 flex items-center justify-center px-6">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-[440px]">
            <span className="block font-display text-[12px] tracking-[0.18em] uppercase text-suply-mint mb-5">Command Portal</span>
            <h1 className="font-display font-extrabold uppercase leading-[1.02] text-[36px] mb-4">
              {accessState === "denied" ? "Access Not Approved" : "Suply Team Workspace"}
            </h1>
            <p className="font-sans text-[16px] leading-[1.6] text-suply-white/60 mb-8">
              {accessState === "denied" 
                ? "Your account has not been granted access to the internal pilot workspace. Ask an administrator to approve your verified work email." 
                : "Sign in with your approved work email to manage pilots."}
            </p>
            {accessState === "signedOut" ? (
              <button
                onClick={() => setLocation("/sign-in")}
                className="bg-suply-mint text-suply-black font-sans font-semibold text-[14px] rounded-[12px] px-7 py-3.5 hover:bg-suply-mint/85 transition-colors"
              >
                Sign in securely
              </button>
            ) : (
              <button
                onClick={() => signOut({ redirectUrl: import.meta.env.BASE_URL })}
                className="border border-suply-white/25 text-suply-white font-sans font-semibold text-[14px] rounded-[12px] px-6 py-3 hover:bg-suply-white/10 transition-colors"
              >
                Sign out
              </button>
            )}
          </motion.div>
        </div>
      </div>
    );
  }

  const filteredPilots = pilots.filter(p => 
    p.companyName.toLowerCase().includes(search.toLowerCase()) ||
    commodityLabel(p.commodity, p.industry).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="h-[100dvh] flex flex-col bg-suply-off-white text-suply-black overflow-hidden">
      {/* ── Top Navbar ──────────────────────────────────────────────────────── */}
      <header className="flex-shrink-0 min-h-16 px-6 py-3 border-b border-suply-black/10 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 bg-white z-20">
        <div className="flex items-center gap-4">
          <a href="/">
            <img src="/logo_white (1).png" alt="Suply" className="h-[20px] w-auto" style={{ filter: "invert(1)" }} />
          </a>
          <InternalWorkspaceTabs active="pilots" onNavigate={setLocation} />
        </div>
        <div className="flex items-center gap-4 sm:gap-6">
          <span className="hidden sm:block font-sans text-[13px] font-semibold text-suply-black/60">{member?.email}</span>
          <button onClick={() => signOut({ redirectUrl: import.meta.env.BASE_URL })} className="font-sans text-[13px] font-semibold text-suply-black hover:underline">
            Sign out
          </button>
        </div>
      </header>
      {notice && (
        <div className="mx-5 mt-4 rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-semibold text-red-800 flex items-center justify-between gap-4" role="alert" data-testid="status-pilot-error">
          <span>{notice}</span>
          <button onClick={() => setNotice(null)} className="underline shrink-0" data-testid="button-dismiss-pilot-error">Dismiss</button>
        </div>
      )}

      {/* ── Main Layout ─────────────────────────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* ── Sidebar ───────────────────────────────────────────────────────── */}
        <aside className="w-[360px] flex-shrink-0 bg-white border-r border-suply-black/10 flex flex-col z-10">
          <div className="p-5 border-b border-suply-black/5 flex items-center justify-between bg-suply-off-white/50">
            <h2 className="font-display text-[22px] font-bold uppercase tracking-tight">Active Pilots</h2>
            <button onClick={() => setCreatingPilot(true)} className="p-1.5 rounded-md hover:bg-suply-black/10 text-suply-black transition-colors" title="New Pilot">
              <Plus className="w-5 h-5" />
            </button>
          </div>
          <div className="p-4 border-b border-suply-black/5">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-suply-black/40" />
              <input 
                type="text"
                placeholder="Search pilots..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full bg-suply-off-white border border-transparent rounded-[10px] pl-10 pr-3 py-2.5 font-sans text-[14px] font-medium outline-none focus:border-suply-black/20 transition-colors placeholder:text-suply-black/40"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
            {filteredPilots.map(p => (
              <button
                key={p.id}
                onClick={() => setSelectedPilotId(p.id)}
                className={`w-full text-left p-4 rounded-[12px] transition-all border ${
                  selectedPilotId === p.id 
                    ? "bg-suply-mint border-suply-mint shadow-sm" 
                    : "bg-white border-transparent hover:border-suply-black/10 hover:bg-suply-black/[0.02]"
                }`}
              >
                <div className={`font-sans font-bold text-[15px] truncate mb-1 ${selectedPilotId === p.id ? "text-suply-black" : "text-suply-black"}`}>
                  {p.companyName}
                </div>
                <div className="flex items-center justify-between">
                  <span className={`text-[12px] font-semibold truncate ${selectedPilotId === p.id ? "text-suply-black/70" : "text-suply-black/50"}`}>
                    {commodityLabel(p.commodity, p.industry)}
                  </span>
                  <span className={`text-[10px] font-extrabold uppercase tracking-wider ${selectedPilotId === p.id ? "text-suply-black" : "text-suply-black/40"}`}>
                    {STAGE_LABELS[p.currentStage] || p.currentStage}
                  </span>
                </div>
              </button>
            ))}
            {filteredPilots.length === 0 && (
              <div className="text-center font-sans text-[13px] font-semibold text-suply-black/40 py-10">
                No pilots found.
              </div>
            )}
          </div>
        </aside>

        {/* ── Detail Workspace ──────────────────────────────────────────────── */}
        <main className="flex-1 overflow-y-auto bg-suply-off-white relative">
          {!selectedPilot ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none opacity-40">
              <Box className="w-16 h-16 mb-4 text-suply-black/40" />
              <p className="font-display text-[24px] uppercase font-bold text-suply-black/60">Select a pilot to begin</p>
            </div>
          ) : (
            <div className="min-h-full flex flex-col pb-12">
              {/* Detail Header */}
              <div className="flex-shrink-0 bg-white border-b border-suply-black/10 px-10 py-8 flex flex-col">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-5 mb-3">
                    <h1 className="font-display font-extrabold text-[42px] uppercase leading-none">{selectedPilot.companyName}</h1>
                    <span className="bg-suply-black text-suply-mint px-3 py-1.5 rounded-[8px] font-sans font-bold text-[11px] uppercase tracking-wider shadow-sm">
                      {STAGE_LABELS[selectedPilot.currentStage]}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Button variant="outline" onClick={() => setEditingPilot(true)} disabled={deletingPilot}>
                      <Edit2 className="w-4 h-4 mr-2"/> Edit Pilot
                    </Button>
                    {member?.role === "admin" && (
                      <Button variant="danger" onClick={handleDeletePilot} disabled={deletingPilot} data-testid="button-delete-pilot">
                        <Trash2 className="w-4 h-4 mr-2"/> {deletingPilot ? "Deleting..." : "Delete Pilot"}
                      </Button>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-8 font-sans text-[14px] font-medium text-suply-black/60 mt-1">
                  {(selectedPilot.commodity || selectedPilot.industry) && <span className="flex items-center gap-1.5"><Briefcase className="w-4 h-4"/> {commodityLabel(selectedPilot.commodity, selectedPilot.industry)}</span>}
                  {selectedPilot.location && <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4"/> {selectedPilot.location}</span>}
                  {selectedPilot.website && <span className="flex items-center gap-1.5"><Globe className="w-4 h-4"/> {selectedPilot.website}</span>}
                  {selectedPilot.agreementDate && <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4"/> {format(new Date(selectedPilot.agreementDate), 'MMM d, yyyy')}</span>}
                </div>
              </div>

              {/* Detail Body */}
              <div className="flex-1 p-10">
                <div className="max-w-[1400px] w-full mx-auto grid grid-cols-1 xl:grid-cols-3 gap-8">
                  
                  {/* Left Column (2/3) */}
                  <div className="xl:col-span-2 flex flex-col gap-8">
                    <MintPanel title="Configuration Parameters">
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-y-6 gap-x-8">
                        <ConfigItem label="Device Family" value={selectedPilot.deviceFamily} />
                        <ConfigItem label="Shipment Mode" value={selectedPilot.shipmentMode} />
                        <ConfigItem label="Device Count" value={selectedPilot.deviceCount} />
                        <ConfigItem label="Language" value={selectedPilot.language === 'en' ? 'English' : 'Spanish'} />
                        <ConfigItem label="Internal Owner" value={selectedPilot.internalOwner} />
                        <ConfigItem label="Account Manager" value={selectedPilot.accountManagerName} />
                        <ConfigItem label="DHL Tracking" value={selectedPilot.dhlTrackingNumber} />
                        <ConfigItem label="Created At" value={format(new Date(selectedPilot.createdAt), 'MMM d, yyyy')} />
                      </div>
                      {selectedPilot.notes && (
                        <div className="mt-6 pt-6 border-t border-suply-black/10">
                          <div className="text-[11px] font-bold text-suply-black/50 uppercase tracking-wider mb-1.5">Internal Notes</div>
                          <div className="text-[14px] font-medium text-suply-black whitespace-pre-wrap">{selectedPilot.notes}</div>
                        </div>
                      )}
                    </MintPanel>

                    <MintPanel title="Key Contacts" action={<Button variant="primary" onClick={() => setEditingContact("new")}><Plus className="w-4 h-4 mr-1.5"/> Add Contact</Button>}>
                      {selectedPilot.contacts?.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {selectedPilot.contacts.map(c => (
                            <div key={c.id} className="bg-white/60 border border-suply-black/5 rounded-[12px] p-5 flex flex-col">
                              <div className="flex items-start justify-between mb-4">
                                <div>
                                  <div className="font-sans font-bold text-[16px] flex items-center gap-2 text-suply-black">
                                    {c.name} 
                                    {c.isPrimary && <span className="text-[9px] bg-suply-black text-suply-mint px-2 py-0.5 rounded-[4px] uppercase tracking-widest leading-none">Primary</span>}
                                  </div>
                                  <div className="text-[13px] text-suply-black/60 font-semibold mt-1">{c.role || "No role"}</div>
                                </div>
                                <div className="flex gap-1.5">
                                  <button onClick={() => setEditingContact(c)} className="p-1.5 text-suply-black/40 hover:text-suply-black hover:bg-suply-black/5 rounded-md transition-colors"><Edit2 className="w-4 h-4"/></button>
                                  <button onClick={() => handleDeleteContact(c.id)} className="p-1.5 text-suply-black/40 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"><Trash2 className="w-4 h-4"/></button>
                                </div>
                              </div>
                              <div className="space-y-2 text-[13px] font-semibold text-suply-black/70">
                                {c.email && <div className="flex items-center gap-2"><Mail className="w-4 h-4 opacity-50"/> {c.email}</div>}
                                {c.phone && <div className="flex items-center gap-2"><Phone className="w-4 h-4 opacity-50"/> {c.phone}</div>}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-[14px] font-medium text-suply-black/50 py-4">No contacts defined for this pilot.</div>
                      )}
                    </MintPanel>

                    <MintPanel title="Onboarding Materials">
                      <div className="flex flex-col md:flex-row gap-6">
                        <div className="flex-1 bg-white/60 border border-suply-black/5 rounded-[12px] p-6">
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="font-sans text-[12px] font-bold text-suply-black/50 uppercase tracking-wider flex items-center gap-2">
                              <FileText className="w-4 h-4"/> Presentation Deck
                            </h4>
                            {selectedPilot.presentation && <button onClick={() => setLinkingPresentation(true)} className="text-[12px] font-bold text-suply-black/60 hover:text-suply-black underline">Change</button>}
                          </div>
                          {selectedPilot.presentation ? (
                            <div>
                              <div className="font-sans font-bold text-[16px] text-suply-black mb-1">{selectedPilot.presentation.title}</div>
                              <div className="text-[14px] font-semibold text-suply-black/60 mb-5">Access Code: <span className="font-mono text-suply-black bg-suply-black/5 px-2 py-1 rounded ml-1">{selectedPilot.presentation.password}</span></div>
                              <a href={`/${selectedPilot.presentation.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-[14px] font-bold text-suply-black hover:text-suply-black/70 transition-colors">
                                View Presentation <ArrowRight className="w-4 h-4"/>
                              </a>
                            </div>
                          ) : (
                            <div className="py-4">
                              <div className="text-[14px] text-suply-black/60 font-semibold mb-4">No presentation linked to this pilot.</div>
                              <Button variant="outline" onClick={() => setLinkingPresentation(true)}>Link Presentation</Button>
                            </div>
                          )}
                        </div>

                        <div className="flex-1 bg-white/60 border border-suply-black/5 rounded-[12px] p-6">
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="font-sans text-[12px] font-bold text-suply-black/50 uppercase tracking-wider flex items-center gap-2">
                              <Send className="w-4 h-4"/> Welcome Email
                            </h4>
                          </div>
                          <div className="py-2">
                            <div className="text-[14px] font-semibold text-suply-black/60 mb-5 leading-relaxed">
                              {selectedPilot.welcomeEmailSentAt 
                                ? `Sent on ${format(new Date(selectedPilot.welcomeEmailSentAt), 'MMMM d, yyyy')}` 
                                : selectedPilot.welcomeEmailPreparedAt 
                                  ? `Prepared on ${format(new Date(selectedPilot.welcomeEmailPreparedAt), 'MMMM d, yyyy')}`
                                  : 'Ready to prepare welcome email to primary contact.'}
                            </div>
                            <Button
                              onClick={() => setEditingWelcomeEmail(true)}
                              disabled={!selectedPilot.presentation || welcomeEmailBusy}
                              data-testid="button-open-welcome-email"
                            >
                              {selectedPilot.welcomeEmailSentAt ? "View Welcome Email" : selectedPilot.welcomeEmailPreparedAt ? "Update Welcome Email" : "Prepare Welcome Email"}
                            </Button>
                            {!selectedPilot.presentation && <div className="text-[12px] text-suply-black/40 mt-3 font-semibold">Link a presentation first.</div>}
                          </div>
                        </div>
                      </div>
                    </MintPanel>
                  </div>

                  {/* Right Column (1/3) */}
                  <div className="flex flex-col gap-8">
                    <MintPanel title="Pilot Stage">
                      <div className="flex flex-col relative before:absolute before:left-[11px] before:top-3 before:bottom-3 before:w-[2px] before:bg-suply-black/10">
                        {STAGES.map((s, i) => {
                          const isCompleted = STAGES.indexOf(selectedPilot.currentStage) > i;
                          const isCurrent = selectedPilot.currentStage === s;

                          return (
                            <div key={s} className="flex gap-4 mb-6 relative z-10 items-start">
                              <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border-2 transition-colors ${
                                isCompleted ? "bg-suply-black border-suply-black text-suply-mint" : 
                                isCurrent ? "bg-suply-mint border-suply-black text-suply-black shadow-sm" : 
                                "bg-suply-mint border-suply-black/20 text-transparent"
                              }`}>
                                {(isCompleted || isCurrent) && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                              </div>
                              <div className="pt-0.5 flex-1">
                                <div className={`font-sans text-[15px] font-extrabold ${
                                  isCompleted ? "text-suply-black/50" : 
                                  isCurrent ? "text-suply-black" : 
                                  "text-suply-black/30"
                                }`}>
                                  {STAGE_LABELS[s]}
                                </div>
                                {isCurrent && s !== "live" && (
                                  <div className="mt-3">
                                    <Button variant="outline" className="w-full text-[13px] py-1.5" onClick={() => handleAdvanceStage(STAGES[i+1])}>
                                      Mark Complete
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </MintPanel>

                    <MintPanel title="Activity Log" className="max-h-[600px] flex flex-col">
                      <div className="flex-1 overflow-y-auto pr-3 space-y-5 mb-5">
                        {activities?.length > 0 ? activities.map(a => {
                          const parsed = new Date(a.occurredAt);
                          const formatted = isNaN(parsed.getTime()) ? "Unknown" : format(parsed, 'MMM d, h:mm a');
                          return (
                            <div key={a.id} className="text-[13px] border-l-2 border-suply-black/20 pl-4 py-0.5">
                              <div className="font-bold text-suply-black text-[14px]">{a.actorEmail || 'System'}</div>
                              <div className="text-suply-black/80 mt-1 leading-relaxed font-medium">{a.note || a.type}</div>
                              <div className="text-[11px] font-bold uppercase tracking-wider text-suply-black/40 mt-1.5">{formatted}</div>
                            </div>
                          );
                        }) : (
                          <div className="text-[14px] font-semibold text-suply-black/50 py-2">No activities recorded.</div>
                        )}
                      </div>
                      <div className="pt-5 border-t border-suply-black/10 shrink-0 mt-auto">
                        <textarea 
                          placeholder="Add an internal note..." 
                          className="w-full bg-white/60 border border-suply-black/10 rounded-[10px] p-3 text-[14px] font-medium outline-none focus:border-suply-black/30 min-h-[80px] resize-none"
                          id="note-input"
                        />
                        <Button className="w-full mt-3" onClick={async () => {
                          const el = document.getElementById('note-input') as HTMLTextAreaElement;
                          if(el.value.trim()) {
                            await handleAddNote(el.value.trim());
                            el.value = '';
                          }
                        }}>Post Note</Button>
                      </div>
                    </MintPanel>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ── Modals ──────────────────────────────────────────────────────────── */}
      
      <AnimatePresence>
        {(creatingPilot || editingPilot) && (
          <PilotFormModal 
            initialData={editingPilot ? selectedPilot : null} 
            onClose={() => { setCreatingPilot(false); setEditingPilot(false); }}
            onSave={handleSavePilot} 
          />
        )}
        
        {editingContact && (
          <ContactFormModal 
            initialData={editingContact === "new" ? null : editingContact} 
            onClose={() => setEditingContact(null)}
            onSave={handleSaveContact} 
          />
        )}
        
        {linkingPresentation && selectedPilot && (
          <LinkPresentationModal 
            presentations={presentations}
            currentId={selectedPilot.presentation?.id}
            onClose={() => setLinkingPresentation(false)}
            onSave={handleLinkPresentation}
            onCreate={handleCreatePresentation}
          />
        )}

        {editingWelcomeEmail && selectedPilot && (
          <WelcomeEmailModal
            pilot={selectedPilot}
            busy={welcomeEmailBusy}
            onClose={() => setEditingWelcomeEmail(false)}
            onSave={handleSaveWelcomeEmail}
          />
        )}
      </AnimatePresence>

    </div>
  );
}

// ── Sub-components for Modals ────────────────────────────────────────────────

function PilotFormModal({ initialData, onClose, onSave }: any) {
  const [formData, setFormData] = useState(initialData || {
    companyName: "",
    website: "",
    commodity: "flowers",
    location: "",
    agreementDate: "",
    internalOwner: "",
    deviceFamily: "echo",
    shipmentMode: "air",
    deviceCount: 5,
    accountManagerName: "",
    language: "en",
    dhlTrackingNumber: "",
    notes: ""
  });
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setBusy(true);
    await onSave(formData);
    setBusy(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-suply-black/30 backdrop-blur-sm p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }} className="bg-white w-full max-w-[700px] rounded-[20px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-8 py-5 border-b border-suply-black/10 flex items-center justify-between bg-suply-off-white">
          <h2 className="font-display font-extrabold text-[28px] uppercase tracking-tight">{initialData ? "Edit Pilot" : "New Pilot"}</h2>
          <button onClick={onClose} className="p-2 hover:bg-suply-black/10 rounded-full transition-colors"><X className="w-5 h-5"/></button>
        </div>
        <div className="flex-1 overflow-y-auto p-8">
          <form id="pilot-form" onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-x-6 gap-y-5">
              <div>
                <label className={labelClass}>Company Name *</label>
                <input required value={formData.companyName} onChange={e => setFormData({...formData, companyName: e.target.value})} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Commodity</label>
                <select value={formData.commodity || "flowers"} onChange={e => setFormData({...formData, commodity: e.target.value as CommodityCode})} className={inputClass}>
                  {Object.entries(commodities).map(([code, definition]) => (
                    <option key={code} value={code}>{definition.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Website</label>
                <input value={formData.website || ""} onChange={e => setFormData({...formData, website: e.target.value})} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Location</label>
                <input value={formData.location || ""} onChange={e => setFormData({...formData, location: e.target.value})} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Agreement Date</label>
                <input type="date" value={formData.agreementDate ? formData.agreementDate.split('T')[0] : ""} onChange={e => setFormData({...formData, agreementDate: e.target.value})} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Internal Owner</label>
                <input value={formData.internalOwner || ""} onChange={e => setFormData({...formData, internalOwner: e.target.value})} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Account Manager</label>
                <input value={formData.accountManagerName || ""} onChange={e => setFormData({...formData, accountManagerName: e.target.value})} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>DHL Tracking Number</label>
                <input value={formData.dhlTrackingNumber || ""} onChange={e => setFormData({...formData, dhlTrackingNumber: e.target.value})} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Device Family</label>
                <select value={formData.deviceFamily} onChange={e => setFormData({...formData, deviceFamily: e.target.value as any})} className={inputClass}>
                  <option value="echo">Echo</option>
                  <option value="pulse">Pulse</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Shipment Mode</label>
                <select value={formData.shipmentMode} onChange={e => setFormData({...formData, shipmentMode: e.target.value as any})} className={inputClass}>
                  <option value="air">Air</option>
                  <option value="ocean">Ocean</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Device Count</label>
                <input type="number" min="1" value={formData.deviceCount} onChange={e => setFormData({...formData, deviceCount: parseInt(e.target.value, 10)})} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Language</label>
                <select value={formData.language} onChange={e => setFormData({...formData, language: e.target.value as any})} className={inputClass}>
                  <option value="en">English</option>
                  <option value="es">Spanish</option>
                </select>
              </div>
            </div>
            <div className="pt-2 border-t border-suply-black/10">
              <label className={labelClass}>Notes</label>
              <textarea value={formData.notes || ""} onChange={e => setFormData({...formData, notes: e.target.value})} className={`${inputClass} min-h-[100px] resize-y py-3`} placeholder="General configuration or pilot notes..." />
            </div>
          </form>
        </div>
        <div className="px-8 py-5 border-t border-suply-black/10 bg-suply-off-white flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button type="submit" form="pilot-form" disabled={busy}>{busy ? "Saving..." : "Save Pilot"}</Button>
        </div>
      </motion.div>
    </div>
  );
}

function ContactFormModal({ initialData, onClose, onSave }: any) {
  const [formData, setFormData] = useState(initialData || {
    name: "", role: "", email: "", phone: "", isPrimary: false
  });
  const [busy, setBusy] = useState(false);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-suply-black/30 backdrop-blur-sm p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }} className="bg-white w-full max-w-[440px] rounded-[20px] shadow-2xl overflow-hidden flex flex-col">
        <div className="px-8 py-5 border-b border-suply-black/10 bg-suply-off-white flex items-center justify-between">
          <h2 className="font-display font-extrabold text-[24px] uppercase tracking-tight">{initialData ? "Edit Contact" : "Add Contact"}</h2>
          <button type="button" onClick={onClose} className="p-2 hover:bg-suply-black/10 rounded-full transition-colors"><X className="w-5 h-5"/></button>
        </div>
        <form id="contact-form" onSubmit={async e => { e.preventDefault(); setBusy(true); await onSave(formData); setBusy(false); }} className="p-8 space-y-5">
          <div><label className={labelClass}>Name *</label><input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className={inputClass} /></div>
          <div><label className={labelClass}>Role</label><input value={formData.role || ""} onChange={e => setFormData({...formData, role: e.target.value})} className={inputClass} /></div>
          <div><label className={labelClass}>Email</label><input type="email" value={formData.email || ""} onChange={e => setFormData({...formData, email: e.target.value})} className={inputClass} /></div>
          <div><label className={labelClass}>Phone</label><input type="tel" value={formData.phone || ""} onChange={e => setFormData({...formData, phone: e.target.value})} className={inputClass} /></div>
          <div className="flex items-center gap-3 pt-3 border-t border-suply-black/10 mt-6">
            <input type="checkbox" id="isPrimary" checked={formData.isPrimary} onChange={e => setFormData({...formData, isPrimary: e.target.checked})} className="w-5 h-5 accent-suply-black" />
            <label htmlFor="isPrimary" className="font-sans text-[14px] font-bold text-suply-black">Set as Primary Contact</label>
          </div>
        </form>
        <div className="px-8 py-5 border-t border-suply-black/10 bg-suply-off-white flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button type="submit" form="contact-form" disabled={busy}>{busy ? "Saving..." : "Save Contact"}</Button>
        </div>
      </motion.div>
    </div>
  );
}

function LinkPresentationModal({ presentations, onClose, onSave, onCreate, currentId }: any) {
  const [selectedId, setSelectedId] = useState<number | "">(currentId || "");
  const [busy, setBusy] = useState(false);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-suply-black/30 backdrop-blur-sm p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }} className="bg-white w-full max-w-[480px] rounded-[20px] shadow-2xl overflow-hidden flex flex-col">
        <div className="px-8 py-5 border-b border-suply-black/10 bg-suply-off-white flex items-center justify-between">
          <h2 className="font-display font-extrabold text-[24px] uppercase tracking-tight">Link Presentation</h2>
          <button type="button" onClick={onClose} className="p-2 hover:bg-suply-black/10 rounded-full transition-colors"><X className="w-5 h-5"/></button>
        </div>
        <div className="p-8">
          <label className={labelClass}>Select a presentation</label>
          <select value={selectedId} onChange={e => setSelectedId(parseInt(e.target.value) || "")} className={`${inputClass} py-3`}>
            <option value="">-- Choose Presentation --</option>
            {presentations.map((p: any) => (
              <option key={p.id} value={p.id}>{p.title} (/{p.slug})</option>
            ))}
          </select>
          <p className="mt-4 text-[13px] font-medium leading-relaxed text-suply-black/55">
            A linked deck keeps its public URL, access code, and view history. Its shared pilot configuration is managed from this pilot record.
          </p>
        </div>
        <div className="px-8 py-5 border-t border-suply-black/10 bg-suply-off-white flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button type="button" variant="outline" onClick={async () => { setBusy(true); await onCreate(); setBusy(false); }} disabled={busy} data-testid="button-create-pilot-deck">Create deck</Button>
          <Button type="button" onClick={async () => { setBusy(true); await onSave(selectedId || null); setBusy(false); }} disabled={busy || !selectedId} data-testid="button-link-presentation">Link</Button>
        </div>
      </motion.div>
    </div>
  );
}

function WelcomeEmailModal({
  pilot,
  busy,
  onClose,
  onSave,
}: {
  pilot: Pilot;
  busy: boolean;
  onClose: () => void;
  onSave: (data: { language: "en" | "es"; dhlTrackingNumber: string; sentAt?: string }) => Promise<void>;
}) {
  const [language, setLanguage] = useState<"en" | "es">(pilot.language);
  const [dhlTrackingNumber, setDhlTrackingNumber] = useState(pilot.dhlTrackingNumber || "");
  const [sentAt, setSentAt] = useState(
    pilot.welcomeEmailSentAt ? pilot.welcomeEmailSentAt.slice(0, 10) : "",
  );
  const [copied, setCopied] = useState(false);
  const primaryContact = pilot.contacts.find((contact) => contact.isPrimary) ?? pilot.contacts[0];
  const es = language === "es";
  // Fallbacks in the email's own language: a Spanish draft must not read "Hola there".
  const contactName = primaryContact?.name?.split(" ")[0] || (es ? "" : "there");
  const presentationUrl = `${window.location.origin}/${pilot.presentation?.slug || ""}`;
  const accountManager = pilot.accountManagerName || pilot.internalOwner || (es ? "El equipo de Suply" : "the Suply team");
  const deviceCount = pilot.deviceCount || (es ? "" : "the agreed number of");
  const deviceLabel = pilot.deviceFamily === "pulse" ? "Pulse" : "Echo";
  const deviceWord = Number(pilot.deviceCount) === 1 ? "device" : "devices";
  const dispositivoWord = Number(pilot.deviceCount) === 1 ? "dispositivo" : "dispositivos";
  const trackingUrl = dhlTrackingNumber
    ? `https://www.dhl.com/global-en/home/tracking.html?tracking-id=${dhlTrackingNumber}`
    : "";

  const emailCopy = language === "es"
    ? `Asunto: Bienvenidos a su piloto con Suply\n\nHola${contactName ? ` ${contactName}` : ""},\n\nLe damos la bienvenida a Suply y gracias por acompañarnos en este piloto.\n\nEs posible que ya haya usado sensores anteriormente. Este piloto no se trata de recopilar más datos, sino de convertir los datos de sus embarques en información que ayude a su equipo a entender qué ocurrió, dónde ocurrió, por qué ocurrió y qué hacer después.\n\nNuestro objetivo es sencillo: ayudarle a identificar riesgos, reducir pérdidas, fortalecer reclamaciones y tomar mejores decisiones operativas en toda su cadena de suministro.\n\n${dhlTrackingNumber ? `Ya enviamos sus primeros ${deviceCount ? `${deviceCount} ` : ""}${deviceLabel} ${dispositivoWord} Suply por DHL.\n\nRastree su envío: ${trackingUrl}\nNúmero de rastreo DHL: ${dhlTrackingNumber}\n` : `Sus primeros ${deviceCount ? `${deviceCount} ` : ""}${deviceLabel} ${dispositivoWord} Suply están siendo preparados para el piloto. Agregue el número de rastreo DHL cuando esté disponible.\n`}\nPara que conozca mejor el piloto y lo que estamos construyendo, preparamos una breve presentación que cubre:\n\nCómo funcionará el piloto\nCómo Suply captura e interpreta los eventos de los embarques\nCómo la inteligencia de embarques puede respaldar a los equipos de operaciones, calidad y reclamaciones\nCómo se verá el éxito durante el piloto\n\nPresentación: ${presentationUrl}\nCódigo de acceso: ${pilot.presentation?.password || "—"}\n\nNos emociona mostrarle lo que es posible cuando los datos de los embarques se convierten en información accionable.\n\nSi tiene alguna pregunta, simplemente responda a este correo y con gusto le ayudaremos.\n\nSaludos cordiales,\n${accountManager}`
    : `Subject: Welcome to your Suply pilot\n\nHi ${contactName},\n\nWelcome to Suply, and thank you for partnering with us on this pilot.\n\nYou've likely used sensors before. This pilot isn't about collecting more data—it's about turning shipment data into intelligence that helps your team understand what happened, where it happened, why it happened, and what to do next.\n\nOur goal is simple: help you uncover risks, reduce losses, strengthen claims, and make better operational decisions across your supply chain.\n\n${dhlTrackingNumber ? `We've already shipped your first ${deviceCount} Suply ${deviceLabel} ${deviceWord} via DHL.\n\nTrack your shipment: ${trackingUrl}\nDHL tracking number: ${dhlTrackingNumber}\n` : `Your first ${deviceCount} Suply ${deviceLabel} ${deviceWord} are being prepared for the pilot. Add the DHL tracking number when it is available.\n`}\nTo give you a better understanding of the pilot and what we're building, we've prepared a short presentation covering:\n\nHow the pilot will run\nHow Suply captures and interprets shipment events\nHow shipment intelligence can support operations, quality, and claims teams\nWhat success looks like during the pilot\n\nPresentation: ${presentationUrl}\nAccess Code: ${pilot.presentation?.password || "—"}\n\nWe're excited to show you what's possible when shipment data becomes actionable intelligence.\n\nIf you have any questions, simply reply to this email and we'll be happy to help.\n\nBest regards,\n${accountManager}`;

  const copyEmail = async () => {
    await navigator.clipboard.writeText(emailCopy);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-suply-black/30 backdrop-blur-sm p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }} className="bg-white w-full max-w-[780px] rounded-[20px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-8 py-5 border-b border-suply-black/10 bg-suply-off-white flex items-center justify-between">
          <div>
            <p className="font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-suply-black/45 mb-1">Manual send workflow</p>
            <h2 className="font-display font-extrabold text-[28px] uppercase tracking-tight">Welcome Email</h2>
          </div>
          <button type="button" onClick={onClose} className="p-2 hover:bg-suply-black/10 rounded-full transition-colors" data-testid="button-close-welcome-email"><X className="w-5 h-5"/></button>
        </div>
        <div className="flex-1 overflow-y-auto p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Draft language</label>
              <select value={language} onChange={(event) => setLanguage(event.target.value as "en" | "es")} className={inputClass} data-testid="select-welcome-email-language">
                <option value="en">English</option>
                <option value="es">Español (LatAm)</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>DHL tracking (optional)</label>
              <input value={dhlTrackingNumber} onChange={(event) => setDhlTrackingNumber(event.target.value)} className={inputClass} placeholder="Add when available" data-testid="input-dhl-tracking" />
            </div>
            <div>
              <label className={labelClass}>Manual sent date</label>
              <input type="date" value={sentAt} onChange={(event) => setSentAt(event.target.value)} className={inputClass} data-testid="input-welcome-email-sent-date" />
            </div>
          </div>
          <div className="rounded-[14px] bg-suply-mint p-5 border border-suply-black/5">
            <p className="font-sans text-[13px] font-semibold text-suply-black/70 leading-relaxed">
              Suply will not send this email. Copy the prepared message into your mail client, then record the date only after it has been sent manually.
            </p>
          </div>
          <div>
            <label className={labelClass}>Ready-to-copy email</label>
            <textarea readOnly value={emailCopy} className={`${inputClass} min-h-[290px] resize-y leading-relaxed`} data-testid="text-welcome-email-draft" />
          </div>
        </div>
        <div className="px-8 py-5 border-t border-suply-black/10 bg-suply-off-white flex flex-wrap justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button type="button" variant="outline" onClick={copyEmail} data-testid="button-copy-welcome-email">{copied ? "Copied" : "Copy email"}</Button>
          <Button type="button" onClick={() => onSave({ language, dhlTrackingNumber })} disabled={busy} data-testid="button-save-welcome-email">{busy ? "Saving..." : "Save draft"}</Button>
          <Button type="button" onClick={() => onSave({ language, dhlTrackingNumber, sentAt })} disabled={busy || !sentAt} data-testid="button-record-welcome-email-sent">{busy ? "Saving..." : "Record sent"}</Button>
        </div>
      </motion.div>
    </div>
  );
}
