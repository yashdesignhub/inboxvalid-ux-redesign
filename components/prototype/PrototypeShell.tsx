"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Activity,
  BookOpen,
  CheckCircle2,
  CreditCard,
  FileSpreadsheet,
  Globe,
  HelpCircle,
  KeyRound,
  Layers,
  LayoutDashboard,
  MailCheck,
  Menu,
  PlayCircle,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { buildInboxValidCsv, triggerCsvDownload } from "@/lib/csv-export";
import { STATUS_META } from "@/lib/inboxvalid-semantics";
import { createInitialJobs } from "@/lib/sample-jobs";
import { BulkJob, DecisionBucket, VerificationStatus } from "@/lib/inboxvalid-types";
import { EmailDetailDrawer } from "./EmailDetailDrawer";
import { ExportModal, ExportPreset } from "./ExportModal";
import { ProcessingSimulation } from "./ProcessingSimulation";
import { QuickVerifyModal } from "./QuickVerifyModal";
import { VerificationOverview } from "./VerificationOverview";
import { VerificationResults } from "./VerificationResults";

type ActiveScreen = "overview" | "results" | "history";

interface ToastMessage {
  id: number;
  title: string;
  description: string;
}

export function PrototypeShell() {
  const [jobs, setJobs] = useState<BulkJob[]>(() => createInitialJobs());
  const [activeJobId, setActiveJobId] = useState<string>("job_cm8x92k");
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>("overview");
  const [credits, setCredits] = useState<number>(48120);

  // Filters shared between Screen 1 -> Screen 2 navigation
  const [bucketFilter, setBucketFilter] = useState<DecisionBucket | "all">("all");
  const [statusFilter, setStatusFilter] = useState<VerificationStatus | "all">("all");

  // Selection state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());

  // Drawer state (Screen 3)
  const [inspectedRecordId, setInspectedRecordId] = useState<string | null>(null);
  const [drawerOrderedIds, setDrawerOrderedIds] = useState<string[]>([]);

  // Export modal (Screen 4)
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportPreset, setExportPreset] = useState<ExportPreset>("safe");

  // Processing & Quick Verify simulation state
  const [isSimulatingProcessing, setIsSimulatingProcessing] = useState(false);
  const [isBusyAction, setIsBusyAction] = useState(false);
  const [quickVerifyOpen, setQuickVerifyOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const activeJob = useMemo(
    () => jobs.find((j) => j.id === activeJobId) ?? jobs[0],
    [jobs, activeJobId]
  );

  const pushToast = (title: string, description: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, title, description }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const handleSelectJob = (jobId: string) => {
    setActiveJobId(jobId);
    setBucketFilter("all");
    setStatusFilter("all");
    setSelectedIds(new Set());
    setInspectedRecordId(null);
    setIsSimulatingProcessing(false);
    setActiveScreen("overview");
  };

  const handleNavigateResults = (filter: {
    bucket?: DecisionBucket | "all";
    status?: VerificationStatus | "all";
  }) => {
    setBucketFilter(filter.bucket ?? "all");
    setStatusFilter(filter.status ?? "all");
    setActiveScreen("results");
  };

  // Simulated Deep Check resolution (only resolves ~80% to valid/invalid; ~20% remain unresolved at 0 extra cr!)
  const runDeepCheckOnIds = (targetIds: string[]) => {
    if (targetIds.length === 0 || isBusyAction) return;
    setIsBusyAction(true);

    setTimeout(() => {
      let resolvedValid = 0;
      let resolvedInvalid = 0;
      let remainedCatchAll = 0;
      const targetSet = new Set(targetIds);
      const nowIso = new Date().toISOString();

      const updatedRecords = activeJob.records.map((r, idx) => {
        if (!targetSet.has(r.id) || r.status !== "catch_all") return r;
        const mod = idx % 5;
        if (mod === 0) {
          remainedCatchAll += 1;
          return r;
        }
        if (mod === 4) {
          resolvedInvalid += 1;
          return {
            ...r,
            status: "invalid" as const,
            sub_status: "mailbox_not_found" as const,
            trust_score: 7,
            risk_score: 93,
            deep_verified: true,
            verified_at: nowIso,
          };
        }
        resolvedValid += 1;
        return {
          ...r,
          status: "valid" as const,
          sub_status: "mailbox_confirmed" as const,
          trust_score: 94,
          risk_score: 6,
          deep_verified: true,
          verified_at: nowIso,
        };
      });

      const resolvedTotal = resolvedValid + resolvedInvalid;
      const cost = resolvedTotal * 3;
      const targetJobId = activeJob.id;

      setJobs((prevJobs) =>
        prevJobs.map((job) =>
          job.id === targetJobId
            ? {
                ...job,
                deep_check_enabled: true,
                credits_settled: job.credits_settled + cost,
                records: updatedRecords,
              }
            : job
        )
      );

      if (cost > 0) setCredits((c) => Math.max(0, c - cost));

      setIsBusyAction(false);
      pushToast(
        "Deep Check completed (Simulated)",
        `Resolved ${resolvedValid} valid and ${resolvedInvalid} invalid (${remainedCatchAll} stayed catch-all at 0 extra cr). Charged ${cost} credits.`
      );
    }, 450);
  };

  // Simulated Re-verify Unknowns
  const runReverifyOnIds = (targetIds: string[]) => {
    if (targetIds.length === 0 || isBusyAction) return;
    setIsBusyAction(true);

    setTimeout(() => {
      let resolvedValid = 0;
      let resolvedInvalid = 0;
      let remainedUnknown = 0;
      const targetSet = new Set(targetIds);
      const nowIso = new Date().toISOString();

      const updatedRecords = activeJob.records.map((r, idx) => {
        if (!targetSet.has(r.id) || r.status !== "unknown") return r;
        const mod = idx % 4;
        if (mod === 3) {
          remainedUnknown += 1;
          return r;
        }
        if (mod === 2) {
          resolvedInvalid += 1;
          return {
            ...r,
            status: "invalid" as const,
            sub_status: "mailbox_not_found" as const,
            trust_score: 6,
            risk_score: 94,
            verified_at: nowIso,
          };
        }
        resolvedValid += 1;
        return {
          ...r,
          status: "valid" as const,
          sub_status: "mailbox_exists" as const,
          trust_score: 91,
          risk_score: 9,
          verified_at: nowIso,
        };
      });

      const settledCount = resolvedValid + resolvedInvalid;
      const targetJobId = activeJob.id;

      setJobs((prevJobs) =>
        prevJobs.map((job) =>
          job.id === targetJobId
            ? {
                ...job,
                credits_settled: job.credits_settled + settledCount,
                credits_refunded: Math.max(0, job.credits_refunded - settledCount),
                records: updatedRecords,
              }
            : job
        )
      );

      if (settledCount > 0) setCredits((c) => Math.max(0, c - settledCount));

      setIsBusyAction(false);
      pushToast(
        "Unknowns re-verified (Simulated)",
        `${resolvedValid} became valid, ${resolvedInvalid} invalid, ${remainedUnknown} still unknown (0 cr). Charged ${settledCount} credits.`
      );
    }, 450);
  };

  const inspectedRecord = useMemo(
    () => activeJob.records.find((r) => r.id === inspectedRecordId) ?? null,
    [activeJob.records, inspectedRecordId]
  );

  const inspectedIndex = inspectedRecord ? drawerOrderedIds.indexOf(inspectedRecord.id) : -1;

  const filteredRecordsForExport = useMemo(() => {
    return activeJob.records.filter((r) => {
      if (bucketFilter !== "all" && STATUS_META[r.status].bucket !== bucketFilter) return false;
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      return true;
    });
  }, [activeJob.records, bucketFilter, statusFilter]);

  const selectedRecordsForExport = useMemo(
    () => activeJob.records.filter((r) => selectedIds.has(r.id)),
    [activeJob.records, selectedIds]
  );

  const handleOpenExportModal = (preset: ExportPreset) => {
    setExportPreset(preset);
    setExportModalOpen(true);
  };

  const sidebarLinkBase =
    "w-full flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium transition text-left";

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Prototype Scope Banner */}
      <div className="border-b border-slate-200 bg-slate-900 px-4 py-2 text-xs text-slate-200">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded bg-blue-600 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
              UX Prototype
            </span>
            <span>
              InboxValid Bulk Verification Redesign — simulated dataset using real InboxValid statuses, API schema &amp; credit rules.
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/inboxvalid-case-study"
              className="inline-flex items-center gap-1 font-medium text-blue-300 hover:text-white transition"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Read UX Case Study →
            </Link>
          </div>
        </div>
      </div>

      <div className="flex flex-1 min-w-0 mx-auto w-full max-w-7xl">
        {/* Desktop Sidebar matching InboxValid's real IA */}
        <aside className="hidden lg:flex w-60 shrink-0 flex-col border-r border-slate-200 bg-white px-3.5 py-5 justify-between">
          <div className="space-y-6">
            {/* Brand */}
            <Link href="/" className="flex items-center gap-2.5 px-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2563EB] text-white shadow-xs">
                <MailCheck className="h-4 w-4" />
              </span>
              <span className="text-sm font-semibold tracking-tight text-slate-900">
                InboxValid
              </span>
            </Link>

            <nav className="space-y-5" aria-label="Workspace navigation">
              <div>
                <div className="px-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Verify
                </div>
                <div className="space-y-0.5">
                  <button
                    type="button"
                    onClick={() => setActiveScreen("overview")}
                    className={`${sidebarLinkBase} ${
                      activeScreen === "overview"
                        ? "bg-slate-100 text-slate-900 font-semibold"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <LayoutDashboard className="h-3.5 w-3.5" />
                      Overview
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickVerifyOpen(true)}
                    className={`${sidebarLinkBase} text-slate-600 hover:bg-slate-50 hover:text-slate-900`}
                  >
                    <span className="flex items-center gap-2">
                      <Search className="h-3.5 w-3.5" />
                      Email Verification
                    </span>
                    <span className="text-[10px] text-slate-400">Live</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      pushToast(
                        "Outside Bulk Redesign Scope",
                        "Email Finder turns name + domain into verified emails (10–20 cr per find in InboxValid docs). Focus here is Bulk Email Verify."
                      )
                    }
                    className={`${sidebarLinkBase} text-slate-500 hover:bg-slate-50 hover:text-slate-700`}
                  >
                    <span className="flex items-center gap-2">
                      <Sparkles className="h-3.5 w-3.5" />
                      Email Finder
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      pushToast(
                        "Outside Bulk Redesign Scope",
                        "Domain Deliverability audits MX, SPF, DKIM, DMARC, PTR, DNSBL, MTA-STS, and BIMI (5 credits)."
                      )
                    }
                    className={`${sidebarLinkBase} text-slate-500 hover:bg-slate-50 hover:text-slate-700`}
                  >
                    <span className="flex items-center gap-2">
                      <Globe className="h-3.5 w-3.5" />
                      Deliverability
                    </span>
                  </button>
                </div>
              </div>

              <div>
                <div className="px-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Bulk
                </div>
                <div className="space-y-0.5">
                  <button
                    type="button"
                    onClick={() => setActiveScreen("results")}
                    className={`${sidebarLinkBase} ${
                      activeScreen === "results"
                        ? "bg-blue-50 text-[#2563EB] font-semibold"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <FileSpreadsheet className="h-3.5 w-3.5" />
                      Bulk Email Verify
                    </span>
                    <span className="rounded bg-blue-100 px-1.5 py-0.2 text-[10px] text-[#2563EB]">
                      Focus
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveScreen("history")}
                    className={`${sidebarLinkBase} ${
                      activeScreen === "history"
                        ? "bg-slate-100 text-slate-900 font-semibold"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Layers className="h-3.5 w-3.5" />
                      Bulk Job History
                    </span>
                    <span className="text-[10px] text-slate-400 tabular-nums">{jobs.length}</span>
                  </button>
                </div>
              </div>

              <div>
                <div className="px-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Account
                </div>
                <div className="space-y-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      pushToast(
                        "Activity & Credit Ledger",
                        `Available balance: ${credits.toLocaleString()} credits. Current job settled ${activeJob.credits_settled} credits and refunded ${activeJob.credits_refunded} unknown/blocked credits.`
                      )
                    }
                    className={`${sidebarLinkBase} text-slate-600 hover:bg-slate-50`}
                  >
                    <span className="flex items-center gap-2">
                      <Activity className="h-3.5 w-3.5" />
                      History &amp; Ledger
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      pushToast(
                        "API Endpoint Reference",
                        "GET /v1/jobs/{id}/export?status=valid exports clean CSVs programmatically."
                      )
                    }
                    className={`${sidebarLinkBase} text-slate-600 hover:bg-slate-50`}
                  >
                    <span className="flex items-center gap-2">
                      <KeyRound className="h-3.5 w-3.5" />
                      API
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      pushToast(
                        "Team & Billing",
                        "Credits roll over on Monthly plans; Credit Packs remain valid for 12 months."
                      )
                    }
                    className={`${sidebarLinkBase} text-slate-600 hover:bg-slate-50`}
                  >
                    <span className="flex items-center gap-2">
                      <CreditCard className="h-3.5 w-3.5" />
                      Billing
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      pushToast(
                        "Team Seats",
                        "Workspace supports shared bulk lists and credit pools across RevOps & SDR teams."
                      )
                    }
                    className={`${sidebarLinkBase} text-slate-600 hover:bg-slate-50`}
                  >
                    <span className="flex items-center gap-2">
                      <Users className="h-3.5 w-3.5" />
                      Team Members
                    </span>
                  </button>
                  <Link
                    href="/inboxvalid-case-study"
                    className={`${sidebarLinkBase} text-slate-600 hover:bg-slate-50`}
                  >
                    <span className="flex items-center gap-2">
                      <HelpCircle className="h-3.5 w-3.5" />
                      UX Case Study
                    </span>
                  </Link>
                </div>
              </div>
            </nav>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600">
            <div className="font-semibold text-slate-800">Available Credits</div>
            <div className="mt-0.5 text-base font-semibold text-slate-900 tabular-nums">
              {credits.toLocaleString()}
            </div>
            <div className="mt-1 text-[10px] text-slate-500">
              Updates live on Deep Check &amp; Re-verify actions
            </div>
          </div>
        </aside>

        {/* Main Content Column */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Top Workspace Header */}
          <header className="border-b border-slate-200 bg-white px-4 py-3.5 sm:px-6">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen((v) => !v)}
                    aria-label="Toggle workspace menu"
                    className="lg:hidden rounded-lg border border-slate-200 p-1.5 text-slate-700"
                  >
                    {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                  </button>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="text-base font-semibold tracking-tight text-slate-900">
                        Bulk Email Verification
                      </h1>
                      <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" />
                        Settled
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{activeJob.description}</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Switch between realistic bulk jobs */}
                <label className="sr-only" htmlFor="bulk-job-select">
                  Select bulk job
                </label>
                <select
                  id="bulk-job-select"
                  value={activeJob.id}
                  onChange={(e) => handleSelectJob(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-800 focus:border-[#2563EB] focus:outline-none"
                >
                  {jobs.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.filename} ({j.records.length})
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setIsSimulatingProcessing((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <PlayCircle className="h-3.5 w-3.5 text-[#2563EB]" />
                  {isSimulatingProcessing ? "Back to Results" : "Simulate Processing"}
                </button>

                <button
                  type="button"
                  onClick={() => setQuickVerifyOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Search className="h-3.5 w-3.5" />
                  Quick Verify
                </button>

                <div className="hidden sm:flex items-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800 tabular-nums">
                  {credits.toLocaleString()} Credits
                </div>
              </div>
            </div>

            {/* Mobile Nav Drawer */}
            {mobileMenuOpen && (
              <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3 lg:hidden">
                <button
                  type="button"
                  onClick={() => {
                    setActiveScreen("overview");
                    setMobileMenuOpen(false);
                  }}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium"
                >
                  Overview
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveScreen("results");
                    setMobileMenuOpen(false);
                  }}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium"
                >
                  Results &amp; Export
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveScreen("history");
                    setMobileMenuOpen(false);
                  }}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium"
                >
                  Job History
                </button>
                <Link
                  href="/inboxvalid-case-study"
                  className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white"
                >
                  UX Case Study
                </Link>
              </div>
            )}

            {/* Sub-Navigation Tabs between Screen 1, Screen 2, and Job History */}
            {!isSimulatingProcessing && (
              <div className="mt-4 flex items-center gap-1 border-b border-transparent">
                <button
                  type="button"
                  onClick={() => setActiveScreen("overview")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    activeScreen === "overview"
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  1. Verification Overview
                </button>
                <button
                  type="button"
                  onClick={() => setActiveScreen("results")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition tabular-nums ${
                    activeScreen === "results"
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  2. Results &amp; Actions ({activeJob.records.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveScreen("history")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    activeScreen === "history"
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  Bulk Lists ({jobs.length})
                </button>
              </div>
            )}
          </header>

          {/* Main View Canvas */}
          <main className="flex-1 min-w-0 p-4 sm:p-6">
            {isSimulatingProcessing ? (
              <ProcessingSimulation
                filename={activeJob.filename}
                totalRows={activeJob.records.length}
                onComplete={() => {
                  setIsSimulatingProcessing(false);
                  setActiveScreen("overview");
                  pushToast(
                    "Bulk job settled",
                    `${activeJob.filename} finished processing. Uncharged unknown/blocked credits refunded.`
                  );
                }}
                onCancel={() => setIsSimulatingProcessing(false)}
              />
            ) : activeScreen === "overview" ? (
              <VerificationOverview
                job={activeJob}
                onNavigateResults={handleNavigateResults}
                onOpenExportSafe={() => handleOpenExportModal("safe")}
                onOpenExportCustom={() => handleOpenExportModal("custom")}
                onRunDeepCheckAll={() => {
                  const ids = activeJob.records
                    .filter((r) => r.status === "catch_all" && !r.deep_verified)
                    .map((r) => r.id);
                  runDeepCheckOnIds(ids);
                }}
                onReverifyUnknowns={() => {
                  const ids = activeJob.records
                    .filter((r) => r.status === "unknown")
                    .map((r) => r.id);
                  runReverifyOnIds(ids);
                }}
                isBusy={isBusyAction}
              />
            ) : activeScreen === "results" ? (
              <VerificationResults
                records={activeJob.records}
                bucketFilter={bucketFilter}
                statusFilter={statusFilter}
                onBucketFilterChange={setBucketFilter}
                onStatusFilterChange={setStatusFilter}
                selectedIds={selectedIds}
                onSelectedIdsChange={setSelectedIds}
                onInspectRecord={(record, orderedList) => {
                  setDrawerOrderedIds(orderedList.map((r) => r.id));
                  setInspectedRecordId(record.id);
                }}
                onOpenExportModal={handleOpenExportModal}
                onRunDeepCheckForIds={runDeepCheckOnIds}
                onReverifyForIds={runReverifyOnIds}
                isBusy={isBusyAction}
              />
            ) : (
              <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="border-b border-slate-200 px-5 py-4">
                  <h2 className="text-sm font-semibold text-slate-900">Completed Bulk Jobs</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Select any bulk job to inspect its health overview, resolve catch-alls, or export segmented CSVs.
                  </p>
                </div>
                <div className="divide-y divide-slate-100">
                  {jobs.map((job) => {
                    const validCount = job.records.filter((r) => r.status === "valid").length;
                    const catchAllCount = job.records.filter((r) => r.status === "catch_all").length;
                    const validPct = ((validCount / job.records.length) * 100).toFixed(1);
                    const isActive = job.id === activeJob.id;
                    return (
                      <div
                        key={job.id}
                        className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between hover:bg-slate-50/80"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-sm font-semibold text-slate-900">
                              {job.filename}
                            </span>
                            {isActive && (
                              <span className="rounded bg-blue-50 border border-blue-200 px-2 py-0.5 text-[10px] font-medium text-[#2563EB]">
                                Active
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">{job.description}</p>
                          <div className="mt-1.5 flex flex-wrap gap-3 text-xs text-slate-600 tabular-nums">
                            <span>{job.records.length} verified</span>
                            <span className="text-emerald-700 font-medium">
                              {validCount} valid ({validPct}%)
                            </span>
                            <span className="text-amber-700">{catchAllCount} catch-all</span>
                            <span>{job.credits_settled} credits settled</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleSelectJob(job.id)}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            Open Overview
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              handleSelectJob(job.id);
                              setActiveScreen("results");
                            }}
                            className="rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                          >
                            View Results
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </main>
        </div>
      </div>

      {/* Screen 3: Contextual Email Details Drawer */}
      <EmailDetailDrawer
        record={inspectedRecord}
        onClose={() => setInspectedRecordId(null)}
        hasPrev={inspectedIndex > 0}
        hasNext={inspectedIndex >= 0 && inspectedIndex < drawerOrderedIds.length - 1}
        onPrev={() => {
          if (inspectedIndex > 0) setInspectedRecordId(drawerOrderedIds[inspectedIndex - 1]);
        }}
        onNext={() => {
          if (inspectedIndex >= 0 && inspectedIndex < drawerOrderedIds.length - 1) {
            setInspectedRecordId(drawerOrderedIds[inspectedIndex + 1]);
          }
        }}
        onDeepCheckRecord={(id) => runDeepCheckOnIds([id])}
        onReverifyRecord={(id) => runReverifyOnIds([id])}
        onExportSingle={(record) => {
          const csv = buildInboxValidCsv([record], {
            includeInboxValidColumns: true,
            includeIllustrativeMeta: false,
          });
          const filename = `${record.email.replace(/[^a-z0-9]/gi, "_")}.csv`;
          triggerCsvDownload(filename, csv);
          pushToast("Single record exported", `Downloaded ${filename}`);
        }}
        onCopyEmail={(email) => {
          navigator.clipboard?.writeText(email);
          pushToast("Copied to clipboard", email);
        }}
        isBusy={isBusyAction}
      />

      {/* Screen 4: Export CSV Modal */}
      {exportModalOpen && (
        <ExportModal
          open={exportModalOpen}
          initialPreset={exportPreset}
          job={activeJob}
          selectedRecords={selectedRecordsForExport}
          filteredRecords={filteredRecordsForExport}
          onClose={() => setExportModalOpen(false)}
          onExported={({ filename, count }) => {
            pushToast("CSV exported successfully", `Downloaded ${count} records to ${filename}`);
          }}
        />
      )}

      {/* Quick Verify Modal */}
      <QuickVerifyModal
        open={quickVerifyOpen}
        onClose={() => setQuickVerifyOpen(false)}
        onCreditUsed={(amount) => setCredits((c) => Math.max(0, c - amount))}
      />

      {/* Toast Stack */}
      <div
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
        aria-live="polite"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-900 px-4 py-3 text-white shadow-lg"
          >
            <div>
              <div className="text-xs font-semibold">{toast.title}</div>
              <div className="mt-0.5 text-[11px] text-slate-300 leading-relaxed">
                {toast.description}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              aria-label="Dismiss notification"
              className="text-slate-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
