"use client";

import {
  AlertTriangle,
  ArrowRight,
  Ban,
  CheckCircle2,
  Download,
  HelpCircle,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { DECISION_BUCKETS, STATUS_META, STATUS_ORDER } from "@/lib/inboxvalid-semantics";
import { BulkJob, DecisionBucket, VerificationStatus } from "@/lib/inboxvalid-types";

interface VerificationOverviewProps {
  job: BulkJob;
  onNavigateResults: (filter: { bucket?: DecisionBucket | "all"; status?: VerificationStatus | "all" }) => void;
  onOpenExportSafe: () => void;
  onOpenExportCustom: () => void;
  onRunDeepCheckAll: () => void;
  onReverifyUnknowns: () => void;
  isBusy: boolean;
}

export function VerificationOverview({
  job,
  onNavigateResults,
  onOpenExportSafe,
  onOpenExportCustom,
  onRunDeepCheckAll,
  onReverifyUnknowns,
  isBusy,
}: VerificationOverviewProps) {
  const total = job.records.length;
  const counts: Record<VerificationStatus, number> = {
    valid: 0,
    catch_all: 0,
    risky: 0,
    invalid: 0,
    invalid_syntax: 0,
    disposable: 0,
    unknown: 0,
    blocked: 0,
  };

  for (const r of job.records) {
    counts[r.status] += 1;
  }

  const bucketCounts: Record<DecisionBucket, number> = {
    safe: counts.valid,
    review: counts.catch_all + counts.risky,
    exclude: counts.invalid + counts.invalid_syntax + counts.disposable,
    inconclusive: counts.unknown + counts.blocked,
  };

  const pct = (n: number) => (total === 0 ? "0.0" : ((n / total) * 100).toFixed(1));
  const validRate = total === 0 ? 0 : (counts.valid / total) * 100;
  const catchAllCount = counts.catch_all;
  const unknownCount = counts.unknown;
  const excludeCount = bucketCounts.exclude;

  // Honest list health assessment derived strictly from verification outcomes
  const healthAssessment =
    validRate >= 80
      ? {
          label: "Healthy — Ready to Export",
          tone: "border-emerald-200 bg-emerald-50/60 text-emerald-900",
          badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
          summary: `${pct(counts.valid)}% of records passed mailbox verification. Export Valid records directly and exclude the ${excludeCount} invalid/disposable addresses.`,
        }
      : catchAllCount > total * 0.15
      ? {
          label: "Needs Action — High Catch-All Share",
          tone: "border-amber-200 bg-amber-50/50 text-amber-950",
          badge: "bg-amber-100 text-amber-900 border-amber-200",
          summary: `${pct(counts.valid)}% are immediately safe to send, while ${catchAllCount} records (${pct(catchAllCount)}%) are catch-all domains that can be resolved with Deep Check before exporting.`,
        }
      : {
          label: "Review Recommended Before Sending",
          tone: "border-slate-200 bg-white text-slate-900",
          badge: "bg-slate-100 text-slate-800 border-slate-200",
          summary: `${counts.valid} records are verified valid. Review ${bucketCounts.review} catch-all/risky records and exclude ${excludeCount} invalid records before launching your campaign.`,
        };

  return (
    <div className="space-y-6">
      {/* Health Verdict + Segmented Distribution Bar */}
      <section className={`rounded-xl border p-5 ${healthAssessment.tone}`}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${healthAssessment.badge}`}>
                List Health Summary
              </span>
              <span className="text-xs text-slate-500 tabular-nums">
                {total.toLocaleString()} verified records · Job {job.id}
              </span>
            </div>
            <h2 className="text-lg font-semibold tracking-tight text-slate-900">
              {healthAssessment.label}
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">{healthAssessment.summary}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenExportSafe}
              disabled={counts.valid === 0}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-3.5 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              <Download className="h-4 w-4" />
              Export {counts.valid} Safe-to-Send
            </button>
            <button
              type="button"
              onClick={() => onNavigateResults({ bucket: "all" })}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Inspect All Results
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Interactive Proportional Distribution Bar */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <span>Outcome breakdown (click any segment to filter results)</span>
            <span className="tabular-nums font-medium text-slate-700">
              {counts.valid} valid / {total} total
            </span>
          </div>
          <div
            className="flex h-3 w-full overflow-hidden rounded-full bg-slate-200/80 border border-slate-200"
            role="group"
            aria-label="Verification status breakdown"
          >
            {STATUS_ORDER.map((status) => {
              const count = counts[status];
              if (count === 0) return null;
              const widthPct = (count / total) * 100;
              const meta = STATUS_META[status];
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => onNavigateResults({ status })}
                  style={{ width: `${widthPct}%` }}
                  title={`${meta.label}: ${count} (${pct(count)}%) — Click to view`}
                  className={`${meta.barColor} h-full transition-opacity hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white border-r border-white/40 last:border-r-0`}
                />
              );
            })}
          </div>

          <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5">
            {STATUS_ORDER.map((status) => {
              const count = counts[status];
              if (count === 0) return null;
              const meta = STATUS_META[status];
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => onNavigateResults({ status })}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-900 transition"
                >
                  <span className={`h-2 w-2 rounded-full ${meta.dotColor}`} />
                  <span className="font-medium text-slate-800">{meta.label}</span>
                  <span className="tabular-nums text-slate-500">
                    {count} ({pct(count)}%)
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4 Decision Bucket Cards */}
      <section aria-label="Decision categories">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            Decision Breakdown
          </h3>
          <span className="text-xs text-slate-500">
            Grouped from InboxValid&apos;s 8 verification statuses by recommended next action
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          {DECISION_BUCKETS.map((b) => {
            const count = bucketCounts[b.bucket];
            const Icon =
              b.bucket === "safe"
                ? CheckCircle2
                : b.bucket === "review"
                ? AlertTriangle
                : b.bucket === "exclude"
                ? Ban
                : HelpCircle;

            return (
              <div
                key={b.bucket}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${b.accentText}`}>
                      <Icon className="h-3.5 w-3.5" />
                      {b.title}
                    </span>
                    <span className="text-xs font-medium text-slate-500 tabular-nums">
                      {pct(count)}%
                    </span>
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
                      {count.toLocaleString()}
                    </span>
                    <span className="text-xs text-slate-500">emails</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{b.subtitle}</p>

                  {/* Sub-status breakdown inside bucket */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {b.statuses.map((st) => {
                      const c = counts[st];
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => onNavigateResults({ status: st })}
                          className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-700 hover:bg-slate-100 transition tabular-nums"
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${STATUS_META[st].dotColor}`} />
                          {STATUS_META[st].label}: {c}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigateResults({ bucket: b.bucket })}
                  className="mt-4 inline-flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition"
                >
                  <span>View {b.title.split(" ")[0]} records</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recommended Next Actions + Credit Settlement Transparency */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Recommended Next Actions */}
        <section className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Recommended Next Actions</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Follow these steps to recover resolvable leads and export a clean send list.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenExportCustom}
              className="text-xs font-medium text-[#2563EB] hover:text-blue-700 transition"
            >
              Custom Export Options
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {/* Action 1: Export Valid */}
            <div className="flex flex-col gap-3 py-3.5 first:pt-0 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    1. Export {counts.valid} verified valid emails
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Confirmed mailboxes ready for HubSpot, Apollo, or cold outreach. Verification does not guarantee inbox placement.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenExportSafe}
                disabled={counts.valid === 0}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-100 transition disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                Export Valid CSV
              </button>
            </div>

            {/* Action 2: Deep Check Catch-alls */}
            <div className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-lg border border-amber-200 bg-amber-50 p-2 text-amber-700">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    2. Resolve {catchAllCount} catch-all records with Deep Check
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Probes Google Workspace &amp; M365 catch-alls. <span className="font-medium text-slate-700">+3 credits only per resolved address</span> (0 extra if unresolved).
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onRunDeepCheckAll}
                disabled={catchAllCount === 0 || isBusy}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-100 transition disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {catchAllCount === 0
                  ? "No Catch-alls Left"
                  : isBusy
                  ? "Running..."
                  : `Run Deep Check (up to ${catchAllCount * 3} cr)`}
              </button>
            </div>

            {/* Action 3: Re-verify Unknowns */}
            <div className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-lg border border-slate-200 bg-slate-100 p-2 text-slate-700">
                  <RefreshCw className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    3. Re-verify {unknownCount} unknown records
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Unknowns were greylisted or timed out and cost <span className="font-medium text-slate-700">0 credits</span>. Retry now (1 credit only if resolved).
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onReverifyUnknowns}
                disabled={unknownCount === 0 || isBusy}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition disabled:opacity-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {unknownCount === 0 ? "No Unknowns Left" : "Re-verify Unknowns"}
              </button>
            </div>

            {/* Action 4: Review Risky & Blocked */}
            <div className="flex flex-col gap-3 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-lg border border-orange-200 bg-orange-50 p-2 text-orange-700">
                  <ShieldAlert className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    4. Review {counts.risky} risky &amp; {counts.blocked} gateway-blocked rows
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Inspect role accounts (`info@`), spam-trap flags, and Proofpoint/Mimecast-shielded domains before excluding or keeping.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigateResults({ status: counts.risky > 0 ? "risky" : "blocked" })}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
              >
                Review Flags
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* Credit Transparency Card */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Credit &amp; Pre-flight Ledger</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Transparent billing per InboxValid bulk job lifecycle.
            </p>

            <dl className="mt-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <dt className="text-slate-600">Rows in uploaded file</dt>
                <dd className="font-medium text-slate-900 tabular-nums">{job.total_submitted}</dd>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <dt className="text-slate-600">Auto-dropped (duplicates &amp; blanks)</dt>
                <dd className="font-medium text-slate-700 tabular-nums">
                  −{job.duplicates_removed + job.non_email_removed} (0 cr)
                </dd>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <dt className="text-slate-600">Credits held upfront</dt>
                <dd className="font-medium text-slate-900 tabular-nums">{job.credits_held}</dd>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <dt className="text-slate-600">Refunded (unknown + blocked)</dt>
                <dd className="font-medium text-emerald-700 tabular-nums">
                  +{counts.unknown + counts.blocked} refunded
                </dd>
              </div>
              <div className="flex items-center justify-between pt-1.5">
                <dt className="font-semibold text-slate-900">Net credits settled</dt>
                <dd className="text-sm font-semibold text-slate-900 tabular-nums">
                  {job.credits_settled} credits
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
            <span className="font-semibold text-slate-800">Honest verification scope:</span>{" "}
            InboxValid performs live DNS/MX and SMTP checks without sending mail. A <code className="font-mono">valid</code> verdict confirms mailbox acceptance, not inbox placement or spam-filter delivery.
          </div>
        </section>
      </div>
    </div>
  );
}
