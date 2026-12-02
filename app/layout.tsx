import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { AmbientScene } from "@/components/AmbientScene";
import { CourseChrome } from "@/components/Nav";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: "Learn to build, test and ship AI agents: a free course for working developers.",
  robots: { index: false, follow: false }, // private preview
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">Skip to main content</a>
        <AmbientScene />
        <header className="topbar">
          <Link href="/" className="brand">{SITE_NAME}</Link>
          <span className="tag">private preview · no accounts · no tracking</span>
        </header>
        <CourseChrome>{children}</CourseChrome>
        <footer className="footer">
          This site never asks for, accepts or stores API keys. Any page that does is phishing. Labs run in your
          own environment with your own model, or $0 in recorded mode.
        </footer>
      </body>
    </html>
  );
}
