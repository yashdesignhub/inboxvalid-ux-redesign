import type { Metadata } from "next";
import { CaseStudyView } from "@/components/case-study/CaseStudyView";

export const metadata: Metadata = {
  title: "InboxValid UX Audit & Case Study — Tvaram Product Design Evaluation",
  description:
    "UX audit, competitor research (Bouncer & ZeroBounce), problem statement, design strategy, and evaluation metrics for InboxValid's bulk email verification experience.",
};

export default function InboxValidCaseStudyPage() {
  return <CaseStudyView />;
}
