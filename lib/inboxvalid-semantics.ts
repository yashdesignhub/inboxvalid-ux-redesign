import { DecisionBucket, EmailRecord, SubStatus, VerificationStatus } from "./inboxvalid-types";

export interface StatusMeta {
  status: VerificationStatus;
  label: string;
  bucket: DecisionBucket;
  bucketLabel: string;
  shortMeaning: string;
  recommendedAction: string;
  detailedExplanation: string;
  actionChecklist: string[];
  badgeClasses: string;
  dotColor: string;
  barColor: string;
  exportWarning: string | null;
}

export const STATUS_ORDER: VerificationStatus[] = [
  "valid",
  "catch_all",
  "risky",
  "invalid",
  "invalid_syntax",
  "disposable",
  "unknown",
  "blocked",
];

export const STATUS_META: Record<VerificationStatus, StatusMeta> = {
  valid: {
    status: "valid",
    label: "Valid",
    bucket: "safe",
    bucketLabel: "Safe to Send",
    shortMeaning: "Mailbox exists and accepts incoming mail",
    recommendedAction: "Include in primary campaign export",
    detailedExplanation:
      "InboxValid verified DNS/MX records and confirmed via live SMTP handshake (or native provider check) that this specific mailbox exists and accepts mail.",
    actionChecklist: [
      "Safe to include in primary outreach or CRM sync.",
      "Note: Verification confirms mailbox existence, not inbox placement or spam-filter behavior.",
    ],
    badgeClasses: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotColor: "bg-emerald-500",
    barColor: "bg-emerald-500",
    exportWarning: null,
  },
  catch_all: {
    status: "catch_all",
    label: "Catch-all",
    bucket: "review",
    bucketLabel: "Review / Resolvable",
    shortMeaning: "Domain accepts all addresses; mailbox unconfirmed",
    recommendedAction: "Run Deep Check (+3 cr if resolved) or isolate",
    detailedExplanation:
      "This domain's mail server is configured to accept incoming mail for every address, so standard SMTP checks cannot prove whether this specific inbox exists.",
    actionChecklist: [
      "Run Deep Check to resolve catch-all addresses on supported providers (+3 credits only when resolved to valid/invalid; 0 if unresolved).",
      "If left unresolved, hold out of high-volume cold campaigns or send only to opted-in contacts.",
    ],
    badgeClasses: "bg-amber-50 text-amber-800 border-amber-200",
    dotColor: "bg-amber-500",
    barColor: "bg-amber-400",
    exportWarning: "Unresolved catch-all addresses carry higher bounce risk in cold outreach.",
  },
  risky: {
    status: "risky",
    label: "Risky",
    bucket: "review",
    bucketLabel: "Review / Resolvable",
    shortMeaning: "Deliverable signal with role or trap risk flags",
    recommendedAction: "Review role/trap flags before sending",
    detailedExplanation:
      "The mailbox appears reachable, but InboxValid detected elevated risk attributes such as a shared role prefix (info@, sales@) or elevated spam-trap proximity.",
    actionChecklist: [
      "Check sub_status and flags below before including in cold sequences.",
      "Role accounts often route to shared team inboxes with higher complaint rates; spamtrap-risk rows should be suppressed.",
    ],
    badgeClasses: "bg-orange-50 text-orange-800 border-orange-200",
    dotColor: "bg-orange-500",
    barColor: "bg-orange-400",
    exportWarning: "Risky records include role accounts or spam-trap risk flags.",
  },
  invalid: {
    status: "invalid",
    label: "Invalid",
    bucket: "exclude",
    bucketLabel: "Exclude",
    shortMeaning: "Rejected by mail server or dead domain",
    recommendedAction: "Exclude from all sends immediately",
    detailedExplanation:
      "The receiving server rejected this address (mailbox not found), the domain lacks valid MX records, or it matches a blocklisted/misspelled domain.",
    actionChecklist: [
      "Exclude from campaigns and add to your CRM suppression list.",
      "Sending to invalid addresses causes hard bounces and degrades sender reputation.",
    ],
    badgeClasses: "bg-rose-50 text-rose-700 border-rose-200",
    dotColor: "bg-rose-500",
    barColor: "bg-rose-500",
    exportWarning: "Invalid addresses will hard bounce and damage sender reputation.",
  },
  invalid_syntax: {
    status: "invalid_syntax",
    label: "Invalid Syntax",
    bucket: "exclude",
    bucketLabel: "Exclude",
    shortMeaning: "Malformed email format",
    recommendedAction: "Fix typo in source CRM or exclude",
    detailedExplanation:
      "The address failed structural email syntax validation before a network check was needed (for example, missing @, invalid characters, or malformed domain).",
    actionChecklist: [
      "Exclude from campaigns.",
      "Optionally inspect for obvious data-entry typos in your source sheet.",
    ],
    badgeClasses: "bg-rose-50 text-rose-700 border-rose-200",
    dotColor: "bg-rose-400",
    barColor: "bg-rose-400",
    exportWarning: "Invalid syntax addresses cannot be delivered.",
  },
  disposable: {
    status: "disposable",
    label: "Disposable",
    bucket: "exclude",
    bucketLabel: "Exclude",
    shortMeaning: "Temporary or throwaway inbox domain",
    recommendedAction: "Exclude from campaigns and trials",
    detailedExplanation:
      "This address uses a temporary, self-destructing email provider (e.g., Mailinator-style domains) that typically expires quickly and yields zero long-term engagement.",
    actionChecklist: [
      "Exclude from outreach and marketing automation lists.",
      "Consider blocking disposable domains at form signup via InboxValid real-time API.",
    ],
    badgeClasses: "bg-red-50 text-red-700 border-red-200",
    dotColor: "bg-red-600",
    barColor: "bg-red-500",
    exportWarning: "Disposable addresses are temporary throwaway inboxes.",
  },
  unknown: {
    status: "unknown",
    label: "Unknown",
    bucket: "inconclusive",
    bucketLabel: "Inconclusive / Uncharged",
    shortMeaning: "Mail server timed out or greylisted; not charged",
    recommendedAction: "Re-verify later (0 credits charged)",
    detailedExplanation:
      "The recipient mail server did not give a definitive yes/no response (typically due to temporary greylisting, rate limits, or timeout). InboxValid never guesses and does not charge credits for unknown results.",
    actionChecklist: [
      "Keep separate from your send-ready export for now.",
      "Use 'Re-verify unknowns' after a short cooldown to retry when temporary server limits clear.",
    ],
    badgeClasses: "bg-slate-100 text-slate-700 border-slate-300",
    dotColor: "bg-slate-400",
    barColor: "bg-slate-400",
    exportWarning: "Unknown records have not been confirmed and may bounce.",
  },
  blocked: {
    status: "blocked",
    label: "Blocked",
    bucket: "inconclusive",
    bucketLabel: "Inconclusive / Uncharged",
    shortMeaning: "Protected by corporate security gateway; not charged",
    recommendedAction: "Handle separately; do not treat as invalid",
    detailedExplanation:
      "The domain sits behind an enterprise email security gateway (such as Proofpoint or Mimecast) that shields mailbox probing. InboxValid stops cleanly and does not charge a credit.",
    actionChecklist: [
      "Do not assume blocked means invalid—the mailbox may still be active.",
      "Trust Score 50 is a neutral placeholder; send only if you have direct opt-in or CRM confirmation.",
    ],
    badgeClasses: "bg-zinc-100 text-zinc-700 border-zinc-300",
    dotColor: "bg-zinc-500",
    barColor: "bg-zinc-500",
    exportWarning: "Blocked addresses could not be probed behind a security gateway.",
  },
};

export interface BucketMeta {
  bucket: DecisionBucket;
  title: string;
  subtitle: string;
  statuses: VerificationStatus[];
  accentBorder: string;
  accentBg: string;
  accentText: string;
}

export const DECISION_BUCKETS: BucketMeta[] = [
  {
    bucket: "safe",
    title: "Safe to Send",
    subtitle: "Confirmed mailboxes ready for export",
    statuses: ["valid"],
    accentBorder: "border-emerald-200",
    accentBg: "bg-emerald-50/70",
    accentText: "text-emerald-700",
  },
  {
    bucket: "review",
    title: "Needs Review / Deep Check",
    subtitle: "Catch-all domains & risky flags",
    statuses: ["catch_all", "risky"],
    accentBorder: "border-amber-200",
    accentBg: "bg-amber-50/70",
    accentText: "text-amber-800",
  },
  {
    bucket: "exclude",
    title: "Exclude from Sends",
    subtitle: "Invalid, syntax errors & disposables",
    statuses: ["invalid", "invalid_syntax", "disposable"],
    accentBorder: "border-rose-200",
    accentBg: "bg-rose-50/70",
    accentText: "text-rose-700",
  },
  {
    bucket: "inconclusive",
    title: "Inconclusive (0 Credits)",
    subtitle: "Greylisted unknowns & gateway-blocked",
    statuses: ["unknown", "blocked"],
    accentBorder: "border-slate-200",
    accentBg: "bg-slate-50",
    accentText: "text-slate-700",
  },
];

export const SUB_STATUS_LABELS: Record<SubStatus, string> = {
  mailbox_exists: "Mailbox exists",
  mailbox_confirmed: "Mailbox confirmed",
  mailbox_not_found: "Mailbox not found",
  mailbox_full: "Mailbox full",
  behind_gateway: "Behind security gateway",
  misspelled_domain: "Misspelled domain",
  spamtrap_risk: "Spam-trap risk",
  blocklisted_domain: "Blocklisted domain",
  greylisted: "Temporarily greylisted",
  timeout: "SMTP timeout",
  syntax_error: "Malformed syntax",
  disposable_domain: "Disposable provider",
  role_account: "Role-based address",
  accept_all: "Accept-all server",
};

export function getInlineRowGuidance(record: EmailRecord): string {
  if (record.status === "valid" && record.deep_verified) {
    return "Resolved via Deep Check · Safe to export";
  }
  if (record.status === "valid") {
    return "Mailbox confirmed · Safe to export";
  }
  if (record.status === "catch_all") {
    return "Accept-all domain · Run Deep Check";
  }
  if (record.status === "risky") {
    if (record.sub_status === "spamtrap_risk") {
      return "Spam-trap proximity · Suppress from cold sends";
    }
    if (record.is_role) {
      return "Role inbox · Review before outreach";
    }
    return "Elevated risk · Review details";
  }
  if (record.status === "invalid") {
    if (record.sub_status === "misspelled_domain") {
      return "Likely domain typo · Fix or exclude";
    }
    if (record.sub_status === "mailbox_full") {
      return "Mailbox full / bouncing · Exclude";
    }
    return "Mailbox rejected · Exclude from list";
  }
  if (record.status === "invalid_syntax") {
    return "Malformed syntax · Exclude";
  }
  if (record.status === "disposable") {
    return "Throwaway domain · Exclude";
  }
  if (record.status === "unknown") {
    return "Server timed out / greylisted · Re-verify";
  }
  return `Shielded (${record.mail_gateway ?? "Gateway"}) · Uncharged`;
}

export function getTrustScoreInterpretation(record: EmailRecord): {
  display: string;
  isNeutralPlaceholder: boolean;
  hint: string;
} {
  if (record.status === "unknown" || record.status === "blocked") {
    return {
      display: `${record.trust_score} (Neutral)`,
      isNeutralPlaceholder: true,
      hint: "Neutral placeholder (50) because the server did not return a definitive mailbox verdict—not a 50% delivery probability.",
    };
  }
  if (record.trust_score >= 80) {
    return {
      display: `${record.trust_score}/100`,
      isNeutralPlaceholder: false,
      hint: "High trust signal with clean provider and MX configuration.",
    };
  }
  if (record.trust_score >= 50) {
    return {
      display: `${record.trust_score}/100`,
      isNeutralPlaceholder: false,
      hint: "Moderate/uncertain signal (e.g., catch-all domain or role prefix).",
    };
  }
  return {
    display: `${record.trust_score}/100`,
    isNeutralPlaceholder: false,
    hint: "Low trust signal due to bounce, syntax, disposable, or trap risk.",
  };
}
