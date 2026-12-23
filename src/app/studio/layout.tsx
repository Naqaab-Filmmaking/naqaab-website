import type { Metadata } from "next";
import "./studio.css";

export const metadata: Metadata = { title: "Studio", robots: { index: false, follow: false } };
export const instant = false; // never prepared in advance: every page first checks who is asking

export default function StudioLayout({ children }: LayoutProps<"/studio">) {
  return <div className="studio">{children}</div>;
}
