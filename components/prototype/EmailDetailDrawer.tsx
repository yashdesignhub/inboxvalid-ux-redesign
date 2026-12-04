"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  Download,
  Info,
  RefreshCw,
  Sparkles,
  X,
} from "lucide-react";
import {
  STATUS_META,
  SUB_STATUS_LABELS,
  getTrustScoreInterpretation,
} from "@/lib/inboxvalid-semantics";
import { EmailRecord } from "@/lib/inboxvalid-types";
import { StatusBadge } from "./StatusBadge";

interface EmailDetailDrawerProps {
  record: EmailRecord | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  hasPrev: boolean;
  hasNext: boolean;
  onDeepCheckRecord: (recordId: string) => void;
  onReverifyRecord: (recordId: string) => void;
  onExportSingle: (record: EmailRecord) => void;
  onCopyEmail: (email: string) => void;
  isBusy: boolean;
}

export function EmailDetailDrawer({
  record,
  onClose,
  onPrev,
  onNext,
  hasPrev,
  hasNext,
  onDeepCheckRecord,
  onReverifyRecord,
  onExportSingle,
  onCopyEmail,
  isBusy,
}: EmailDetailDrawerProps) {
  const [showRawJson, setShowRawJson] = useState(false);

  useEffect(() => {
    if (!record) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && hasPrev) onPrev();
      if (e.key === "ArrowRight" && hasNext) onNext();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [record, onClose, onPrev, onNext, hasPrev, hasNext]);

  if (!record) return null;

  const meta = STATUS_META[record.status];
  const trustInfo = getTrustScoreInterpretation(record);

  const apiPayload = {
    email: record.email,
    domain: record.domain,
    status: record.status,
    sub_status: record.sub_status,
    trust_score: record.trust_score,
    risk_score: record.risk_score,
    mx_found: record.mx_found,
    mx_host: record.mx_host,
    provider: record.provider,
    is_role: record.is_role,
    is_disposable: record.is_disposable,
    is_catch_all: record.is_catch_all,
    free: record.free,
    deep_verified: record.deep_verified,
    mail_gateway: record.mail_gateway,
    trap_kind: record.trap_kind,
    trap_confidence: record.trap_confidence,
    verified_at: record.verified_at,
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={`Details for ${record.email}`}>
      <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-[1px]" onClick={onClose} />

      <aside className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Record Inspection</span>
            <div className="flex items-center gap-1 ml-2">
              <button
                type="button"
                onClick={onPrev}
                disabled={!hasPrev}
                title="Previous record (Left Arrow)"
                className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onNext}
                disabled={!hasNext}
                title="Next record (Right Arrow)"
                className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {/* Email identity */}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={record.status} size="md" />
              {record.deep_verified && (
                <span className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                  <Sparkles className="h-3 w-3" />
                  Deep Verified
                </span>
              )}
              {record.mail_gateway && (
                <span className="inline-flex items-center rounded-md border border-zinc-300 bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700">
                  Gateway: {record.mail_gateway}
                </span>
              )}
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-2">
              <h2 className="font-mono text-base font-semibold text-slate-900 break-all">
                {record.email}
              </h2>
              <button
                type="button"
                onClick={() => onCopyEmail(record.email)}
                className="shrink-0 inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                <Copy className="h-3 w-3" />
                Copy
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Domain: <span className="font-mono text-slate-700">{record.domain}</span> · Reason:{" "}
              <span className="font-medium text-slate-700">
                {SUB_STATUS_LABELS[record.sub_status]}
              </span>
            </p>
          </div>

          {/* Plain-Language Meaning & Recommended Action */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                What This Means &amp; Next Action
              </h3>
              <span className="text-xs font-medium text-slate-700">{meta.bucketLabel}</span>
            </div>
            <p className="text-sm font-medium text-slate-900">{meta.recommendedAction}</p>
            <p className="text-xs leading-relaxed text-slate-600">{meta.detailedExplanation}</p>
            <ul className="space-y-1 pt-1">
              {meta.actionChecklist.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Trust Score Interpretation */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900">InboxValid Trust Score</span>
              <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {trustInfo.display}
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full ${
                  trustInfo.isNeutralPlaceholder
                    ? "bg-slate-400"
                    : record.trust_score >= 80
                    ? "bg-emerald-500"
                    : record.trust_score >= 50
                    ? "bg-amber-400"
                    : "bg-rose-500"
                }`}
                style={{ width: `${record.trust_score}%` }}
              />
            </div>
            <p className="mt-2 flex items-start gap-1.5 text-xs text-slate-600">
              <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-slate-400" />
              <span>{trustInfo.hint}</span>
            </p>
          </div>

          {/* Technical Findings (Verified InboxValid API Fields) */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Technical Verification Signals
              </h3>
              <span className="text-[11px] text-slate-400">InboxValid API fields</span>
            </div>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
              <div>
                <dt className="text-slate-500">status / sub_status</dt>
                <dd className="font-mono text-slate-900 mt-0.5">
                  {record.status} / {record.sub_status}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">provider</dt>
                <dd className="text-slate-900 mt-0.5">{record.provider ?? "—"}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-slate-500">mx_found / mx_host</dt>
                <dd className="font-mono text-slate-900 mt-0.5 break-all">
                  {record.mx_found ? `true · ${record.mx_host}` : "false · No MX record"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">is_catch_all</dt>
                <dd className="font-mono text-slate-900 mt-0.5">{String(record.is_catch_all)}</dd>
              </div>
              <div>
                <dt className="text-slate-500">is_role</dt>
                <dd className="font-mono text-slate-900 mt-0.5">{String(record.is_role)}</dd>
              </div>
              <div>
                <dt className="text-slate-500">is_disposable</dt>
                <dd className="font-mono text-slate-900 mt-0.5">{String(record.is_disposable)}</dd>
              </div>
              <div>
                <dt className="text-slate-500">free provider</dt>
                <dd className="font-mono text-slate-900 mt-0.5">{String(record.free)}</dd>
              </div>
              <div>
                <dt className="text-slate-500">deep_verified</dt>
                <dd className="font-mono text-slate-900 mt-0.5">{String(record.deep_verified)}</dd>
              </div>
              <div>
                <dt className="text-slate-500">mail_gateway</dt>
                <dd className="font-mono text-slate-900 mt-0.5">{record.mail_gateway ?? "null"}</dd>
              </div>
              {record.trap_kind && (
                <div className="col-span-2 rounded-md border border-orange-200 bg-orange-50 px-2.5 py-2">
                  <dt className="text-orange-800 font-medium">trap_kind / trap_confidence</dt>
                  <dd className="font-mono text-orange-900 mt-0.5">
                    {record.trap_kind} ({record.trap_confidence?.toFixed(2)})
                  </dd>
                </div>
              )}
              <div className="col-span-2">
                <dt className="text-slate-500">verified_at</dt>
                <dd className="font-mono text-slate-700 mt-0.5">{record.verified_at}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => setShowRawJson((prev) => !prev)}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] hover:text-blue-700"
            >
              <Code2 className="h-3.5 w-3.5" />
              {showRawJson ? "Hide Raw API Payload" : "View Raw API Payload (JSON)"}
            </button>

            {showRawJson && (
              <pre className="mt-2.5 overflow-x-auto rounded-lg bg-slate-950 p-3 font-mono text-[11px] leading-relaxed text-slate-100">
                {JSON.stringify(apiPayload, null, 2)}
              </pre>
            )}
          </div>

          {/* Clearly Labelled Illustrative CSV Metadata */}
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold text-slate-700">Uploaded CSV Context</h3>
              <span className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                Illustrative passthrough metadata
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mb-2.5">
              Preserved via InboxValid <code className="font-mono">metaColumns</code> passthrough (sample fields for prototype clarity).
            </p>
            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-slate-500">Lead Source</dt>
                <dd className="font-medium text-slate-800 mt-0.5">
                  {record.illustrative_meta.lead_source}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Campaign Segment</dt>
                <dd className="font-medium text-slate-800 mt-0.5">
                  {record.illustrative_meta.campaign_segment}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Drawer Footer Actions */}
        <div className="border-t border-slate-200 bg-slate-50 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {record.status === "catch_all" && !record.deep_verified && (
              <button
                type="button"
                onClick={() => onDeepCheckRecord(record.id)}
                disabled={isBusy}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-700 transition disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Run Deep Check (+3 cr)
              </button>
            )}
            {record.status === "unknown" && (
              <button
                type="button"
                onClick={() => onReverifyRecord(record.id)}
                disabled={isBusy}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 transition disabled:opacity-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Re-verify Now
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => onExportSingle(record)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
          >
            <Download className="h-3.5 w-3.5" />
            Export Row CSV
          </button>
        </div>
      </aside>
    </div>
  );
}
