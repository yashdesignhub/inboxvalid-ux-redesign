import { EmailRecord } from "./inboxvalid-types";

function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export interface CsvExportOptions {
  includeInboxValidColumns: boolean;
  includeIllustrativeMeta: boolean;
}

/**
 * Generates CSV matching InboxValid's documented GET /v1/jobs/{id}/export schema:
 * email, domain, status, sub_status, risk_score, provider, is_catch_all, is_role,
 * is_disposable, free, verified_at, trust_score, mail_gateway (+ optional metaColumns)
 */
export function buildInboxValidCsv(records: EmailRecord[], options: CsvExportOptions): string {
  const headers: string[] = ["email"];

  if (options.includeInboxValidColumns) {
    headers.push(
      "domain",
      "status",
      "sub_status",
      "risk_score",
      "provider",
      "is_catch_all",
      "is_role",
      "is_disposable",
      "free",
      "verified_at",
      "trust_score",
      "mail_gateway"
    );
  }

  if (options.includeIllustrativeMeta) {
    headers.push("lead_source_illustrative", "campaign_segment_illustrative");
  }

  const lines = [headers.join(",")];

  for (const r of records) {
    const row: Array<string | number | boolean | null> = [r.email];
    if (options.includeInboxValidColumns) {
      row.push(
        r.domain,
        r.status,
        r.sub_status,
        r.risk_score,
        r.provider ?? "",
        r.is_catch_all,
        r.is_role,
        r.is_disposable,
        r.free,
        r.verified_at,
        r.trust_score,
        r.mail_gateway ?? ""
      );
    }
    if (options.includeIllustrativeMeta) {
      row.push(r.illustrative_meta.lead_source, r.illustrative_meta.campaign_segment);
    }
    lines.push(row.map(escapeCsvCell).join(","));
  }

  return lines.join("\n");
}

export function triggerCsvDownload(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
