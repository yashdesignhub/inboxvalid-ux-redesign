import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Layers, MailCheck, ShieldCheck } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2563EB] text-white">
              <MailCheck className="h-4 w-4" />
            </span>
            <span className="text-sm font-semibold tracking-tight">InboxValid · Product Design &amp; Frontend Evaluation</span>
          </div>
          <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600">
            Tvaram (Bengaluru)
          </span>
        </div>
      </header>

      <main className="mx-auto flex-1 w-full max-w-5xl px-6 py-12 sm:py-16 space-y-10">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-[#2563EB]">
            Deep UX Audit &amp; Focused Bulk Verification Redesign
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Help users understand the health of their email list and confidently decide what to do next.
          </h1>
          <p className="text-base leading-relaxed text-slate-600">
            An end-to-end UX investigation, competitor benchmark (Bouncer &amp; ZeroBounce), and production-quality frontend prototype for{" "}
            <a
              href="https://inboxvalid.com/"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-[#2563EB] hover:underline"
            >
              InboxValid
            </a>
            —focused on the post-completion bulk email verification workflow.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Link
            href="/inboxvalid-redesign"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-[#2563EB] hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                  <Layers className="h-5 w-5" />
                </span>
                <span className="font-mono text-xs text-slate-400">/inboxvalid-redesign</span>
              </div>
              <h2 className="mt-5 text-lg font-semibold text-slate-900 group-hover:text-[#2563EB] transition">
                Interactive Product Prototype
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Explore the 4 redesigned screens: Verification Overview, Decision-Guided Results Table, Plain-Language Detail Drawer, and Safe CSV Export + Deep Check &amp; Re-verify flows.
              </p>
              <ul className="mt-4 space-y-1.5 text-xs text-slate-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  240-record B2B &amp; 120-record webinar sample datasets
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Working search, filters, sorting, pagination &amp; select-all-matching
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Real CSV download matching InboxValid&apos;s documented API schema
                </li>
              </ul>
            </div>

            <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#2563EB]">
              Open Working Prototype
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>

          <Link
            href="/inboxvalid-case-study"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-slate-900 hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-800">
                  <BookOpen className="h-5 w-5" />
                </span>
                <span className="font-mono text-xs text-slate-400">/inboxvalid-case-study</span>
              </div>
              <h2 className="mt-5 text-lg font-semibold text-slate-900">
                UX Audit &amp; Case Study Presentation
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Read the 10-part design narrative: live product audit with real screenshots, UX problem statement, Bouncer &amp; ZeroBounce benchmark, design rationale, and proposed metrics.
              </p>
              <ul className="mt-4 space-y-1.5 text-xs text-slate-600">
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-slate-700" />
                  Confirmed observations clearly separated from behind-login assumptions
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-slate-700" />
                  Before-and-after user flows &amp; annotated design decisions
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-slate-700" />
                  Verified competitor comparison with direct source links
                </li>
              </ul>
            </div>

            <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
              Read Case Study
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>
        </div>
      </main>
    </div>
  );
}
