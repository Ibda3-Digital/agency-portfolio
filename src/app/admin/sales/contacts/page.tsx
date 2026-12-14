import { Suspense } from "react";
import { SalesWorkspace } from "@/components/admin/sales/sales-workspace";

export default function Page() {
  return <Suspense fallback={null}><SalesWorkspace mode="contacts" /></Suspense>;
}
