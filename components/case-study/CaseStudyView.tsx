"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Layers,
  MailCheck,
  ShieldAlert,
  Sparkles,
} from "lucide-react";

const SECTIONS = [
  { id: "overview", num: "01", label: "Project Overview" },
  { id: "user", num: "02", label: "Understanding the User" },
  { id: "existing", num: "03", label: "Existing Experience" },
  { id: "problem", num: "04", label: "Problem Identification" },
  { id: "benchmark", num: "05", label: "Research & Benchmarking" },
  { id: "opportunity", num: "06", label: "Design Opportunity" },
  { id: "solution", num: "07", label: "Proposed Solution" },
  { id: "decisions", num: "08", label: "Design Decisions" },
  { id: "impact", num: "09", label: "Expected Impact" },
  { id: "reflection", num: "10", label: "Reflection" },
];

export function CaseStudyView() {
  const [flowMode, setFlowMode] = useState<"after" | "before">("after");

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2563EB] text-white">
                <MailCheck className="h-4 w-4" />
              </span>
              <span className="text-sm font-semibold tracking-tight text-slate-900">
                InboxValid UX Case Study
              </span>
            </Link>
            <span className="hidden sm:inline-block rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
              Tvaram · Product Design + Frontend
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/inboxvalid-redesign"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-blue-700 transition"
            >
              <Layers className="h-3.5 w-3.5" />
              Launch Prototype
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:grid lg:grid-cols-12 lg:gap-10">
        {/* Sticky TOC Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <nav className="sticky top-20 space-y-1" aria-label="Case study sections">
            <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Contents
            </div>
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-white hover:text-slate-900 transition"
              >
                <span className="font-mono text-[11px] text-slate-400">{s.num}</span>
                <span>{s.label}</span>
              </a>
            ))}

            <div className="pt-4 mt-4 border-t border-slate-200 px-3">
              <Link
                href="/inboxvalid-redesign"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition"
              >
                Open Interactive Prototype
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </nav>
        </aside>

        {/* Main Narrative Column */}
        <main className="lg:col-span-9 space-y-14">
          {/* Hero */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="rounded bg-blue-50 border border-blue-200 px-2 py-0.5 font-medium text-[#2563EB]">
                Deep UX Audit &amp; Focused Redesign
              </span>
              <span>Target Product: InboxValid (Tvaram Private Limited)</span>
              <span>·</span>
              <span>Scope: Post-Bulk Verification Workflow</span>
            </div>

            <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Turning 8 Technical Verification Statuses into Confident Send Decisions
            </h1>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600 max-w-3xl">
              InboxValid already runs a rigorous live-SMTP verification engine with Deep Check catch-all resolution and transparent credit refunds. This audit identifies where users still hesitate after a bulk job finishes—and redesigns the completed bulk workflow around clear list health, guided actions, and safe CSV export.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 pt-5 border-t border-slate-100 text-xs">
              <div>
                <div className="text-slate-400">Live Product Audited</div>
                <a
                  href="https://inboxvalid.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-0.5 inline-flex items-center gap-1 font-medium text-slate-900 hover:text-[#2563EB]"
                >
                  inboxvalid.com <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <div>
                <div className="text-slate-400">Benchmarked Competitors</div>
                <div className="mt-0.5 font-medium text-slate-900">Bouncer &amp; ZeroBounce</div>
              </div>
              <div>
                <div className="text-slate-400">Core Deliverable</div>
                <div className="mt-0.5 font-medium text-slate-900">4-Screen Prototype</div>
              </div>
              <div>
                <div className="text-slate-400">Auth Boundary</div>
                <div className="mt-0.5 font-medium text-slate-900">Public pages &amp; docs only</div>
              </div>
            </div>
          </div>

          {/* 01. Project Overview */}
          <section id="overview" className="scroll-mt-20 space-y-4">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-[#2563EB]">01</span>
              <h2 className="text-lg font-semibold tracking-tight text-slate-900">Project Overview</h2>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 text-sm leading-relaxed text-slate-600">
              <p>
                <strong className="text-slate-900">What InboxValid is:</strong> Built by Bengaluru-based SaaS company <strong className="text-slate-900">Tvaram Private Limited</strong>, InboxValid verifies email lists via live DNS/MX lookups, syntax checks, provider detection (Google Workspace, Microsoft 365, Yahoo, iCloud), and SMTP handshakes—without sending actual emails. It also offers <strong className="text-slate-900">Deep Check</strong> to resolve catch-all domains, <strong className="text-slate-900">Email Finder</strong>, and <strong className="text-slate-900">Domain Deliverability Audits</strong>.
              </p>
              <p>
                <strong className="text-slate-900">What this redesign improves:</strong> Rather than inventing new backend capabilities or reskinning marketing pages, this project focuses on the highest-leverage product moment: <strong className="text-slate-900">the moment a bulk verification job finishes</strong> and a user must interpret the results, decide whether to run Deep Check or re-verify unknowns, and export the right contacts without damaging sender reputation.
              </p>
            </div>
          </section>

          {/* 02. Understanding the User */}
          <section id="user" className="scroll-mt-20 space-y-4">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-[#2563EB]">02</span>
              <h2 className="text-lg font-semibold tracking-tight text-slate-900">Understanding the User</h2>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-2.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Primary Persona
                </div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Growth Marketers, RevOps &amp; Outbound SDR Leads
                </h3>
                <p className="text-xs leading-relaxed text-slate-600">
                  Teams exporting prospect lists (5,000–100,000+ rows) from Apollo, HubSpot, Clay, or webinar signups and cleaning them before launching campaigns.
                </p>
                <div className="pt-2 border-t border-slate-100 text-xs text-slate-700">
                  <strong className="text-slate-900">Primary Job-to-be-Done:</strong> Separate safe addresses from bounce risks quickly, recover valid leads from ambiguous catch-alls without wasting credits, and protect domain reputation.
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-2.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Secondary Persona
                </div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Technical Founders &amp; Deliverability Engineers
                </h3>
                <p className="text-xs leading-relaxed text-slate-600">
                  Users integrating InboxValid&apos;s REST API (<code className="font-mono">POST /v1/jobs/bulk</code>) or auditing edge cases like <code className="font-mono">behind_gateway</code>, <code className="font-mono">spamtrap_risk</code>, and MX routing.
                </p>
                <div className="pt-2 border-t border-slate-100 text-xs text-slate-700">
                  <strong className="text-slate-900">Primary Job-to-be-Done:</strong> Inspect exact <code className="font-mono">sub_status</code>, <code className="font-mono">mx_host</code>, and <code className="font-mono">trust_score</code> thresholds before automating suppression rules.
                </div>
              </div>
            </div>
          </section>

          {/* 03. Existing Experience */}
          <section id="existing" className="scroll-mt-20 space-y-5">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-[#2563EB]">03</span>
              <h2 className="text-lg font-semibold tracking-tight text-slate-900">Existing Experience Audit</h2>
            </div>

            <p className="text-sm leading-relaxed text-slate-600">
              All publicly accessible surfaces on <code className="font-mono text-xs">inboxvalid.com</code> were explored directly—including the homepage, live single-email verifier widget, static Dashboard Preview mockup, <code className="font-mono text-xs">/solutions</code>, <code className="font-mono text-xs">/how-it-works</code>, <code className="font-mono text-xs">/pricing</code>, <code className="font-mono text-xs">/docs/api</code>, <code className="font-mono text-xs">/help</code>, <code className="font-mono text-xs">/compare</code>, and <code className="font-mono text-xs">/news</code>. Authenticated dashboard routes behind Clerk login were <strong className="text-slate-900">not</strong> accessed or fabricated.
            </p>

            {/* Evidence Screenshots */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <figure className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <Image
                  src="/evidence/inboxvalid-dashboard-preview.png"
                  alt="InboxValid homepage Dashboard Preview showing Overview KPIs and Recent Activity"
                  width={1440}
                  height={900}
                  className="w-full h-auto border-b border-slate-200 object-cover"
                />
                <figcaption className="p-3.5 text-xs text-slate-600 space-y-1">
                  <div className="font-semibold text-slate-900">
                    1. Homepage &ldquo;Dashboard Preview · Sample Data&rdquo;
                  </div>
                  <p>
                    Clean restrained sidebar (<code className="font-mono">VERIFY / BULK / ACCOUNT</code>) and crisp typography—yet <code className="font-mono">Overview</code> highlights raw account totals (<code className="font-mono">112,940</code>) and collapses a 24,880-row bulk job into one line: <em>&ldquo;24,880 processed, 21,402 valid.&rdquo;</em> The remaining 3,478 records have no visible breakdown or next action.
                  </p>
                </figcaption>
              </figure>

              <figure className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <Image
                  src="/evidence/inboxvalid-catchall-report.png"
                  alt="InboxValid November 2026 research post on catch-all domains"
                  width={1440}
                  height={900}
                  className="w-full h-auto border-b border-slate-200 object-cover"
                />
                <figcaption className="p-3.5 text-xs text-slate-600 space-y-1">
                  <div className="font-semibold text-slate-900">
                    2. InboxValid&apos;s Own Research Highlight (<code className="font-mono">/news</code>)
                  </div>
                  <p>
                    InboxValid reports that <strong>40–50% of B2B email lists are catch-all</strong>, and that Deep Check resolves most of them—confirming that catch-all decision guidance is central to B2B user success.
                  </p>
                </figcaption>
              </figure>

              <figure className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <Image
                  src="/evidence/inboxvalid-live-verifier.png"
                  alt="InboxValid homepage live verifier tested with test@example.com"
                  width={1440}
                  height={900}
                  className="w-full h-auto border-b border-slate-200 object-cover"
                />
                <figcaption className="p-3.5 text-xs text-slate-600 space-y-1">
                  <div className="font-semibold text-slate-900">
                    3. Live Single Verifier Widget (<code className="font-mono">test@example.com</code>)
                  </div>
                  <p>
                    Clean immediate feedback (<code className="font-mono">Invalid</code> pill + quota counter), while Trust Score, catch-all/disposable/role flags, and suggested fix are gated behind email capture.
                  </p>
                </figcaption>
              </figure>

              <figure className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <Image
                  src="/evidence/inboxvalid-api-docs.png"
                  alt="InboxValid API Reference documenting credits, statuses, and bulk export columns"
                  width={1440}
                  height={900}
                  className="w-full h-auto border-b border-slate-200 object-cover"
                />
                <figcaption className="p-3.5 text-xs text-slate-600 space-y-1">
                  <div className="font-semibold text-slate-900">
                    4. Documented Data Model (<code className="font-mono">/docs/api</code> &amp; <code className="font-mono">/help</code>)
                  </div>
                  <p>
                    Honest, plain-spoken documentation: 8 statuses, <code className="font-mono">sub_status</code>, <code className="font-mono">trust_score</code> (with neutral <code className="font-mono">50</code> on unknown/blocked), <code className="font-mono">mail_gateway</code>, Deep Check (+3 cr only if resolved), and uncharged unknowns.
                  </p>
                </figcaption>
              </figure>
            </div>

            {/* Confirmed vs Needs Validation Table */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs font-semibold text-slate-800">
                Epistemic Rigor: What Was Verified vs. What Needs Authenticated Validation
              </div>
              <div className="grid grid-cols-1 divide-y md:grid-cols-2 md:divide-x md:divide-y-0 divide-slate-200 text-xs">
                <div className="p-5 space-y-2">
                  <div className="flex items-center gap-1.5 font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    Confirmed Public Observations
                  </div>
                  <ul className="space-y-1.5 text-slate-600 list-disc pl-4">
                    <li>Bulk lifecycle: <code className="font-mono">upload → count → confirm → run → settle</code> with auto-dedup and upfront credit hold/refund.</li>
                    <li>8 statuses (<code className="font-mono">valid</code>, <code className="font-mono">invalid</code>, <code className="font-mono">invalid_syntax</code>, <code className="font-mono">catch_all</code>, <code className="font-mono">risky</code>, <code className="font-mono">disposable</code>, <code className="font-mono">unknown</code>, <code className="font-mono">blocked</code>) + <code className="font-mono">trust_score</code> (0–100).</li>
                    <li><code className="font-mono">unknown</code> &amp; <code className="font-mono">blocked</code> are uncharged and carry a neutral <code className="font-mono">trust_score: 50</code>.</li>
                    <li>Homepage Dashboard Preview reduces completed bulk runs to processed + valid counts only.</li>
                    <li>Homepage explicitly previews &ldquo;Coming Soon: AI Summaries of Your List Quality&rdquo;, confirming plain-language interpretation is a known product gap.</li>
                  </ul>
                </div>

                <div className="p-5 space-y-2">
                  <div className="flex items-center gap-1.5 font-semibold text-amber-800">
                    <AlertCircle className="h-4 w-4" />
                    Assumptions / Needs Validation Behind Login
                  </div>
                  <ul className="space-y-1.5 text-slate-600 list-disc pl-4">
                    <li>Exact layout, column density, and row-inspection UX of the authenticated <code className="font-mono">Bulk Email Verify</code> job detail page.</li>
                    <li>Whether the authenticated CSV export modal currently offers multi-category presets or send-safety warnings.</li>
                    <li>How prominently <code className="font-mono">&ldquo;Re-verify unknowns&rdquo;</code> and post-job <code className="font-mono">Deep Check</code> are surfaced inside a completed job screen.</li>
                    <li>Minor doc discrepancy observed: Email Finder cost is listed as 10 cr in <code className="font-mono">/docs/api</code> vs 20 cr in <code className="font-mono">/help</code>.</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* 04. Problem Identification */}
          <section id="problem" className="scroll-mt-20 space-y-4">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-[#2563EB]">04</span>
              <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                UX Problem Statement
              </h2>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <p className="text-sm font-medium text-slate-900 border-l-2 border-[#2563EB] pl-3.5">
                &ldquo;Users can verify large email lists on InboxValid, but translating 8 technical statuses, neutral 50 trust scores, and catch-all/unknown recovery options into confident next actions creates unnecessary cognitive effort.&rdquo;
              </p>

              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs pt-2">
                <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5">
                  <dt className="font-semibold text-slate-900">1. Target User</dt>
                  <dd className="mt-1 text-slate-600 leading-relaxed">
                    Growth marketers, RevOps operators, and outbound SDRs preparing B2B lists for CRM import or outreach campaigns.
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5">
                  <dt className="font-semibold text-slate-900">2. Situation</dt>
                  <dd className="mt-1 text-slate-600 leading-relaxed">
                    Immediately after a bulk job finishes and settles, when deciding what to export, what to Deep Check or re-verify, and what to suppress.
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5">
                  <dt className="font-semibold text-slate-900">3. Observed Friction</dt>
                  <dd className="mt-1 text-slate-600 leading-relaxed">
                    The Overview highlights aggregate account counts and a 2-number log (<code className="font-mono">processed, valid</code>), while CSV/API fields expose 8 granular statuses and technical flags (<code className="font-mono">behind_gateway</code>, <code className="font-mono">trust_score: 50</code>) without grouping them by user decision.
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5">
                  <dt className="font-semibold text-slate-900">4. Why It Matters</dt>
                  <dd className="mt-1 text-slate-600 leading-relaxed">
                    With 40–50% of B2B lists landing in <code className="font-mono">catch_all</code>, confusion causes costly mistakes: either exporting risky/unresolved rows (spiking bounces) or discarding recoverable leads instead of using Deep Check or Re-verify.
                  </dd>
                </div>
                <div className="sm:col-span-2 rounded-lg border border-blue-100 bg-blue-50/50 p-3.5">
                  <dt className="font-semibold text-slate-900">5. Opportunity for Improvement</dt>
                  <dd className="mt-1 text-slate-700 leading-relaxed">
                    Bridge the gap between InboxValid&apos;s accurate verification engine and the user&apos;s campaign decision by organizing results into 4 intent buckets, surfacing credit-transparent recovery actions (Deep Check &amp; Re-verify), explaining every record in plain English, and adding send-safety guardrails at export.
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          {/* 05. Research & Benchmarking */}
          <section id="benchmark" className="scroll-mt-20 space-y-4">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-[#2563EB]">05</span>
              <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                Competitor Benchmarking
              </h2>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3">Dimension</th>
                    <th className="px-4 py-3">
                      <a
                        href="https://www.usebouncer.com/email-verification/"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-slate-900 hover:text-[#2563EB]"
                      >
                        Bouncer <ExternalLink className="h-3 w-3" />
                      </a>
                    </th>
                    <th className="px-4 py-3">
                      <a
                        href="https://www.zerobounce.net/docs/products/analyzing-your-results"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-slate-900 hover:text-[#2563EB]"
                      >
                        ZeroBounce <ExternalLink className="h-3 w-3" />
                      </a>
                    </th>
                    <th className="px-4 py-3 text-[#2563EB]">InboxValid Opportunity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-600">
                  <tr>
                    <td className="px-4 py-3 font-semibold text-slate-900">Status Model</td>
                    <td className="px-4 py-3">
                      4 primary statuses (<code className="font-mono">deliverable</code>, <code className="font-mono">risky</code>, <code className="font-mono">undeliverable</code>, <code className="font-mono">unknown</code>) + separate 0–5 Toxicity score.
                    </td>
                    <td className="px-4 py-3">
                      7 statuses + 25+ <code className="font-mono">sub_status</code> codes, each paired in docs with an explicit &ldquo;What to do&rdquo; label.
                    </td>
                    <td className="px-4 py-3 text-slate-800">
                      Keep all 8 precise statuses, but layer 4 intuitive decision buckets on top inside the UI.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold text-slate-900">Visual Summary</td>
                    <td className="px-4 py-3">
                      Color-coded donut chart, estimated bounce %, and plain-English cleaning recommendation pill.
                    </td>
                    <td className="px-4 py-3">
                      Color-coded breakdown bar, Phase 2 catch-all panel, plus downloadable <code className="font-mono">_overview.pdf</code>.
                    </td>
                    <td className="px-4 py-3 text-slate-800">
                      Replace raw account counters on job overview with a clickable proportional breakdown bar &amp; list health verdict.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold text-slate-900">Export Flow</td>
                    <td className="px-4 py-3">
                      4 export presets (<code className="font-mono">All</code>, <code className="font-mono">Safe to Send</code>, <code className="font-mono">Send with Caution</code>, <code className="font-mono">Custom</code>) + live bounce simulator.
                    </td>
                    <td className="px-4 py-3">
                      Auto-splits results into 11 pre-named CSVs inside a ZIP (<code className="font-mono">_valid.csv</code>, <code className="font-mono">_rejected.csv</code>) + column picker.
                    </td>
                    <td className="px-4 py-3 text-slate-800">
                      Combine preset scopes + custom category checkboxes + send-safety warning when unsafe statuses are included.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold text-slate-900">Catch-All &amp; Unknowns</td>
                    <td className="px-4 py-3">
                      Groups catch-all under Risky (<code className="font-mono">low_deliverability</code>); unknown &amp; duplicates uncharged.
                    </td>
                    <td className="px-4 py-3">
                      Optional Phase 2 Catch-All validation (up to 12h) + 0–10 AI Quality Score; unknowns credited back.
                    </td>
                    <td className="px-4 py-3 text-slate-800">
                      Differentiate via instant on-demand <strong>Deep Check</strong> (+3 cr only when resolved) and 1-click <strong>Re-verify Unknowns</strong>.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* 06. Design Opportunity */}
          <section id="opportunity" className="scroll-mt-20 space-y-4">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-[#2563EB]">06</span>
              <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                Design Strategy &amp; Principles
              </h2>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <p className="text-sm font-medium text-slate-900">
                Central Objective: &ldquo;Help users understand the health of their email list and confidently decide what to do next.&rdquo;
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                {[
                  ["Clarity over density", "Group 8 technical statuses into 4 human decisions: Safe to Send, Needs Review, Exclude, Inconclusive."],
                  ["Actionable over decorative", "Every summary metric triggers a concrete filter, Deep Check, Re-verify, or CSV export—no vanity charts."],
                  ["Progressive disclosure", "Keep table rows scannable; move raw MX hosts, flags, and JSON payloads into the contextual inspection drawer."],
                  ["Transparent system behavior", "Explicitly label neutral Trust Score 50 on unknown/blocked and show upfront Deep Check credit rules."],
                  ["Safe defaults & guardrails", "One-click Valid-only export plus explicit warnings when exporting catch-all, risky, or invalid rows."],
                  ["Honest scope boundaries", "Clarify that mailbox verification does not guarantee inbox placement or bypass spam filters."],
                ].map(([title, desc]) => (
                  <div key={title} className="rounded-lg border border-slate-200/80 p-3.5">
                    <div className="font-semibold text-slate-900">{title}</div>
                    <p className="mt-1 text-slate-600 leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 07. Proposed Solution */}
          <section id="solution" className="scroll-mt-20 space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-semibold text-[#2563EB]">07</span>
                <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                  Proposed Solution &amp; Flow Comparison
                </h2>
              </div>
              <Link
                href="/inboxvalid-redesign"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
              >
                Test all 4 screens live <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Interactive Before / After Flow Diagram */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-semibold text-slate-900">
                  User Flow Comparison: Post-Bulk Verification
                </div>
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setFlowMode("after")}
                    className={`rounded-md px-3 py-1 font-medium transition ${
                      flowMode === "after" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600"
                    }`}
                  >
                    Redesigned Flow
                  </button>
                  <button
                    type="button"
                    onClick={() => setFlowMode("before")}
                    className={`rounded-md px-3 py-1 font-medium transition ${
                      flowMode === "before" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600"
                    }`}
                  >
                    Current Public Pattern
                  </button>
                </div>
              </div>

              {flowMode === "before" ? (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-4 text-xs">
                  {[
                    ["1. Bulk Job Finishes", "Overview logs '24,880 processed, 21,402 valid' alongside global KPIs."],
                    ["2. Missing Context", "User must manually infer what happened to the remaining 3,478 emails."],
                    ["3. Raw Technical Table/CSV", "User filters 8 statuses & 13 columns without decision presets."],
                    ["4. High Uncertainty", "Risk of exporting catch-alls/role emails or discarding uncharged unknowns."],
                  ].map(([step, text]) => (
                    <div key={step} className="rounded-lg border border-rose-200 bg-rose-50/40 p-3">
                      <div className="font-semibold text-rose-900">{step}</div>
                      <p className="mt-1 text-slate-600">{text}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-4 text-xs">
                  {[
                    ["1. Verification Overview", "Health verdict, clickable distribution bar, 4 decision buckets, credit ledger."],
                    ["2. Decision-Guided Results", "Intent presets + 8 status chips, inline guidance column, smart select-all."],
                    ["3. Plain-Language Drawer", "Explains status, neutral 50 trust score, real MX/gateway flags & JSON."],
                    ["4. Safe Action & Export", "Run Deep Check on catch-alls, Re-verify unknowns, or export guarded CSV."],
                  ].map(([step, text]) => (
                    <div key={step} className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-3">
                      <div className="font-semibold text-emerald-900">{step}</div>
                      <p className="mt-1 text-slate-600">{text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 4 Screen Walkthrough Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                {
                  num: "Screen 1",
                  title: "Verification Overview",
                  desc: "Replaces passive account counters with a job-level health verdict, clickable proportional bar, 4 decision buckets, credit refund ledger, and prioritized next actions.",
                },
                {
                  num: "Screen 2",
                  title: "Verification Results",
                  desc: "Combines decision presets with granular 8-status filtering, search, sortable columns, inline guidance copy, and an explicit page-vs-all-matching selection banner.",
                },
                {
                  num: "Screen 3",
                  title: "Email Details Drawer",
                  desc: "Slide-over inspection with keyboard arrow stepping, plain-English verdict & checklist, verified InboxValid API signals, raw JSON toggle, and single-row actions.",
                },
                {
                  num: "Screen 4",
                  title: "Action & Export Modal",
                  desc: "Scoped export presets (Valid only, Suppression, Filtered, Selection, Custom), live row counts, real CSV download matching InboxValid's schema, and unsafe-send warnings.",
                },
              ].map((card) => (
                <div key={card.num} className="rounded-xl border border-slate-200 bg-white p-5 space-y-1.5">
                  <div className="font-mono text-[11px] font-semibold text-[#2563EB]">{card.num}</div>
                  <h3 className="text-sm font-semibold text-slate-900">{card.title}</h3>
                  <p className="text-xs leading-relaxed text-slate-600">{card.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 08. Design Decisions */}
          <section id="decisions" className="scroll-mt-20 space-y-4">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-[#2563EB]">08</span>
              <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                Key Design Decisions
              </h2>
            </div>

            <div className="space-y-3">
              {[
                {
                  icon: Sparkles,
                  title: "Layering 4 decision buckets over 8 statuses (instead of merging statuses)",
                  rationale:
                    "Technical users rely on InboxValid's 8 exact API statuses (e.g., distinguishing blocked from unknown or invalid_syntax from invalid). Grouping them visually into Safe / Review / Exclude / Inconclusive reduces cognitive load for marketers while keeping 100% API fidelity underneath.",
                },
                {
                  icon: ShieldAlert,
                  title: "Explicitly flagging Trust Score '50*' as a neutral placeholder on unknown & blocked",
                  rationale:
                    "In InboxValid's API, unknown and blocked return trust_score: 50 because the server gave no verdict. Displaying a plain '50' bar next to a catch-all '55' misleads users into thinking a blocked address is 'half deliverable'. Tagging it 50* (Neutral) prevents false confidence.",
                },
                {
                  icon: CheckCircle2,
                  title: "Surfacing Deep Check & Re-verify cost mechanics directly at the point of action",
                  rationale:
                    "Users hesitate to run add-on checks when pricing feels opaque. Showing 'up to 3 × N credits (0 extra if unresolved)' for Deep Check and '0 credits charged — retry now' for Unknowns turns hidden billing rules into trust-building UX.",
                },
                {
                  icon: Layers,
                  title: "Separating '25 rows on this page' from 'Select all N matching records'",
                  rationale:
                    "Ambiguous select-all checkboxes cause silent export errors (users think they exported 112 valid leads when they only exported page 1). An explicit banner eliminates selection mismatch across paginated datasets.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="rounded-xl border border-slate-200 bg-white p-5 flex gap-3.5">
                    <div className="mt-0.5 rounded-lg border border-slate-200 bg-slate-50 p-2 h-fit text-[#2563EB]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.rationale}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 09. Expected Impact */}
          <section id="impact" className="scroll-mt-20 space-y-4">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-[#2563EB]">09</span>
              <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                Expected Impact (Proposed Metrics to Validate)
              </h2>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <p className="text-xs text-slate-500">
                Note: As a design evaluation prototype, no live production telemetry has been collected. Below are the proposed metrics and instrumentation targets to validate this redesign in an A/B or cohort rollout.
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
                {[
                  ["Time-to-First-Safe-Export", "Median seconds from job settlement (status=settled) to first Valid CSV download."],
                  ["Deep Check Adoption on B2B Lists", "% of jobs with >15% catch_all share that trigger post-job Deep Check."],
                  ["Unsafe Export Error Rate", "% of exports accidentally including invalid or disposable rows without suppression intent."],
                  ["Unknown Re-verify Completion", "% of jobs with unknown rows where users trigger 'Re-verify unknowns' within 24h."],
                  ["Decision Filter Usage", "Share of sessions using decision presets or status chips vs. downloading unfiltered all-rows CSVs."],
                  ["Post-Job Comprehension Score", "Single-question in-app CES/confidence rating: 'How confident are you in which emails to send?'"],
                ].map(([metric, def]) => (
                  <div key={metric} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
                    <div className="font-semibold text-slate-900">{metric}</div>
                    <p className="mt-1 text-slate-600 leading-relaxed">{def}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 10. Reflection */}
          <section id="reflection" className="scroll-mt-20 space-y-4 pb-12">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-[#2563EB]">10</span>
              <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                Reflection &amp; What I Would Investigate Next
              </h2>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3 text-xs leading-relaxed text-slate-600">
              <p>
                <strong className="text-slate-900">1. Audit the live authenticated Bulk Lists screen:</strong> With workspace access, I would run 5–8 moderated task sessions watching real growth/RevOps users interpret a completed 25k-row B2B list and export a HubSpot-ready CSV.
              </p>
              <p>
                <strong className="text-slate-900">2. Validate the &ldquo;AI Summaries&rdquo; roadmap feature safely:</strong> InboxValid&apos;s homepage previews upcoming plain-language AI list summaries. Designing those summaries directly inside Screen 1 (grounded strictly in provider ratios, catch-all concentration, and domain audit links—never inventing verdicts) is a natural next iteration.
              </p>
              <p>
                <strong className="text-slate-900">3. Resolve pre-export integration friction:</strong> Since HubSpot, Apollo, and Google Sheets integrations currently rely heavily on CSV/API routes, adding saved export column presets per destination tool would cut repetitive spreadsheet cleanup.
              </p>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <span className="text-slate-500">Ready to inspect every interaction?</span>
                <Link
                  href="/inboxvalid-redesign"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition"
                >
                  Open Working Prototype (/inboxvalid-redesign)
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
