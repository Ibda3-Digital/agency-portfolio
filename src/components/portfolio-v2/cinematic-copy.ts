// Portfolio V2 — copy for the cinematic sections (design-references/portfolio-v2). No figures or client results.
export type PfLocale = "fr" | "en" | "ar";
type Copy = {
  eyebrow: string;
  h1: [string, string];
  lead: string;
  discover: string;
  featMeta: string;
  featText: string;
  view: string;
  similar: string;
  galEyebrow: string;
  galTitle: [string, string, string];
  sectors: Record<"terrene" | "aylani-parfums" | "luxury-copro" | "dandana", string>;
  sfEyebrow: string;
  sfTitle: [string, string, string];
  sf: [string, string][];
  ctaTitle: [string, string];
  ctaTalk: string;
  ctaQuote: string;
  newTab: string;
};

export const PF: Record<PfLocale, Copy> = {
  fr: {
    eyebrow: "Nos réalisations",
    h1: ["Des projets concrets, des résultats", "réels."],
    lead: "Sites web, expériences digitales et solutions sur mesure, conçues pour des entreprises qui veulent se développer.",
    discover: "Découvrir nos projets",
    featMeta: "Site web · Restaurant & réservation",
    featText: "Un site élégant et immersif pour présenter l’expérience Dandana et faciliter les réservations.",
    view: "Voir le projet",
    similar: "Parlons d’un projet similaire",
    galEyebrow: "Nos projets",
    galTitle: ["Découvrez quelques-unes de nos", "réalisations", "."],
    sectors: {
      terrene: "Site web · Architecture & design",
      "aylani-parfums": "Site web · Beauté & parfums",
      "luxury-copro": "Site web · Immobilier & copropriété",
      dandana: "Site web · Restaurant & réservation",
    },
    sfEyebrow: "Notre savoir-faire",
    sfTitle: ["Des solutions adaptées à", "chaque besoin", "."],
    sf: [
      ["Sites web", "Sites modernes et performants"],
      ["E-commerce", "Boutiques en ligne simples et efficaces"],
      ["Applications & plateformes", "Solutions métiers sur mesure"],
      ["Automatisation & IA", "Des outils intelligents pour gagner du temps"],
    ],
    ctaTitle: ["Votre projet pourrait être", "le prochain."],
    ctaTalk: "Parlons de votre projet",
    ctaQuote: "Demander un devis",
    newTab: "(nouvel onglet)",
  },
  en: {
    eyebrow: "Our work",
    h1: ["Real projects, real", "results."],
    lead: "Websites, digital experiences and custom solutions, built for businesses that want to grow.",
    discover: "Explore our projects",
    featMeta: "Website · Restaurant & booking",
    featText: "An elegant, immersive website that presents the Dandana experience and makes booking easy.",
    view: "View project",
    similar: "Discuss a similar project",
    galEyebrow: "Our projects",
    galTitle: ["A selection of our", "work", "."],
    sectors: {
      terrene: "Website · Architecture & design",
      "aylani-parfums": "Website · Beauty & fragrance",
      "luxury-copro": "Website · Real estate & co-ownership",
      dandana: "Website · Restaurant & booking",
    },
    sfEyebrow: "Our expertise",
    sfTitle: ["Solutions tailored to", "every need", "."],
    sf: [
      ["Websites", "Modern, high-performance sites"],
      ["E-commerce", "Simple, effective online stores"],
      ["Apps & platforms", "Custom business solutions"],
      ["Automation & AI", "Smart tools that save you time"],
    ],
    ctaTitle: ["Your project could be", "the next one."],
    ctaTalk: "Let’s talk about your project",
    ctaQuote: "Request a quote",
    newTab: "(opens in a new tab)",
  },
  ar: {
    eyebrow: "أعمالنا",
    h1: ["مشاريع ملموسة، ونتائج", "حقيقية."],
    lead: "مواقع إلكترونية وتجارب رقمية وحلول مخصّصة، مصمَّمة للشركات التي تطمح إلى النمو.",
    discover: "اكتشف مشاريعنا",
    featMeta: "موقع ويب · مطعم وحجوزات",
    featText: "موقع أنيق وغامر يقدّم تجربة دندانة ويسهّل الحجز.",
    view: "عرض المشروع",
    similar: "لنناقش مشروعًا مماثلًا",
    galEyebrow: "مشاريعنا",
    galTitle: ["اكتشف بعضًا من", "أعمالنا", "."],
    sectors: {
      terrene: "موقع ويب · هندسة معمارية وتصميم",
      "aylani-parfums": "موقع ويب · تجميل وعطور",
      "luxury-copro": "موقع ويب · عقارات وملكية مشتركة",
      dandana: "موقع ويب · مطعم وحجوزات",
    },
    sfEyebrow: "خبرتنا",
    sfTitle: ["حلول تناسب", "كل احتياج", "."],
    sf: [
      ["مواقع الويب", "مواقع حديثة وعالية الأداء"],
      ["التجارة الإلكترونية", "متاجر إلكترونية بسيطة وفعّالة"],
      ["التطبيقات والمنصات", "حلول أعمال مخصّصة"],
      ["الأتمتة والذكاء الاصطناعي", "أدوات ذكية لتوفير الوقت"],
    ],
    ctaTitle: ["مشروعك قد يكون", "التالي."],
    ctaTalk: "لنتحدث عن مشروعك",
    ctaQuote: "اطلب عرض سعر",
    newTab: "(علامة تبويب جديدة)",
  },
};
