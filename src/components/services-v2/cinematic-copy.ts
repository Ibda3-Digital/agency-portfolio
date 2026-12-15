// Services V2 cinematic sections (design-references/services-v2). The full service catalogue,
// comparison and FAQ below them keep using the Services / Comparison messages.
export type SvcLocale = "fr" | "en" | "ar";

type Copy = {
  eyebrow: string;
  h1: [string, string];
  lead: string;
  ctaTalk: string;
  ctaBrief: string;
  expEyebrow: string;
  expTitle: [string, string];
  expText: string;
  cards: { title: [string, string]; text: string }[];
  discover: string;
  apEyebrow: string;
  apTitle: [string, string];
  steps: string[];
  whyTitle: [string, string];
  why: string[];
  finTitle: [string, string];
  finCta: string;
  finWa: string;
};

export const SVC: Record<SvcLocale, Copy> = {
  fr: {
    eyebrow: "Nos services",
    h1: ["Des solutions digitales complètes pour développer", "votre activité."],
    lead: "Sites web, applications, IA et automatisation : nous créons des solutions sur mesure, performantes et durables.",
    ctaTalk: "Parler de votre projet",
    ctaBrief: "Voir en bref",
    expEyebrow: "Nos expertises",
    expTitle: ["Nos services, un seul objectif :", "votre croissance."],
    expText: "Un écosystème de services complémentaires pour attirer plus de clients, améliorer votre performance et gagner du temps.",
    cards: [
      { title: ["Sites &", "Expériences Web"], text: "Des sites modernes, rapides et convertissants." },
      { title: ["Applications &", "Plateformes"], text: "Des applications sur mesure pour vos besoins métier." },
      { title: ["IA &", "Automatisation"], text: "Des outils intelligents qui vous font gagner du temps et en efficacité." },
      { title: ["Data &", "Performance"], text: "Analyse, optimisation et suivi de vos résultats." },
    ],
    discover: "Découvrir",
    apEyebrow: "Notre approche",
    apTitle: ["De l’idée au résultat, une méthode claire", "et efficace."],
    steps: ["Comprendre", "Concevoir", "Développer", "Lancer & Grandir"],
    whyTitle: ["Pourquoi choisir", "Ibda3 Digital ?"],
    why: ["Solutions sur mesure", "Approche business orientée ROI", "Accompagnement de A à Z", "Support réactif et durable"],
    finTitle: ["Prêt à transformer votre projet en", "résultats concrets ?"],
    finCta: "Demander un devis",
    finWa: "Écrire sur WhatsApp",
  },
  en: {
    eyebrow: "Our services",
    h1: ["Complete digital solutions to grow", "your business."],
    lead: "Websites, applications, AI and automation: we build tailored, high-performing and lasting solutions.",
    ctaTalk: "Talk about your project",
    ctaBrief: "At a glance",
    expEyebrow: "Our expertise",
    expTitle: ["Our services, one goal:", "your growth."],
    expText: "A set of complementary services to win more customers, improve your performance and save time.",
    cards: [
      { title: ["Websites &", "Web Experiences"], text: "Modern, fast websites that convert." },
      { title: ["Applications &", "Platforms"], text: "Custom applications built around how you work." },
      { title: ["AI &", "Automation"], text: "Smart tools that save you time and make you more efficient." },
      { title: ["Data &", "Performance"], text: "Analysis, optimisation and tracking of your results." },
    ],
    discover: "Discover",
    apEyebrow: "Our approach",
    apTitle: ["From idea to results, a clear", "and effective method."],
    steps: ["Understand", "Design", "Build", "Launch & Grow"],
    whyTitle: ["Why choose", "Ibda3 Digital?"],
    why: ["Tailored solutions", "Business-first, ROI-driven approach", "Support from start to finish", "Responsive, long-term support"],
    finTitle: ["Ready to turn your project into", "real results?"],
    finCta: "Request a quote",
    finWa: "Message us on WhatsApp",
  },
  ar: {
    eyebrow: "خدماتنا",
    h1: ["حلول رقمية متكاملة لتطوير", "نشاطك."],
    lead: "مواقع وتطبيقات وذكاء اصطناعي وأتمتة: نبني حلولًا مخصّصة، عالية الأداء ومستدامة.",
    ctaTalk: "تحدّث عن مشروعك",
    ctaBrief: "نظرة سريعة",
    expEyebrow: "خبراتنا",
    expTitle: ["خدماتنا، وهدف واحد:", "نموّك."],
    expText: "منظومة خدمات متكاملة لجذب عملاء أكثر وتحسين أدائك وتوفير وقتك.",
    cards: [
      { title: ["المواقع", "والتجارب الرقمية"], text: "مواقع حديثة وسريعة تحقّق التحويل." },
      { title: ["التطبيقات", "والمنصّات"], text: "تطبيقات مخصّصة حسب احتياجات عملك." },
      { title: ["الذكاء الاصطناعي", "والأتمتة"], text: "أدوات ذكية توفّر وقتك وترفع كفاءتك." },
      { title: ["البيانات", "والأداء"], text: "تحليل نتائجك وتحسينها ومتابعتها." },
    ],
    discover: "اكتشف",
    apEyebrow: "منهجيتنا",
    apTitle: ["من الفكرة إلى النتيجة، منهجية واضحة", "وفعّالة."],
    steps: ["الفهم", "التصميم", "التطوير", "الإطلاق والنمو"],
    whyTitle: ["لماذا تختار", "إبداع ديجيتال؟"],
    why: ["حلول مخصّصة", "مقاربة عملية موجّهة نحو العائد", "مرافقة من البداية إلى النهاية", "دعم سريع ومستدام"],
    finTitle: ["مستعد لتحويل مشروعك إلى", "نتائج ملموسة؟"],
    finCta: "اطلب عرض سعر",
    finWa: "راسلنا عبر واتساب",
  },
};
