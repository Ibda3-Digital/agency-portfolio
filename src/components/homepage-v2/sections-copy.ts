// Homepage V2 — copy for sections 03–06 (EN/AR are drafts for review). No invented statistics:
// counts are computed from published data, everything else is qualitative.
import type { HV2Locale } from "./copy";

type SecCopy = {
  intro: { title: string; text: string };
  /** [sector, text, related service page] */
  sectors: { title: string; items: [string, string, string][]; more: string }; // [name, text, href]
  why: { title: string; text: string; about: string };
  sol: { eyebrow: string; title: [string, string]; highlight: string; lead: string; more: string; items: [string, string][]; concept: string; demo: string };
  work: { eyebrow: string; title: [string, string]; highlight: string; lead: string; all: string; delivered: string; bespoke: [string, string]; local: [string, string]; view: string; visit: string; concept: string };
  approach: { eyebrow: string; title: [string, string]; highlight: string; lead: string; steps: [string, string][]; ctaTitle: string; ctaHighlight: string; ctaText: string; cta: string };
  diag: { eyebrow: string; title: string; highlight: string; lead: string; points: [string, string][]; or: string; demo: string };
  finale: { eyebrow: string; title: string; highlight: string; lead: string; checks: string[]; primary: string; secondary: string };
};

export const SEC: Record<HV2Locale, SecCopy> = {
  fr: {
    intro: {
      title: "Votre partenaire digital à Marrakech",
      text: "Nous accompagnons les entreprises dans leur transformation digitale : création de sites web, applications sur mesure, systèmes de réservation et automatisation intelligente. Des solutions pensées pour attirer de nouveaux clients, simplifier votre quotidien et développer votre activité.",
    },
    sectors: {
      title: "Des solutions digitales adaptées à votre secteur",
      items: [
        ["Riads et hôtels", "valorisez votre établissement et facilitez les réservations directes.", "/creation-site-web/riad-hotel-marrakech"],
        ["Restaurants et cafés", "présentez votre carte, vos événements et simplifiez les réservations.", "/creation-site-web/restaurant-marrakech"],
        ["Spas et salons de beauté", "améliorez votre visibilité et la prise de rendez-vous.", "/creation-site-web/spa-salon-beaute-marrakech"],
        ["Commerces et boutiques", "développez vos ventes en ligne.", "/services/ecommerce"],
        ["Entreprises et PME", "digitalisez vos processus et automatisez vos tâches répétitives.", "/services/ai-automation"],
      ],
      more: "Voir le service",
    },
    why: {
      title: "Pourquoi choisir Ibda3 Digital ?",
      text: "Basée à Marrakech, notre agence associe design, développement et stratégie digitale pour construire des solutions adaptées à vos objectifs. Nous privilégions une approche sur mesure, avec un accompagnement de la conception à la mise en ligne.",
      about: "En savoir plus sur l’agence",
    },
    sol: { eyebrow: "Nos solutions", title: ["Un écosystème digital", "complet pour développer"], highlight: "votre activité.", lead: "Des solutions qui travaillent ensemble pour attirer, convertir et fidéliser vos clients.", more: "Découvrir",
      items: [["Sites & Expériences Web", "Des sites modernes qui attirent et convertissent."], ["Applications & Plateformes", "Des applications sur mesure pour vos besoins métier."], ["IA & Automatisation", "Des outils intelligents qui vous font gagner du temps."], ["Data & Performance", "Business Intelligence, tableaux de bord et analyses de données."]],
      concept: "Projet concept · Hammam Nour", demo: "Chiffres de démonstration" },
    work: {
      eyebrow: "Nos réalisations", title: ["Des projets concrets,", "à découvrir"], highlight: "en ligne.",
      lead: "Sites web, applications et solutions sur mesure pour des entreprises qui avancent.",
      all: "Voir tous nos projets", delivered: "Projets en ligne", bespoke: ["Sur mesure", "Chaque projet est unique"], local: ["Marrakech", "Une équipe proche de vous"],
      view: "Voir le projet", visit: "Visiter le site", concept: "Projet concept",
    },
    approach: {
      eyebrow: "Notre approche", title: ["Une méthode simple", "et efficace pour concrétiser"], highlight: "votre projet.",
      lead: "De l’idée au lancement, nous vous accompagnons à chaque étape avec une approche claire, agile et centrée sur vos objectifs.",
      steps: [["Comprendre", "Analyse de vos besoins, objectifs et opportunités."], ["Concevoir", "Une solution sur mesure, performante et évolutive."], ["Développer", "Conception, développement et intégration avec soin."], ["Lancer & Grandir", "Mise en ligne, suivi et optimisation continue."]],
      ctaTitle: "Prêt à donner vie", ctaHighlight: "à votre projet ?", ctaText: "Discutons de vos idées et voyons ensemble comment les transformer en une solution concrète, performante et durable.", cta: "Parlons de votre projet",
    },
    diag: {
      eyebrow: "Diagnostic digital gratuit", title: "Découvrez le potentiel de votre", highlight: "présence digitale.",
      lead: "Un audit rapide et personnalisé pour identifier les opportunités d’amélioration de votre site, vos réservations et votre expérience client.",
      points: [["Analyse rapide", "(24–48h)"], ["Recommandations", "concrètes"], ["Plan d’action", "personnalisé"]], or: "ou écrivez-nous sur WhatsApp", demo: "Exemple · données de démonstration",
    },
    finale: { eyebrow: "Ibda3 Digital", title: "Construisons ensemble votre prochaine", highlight: "réussite.", lead: "Un partenaire digital pour créer, automatiser et faire grandir votre activité durablement.", checks: ["Stratégie", "Conception", "Développement", "Accompagnement"], primary: "Démarrer un projet", secondary: "Voir notre approche" },
  },
  en: {
    intro: {
      title: "Your digital partner in Marrakech",
      text: "We help businesses through their digital transformation: website design, custom applications, booking systems and smart automation. Solutions designed to attract new customers, simplify your day-to-day work and grow your business.",
    },
    sectors: {
      title: "Digital solutions tailored to your sector",
      items: [
        ["Riads & hotels", "showcase your property and make direct bookings easier.", "/creation-site-web/riad-hotel-marrakech"],
        ["Restaurants & cafés", "present your menu and events, and make reservations simpler.", "/creation-site-web/restaurant-marrakech"],
        ["Spas & beauty salons", "improve your visibility and make appointments easier to book.", "/creation-site-web/spa-salon-beaute-marrakech"],
        ["Shops & boutiques", "grow your online sales.", "/services/ecommerce"],
        ["Companies & SMEs", "digitise your processes and automate repetitive tasks.", "/services/ai-automation"],
      ],
      more: "See the service",
    },
    why: {
      title: "Why choose Ibda3 Digital?",
      text: "Based in Marrakech, our agency combines design, development and digital strategy to build solutions tailored to your goals. We favour a bespoke approach, with support from design through to launch.",
      about: "More about the agency",
    },
    sol: { eyebrow: "Our solutions", title: ["A complete digital", "ecosystem to grow"], highlight: "your business.", lead: "Solutions that work together to attract, convert and retain your customers.", more: "Discover",
      items: [["Websites & Web Experiences", "Modern websites that attract and convert."], ["Apps & Platforms", "Custom applications for your business needs."], ["AI & Automation", "Smart tools that save you time."], ["Data & Performance", "Business Intelligence, dashboards and data analytics."]],
      concept: "Concept project · Hammam Nour", demo: "Demo figures" },
    work: {
      eyebrow: "Our work", title: ["Real projects", "you can explore"], highlight: "online.",
      lead: "Websites, apps and tailored solutions for companies that move forward.",
      all: "See all projects", delivered: "Projects live", bespoke: ["Tailor-made", "Every project is unique"], local: ["Marrakech", "A team close to you"],
      view: "View project", visit: "Visit site", concept: "Concept project",
    },
    approach: {
      eyebrow: "Our approach", title: ["A simple, effective", "method to bring"], highlight: "your project to life.",
      lead: "From idea to launch, we guide you at every step with a clear, agile approach focused on your goals.",
      steps: [["Understand", "Analysis of your needs, goals and opportunities."], ["Design", "A tailored, high-performing and scalable solution."], ["Build", "Careful design, development and integration."], ["Launch & Grow", "Go-live, monitoring and continuous optimisation."]],
      ctaTitle: "Ready to bring", ctaHighlight: "your project to life?", ctaText: "Let’s discuss your ideas and see together how to turn them into a concrete, high-performing and lasting solution.", cta: "Let’s talk about your project",
    },
    diag: {
      eyebrow: "Free digital diagnosis", title: "Discover the potential of your", highlight: "digital presence.",
      lead: "A quick, personalised audit to find improvement opportunities for your website, your bookings and your customer experience.",
      points: [["Fast analysis", "(24–48h)"], ["Concrete", "recommendations"], ["Personalised", "action plan"]], or: "or message us on WhatsApp", demo: "Example · demo data",
    },
    finale: { eyebrow: "Ibda3 Digital", title: "Let’s build your next", highlight: "success together.", lead: "A digital partner to create, automate and grow your business for the long term.", checks: ["Strategy", "Design", "Development", "Support"], primary: "Start a project", secondary: "See our approach" },
  },
  ar: {
    intro: {
      title: "شريكك الرقمي في مراكش",
      text: "نرافق الشركات في تحوّلها الرقمي: إنشاء المواقع الإلكترونية، والتطبيقات المخصّصة، وأنظمة الحجز، والأتمتة الذكية. حلول مصمّمة لجذب عملاء جدد، وتبسيط عملك اليومي، وتنمية نشاطك.",
    },
    sectors: {
      title: "حلول رقمية تناسب قطاع نشاطك",
      items: [
        ["دور الضيافة والفنادق", "أبرِز مؤسستك وسهّل الحجوزات المباشرة.", "/creation-site-web/riad-hotel-marrakech"],
        ["المطاعم والمقاهي", "اعرض قائمة طعامك وفعالياتك، وبسّط الحجوزات.", "/creation-site-web/restaurant-marrakech"],
        ["مراكز السبا وصالونات التجميل", "عزّز حضورك وسهّل حجز المواعيد.", "/creation-site-web/spa-salon-beaute-marrakech"],
        ["المحلات والمتاجر", "نمِّ مبيعاتك عبر الإنترنت.", "/services/ecommerce"],
        ["الشركات والمقاولات الصغيرة والمتوسطة", "حوّل عملياتك إلى الرقمي وأتمِت مهامك المتكررة.", "/services/ai-automation"],
      ],
      more: "اكتشف الخدمة",
    },
    why: {
      title: "لماذا تختار إبداع ديجيتال؟",
      text: "من مقرّها في مراكش، تجمع وكالتنا بين التصميم والتطوير والاستراتيجية الرقمية لبناء حلول تناسب أهدافك. نعتمد مقاربة مخصّصة، ونرافقك من التصميم إلى الإطلاق.",
      about: "تعرّف أكثر على الوكالة",
    },
    sol: { eyebrow: "حلولنا", title: ["منظومة رقمية متكاملة", "لتطوير"], highlight: "نشاطك.", lead: "حلول تعمل معًا لجذب عملائك وتحويلهم والحفاظ عليهم.", more: "اكتشف",
      items: [["المواقع والتجارب الرقمية", "مواقع حديثة تجذب عملاءك وتحوّلهم."], ["التطبيقات والمنصات", "تطبيقات مخصّصة لاحتياجات عملك."], ["الذكاء الاصطناعي والأتمتة", "أدوات ذكية توفّر وقتك."], ["البيانات والأداء", "ذكاء الأعمال، لوحات المتابعة وتحليل البيانات."]],
      concept: "مشروع مفاهيمي · Hammam Nour", demo: "أرقام توضيحية" },
    work: {
      eyebrow: "أعمالنا", title: ["مشاريع ملموسة", "يمكنك تصفّحها"], highlight: "على الإنترنت.",
      lead: "مواقع وتطبيقات وحلول مخصّصة لشركات تتقدّم.",
      all: "شاهد كل مشاريعنا", delivered: "مشاريع منشورة", bespoke: ["حسب الطلب", "كل مشروع فريد"], local: ["مراكش", "فريق قريب منك"],
      view: "عرض المشروع", visit: "زيارة الموقع", concept: "مشروع مفاهيمي",
    },
    approach: {
      eyebrow: "منهجيتنا", title: ["منهجية بسيطة وفعّالة", "لتحقيق"], highlight: "مشروعك.",
      lead: "من الفكرة إلى الإطلاق، نرافقك في كل مرحلة بمنهجية واضحة ومرنة تركّز على أهدافك.",
      steps: [["الفهم", "تحليل احتياجاتك وأهدافك والفرص المتاحة."], ["التصميم", "حل مخصّص وعالي الأداء وقابل للتطوّر."], ["التطوير", "تصميم وتطوير وتكامل بعناية."], ["الإطلاق والنمو", "النشر والمتابعة والتحسين المستمر."]],
      ctaTitle: "هل أنت مستعد لإطلاق", ctaHighlight: "مشروعك؟", ctaText: "لنتحدث عن أفكارك ونرَ معًا كيف نحوّلها إلى حل ملموس وعالي الأداء ومستدام.", cta: "لنتحدث عن مشروعك",
    },
    diag: {
      eyebrow: "تشخيص رقمي مجاني", title: "اكتشف إمكانات", highlight: "حضورك الرقمي.",
      lead: "تدقيق سريع ومخصّص لتحديد فرص تحسين موقعك وحجوزاتك وتجربة عملائك.",
      points: [["تحليل سريع", "(24–48 ساعة)"], ["توصيات", "عملية"], ["خطة عمل", "مخصّصة"]], or: "أو راسلنا عبر واتساب", demo: "مثال · بيانات توضيحية",
    },
    finale: { eyebrow: "إبداع ديجيتال", title: "لنبنِ معًا", highlight: "نجاحك القادم.", lead: "شريك رقمي للإبداع والأتمتة وتنمية نشاطك على المدى الطويل.", checks: ["الاستراتيجية", "التصميم", "التطوير", "المرافقة"], primary: "ابدأ مشروعك", secondary: "اكتشف منهجيتنا" },
  },
};
