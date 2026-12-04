"use client";

import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Download,
  FilterX,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  DECISION_BUCKETS,
  STATUS_META,
  STATUS_ORDER,
  getInlineRowGuidance,
  getTrustScoreInterpretation,
} from "@/lib/inboxvalid-semantics";
import {
  DecisionBucket,
  EmailRecord,
  VerificationStatus,
} from "@/lib/inboxvalid-types";
import { StatusBadge } from "./StatusBadge";

export type SortField = "email" | "status" | "trust_score" | "provider" | "verified_at";
export type SortDirection = "asc" | "desc";
export type TrustFilter = "all" | "high" | "medium" | "low";

interface VerificationResultsProps {
  records: EmailRecord[];
  bucketFilter: DecisionBucket | "all";
  statusFilter: VerificationStatus | "all";
  onBucketFilterChange: (bucket: DecisionBucket | "all") => void;
  onStatusFilterChange: (status: VerificationStatus | "all") => void;
  selectedIds: Set<string>;
  onSelectedIdsChange: (next: Set<string>) => void;
  onInspectRecord: (record: EmailRecord, orderedFilteredList: EmailRecord[]) => void;
  onOpenExportModal: (scope: "selection" | "filtered" | "safe") => void;
  onRunDeepCheckForIds: (ids: string[]) => void;
  onReverifyForIds: (ids: string[]) => void;
  isBusy: boolean;
}

const PAGE_SIZE = 25;

export function VerificationResults({
  records,
  bucketFilter,
  statusFilter,
  onBucketFilterChange,
  onStatusFilterChange,
  selectedIds,
  onSelectedIdsChange,
  onInspectRecord,
  onOpenExportModal,
  onRunDeepCheckForIds,
  onReverifyForIds,
  isBusy,
}: VerificationResultsProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [providerFilter, setProviderFilter] = useState<string>("all");
  const [trustFilter, setTrustFilter] = useState<TrustFilter>("all");
  const [sortField, setSortField] = useState<SortField>("status");
  const [sortDir, setSortDir] = useState<SortDirection>("asc");
  const [page, setPage] = useState(1);

  const providers = useMemo(() => {
    const set = new Set<string>();
    for (const r of records) {
      if (r.provider) set.add(r.provider);
    }
    return Array.from(set).sort();
  }, [records]);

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
    for (const r of records) counts[r.status] += 1;
    return counts;
  }, [records]);

  const bucketCounts = useMemo(() => {
    return {
      safe: statusCounts.valid,
      review: statusCounts.catch_all + statusCounts.risky,
      exclude: statusCounts.invalid + statusCounts.invalid_syntax + statusCounts.disposable,
      inconclusive: statusCounts.unknown + statusCounts.blocked,
    };
  }, [statusCounts]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = records.filter((r) => {
      if (bucketFilter !== "all") {
        const meta = STATUS_META[r.status];
        if (meta.bucket !== bucketFilter) return false;
      }
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (providerFilter !== "all" && (r.provider ?? "None") !== providerFilter) return false;
      if (trustFilter === "high" && r.trust_score < 80) return false;
      if (trustFilter === "medium" && (r.trust_score < 50 || r.trust_score >= 80)) return false;
      if (trustFilter === "low" && r.trust_score >= 50) return false;

      if (q) {
        const hay = `${r.email} ${r.domain} ${r.sub_status} ${r.mx_host ?? ""} ${r.provider ?? ""} ${r.mail_gateway ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list].sort((a, b) => {
      let cmp = 0;
      if (sortField === "email") {
        cmp = a.email.localeCompare(b.email);
      } else if (sortField === "status") {
        cmp = STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status);
      } else if (sortField === "trust_score") {
        cmp = a.trust_score - b.trust_score;
      } else if (sortField === "provider") {
        cmp = (a.provider ?? "").localeCompare(b.provider ?? "");
      } else if (sortField === "verified_at") {
        cmp = a.verified_at.localeCompare(b.verified_at);
      }
      return sortDir === "asc" ? cmp : -cmp;
    });

    return sorted;
  }, [records, bucketFilter, statusFilter, providerFilter, trustFilter, searchQuery, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRecords = filteredRecords.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const visibleIds = pageRecords.map((r) => r.id);
  const allVisibleSelected =
    pageRecords.length > 0 && visibleIds.every((id) => selectedIds.has(id));
  const someVisibleSelected =
    pageRecords.length > 0 && visibleIds.some((id) => selectedIds.has(id)) && !allVisibleSelected;
  const allFilteredSelected =
    filteredRecords.length > 0 && filteredRecords.every((r) => selectedIds.has(r.id));

  const selectedRecordsList = useMemo(
    () => records.filter((r) => selectedIds.has(r.id)),
    [records, selectedIds]
  );
  const selectedCatchAllIds = selectedRecordsList
    .filter((r) => r.status === "catch_all" && !r.deep_verified)
    .map((r) => r.id);
  const selectedUnknownIds = selectedRecordsList
    .filter((r) => r.status === "unknown")
    .map((r) => r.id);

  const hasActiveFilters =
    bucketFilter !== "all" ||
    statusFilter !== "all" ||
    providerFilter !== "all" ||
    trustFilter !== "all" ||
    searchQuery.trim() !== "";

  const resetAllFilters = () => {
    onBucketFilterChange("all");
    onStatusFilterChange("all");
    setProviderFilter("all");
    setTrustFilter("all");
    setSearchQuery("");
    setPage(1);
  };

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
    setPage(1);
  };

  const toggleVisibleSelection = () => {
    const next = new Set(selectedIds);
    if (allVisibleSelected) {
      for (const id of visibleIds) next.delete(id);
    } else {
      for (const id of visibleIds) next.add(id);
    }
    onSelectedIdsChange(next);
  };

  const selectAllMatchingFiltered = () => {
    const next = new Set(selectedIds);
    for (const r of filteredRecords) next.add(r.id);
    onSelectedIdsChange(next);
  };

  const toggleRow = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onSelectedIdsChange(next);
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />;
    return sortDir === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 text-[#2563EB]" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-[#2563EB]" />
    );
  };

  return (
    <div className="space-y-4">
      {/* Decision-Grouped Filter Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Decision filter">
            <button
              type="button"
              onClick={() => {
                onBucketFilterChange("all");
                onStatusFilterChange("all");
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition tabular-nums ${
                bucketFilter === "all" && statusFilter === "all"
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              All ({records.length})
            </button>

            {DECISION_BUCKETS.map((b) => {
              const active = bucketFilter === b.bucket && statusFilter === "all";
              const count = bucketCounts[b.bucket];
              return (
                <button
                  key={b.bucket}
                  type="button"
                  onClick={() => {
                    onBucketFilterChange(b.bucket);
                    onStatusFilterChange("all");
                    setPage(1);
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition tabular-nums ${
                    active
                      ? "border-[#2563EB] bg-blue-50 text-[#2563EB]"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {b.title} ({count})
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenExportModal("safe")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-100 transition"
            >
              <Download className="h-3.5 w-3.5" />
              Export Valid ({statusCounts.valid})
            </button>
            <button
              type="button"
              onClick={() => onOpenExportModal("filtered")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 transition"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Granular 8-status filter strip */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100">
          <span className="text-[11px] font-medium text-slate-500 mr-1">Status:</span>
          {STATUS_ORDER.map((st) => {
            const count = statusCounts[st];
            const active = statusFilter === st;
            const meta = STATUS_META[st];
            return (
              <button
                key={st}
                type="button"
                onClick={() => {
                  onStatusFilterChange(active ? "all" : st);
                  onBucketFilterChange("all");
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium transition tabular-nums ${
                  active
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-white" : meta.dotColor}`} />
                {meta.label} ({count})
              </button>
            );
          })}
        </div>

        {/* Search + Secondary Dropdown Filters */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search email, domain, MX host, or reason..."
              aria-label="Search verification results"
              className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setPage(1);
                }}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={providerFilter}
              onChange={(e) => {
                setProviderFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by provider"
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-[#2563EB] focus:outline-none"
            >
              <option value="all">All Providers</option>
              {providers.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
              <option value="None">No MX / Malformed</option>
            </select>

            <select
              value={trustFilter}
              onChange={(e) => {
                setTrustFilter(e.target.value as TrustFilter);
                setPage(1);
              }}
              aria-label="Filter by trust score"
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-[#2563EB] focus:outline-none"
            >
              <option value="all">All Trust Scores</option>
              <option value="high">Trust 80–100 (High)</option>
              <option value="medium">Trust 50–79 (Moderate / Neutral)</option>
              <option value="low">Trust 0–49 (Low)</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                <FilterX className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Contextual Selection Action Bar */}
      {selectedIds.size > 0 && (
        <div className="sticky top-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/95 px-4 py-2.5 shadow-sm backdrop-blur-xs">
          <div className="flex items-center gap-2.5 text-xs">
            <CheckSquare className="h-4 w-4 text-[#2563EB]" />
            <span className="font-semibold text-slate-900 tabular-nums">
              {selectedIds.size} {selectedIds.size === 1 ? "record" : "records"} selected
            </span>
            {allFilteredSelected && filteredRecords.length > PAGE_SIZE && (
              <span className="rounded bg-blue-100 px-2 py-0.5 text-[11px] font-medium text-blue-800">
                All matching across pages
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {selectedCatchAllIds.length > 0 && (
              <button
                type="button"
                onClick={() => onRunDeepCheckForIds(selectedCatchAllIds)}
                disabled={isBusy}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-700 transition disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Deep Check {selectedCatchAllIds.length} Catch-Alls (up to {selectedCatchAllIds.length * 3} cr)
              </button>
            )}

            {selectedUnknownIds.length > 0 && (
              <button
                type="button"
                onClick={() => onReverifyForIds(selectedUnknownIds)}
                disabled={isBusy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 transition disabled:opacity-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Re-verify {selectedUnknownIds.length} Unknowns
              </button>
            )}

            <button
              type="button"
              onClick={() => onOpenExportModal("selection")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 transition"
            >
              <Download className="h-3.5 w-3.5" />
              Export Selected CSV
            </button>

            <button
              type="button"
              onClick={() => onSelectedIdsChange(new Set())}
              className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-blue-100/70 hover:text-slate-900"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Results Table Card */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {/* Select-visible vs Select-all-matching Banner */}
        {allVisibleSelected && filteredRecords.length > pageRecords.length && (
          <div className="flex flex-wrap items-center justify-center gap-2 border-b border-blue-200 bg-blue-50/70 px-4 py-2 text-xs text-slate-700">
            {allFilteredSelected ? (
              <>
                <span>
                  All <strong className="tabular-nums">{filteredRecords.length}</strong> matching records across all pages are selected.
                </span>
                <button
                  type="button"
                  onClick={() => onSelectedIdsChange(new Set())}
                  className="font-semibold text-[#2563EB] hover:underline"
                >
                  Clear selection
                </button>
              </>
            ) : (
              <>
                <span>
                  All <strong className="tabular-nums">{pageRecords.length}</strong> records on this page are selected.
                </span>
                <button
                  type="button"
                  onClick={selectAllMatchingFiltered}
                  className="font-semibold text-[#2563EB] hover:underline tabular-nums"
                >
                  Select all {filteredRecords.length} matching records
                </button>
              </>
            )}
          </div>
        )}

        {filteredRecords.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="rounded-full border border-slate-200 bg-slate-50 p-3 text-slate-400">
              <Search className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-sm font-semibold text-slate-900">
              No matching verification records
            </h3>
            <p className="mt-1 max-w-sm text-xs text-slate-500">
              No records in this bulk job match your current status, provider, trust score, or search query.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <FilterX className="h-3.5 w-3.5" />
              Reset all filters
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="w-9 px-3 py-2.5">
                      <input
                        type="checkbox"
                        checked={allVisibleSelected}
                        ref={(el) => {
                          if (el) el.indeterminate = someVisibleSelected;
                        }}
                        onChange={toggleVisibleSelection}
                        aria-label="Select all visible rows on this page"
                        className="h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-blue-500"
                      />
                    </th>
                    <th className="px-2.5 py-2.5">
                      <button
                        type="button"
                        onClick={() => toggleSort("email")}
                        className="inline-flex items-center gap-1 hover:text-slate-900"
                      >
                        Email &amp; Domain
                        {renderSortIcon("email")}
                      </button>
                    </th>
                    <th className="px-2.5 py-2.5">
                      <button
                        type="button"
                        onClick={() => toggleSort("status")}
                        className="inline-flex items-center gap-1 hover:text-slate-900"
                      >
                        Status
                        {renderSortIcon("status")}
                      </button>
                    </th>
                    <th className="px-2.5 py-2.5">Guidance</th>
                    <th className="px-2.5 py-2.5">
                      <button
                        type="button"
                        onClick={() => toggleSort("trust_score")}
                        className="inline-flex items-center gap-1 hover:text-slate-900"
                      >
                        Trust
                        {renderSortIcon("trust_score")}
                      </button>
                    </th>
                    <th className="px-2.5 py-2.5 hidden xl:table-cell">
                      <button
                        type="button"
                        onClick={() => toggleSort("provider")}
                        className="inline-flex items-center gap-1 hover:text-slate-900"
                      >
                        Provider / Signals
                        {renderSortIcon("provider")}
                      </button>
                    </th>
                    <th className="px-3 py-2.5 text-right">Inspect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {pageRecords.map((record) => {
                    const checked = selectedIds.has(record.id);
                    const guidance = getInlineRowGuidance(record);
                    const trust = getTrustScoreInterpretation(record);

                    return (
                      <tr
                        key={record.id}
                        onClick={() => onInspectRecord(record, filteredRecords)}
                        className={`cursor-pointer transition-colors ${
                          checked ? "bg-blue-50/50 hover:bg-blue-50/80" : "hover:bg-slate-50/90"
                        }`}
                      >
                        <td
                          className="px-3 py-2.5"
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleRow(record.id)}
                            aria-label={`Select ${record.email}`}
                            className="h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-blue-500"
                          />
                        </td>
                        <td className="px-2.5 py-2.5 max-w-[230px]">
                          <div className="font-mono text-xs font-medium text-slate-900 truncate" title={record.email}>
                            {record.email}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                            <span className="truncate max-w-[140px]">{record.domain}</span>
                            {record.free && (
                              <span className="rounded bg-slate-100 px-1.5 py-0.2 text-[10px] text-slate-600">
                                Free
                              </span>
                            )}
                            {record.deep_verified && (
                              <span className="rounded bg-blue-50 border border-blue-200 px-1.5 py-0.2 text-[10px] font-medium text-blue-700">
                                Deep Verified
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-2.5 py-2.5">
                          <StatusBadge status={record.status} />
                        </td>
                        <td className="px-2.5 py-2.5 text-xs text-slate-700 max-w-[220px]">
                          {guidance}
                        </td>
                        <td className="px-2.5 py-2.5 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <div className="h-1.5 w-10 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className={`h-full rounded-full ${
                                  trust.isNeutralPlaceholder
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
                            <span
                              className={`font-mono text-xs tabular-nums ${
                                trust.isNeutralPlaceholder ? "text-slate-500" : "text-slate-800 font-medium"
                              }`}
                              title={trust.hint}
                            >
                              {trust.isNeutralPlaceholder ? "50*" : record.trust_score}
                            </span>
                          </div>
                        </td>
                        <td className="px-2.5 py-2.5 hidden xl:table-cell">
                          <div className="text-xs text-slate-700">{record.provider ?? "—"}</div>
                          <div className="mt-0.5 flex flex-wrap gap-1">
                            {record.is_role && (
                              <span className="rounded border border-orange-200 bg-orange-50 px-1.5 py-0.2 text-[10px] text-orange-800">
                                Role
                              </span>
                            )}
                            {record.is_disposable && (
                              <span className="rounded border border-red-200 bg-red-50 px-1.5 py-0.2 text-[10px] text-red-700">
                                Disposable
                              </span>
                            )}
                            {record.mail_gateway && (
                              <span className="rounded border border-zinc-300 bg-zinc-100 px-1.5 py-0.2 text-[10px] text-zinc-700">
                                {record.mail_gateway}
                              </span>
                            )}
                            {record.trap_kind && (
                              <span className="rounded border border-rose-200 bg-rose-50 px-1.5 py-0.2 text-[10px] text-rose-700">
                                Trap risk
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onInspectRecord(record, filteredRecords);
                            }}
                            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 transition"
                          >
                            Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Footer Pagination + Neutral 50 Legend */}
            <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50/70 px-4 py-3 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="tabular-nums">
                  Showing{" "}
                  <strong className="text-slate-900">
                    {(safePage - 1) * PAGE_SIZE + 1}–
                    {Math.min(safePage * PAGE_SIZE, filteredRecords.length)}
                  </strong>{" "}
                  of <strong className="text-slate-900">{filteredRecords.length}</strong> records
                </span>
                <span className="text-[11px] text-slate-500">
                  *50 on Unknown/Blocked is a neutral placeholder, not a delivery probability.
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage === 1}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                <span className="px-2 tabular-nums font-medium text-slate-700">
                  Page {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage === totalPages}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
