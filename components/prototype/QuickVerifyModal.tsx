"use client";

import { useEffect, useState } from "react";
import { MailCheck, Sparkles, X } from "lucide-react";
import { STATUS_META, getTrustScoreInterpretation } from "@/lib/inboxvalid-semantics";
import { EmailRecord } from "@/lib/inboxvalid-types";
import { StatusBadge } from "./StatusBadge";

interface QuickVerifyModalProps {
  open: boolean;
  onClose: () => void;
  onCreditUsed: (amount: number) => void;
}

const PRESETS = [
  "ada@lovelace.dev",
  "sales@acmecorp.com",
  "ceo@catchall-agency.net",
  "tmp4821@mailinator.com",
  "bounced@oldstartup.io",
];

function evaluateQuickEmail(raw: string, verifiedAt = "2026-12-04T09:14:00.000Z"): EmailRecord {
  const email = raw.trim().toLowerCase();
  const now = verifiedAt;
  const hasValidSyntax = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (!hasValidSyntax) {
    return {
      id: "qv_1",
      email,
      domain: email.split("@")[1] ?? "",
      status: "invalid_syntax",
      sub_status: "syntax_error",
      trust_score: 0,
      risk_score: 100,
      mx_found: false,
      mx_host: null,
      provider: null,
      is_role: false,
      is_disposable: false,
      is_catch_all: false,
      free: false,
      deep_verified: false,
      mail_gateway: null,
      trap_kind: null,
      trap_confidence: null,
      verified_at: now,
      illustrative_meta: { lead_source: "Quick Verify", campaign_segment: "Single Check" },
    };
  }

  const [local, domain] = email.split("@");
  if (domain.includes("mailinator") || domain.includes("temp-mail")) {
    return {
      id: "qv_1",
      email,
      domain,
      status: "disposable",
      sub_status: "disposable_domain",
      trust_score: 10,
      risk_score: 90,
      mx_found: true,
      mx_host: `mx.${domain}`,
      provider: "Custom SMTP",
      is_role: false,
      is_disposable: true,
      is_catch_all: false,
      free: false,
      deep_verified: false,
      mail_gateway: null,
      trap_kind: null,
      trap_confidence: null,
      verified_at: now,
      illustrative_meta: { lead_source: "Quick Verify", campaign_segment: "Single Check" },
    };
  }

  if (domain.includes("catchall") || local === "ceo") {
    return {
      id: "qv_1",
      email,
      domain,
      status: "catch_all",
      sub_status: "accept_all",
      trust_score: 61,
      risk_score: 39,
      mx_found: true,
      mx_host: `${domain.replace(".", "-")}.mail.protection.outlook.com`,
      provider: "Microsoft 365",
      is_role: false,
      is_disposable: false,
      is_catch_all: true,
      free: false,
      deep_verified: false,
      mail_gateway: null,
      trap_kind: null,
      trap_confidence: null,
      verified_at: now,
      illustrative_meta: { lead_source: "Quick Verify", campaign_segment: "Single Check" },
    };
  }

  if (["info", "sales", "support", "billing", "admin"].includes(local)) {
    return {
      id: "qv_1",
      email,
      domain,
      status: "risky",
      sub_status: "role_account",
      trust_score: 62,
      risk_score: 38,
      mx_found: true,
      mx_host: "aspmx.l.google.com",
      provider: "Google Workspace",
      is_role: true,
      is_disposable: false,
      is_catch_all: false,
      free: false,
      deep_verified: false,
      mail_gateway: null,
      trap_kind: null,
      trap_confidence: null,
      verified_at: now,
      illustrative_meta: { lead_source: "Quick Verify", campaign_segment: "Single Check" },
    };
  }

  if (domain.includes("oldstartup") || domain === "example.com" || local.includes("bounce")) {
    return {
      id: "qv_1",
      email,
      domain,
      status: "invalid",
      sub_status: "mailbox_not_found",
      trust_score: 4,
      risk_score: 96,
      mx_found: false,
      mx_host: null,
      provider: null,
      is_role: false,
      is_disposable: false,
      is_catch_all: false,
      free: false,
      deep_verified: false,
      mail_gateway: null,
      trap_kind: null,
      trap_confidence: null,
      verified_at: now,
      illustrative_meta: { lead_source: "Quick Verify", campaign_segment: "Single Check" },
    };
  }

  return {
    id: "qv_1",
    email,
    domain,
    status: "valid",
    sub_status: "mailbox_confirmed",
    trust_score: 96,
    risk_score: 4,
    mx_found: true,
    mx_host: "aspmx.l.google.com",
    provider: "Google Workspace",
    is_role: false,
    is_disposable: false,
    is_catch_all: false,
    free: domain === "gmail.com" || domain === "yahoo.com",
    deep_verified: false,
    mail_gateway: null,
    trap_kind: null,
    trap_confidence: null,
    verified_at: now,
    illustrative_meta: { lead_source: "Quick Verify", campaign_segment: "Single Check" },
  };
}

export function QuickVerifyModal({ open, onClose, onCreditUsed }: QuickVerifyModalProps) {
  const [input, setInput] = useState("ada@lovelace.dev");
  const [result, setResult] = useState<EmailRecord>(() => evaluateQuickEmail("ada@lovelace.dev"));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const runCheck = (addr: string) => {
    const trimmed = addr.trim();
    if (!trimmed) return;
    setInput(trimmed);
    const evaluated = evaluateQuickEmail(trimmed, new Date().toISOString());
    setResult(evaluated);
    if (evaluated.status !== "unknown" && evaluated.status !== "blocked") {
      onCreditUsed(1);
    }
  };

  const meta = STATUS_META[result.status];
  const trust = getTrustScoreInterpretation(result);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Quick Single Verify">
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]" onClick={onClose} />

      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <MailCheck className="h-4 w-4 text-[#2563EB]" />
            <h2 className="text-sm font-semibold text-slate-900">Quick Email Verification (Simulated)</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick verify"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runCheck(input);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter an email address to inspect..."
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-blue-700"
            >
              Verify (1 cr)
            </button>
          </form>

          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => runCheck(p)}
                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[11px] text-slate-600 hover:bg-slate-100"
              >
                {p}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <StatusBadge status={result.status} size="md" />
              <span className="font-mono text-xs font-semibold text-slate-800">
                Trust Score: {trust.display}
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-900">{meta.recommendedAction}</p>
            <p className="text-xs text-slate-600 leading-relaxed">{meta.detailedExplanation}</p>
            <div className="flex flex-wrap gap-3 pt-1 text-[11px] font-mono text-slate-500">
              <span>sub_status: {result.sub_status}</span>
              <span>provider: {result.provider ?? "null"}</span>
            </div>
          </div>

          {result.status === "catch_all" && !result.deep_verified && (
            <button
              type="button"
              onClick={() => {
                onCreditUsed(3);
                setResult((prev) => ({
                  ...prev,
                  status: "valid",
                  sub_status: "mailbox_confirmed",
                  trust_score: 94,
                  risk_score: 6,
                  deep_verified: true,
                }));
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900 hover:bg-amber-100"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Simulate Deep Check Resolution (+3 credits)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
