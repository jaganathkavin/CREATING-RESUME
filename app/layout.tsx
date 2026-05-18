import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ResumeAI Pro | Advanced AI Resume Builder",
  description:
    "A startup-level AI resume builder website with resume generation, ATS optimization, interview prep, LinkedIn tools, analytics, payments, and SaaS features.",
  metadataBase: new URL("https://resumeai-pro.example"),
  openGraph: {
    title: "ResumeAI Pro",
    description:
      "Explore a complete AI career platform concept for resumes, ATS scoring, interviews, portfolios, LinkedIn optimization, and job guidance.",
    type: "website"
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
