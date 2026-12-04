import type { Metadata } from "next";
import { PrototypeShell } from "@/components/prototype/PrototypeShell";

export const metadata: Metadata = {
  title: "InboxValid Bulk Verification Redesign — Interactive Prototype",
  description:
    "Functional frontend prototype redesigning InboxValid's completed bulk email verification overview, results table, detail drawer, and CSV export workflow.",
};

export default function InboxValidRedesignPage() {
  return <PrototypeShell />;
}
