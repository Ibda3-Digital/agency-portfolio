import { Geist } from "next/font/google";
import { AdminShell } from "@/components/admin/admin-shell";

/** Admin-only typeface (V2). Scoped to the admin, so the public site keeps its own fonts. */
const geist = Geist({ subsets: ["latin"], variable: "--font-admin", display: "swap" });

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className={geist.variable}><AdminShell>{children}</AdminShell></div>;
}
