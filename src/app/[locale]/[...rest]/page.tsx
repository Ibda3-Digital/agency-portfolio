import { notFound } from "next/navigation";

// Any unmatched path under a locale renders [locale]/not-found.tsx (with navbar and footer) as a 404.
// notFound() in generateMetadata too: otherwise the browser-side (streamed) metadata keeps the
// locale layout's "index, follow" instead of the 404's noindex.
export function generateMetadata(): never {
  notFound();
}

export default function CatchAll() {
  notFound();
}
