export type VerificationStatus =
  | "valid"
  | "invalid"
  | "invalid_syntax"
  | "catch_all"
  | "risky"
  | "disposable"
  | "unknown"
  | "blocked";

export type SubStatus =
  | "mailbox_exists"
  | "mailbox_confirmed"
  | "mailbox_not_found"
  | "mailbox_full"
  | "behind_gateway"
  | "misspelled_domain"
  | "spamtrap_risk"
  | "blocklisted_domain"
  | "greylisted"
  | "timeout"
  | "syntax_error"
  | "disposable_domain"
  | "role_account"
  | "accept_all";

export type DecisionBucket = "safe" | "review" | "exclude" | "inconclusive";

export type MailProvider =
  | "Google Workspace"
  | "Microsoft 365"
  | "Gmail"
  | "Outlook.com"
  | "Yahoo"
  | "Zoho Mail"
  | "iCloud"
  | "Custom SMTP";

export interface EmailRecord {
  id: string;
  email: string;
  domain: string;
  status: VerificationStatus;
  sub_status: SubStatus;
  /** 0-100; neutral 50 for unknown/blocked per InboxValid API docs */
  trust_score: number;
  /** Deprecated inverted alias (100 - trust_score), included in CSV export schema */
  risk_score: number;
  mx_found: boolean;
  mx_host: string | null;
  provider: MailProvider | null;
  is_role: boolean;
  is_disposable: boolean;
  is_catch_all: boolean;
  free: boolean;
  deep_verified: boolean;
  mail_gateway: string | null;
  trap_kind: string | null;
  trap_confidence: number | null;
  verified_at: string;
  /** Clearly labelled illustrative CSV passthrough metadata (via InboxValid metaColumns) */
  illustrative_meta: {
    lead_source: string;
    campaign_segment: string;
  };
}

export interface BulkJob {
  id: string;
  filename: string;
  description: string;
  uploaded_at: string;
  completed_at: string;
  total_submitted: number;
  duplicates_removed: number;
  non_email_removed: number;
  credits_held: number;
  credits_settled: number;
  credits_refunded: number;
  deep_check_enabled: boolean;
  records: EmailRecord[];
}
