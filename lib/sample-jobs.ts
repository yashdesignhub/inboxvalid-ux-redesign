import { BulkJob, EmailRecord, MailProvider, SubStatus, VerificationStatus } from "./inboxvalid-types";

const FIRST_NAMES = [
  "aarav", "ananya", "sara", "rohan", "priya", "vikram", "meera", "kabir",
  "elena", "marcus", "daniel", "nadia", "claire", "devon", "hannah", "lucas",
  "olivia", "ethan", "maya", "julian", "sofia", "noah", "arjun", "kavya",
];

const LAST_NAMES = [
  "sharma", "patel", "chen", "miller", "kapoor", "nair", "henderson", "brooks",
  "desai", "foster", "garcia", "kim", "reynolds", "verma", "bennett", "rao",
  "collins", "iyer", "sullivan", "bhat", "morales", "nguyen", "menon", "walsh",
];

const B2B_DOMAINS: Array<{
  domain: string;
  provider: MailProvider;
  mx: string;
  gateway: string | null;
}> = [
  { domain: "acmecorp.com", provider: "Google Workspace", mx: "aspmx.l.google.com", gateway: null },
  { domain: "northstarcloud.io", provider: "Microsoft 365", mx: "northstarcloud-io.mail.protection.outlook.com", gateway: null },
  { domain: "kinetixlabs.ai", provider: "Google Workspace", mx: "alt1.aspmx.l.google.com", gateway: null },
  { domain: "finbridge.co", provider: "Microsoft 365", mx: "finbridge-co.mail.protection.outlook.com", gateway: null },
  { domain: "verveops.com", provider: "Zoho Mail", mx: "mx.zoho.com", gateway: null },
  { domain: "helixbio.org", provider: "Microsoft 365", mx: "helixbio-org.mail.protection.outlook.com", gateway: "Proofpoint" },
  { domain: "summitpay.in", provider: "Google Workspace", mx: "aspmx.l.google.com", gateway: null },
  { domain: "harborfreight-logistics.com", provider: "Custom SMTP", mx: "mxa-001f4a01.gslb.pphosted.com", gateway: "Proofpoint" },
  { domain: "brightlinehealth.com", provider: "Microsoft 365", mx: "us-smtp-inbound-1.mimecast.com", gateway: "Mimecast" },
  { domain: "cedarworks.dev", provider: "Google Workspace", mx: "aspmx.l.google.com", gateway: null },
  { domain: "lumina-retail.co.uk", provider: "Microsoft 365", mx: "luminaretail-couk.mail.protection.outlook.com", gateway: null },
  { domain: "pulseanalytics.io", provider: "Google Workspace", mx: "aspmx.l.google.com", gateway: null },
];

const ROLE_PREFIXES = ["info", "sales", "support", "hello", "billing", "marketing", "revops"];
const DISPOSABLE_DOMAINS = ["mailinator.com", "guerrillamail.org", "temp-mail.io", "10minutemail.net"];
const FREE_DOMAINS: Array<{ domain: string; provider: MailProvider; mx: string }> = [
  { domain: "gmail.com", provider: "Gmail", mx: "gmail-smtp-in.l.google.com" },
  { domain: "yahoo.com", provider: "Yahoo", mx: "mta6.am0.yahoodns.net" },
  { domain: "outlook.com", provider: "Outlook.com", mx: "outlook-com.olc.protection.outlook.com" },
  { domain: "icloud.com", provider: "iCloud", mx: "mx01.mail.icloud.com" },
];

const LEAD_SOURCES = ["HubSpot CRM Export", "Apollo B2B Search", "Q4 Outbound Enrichment", "Event Booth Scan"];
const CAMPAIGN_SEGMENTS = ["Enterprise Decision Makers", "Mid-Market RevOps", "APAC SaaS Founders", "Product-Led Growth"];

interface SeedTemplate {
  status: VerificationStatus;
  sub_status: SubStatus;
  trust_score: number;
  is_role?: boolean;
  is_disposable?: boolean;
  is_catch_all?: boolean;
  free?: boolean;
  deep_verified?: boolean;
  trap_kind?: string | null;
  trap_confidence?: number | null;
}

function buildRecord(
  jobPrefix: string,
  index: number,
  template: SeedTemplate,
  timestampBase: number
): EmailRecord {
  const first = FIRST_NAMES[index % FIRST_NAMES.length];
  const last = LAST_NAMES[(index * 7 + 3) % LAST_NAMES.length];
  const b2b = B2B_DOMAINS[(index * 5 + 1) % B2B_DOMAINS.length];
  const freeDom = FREE_DOMAINS[index % FREE_DOMAINS.length];

  let email = `${first}.${last}@${b2b.domain}`;
  let domain = b2b.domain;
  let provider: MailProvider | null = b2b.provider;
  let mx_found = true;
  let mx_host: string | null = b2b.mx;
  let mail_gateway: string | null = null;
  const free = Boolean(template.free);

  if (free) {
    email = `${first}.${last}${index % 3 === 0 ? index : ""}@${freeDom.domain}`;
    domain = freeDom.domain;
    provider = freeDom.provider;
    mx_host = freeDom.mx;
  } else if (template.status === "invalid_syntax") {
    const malformed = [
      `${first}.${last}@@${b2b.domain}`,
      `${first} ${last}@${b2b.domain}`,
      `${first}.${last}@invalid_domain`,
      `missing-at-${b2b.domain}`,
    ];
    email = malformed[index % malformed.length];
    provider = null;
    mx_found = false;
    mx_host = null;
  } else if (template.status === "disposable") {
    const disp = DISPOSABLE_DOMAINS[index % DISPOSABLE_DOMAINS.length];
    email = `tmp${1040 + index}@${disp}`;
    domain = disp;
    provider = "Custom SMTP";
    mx_host = `mx.${disp}`;
  } else if (template.status === "invalid" && template.sub_status === "misspelled_domain") {
    email = `${first}.${last}@gmial.com`;
    domain = "gmial.com";
    provider = null;
    mx_found = false;
    mx_host = null;
  } else if (template.status === "invalid" && template.sub_status === "blocklisted_domain") {
    email = `${first}@oldstartup-shutdown.io`;
    domain = "oldstartup-shutdown.io";
    provider = null;
    mx_found = false;
    mx_host = null;
  } else if (template.status === "risky" && template.is_role) {
    const role = ROLE_PREFIXES[index % ROLE_PREFIXES.length];
    email = `${role}@${b2b.domain}`;
  } else if (template.status === "blocked") {
    const shielded = B2B_DOMAINS.filter((d) => d.gateway !== null);
    const pick = shielded[index % shielded.length];
    email = `${first}.${last}@${pick.domain}`;
    domain = pick.domain;
    provider = pick.provider;
    mx_host = pick.mx;
    mail_gateway = pick.gateway;
  }

  const verifiedDate = new Date(timestampBase + index * 1400).toISOString();
  const risk_score = 100 - template.trust_score;

  return {
    id: `${jobPrefix}_rec_${String(index + 1).padStart(4, "0")}`,
    email,
    domain,
    status: template.status,
    sub_status: template.sub_status,
    trust_score: template.trust_score,
    risk_score,
    mx_found,
    mx_host,
    provider,
    is_role: Boolean(template.is_role),
    is_disposable: Boolean(template.is_disposable),
    is_catch_all: Boolean(template.is_catch_all),
    free,
    deep_verified: Boolean(template.deep_verified),
    mail_gateway,
    trap_kind: template.trap_kind ?? null,
    trap_confidence: template.trap_confidence ?? null,
    verified_at: verifiedDate,
    illustrative_meta: {
      lead_source: LEAD_SOURCES[index % LEAD_SOURCES.length],
      campaign_segment: CAMPAIGN_SEGMENTS[(index + 1) % CAMPAIGN_SEGMENTS.length],
    },
  };
}

function generateB2BOutboundRecords(): EmailRecord[] {
  // 240 realistic B2B records:
  // 112 valid (including 14 previously resolved via Deep Check), 56 catch_all (23.3%),
  // 16 risky (role + spamtrap_risk), 24 invalid, 8 invalid_syntax, 8 disposable, 11 unknown, 5 blocked.
  const templates: SeedTemplate[] = [];

  for (let i = 0; i < 98; i++) {
    templates.push({
      status: "valid",
      sub_status: i % 3 === 0 ? "mailbox_confirmed" : "mailbox_exists",
      trust_score: 91 + (i % 9),
      free: i % 11 === 0,
    });
  }
  for (let i = 0; i < 14; i++) {
    templates.push({
      status: "valid",
      sub_status: "mailbox_confirmed",
      trust_score: 93 + (i % 6),
      is_catch_all: true,
      deep_verified: true,
    });
  }
  for (let i = 0; i < 56; i++) {
    templates.push({
      status: "catch_all",
      sub_status: "accept_all",
      trust_score: 54 + (i % 15),
      is_catch_all: true,
    });
  }
  for (let i = 0; i < 12; i++) {
    templates.push({
      status: "risky",
      sub_status: "role_account",
      trust_score: 58 + (i % 10),
      is_role: true,
    });
  }
  for (let i = 0; i < 4; i++) {
    templates.push({
      status: "risky",
      sub_status: "spamtrap_risk",
      trust_score: 22 + i * 3,
      trap_kind: i % 2 === 0 ? "recycled_trap" : "honeypot_pattern",
      trap_confidence: 0.78 + i * 0.04,
    });
  }
  for (let i = 0; i < 16; i++) {
    templates.push({
      status: "invalid",
      sub_status: i % 4 === 0 ? "mailbox_full" : "mailbox_not_found",
      trust_score: 4 + (i % 12),
    });
  }
  for (let i = 0; i < 5; i++) {
    templates.push({
      status: "invalid",
      sub_status: "misspelled_domain",
      trust_score: 8,
    });
  }
  for (let i = 0; i < 3; i++) {
    templates.push({
      status: "invalid",
      sub_status: "blocklisted_domain",
      trust_score: 0,
    });
  }
  for (let i = 0; i < 8; i++) {
    templates.push({
      status: "invalid_syntax",
      sub_status: "syntax_error",
      trust_score: 0,
    });
  }
  for (let i = 0; i < 8; i++) {
    templates.push({
      status: "disposable",
      sub_status: "disposable_domain",
      trust_score: 12,
      is_disposable: true,
    });
  }
  for (let i = 0; i < 11; i++) {
    templates.push({
      status: "unknown",
      sub_status: i % 2 === 0 ? "greylisted" : "timeout",
      trust_score: 50,
    });
  }
  for (let i = 0; i < 5; i++) {
    templates.push({
      status: "blocked",
      sub_status: "behind_gateway",
      trust_score: 50,
    });
  }

  // Interleave deterministically so initial table view displays varied statuses
  const shuffled: SeedTemplate[] = [];
  const stride = 7;
  const used = new Set<number>();
  let cursor = 0;
  while (shuffled.length < templates.length) {
    if (!used.has(cursor)) {
      used.add(cursor);
      shuffled.push(templates[cursor]);
    }
    cursor = (cursor + stride) % templates.length;
    if (used.has(cursor) && shuffled.length < templates.length) {
      for (let j = 0; j < templates.length; j++) {
        if (!used.has(j)) {
          cursor = j;
          break;
        }
      }
    }
  }

  const baseTs = Date.UTC(2026, 11, 4, 8, 45, 0);
  return shuffled.map((tpl, idx) => buildRecord("job1", idx, tpl, baseTs));
}

function generateWebinarRecords(): EmailRecord[] {
  // 120 realistic opt-in webinar signup records (high list health: ~84% valid)
  const templates: SeedTemplate[] = [];
  for (let i = 0; i < 101; i++) {
    templates.push({
      status: "valid",
      sub_status: "mailbox_confirmed",
      trust_score: 92 + (i % 8),
      free: i % 3 === 0,
    });
  }
  for (let i = 0; i < 7; i++) {
    templates.push({
      status: "catch_all",
      sub_status: "accept_all",
      trust_score: 62 + i,
      is_catch_all: true,
    });
  }
  for (let i = 0; i < 4; i++) {
    templates.push({
      status: "invalid",
      sub_status: i < 2 ? "misspelled_domain" : "mailbox_not_found",
      trust_score: 6,
    });
  }
  for (let i = 0; i < 3; i++) {
    templates.push({
      status: "disposable",
      sub_status: "disposable_domain",
      trust_score: 10,
      is_disposable: true,
    });
  }
  for (let i = 0; i < 3; i++) {
    templates.push({
      status: "risky",
      sub_status: "role_account",
      trust_score: 60,
      is_role: true,
    });
  }
  for (let i = 0; i < 2; i++) {
    templates.push({
      status: "unknown",
      sub_status: "greylisted",
      trust_score: 50,
    });
  }

  const baseTs = Date.UTC(2026, 11, 3, 14, 10, 0);
  return templates.map((tpl, idx) => buildRecord("job2", idx + 40, tpl, baseTs));
}

export function createInitialJobs(): BulkJob[] {
  const b2bRecords = generateB2BOutboundRecords();
  const webinarRecords = generateWebinarRecords();

  const b2bUncharged = b2bRecords.filter((r) => r.status === "unknown" || r.status === "blocked").length;
  const webinarUncharged = webinarRecords.filter((r) => r.status === "unknown" || r.status === "blocked").length;

  return [
    {
      id: "job_cm8x92k",
      filename: "saas_outbound_q4_2026.csv",
      description: "B2B outbound prospect list (high catch-all ratio — ideal for Deep Check & segmentation)",
      uploaded_at: "2026-12-04T08:44:12Z",
      completed_at: "2026-12-04T08:51:04Z",
      total_submitted: 254,
      duplicates_removed: 11,
      non_email_removed: 3,
      credits_held: 240,
      credits_settled: 240 - b2bUncharged,
      credits_refunded: b2bUncharged,
      deep_check_enabled: false,
      records: b2bRecords,
    },
    {
      id: "job_wn4p18z",
      filename: "webinar_signups_nov_2026.csv",
      description: "Double-checked inbound webinar registration list (high health baseline)",
      uploaded_at: "2026-12-03T14:08:20Z",
      completed_at: "2026-12-03T14:12:41Z",
      total_submitted: 124,
      duplicates_removed: 4,
      non_email_removed: 0,
      credits_held: 120,
      credits_settled: 120 - webinarUncharged,
      credits_refunded: webinarUncharged,
      deep_check_enabled: true,
      records: webinarRecords,
    },
  ];
}
