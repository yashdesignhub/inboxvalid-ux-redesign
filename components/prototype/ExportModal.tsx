"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Download, X } from "lucide-react";
import { buildInboxValidCsv, triggerCsvDownload } from "@/lib/csv-export";
import { STATUS_META, STATUS_ORDER } from "@/lib/inboxvalid-semantics";
import { BulkJob, EmailRecord, VerificationStatus } from "@/lib/inboxvalid-types";

export type ExportPreset = "safe" | "selection" | "filtered" | "suppression" | "custom";

interface ExportModalProps {
  open: boolean;
  initialPreset: ExportPreset;
  job: BulkJob;
  selectedRecords: EmailRecord[];
  filteredRecords: EmailRecord[];
  onClose: () => void;
  onExported: (summary: { filename: string; count: number; presetLabel: string }) => void;
}

export function ExportModal({
  open,
  initialPreset,
  job,
  selectedRecords,
  filteredRecords,
  onClose,
  onExported,
}: ExportModalProps) {
  const [preset, setPreset] = useState<ExportPreset>(initialPreset);
  const [customStatuses, setCustomStatuses] = useState<Set<VerificationStatus>>(() =>
    initialPreset === "suppression"
      ? new Set(["invalid", "invalid_syntax", "disposable"])
      : new Set(["valid"])
  );
  const [includeInboxValidColumns, setIncludeInboxValidColumns] = useState(true);
  const [includeIllustrativeMeta, setIncludeIllustrativeMeta] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const statusCounts = useMemo(() => {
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
    for (const r of job.records) counts[r.status] += 1;
    return counts;
  }, [job.records]);

  const recordsToExport = useMemo(() => {
    if (preset === "safe") {
      return job.records.filter((r) => r.status === "valid");
    }
    if (preset === "selection") {
      return selectedRecords;
    }
    if (preset === "filtered") {
      return filteredRecords;
    }
    if (preset === "suppression") {
      return job.records.filter(
        (r) => r.status === "invalid" || r.status === "invalid_syntax" || r.status === "disposable"
      );
    }
    return job.records.filter((r) => customStatuses.has(r.status));
  }, [preset, job.records, selectedRecords, filteredRecords, customStatuses]);

  const unsafeWarnings = useMemo(() => {
    const warnings = new Set<string>();
    for (const r of recordsToExport) {
      const w = STATUS_META[r.status].exportWarning;
      if (w) warnings.add(w);
    }
    return Array.from(warnings);
  }, [recordsToExport]);

  if (!open) return null;

  const toggleCustomStatus = (st: VerificationStatus) => {
    setPreset("custom");
    setCustomStatuses((prev) => {
      const next = new Set(prev);
      if (next.has(st)) next.delete(st);
      else next.add(st);
      return next;
    });
  };

  const handleDownload = () => {
    if (recordsToExport.length === 0) return;
    const baseName = job.filename.replace(/\.csv$/i, "");
    const suffix =
      preset === "safe"
        ? "valid_only"
        : preset === "selection"
        ? "selected"
        : preset === "filtered"
        ? "filtered"
        : preset === "suppression"
        ? "suppression"
        : "custom";
    const filename = `${baseName}_${suffix}.csv`;

    const csv = buildInboxValidCsv(recordsToExport, {
      includeInboxValidColumns,
      includeIllustrativeMeta,
    });
    triggerCsvDownload(filename, csv);
    onExported({
      filename,
      count: recordsToExport.length,
      presetLabel: suffix.replace("_", " "),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Export CSV">
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]" onClick={onClose} />

      <div className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Export Verification CSV</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Choose a segment and output columns matching InboxValid&apos;s export schema.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[75vh] overflow-y-auto px-5 py-4 space-y-5">
          {/* Scope Presets */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              1. Export Scope
            </label>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPreset("safe")}
                className={`rounded-xl border p-3 text-left transition ${
                  preset === "safe"
                    ? "border-[#2563EB] bg-blue-50/70 ring-1 ring-[#2563EB]"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold text-slate-900">
                  <span>Safe to Send (Valid only)</span>
                  <span className="tabular-nums text-emerald-700">{statusCounts.valid}</span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  Recommended for primary outbound &amp; newsletter imports.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPreset("suppression")}
                className={`rounded-xl border p-3 text-left transition ${
                  preset === "suppression"
                    ? "border-[#2563EB] bg-blue-50/70 ring-1 ring-[#2563EB]"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold text-slate-900">
                  <span>Suppression List (Exclude)</span>
                  <span className="tabular-nums text-rose-700">
                    {statusCounts.invalid + statusCounts.invalid_syntax + statusCounts.disposable}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  Invalid, syntax error &amp; disposable rows for CRM blocklists.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPreset("filtered")}
                className={`rounded-xl border p-3 text-left transition ${
                  preset === "filtered"
                    ? "border-[#2563EB] bg-blue-50/70 ring-1 ring-[#2563EB]"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold text-slate-900">
                  <span>Current Filtered View</span>
                  <span className="tabular-nums text-slate-700">{filteredRecords.length}</span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  Exports every record matching your active table filters.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPreset("selection")}
                disabled={selectedRecords.length === 0}
                className={`rounded-xl border p-3 text-left transition disabled:opacity-45 ${
                  preset === "selection"
                    ? "border-[#2563EB] bg-blue-50/70 ring-1 ring-[#2563EB]"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold text-slate-900">
                  <span>Selected Rows</span>
                  <span className="tabular-nums text-slate-700">{selectedRecords.length}</span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  {selectedRecords.length === 0
                    ? "Select rows in the Results table first."
                    : "Exports your exact checked selection."}
                </p>
              </button>
            </div>
          </div>

          {/* Custom Category Pickers */}
          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Or Pick Custom Categories
              </label>
              <button
                type="button"
                onClick={() => {
                  setPreset("custom");
                  setCustomStatuses(new Set(STATUS_ORDER));
                }}
                className="text-[11px] font-medium text-[#2563EB] hover:underline"
              >
                Select All Categories
              </button>
            </div>

            <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {STATUS_ORDER.map((st) => {
                const checked = preset === "custom" && customStatuses.has(st);
                const meta = STATUS_META[st];
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => toggleCustomStatus(st)}
                    className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs transition ${
                      checked
                        ? "border-[#2563EB] bg-blue-50 text-blue-900 font-medium"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotColor}`} />
                      <span className="truncate">{meta.label}</span>
                    </span>
                    <span className="ml-1 tabular-nums text-[11px] text-slate-500">
                      {statusCounts[st]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Columns */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              2. CSV Columns
            </label>
            <label className="flex items-start gap-2.5 rounded-lg border border-slate-200 p-2.5 text-xs cursor-pointer hover:bg-slate-50">
              <input
                type="checkbox"
                checked={includeInboxValidColumns}
                onChange={(e) => setIncludeInboxValidColumns(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#2563EB]"
              />
              <div>
                <div className="font-medium text-slate-900">
                  Include InboxValid verification columns
                </div>
                <div className="font-mono text-[11px] text-slate-500 mt-0.5">
                  domain, status, sub_status, risk_score, provider, is_catch_all, is_role, is_disposable, free, verified_at, trust_score, mail_gateway
                </div>
              </div>
            </label>

            <label className="flex items-start gap-2.5 rounded-lg border border-dashed border-slate-300 p-2.5 text-xs cursor-pointer hover:bg-slate-50">
              <input
                type="checkbox"
                checked={includeIllustrativeMeta}
                onChange={(e) => setIncludeIllustrativeMeta(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#2563EB]"
              />
              <div>
                <div className="flex items-center gap-2 font-medium text-slate-900">
                  <span>Include sample CSV passthrough columns</span>
                  <span className="rounded border border-slate-300 bg-slate-50 px-1.5 py-0.2 text-[10px] font-normal text-slate-600">
                    Illustrative
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Appends <code className="font-mono">lead_source</code> and <code className="font-mono">campaign_segment</code> (via <code className="font-mono">metaColumns</code>).
                </div>
              </div>
            </label>
          </div>

          {/* Send-safety guardrail */}
          {recordsToExport.length > 0 && unsafeWarnings.length > 0 ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950 flex items-start gap-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold">
                  Safety notice: This export includes non-valid statuses.
                </p>
                <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-amber-900">
                  {unsafeWarnings.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : recordsToExport.length > 0 ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Clean export: all <strong>{recordsToExport.length}</strong> records passed mailbox verification.
              </span>
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-3.5">
          <span className="text-xs text-slate-600 tabular-nums">
            Ready to export <strong className="text-slate-900">{recordsToExport.length}</strong> rows
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={recordsToExport.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-blue-700 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              Download CSV ({recordsToExport.length})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
