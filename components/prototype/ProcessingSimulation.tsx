"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Pause, Play, XCircle } from "lucide-react";

interface ProcessingSimulationProps {
  filename: string;
  totalRows: number;
  onComplete: () => void;
  onCancel: () => void;
}

const STAGES = [
  { key: "upload", label: "Upload & Parse", desc: "Reading CSV columns & metaColumns" },
  { key: "count", label: "Preflight Dedup", desc: "Dropping duplicates & non-emails (0 cr)" },
  { key: "confirm", label: "Credit Hold", desc: "Holding worst-case credits upfront" },
  { key: "run", label: "Live SMTP & MX", desc: "Checking mailboxes without sending email" },
  { key: "settle", label: "Settle & Refund", desc: "Refunding unknown & blocked credits" },
];

export function ProcessingSimulation({
  filename,
  totalRows,
  onComplete,
  onCancel,
}: ProcessingSimulationProps) {
  const [progress, setProgress] = useState(14);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) return 100;
        return Math.min(100, prev + 8);
      });
    }, 240);
    return () => clearInterval(timer);
  }, [paused]);

  useEffect(() => {
    if (progress >= 100) {
      const done = setTimeout(() => {
        onComplete();
      }, 450);
      return () => clearTimeout(done);
    }
  }, [progress, onComplete]);

  const stageIndex =
    progress < 20 ? 0 : progress < 35 ? 1 : progress < 50 ? 2 : progress < 92 ? 3 : 4;
  const processedCount = Math.round((progress / 100) * totalRows);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-blue-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
              {progress >= 100 ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              ) : (
                <Loader2 className={`h-5 w-5 ${paused ? "" : "animate-spin"}`} />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-slate-900">
                  {progress >= 100
                    ? "Settling job & preparing overview..."
                    : paused
                    ? "Bulk Verification Paused"
                    : "Verifying Bulk List"}
                </h2>
                <span className="rounded bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-medium text-[#2563EB] tabular-nums">
                  {progress}%
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 font-mono">
                {filename} · {processedCount} / {totalRows} addresses processed
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              disabled={progress >= 100}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              {paused ? "Resume" : "Pause"}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
            >
              <XCircle className="h-3.5 w-3.5" />
              Exit Simulation
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-[#2563EB] transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* 5-Stage InboxValid Lifecycle */}
        <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-5">
          {STAGES.map((st, idx) => {
            const done = idx < stageIndex || progress >= 100;
            const current = idx === stageIndex && progress < 100;
            return (
              <div
                key={st.key}
                className={`rounded-lg border p-2.5 text-xs transition ${
                  done
                    ? "border-emerald-200 bg-emerald-50/50 text-emerald-900"
                    : current
                    ? "border-blue-300 bg-blue-50/60 text-blue-950"
                    : "border-slate-200 bg-slate-50/60 text-slate-500"
                }`}
              >
                <div className="font-semibold flex items-center justify-between">
                  <span>{st.label}</span>
                  {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                </div>
                <p className="mt-1 text-[11px] opacity-85">{st.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Skeleton Preview of Results Table Loading State */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="h-4 w-48 animate-pulse rounded bg-slate-200" />
          <div className="h-7 w-28 animate-pulse rounded-lg bg-slate-200" />
        </div>
        <div className="space-y-2.5 pt-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="grid grid-cols-5 gap-3 py-2 border-t border-slate-100">
              <div className="h-4 col-span-2 animate-pulse rounded bg-slate-100" />
              <div className="h-4 w-20 animate-pulse rounded bg-slate-100" />
              <div className="h-4 col-span-2 animate-pulse rounded bg-slate-100" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
