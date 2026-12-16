// Message namespaces sent to the browser (NextIntlClientProvider). Only client components need them;
// server components read every namespace on the server. tests/client-messages.test.ts checks that
// every useTranslations("…") in a "use client" file is listed here.
export const CLIENT_NAMESPACES = [
  "Nav",
  "Footer",
  "Home",
  "HomeV2",
  "Services",
  "Portfolio",
  "Contact",
  "Validation",
  "Diagnosis",
  "Comparison",
  "WhatsApp",
  "Cookies",
  "Assistant",
  "Privacy",
] as const;
