import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "InboxValid — UX Audit, Case Study & Bulk Verification Redesign",
  description:
    "Product design evaluation and functional frontend prototype for InboxValid (Tvaram): transforming completed bulk email verification results into clear, confident decisions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[#F8FAFC] text-[#0F172A] font-sans selection:bg-blue-100 selection:text-blue-900">
        {children}
      </body>
    </html>
  );
}
