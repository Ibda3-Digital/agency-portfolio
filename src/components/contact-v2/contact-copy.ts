// Contact V2 configurator copy (design-references/contact-v2). Status and validation messages stay in
// the shared Contact / Validation namespaces.
import type { ServiceId } from "@/lib/services-catalog";

export type ContactLocale = "fr" | "en" | "ar";
export const TYPE_IDS = ["site", "app", "ecommerce", "ai", "automation", "other"] as const;
export const GOAL_IDS = ["clients", "sales", "automate", "improve"] as const;
export const BUDGET_IDS = ["lt10", "10to30", "gt30", "tbd"] as const;
export type TypeId = (typeof TYPE_IDS)[number];
export type GoalId = (typeof GOAL_IDS)[number];
export type BudgetId = (typeof BUDGET_IDS)[number];

/** A service link (?service=) preselects the project type it belongs to. */
export const TYPE_OF_SERVICE: Record<ServiceId, TypeId> = {
  web: "site",
  booking: "site",
  "website-repair": "site",
  mobile: "app",
  ecommerce: "ecommerce",
  ai: "ai",
  automation: "automation",
  seo: "other",
  maintenance: "other",
  "video-editing": "other",
  "reels-editing": "other",
  "graphic-design": "other",
};

type Opt = { title: string; sub: string };
export type ContactCopy = {
  eyebrow: string;
  h1: [string, string];
  lead: string;
  step: (n: number) => string;
  q1: string;
  q2: string;
  qBudget: string;
  q3: string;
  types: Record<TypeId, Opt>;
  goals: Record<GoalId, Opt>;
  budgets: Record<BudgetId, string>;
  typeRequired: string;
  goalRequired: string;
  name: string;
  email: string;
  phone: string;
  description: string;
  privacy: string;
  back: string;
  next: string;
  submit: string;
  orChat: string;
  /** Click-to-call line under the WhatsApp button (number shown as written). */
  call: string;
  chat: string;
  msgType: string;
  msgGoals: string;
  msgBudget: string;
  trust: [Opt, Opt, Opt];
};

export const CONTACT: Record<ContactLocale, ContactCopy> = {
  fr: {
    eyebrow: "Contact",
    h1: ["Imaginez votre prochain", "projet."],
    lead: "Dites-nous ce que vous voulez construire. En quelques étapes simples, nous comprenons votre besoin et vous proposons une approche adaptée.",
    step: (n) => `Étape ${n} sur 3`,
    q1: "Que souhaitez-vous créer ?",
    q2: "Quels sont vos objectifs ?",
    qBudget: "Quel est votre budget ?",
    q3: "Parlez-nous de votre projet.",
    types: {
      site: { title: "Site web", sub: "Vitrine, réservation, etc." },
      app: { title: "Application", sub: "Web ou mobile" },
      ecommerce: { title: "E-commerce", sub: "Vente en ligne" },
      ai: { title: "Solution IA", sub: "Automatisation, assistant…" },
      automation: { title: "Automatisation", sub: "Gain de temps, process…" },
      other: { title: "Autre projet", sub: "Parlez-nous de votre idée" },
    },
    goals: {
      clients: { title: "Attirer", sub: "plus de clients" },
      sales: { title: "Augmenter", sub: "mes ventes" },
      automate: { title: "Automatiser", sub: "mes opérations" },
      improve: { title: "Améliorer", sub: "une solution existante" },
    },
    budgets: { lt10: "< 10 000 MAD", "10to30": "10 000 – 30 000 MAD", gt30: "30 000+ MAD", tbd: "À définir ensemble" },
    typeRequired: "Choisissez un type de projet.",
    goalRequired: "Choisissez au moins un objectif.",
    name: "Nom et prénom",
    email: "Email",
    phone: "Téléphone / WhatsApp",
    description: "Décrivez brièvement votre projet",
    privacy: "Vos informations restent confidentielles et ne seront jamais partagées.",
    back: "Retour",
    next: "Continuer",
    submit: "Envoyer ma demande",
    orChat: "Ou discutez directement avec nous",
    call: "Ou appelez-nous :",
    chat: "Discuter sur WhatsApp",
    msgType: "Projet",
    msgGoals: "Objectifs",
    msgBudget: "Budget",
    trust: [
      { title: "Horaires", sub: "Lundi – vendredi : 09:00 – 18:00" },
      { title: "Personnalisé", sub: "Des solutions adaptées à vos objectifs." },
      { title: "Sans engagement", sub: "Discutez librement avec notre équipe." },
    ],
  },
  en: {
    eyebrow: "Contact",
    h1: ["Imagine your next", "project."],
    lead: "Tell us what you want to build. In a few simple steps, we understand your needs and propose a suitable approach.",
    step: (n) => `Step ${n} of 3`,
    q1: "What would you like to create?",
    q2: "What are your goals?",
    qBudget: "What is your budget?",
    q3: "Tell us about your project.",
    types: {
      site: { title: "Website", sub: "Showcase, booking, etc." },
      app: { title: "Application", sub: "Web or mobile" },
      ecommerce: { title: "E-commerce", sub: "Online sales" },
      ai: { title: "AI solution", sub: "Automation, assistant…" },
      automation: { title: "Automation", sub: "Save time, processes…" },
      other: { title: "Other project", sub: "Tell us your idea" },
    },
    goals: {
      clients: { title: "Attract", sub: "more customers" },
      sales: { title: "Increase", sub: "my sales" },
      automate: { title: "Automate", sub: "my operations" },
      improve: { title: "Improve", sub: "an existing solution" },
    },
    budgets: { lt10: "< 10,000 MAD", "10to30": "10,000 – 30,000 MAD", gt30: "30,000+ MAD", tbd: "To be defined together" },
    typeRequired: "Choose a project type.",
    goalRequired: "Choose at least one goal.",
    name: "Full name",
    email: "Email",
    phone: "Phone / WhatsApp",
    description: "Briefly describe your project",
    privacy: "Your information stays confidential and will never be shared.",
    back: "Back",
    next: "Continue",
    submit: "Send my request",
    orChat: "Or chat with us directly",
    call: "Or call us:",
    chat: "Chat on WhatsApp",
    msgType: "Project",
    msgGoals: "Goals",
    msgBudget: "Budget",
    trust: [
      { title: "Opening hours", sub: "Monday–Friday: 09:00–18:00" },
      { title: "Personal", sub: "Solutions shaped around your goals." },
      { title: "No commitment", sub: "Talk freely with our team." },
    ],
  },
  ar: {
    eyebrow: "تواصل معنا",
    h1: ["تخيّل مشروعك", "القادم."],
    lead: "أخبرنا بما تريد بناءه. في خطوات بسيطة نفهم حاجتك ونقترح عليك مقاربة مناسبة.",
    step: (n) => `الخطوة ${n} من 3`,
    q1: "ماذا تريد أن تُنشئ؟",
    q2: "ما هي أهدافك؟",
    qBudget: "ما هي ميزانيتك؟",
    q3: "حدّثنا عن مشروعك.",
    types: {
      site: { title: "موقع إلكتروني", sub: "تعريفي، حجز، إلخ." },
      app: { title: "تطبيق", sub: "ويب أو هاتف" },
      ecommerce: { title: "تجارة إلكترونية", sub: "البيع عبر الإنترنت" },
      ai: { title: "حل بالذكاء الاصطناعي", sub: "أتمتة، مساعد…" },
      automation: { title: "أتمتة", sub: "توفير الوقت، العمليات…" },
      other: { title: "مشروع آخر", sub: "حدّثنا عن فكرتك" },
    },
    goals: {
      clients: { title: "جذب", sub: "عملاء أكثر" },
      sales: { title: "زيادة", sub: "مبيعاتي" },
      automate: { title: "أتمتة", sub: "عملياتي" },
      improve: { title: "تحسين", sub: "حل موجود" },
    },
    budgets: { lt10: "أقل من 10 000 درهم", "10to30": "10 000 – 30 000 درهم", gt30: "+30 000 درهم", tbd: "نحدّدها معاً" },
    typeRequired: "اختر نوع المشروع.",
    goalRequired: "اختر هدفاً واحداً على الأقل.",
    name: "الاسم الكامل",
    email: "البريد الإلكتروني",
    phone: "الهاتف / واتساب",
    description: "صف مشروعك باختصار",
    privacy: "معلوماتك تبقى سرية ولن تتم مشاركتها أبداً.",
    back: "رجوع",
    next: "متابعة",
    submit: "أرسل طلبي",
    orChat: "أو تحدّث معنا مباشرة",
    call: "أو اتصل بنا:",
    chat: "تحدّث على واتساب",
    msgType: "المشروع",
    msgGoals: "الأهداف",
    msgBudget: "الميزانية",
    trust: [
      { title: "أوقات العمل", sub: "من الاثنين إلى الجمعة: 09:00 – 18:00" },
      { title: "مخصّص", sub: "حلول مكيّفة مع أهدافك." },
      { title: "دون التزام", sub: "تحدّث بحرية مع فريقنا." },
    ],
  },
};
