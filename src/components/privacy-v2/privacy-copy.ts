// Privacy V2 — template labels (design-references/privacy-v2). The policy text itself stays in
// messages Privacy.* (approved wording, unchanged).
export type PvLocale = "fr" | "en" | "ar";

export const PV: Record<PvLocale, { breadcrumb: string; askTitle: string; askText: string; contact: string; email: string }> = {
  fr: { breadcrumb: "Fil d'Ariane", askTitle: "Des questions sur vos données ?", askText: "Notre équipe est à votre écoute.", contact: "Nous contacter", email: "E-mail" },
  en: { breadcrumb: "Breadcrumb", askTitle: "Questions about your data?", askText: "Our team is here to help.", contact: "Contact us", email: "Email" },
  ar: { breadcrumb: "مسار التنقل", askTitle: "أسئلة حول بياناتك؟", askText: "فريقنا في خدمتك.", contact: "تواصل معنا", email: "البريد الإلكتروني" },
};
