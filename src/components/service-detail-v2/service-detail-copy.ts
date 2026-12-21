// Service Detail V2 (design-references/service-detail-v2) — copy that the existing ServiceDetail
// messages do not hold. Title, tagline, intro, features, steps, tools and CTA stay in src/messages.
// No results, durations, prices or guarantees here (same rules as the existing service copy).
import type { DetailPageId } from "@/lib/services-catalog";

export type SdLocale = "fr" | "en" | "ar";
export type SectorId = "hotels" | "restaurants" | "spas" | "shops" | "brands" | "artisans" | "rental" | "companies" | "more";
export type HighlightIcon = "responsive" | "search" | "content" | "payment" | "stock" | "mobile" | "apps" | "bell" | "offline" | "audit" | "speed" | "console" | "update" | "shield" | "backup" | "diagnosis" | "fix" | "calendar" | "bot" | "flow";

type ServiceCopy = { highlights: [string, string, string]; deliverables: string[] };

/** Real portfolio screenshots in the hero laptop (web + e-commerce only; the other heroes are HTML compositions). */
export const SCREENS: Partial<Record<DetailPageId, { src: string; avif?: string; w: number; h: number }>> = {
  web: { src: "/portfolio-v2/dandana-1920.webp", avif: "/portfolio-v2/dandana-1920.avif", w: 1920, h: 1200 },
  ecommerce: { src: "/projects/aylani-parfums.webp", w: 1280, h: 720 },
};

/** Hero interface copy: generic, labelled illustrative, no client names or results. */
export type Visuals = {
  sample: string;
  site: string;
  phone: { app: string; hello: string; pick: string; days: string[]; slots: string[]; guests: string; cta: string; tabs: string[]; notif: string; notifTime: string };
  seo: { title: string; range: string; impressions: string; clicks: string; queries: string; q: string[]; vitals: string; good: string };
  monitor: { title: string; status: string; rows: [string, string][]; uptime: string; response: string; alert: string };
  diag: { title: string; done: string; issues: [string, string][]; levels: string[]; footer: string };
  auto: { title: string; status: string; rows: [string, string][]; toast: string };
};


/** Highlight icons follow the order of each service's three highlights. */
export const HIGHLIGHT_ICONS: Record<DetailPageId, [HighlightIcon, HighlightIcon, HighlightIcon]> = {
  web: ["responsive", "search", "content"],
  ecommerce: ["payment", "stock", "mobile"],
  mobile: ["apps", "bell", "offline"],
  seo: ["audit", "speed", "console"],
  maintenance: ["update", "shield", "backup"],
  "website-repair": ["diagnosis", "fix", "speed"],
  booking: ["calendar", "bell", "mobile"],
  "ai-automation": ["flow", "bot", "update"],
};

export const IDEAL: Record<DetailPageId, SectorId[]> = {
  web: ["hotels", "restaurants", "spas", "shops", "companies", "more"],
  ecommerce: ["shops", "brands", "artisans", "companies", "more"],
  mobile: ["restaurants", "hotels", "rental", "companies", "more"],
  seo: ["hotels", "restaurants", "spas", "shops", "companies", "more"],
  maintenance: ["hotels", "restaurants", "shops", "companies", "more"],
  "website-repair": ["hotels", "restaurants", "spas", "shops", "companies", "more"],
  booking: ["hotels", "restaurants", "spas", "rental", "more"],
  "ai-automation": ["hotels", "restaurants", "shops", "companies", "more"],
};

type Copy = {
  visuals: Visuals;
  eyebrow: string;
  breadcrumb: string;
  deliverablesTitle: string;
  idealTitle: string;
  sectors: Record<SectorId, string>;
  services: Record<DetailPageId, ServiceCopy>;
  /** Answer block + FAQ + related links. Answers are built from this page's own facts (tools, steps). */
  brief: { title: string; what: string; where: string; whereText: string; forWhom: string; faqTitle: string; qWhere: string; qTools: string; qSteps: string; related: string; article: string; project: string; portfolio: string };
};

export const SD: Record<SdLocale, Copy> = {
  fr: {
    visuals: {
      sample: "Interface illustrative",
      site: "votre-site.ma",
      phone: { app: "Réservation", hello: "Bonjour", pick: "Choisissez une date", days: ["Lun", "Mar", "Mer", "Jeu", "Ven"], slots: ["10:00", "14:30", "18:00"], guests: "2 personnes", cta: "Confirmer", tabs: ["Accueil", "Réserver", "Profil"], notif: "Rappel : votre réservation est demain.", notifTime: "maintenant" },
      seo: { title: "Visibilité sur la recherche", range: "28 derniers jours", impressions: "Impressions", clicks: "Clics", queries: "Requêtes", q: ["riad marrakech", "restaurant guéliz", "spa marrakech"], vitals: "Core Web Vitals", good: "Bon" },
      monitor: { title: "Surveillance du site", status: "En ligne", rows: [["Disponibilité", "En ligne"], ["Certificat SSL", "Valide"], ["Sauvegarde", "Effectuée"], ["Mises à jour", "À jour"]], uptime: "30 derniers jours", response: "Temps de réponse", alert: "Sauvegarde quotidienne effectuée" },
      diag: { title: "Diagnostic du site", done: "Analyse terminée", issues: [["Formulaire de contact : envoi en échec", "0"], ["Menu masqué sur mobile", "1"], ["Images trop lourdes", "2"], ["Lien cassé dans le pied de page", "3"]], levels: ["Critique", "Important", "Moyen", "Faible"], footer: "Corrections classées par priorité, devis avant intervention" },
      auto: { title: "Automatisation", status: "Active", rows: [["Nouvelle demande reçue", "Enregistrée"], ["Réponse au client", "Envoyée"], ["Relance programmée", "Planifiée"], ["Équipe notifiée", "Envoyée"]], toast: "Demande transmise à votre équipe" },
    },
    eyebrow: "Service",
    breadcrumb: "Fil d'Ariane",
    brief: { title: "En bref", what: "Le service", where: "Où", whereText: "Ibda3 Digital est basée à Marrakech et travaille avec des entreprises partout au Maroc et ailleurs.", forWhom: "Pour qui", faqTitle: "Questions fréquentes", qWhere: "Travaillez-vous en dehors de Marrakech ?", qTools: "Quels outils et technologies utilisez-vous ?", qSteps: "Comment se déroule le projet ?", related: "Services liés", article: "À lire sur le blog", project: "Réalisation", portfolio: "Voir nos réalisations" },
    deliverablesTitle: "Ce que vous obtenez",
    idealTitle: "Idéal pour",
    sectors: {
      hotels: "Riads & hôtels",
      restaurants: "Restaurants",
      spas: "Spas & salons",
      shops: "Boutiques",
      brands: "Marques & créateurs",
      artisans: "Artisans",
      rental: "Agences de location",
      companies: "Entreprises",
      more: "Et plus",
    },
    services: {
      web: {
        highlights: ["Responsive", "Optimisé SEO", "CMS intégré"],
        deliverables: ["Un site sur mesure, à votre image", "Des pages adaptées au mobile et à l'ordinateur", "Un espace pour modifier vos contenus", "Les bases du référencement (SEO)", "Une prise en main à la mise en ligne"],
      },
      ecommerce: {
        highlights: ["Paiement sécurisé", "Gestion des stocks", "Pensé mobile"],
        deliverables: ["Une boutique en ligne à votre image", "Un catalogue produits avec filtres et recherche", "Le paiement en ligne et les options de livraison", "Le suivi des commandes et des stocks", "Une prise en main de l'administration"],
      },
      mobile: {
        highlights: ["iOS & Android", "Notifications push", "Mode hors ligne"],
        deliverables: ["Une application iOS et Android", "Des maquettes validées avant le développement", "Les notifications et la synchronisation des données", "La publication sur l'App Store et le Play Store", "Un suivi après le lancement"],
      },
      seo: {
        highlights: ["Audit technique", "Core Web Vitals", "Search Console"],
        deliverables: ["Un audit technique de votre site", "Les mots-clés et les pages à travailler", "Des optimisations on-page", "Search Console et Analytics configurés", "Des rapports avec recommandations"],
      },
      maintenance: {
        highlights: ["Mises à jour", "Sécurité", "Sauvegardes"],
        deliverables: ["Des mises à jour régulières", "Des sauvegardes de votre site", "Une surveillance de la sécurité et de la disponibilité", "Un support technique", "Des rapports réguliers"],
      },
      "website-repair": {
        highlights: ["Diagnostic gratuit", "Correctifs", "Performance"],
        deliverables: ["Un diagnostic initial gratuit", "Les problèmes classés par priorité", "Un devis clair avant toute intervention", "Les corrections réalisées et vérifiées", "Un parcours plus simple pour vos clients"],
      },
      booking: {
        highlights: ["Calendrier en ligne", "Confirmation e-mail ou WhatsApp", "Pensé mobile"],
        deliverables: ["Un parcours de réservation intégré à votre site", "Un calendrier de vos disponibilités", "Des confirmations par e-mail ou WhatsApp", "Un suivi des réservations pour votre équipe", "Une prise en main à la mise en ligne"],
      },
      "ai-automation": {
        highlights: ["Relances automatiques", "Assistants IA", "Outils connectés"],
        deliverables: ["Une cartographie de vos tâches répétitives", "Des automatisations : relances, notifications, formulaires", "Un assistant IA pour vos questions fréquentes, si utile", "La connexion entre votre site et vos outils", "Des tests sur des cas concrets et une prise en main"],
      },
    },
  },
  en: {
    visuals: {
      sample: "Illustrative interface",
      site: "your-site.com",
      phone: { app: "Booking", hello: "Hello", pick: "Choose a date", days: ["Mon", "Tue", "Wed", "Thu", "Fri"], slots: ["10:00", "14:30", "18:00"], guests: "2 guests", cta: "Confirm", tabs: ["Home", "Book", "Profile"], notif: "Reminder: your booking is tomorrow.", notifTime: "now" },
      seo: { title: "Search visibility", range: "Last 28 days", impressions: "Impressions", clicks: "Clicks", queries: "Queries", q: ["riad marrakech", "restaurant gueliz", "spa marrakech"], vitals: "Core Web Vitals", good: "Good" },
      monitor: { title: "Site monitoring", status: "Online", rows: [["Uptime", "Online"], ["SSL certificate", "Valid"], ["Backup", "Done"], ["Updates", "Up to date"]], uptime: "Last 30 days", response: "Response time", alert: "Daily backup completed" },
      diag: { title: "Site diagnosis", done: "Scan complete", issues: [["Contact form: sending fails", "0"], ["Menu hidden on mobile", "1"], ["Images too heavy", "2"], ["Broken link in the footer", "3"]], levels: ["Critical", "Important", "Medium", "Low"], footer: "Fixes ranked by priority, quote before any work" },
      auto: { title: "Automation", status: "Active", rows: [["New enquiry received", "Saved"], ["Reply to customer", "Sent"], ["Follow-up scheduled", "Planned"], ["Team notified", "Sent"]], toast: "Enquiry passed to your team" },
    },
    eyebrow: "Service",
    breadcrumb: "Breadcrumb",
    brief: { title: "At a glance", what: "The service", where: "Where", whereText: "Ibda3 Digital is based in Marrakech and works with businesses across Morocco and beyond.", forWhom: "Who it's for", faqTitle: "Frequently asked questions", qWhere: "Do you work outside Marrakech?", qTools: "Which tools and technologies do you use?", qSteps: "How does the project work?", related: "Related services", article: "Read on the blog", project: "Project", portfolio: "See our work" },
    deliverablesTitle: "What you get",
    idealTitle: "Ideal for",
    sectors: {
      hotels: "Riads & hotels",
      restaurants: "Restaurants",
      spas: "Spas & salons",
      shops: "Shops",
      brands: "Brands & makers",
      artisans: "Artisans",
      rental: "Rental agencies",
      companies: "Companies",
      more: "And more",
    },
    services: {
      web: {
        highlights: ["Responsive", "SEO-ready", "Built-in CMS"],
        deliverables: ["A tailor-made website that reflects your brand", "Pages designed for mobile and desktop", "A space to edit your content", "SEO foundations", "A handover at launch"],
      },
      ecommerce: {
        highlights: ["Secure payment", "Stock management", "Mobile-first"],
        deliverables: ["An online shop that reflects your brand", "A product catalogue with filters and search", "Online payment and delivery options", "Order and stock tracking", "A walkthrough of the admin"],
      },
      mobile: {
        highlights: ["iOS & Android", "Push notifications", "Offline mode"],
        deliverables: ["An iOS and Android app", "Designs approved before development", "Notifications and data sync", "Publishing on the App Store and Play Store", "Follow-up after launch"],
      },
      seo: {
        highlights: ["Technical audit", "Core Web Vitals", "Search Console"],
        deliverables: ["A technical audit of your site", "The keywords and pages to work on", "On-page optimisation", "Search Console and Analytics set up", "Reports with recommendations"],
      },
      maintenance: {
        highlights: ["Updates", "Security", "Backups"],
        deliverables: ["Regular updates", "Backups of your site", "Security and uptime monitoring", "Technical support", "Regular reports"],
      },
      "website-repair": {
        highlights: ["Free diagnosis", "Fixes", "Performance"],
        deliverables: ["A free initial diagnosis", "Issues ranked by priority", "A clear quote before any work", "Fixes made and checked", "A simpler path for your customers"],
      },
      booking: {
        highlights: ["Online calendar", "Email or WhatsApp confirmation", "Mobile-first"],
        deliverables: ["A booking journey integrated into your website", "A calendar of your availability", "Confirmations by email or WhatsApp", "Booking tracking for your team", "A handover at launch"],
      },
      "ai-automation": {
        highlights: ["Automatic follow-ups", "AI assistants", "Connected tools"],
        deliverables: ["A map of your repetitive tasks", "Automations: follow-ups, notifications, forms", "An AI assistant for your frequent questions, where useful", "Connections between your website and your tools", "Testing on real cases and a handover"],
      },
    },
  },
  ar: {
    visuals: {
      sample: "واجهة توضيحية",
      site: "your-site.ma",
      phone: { app: "الحجز", hello: "مرحبًا", pick: "اختر تاريخًا", days: ["12", "13", "14", "15", "16"], slots: ["10:00", "14:30", "18:00"], guests: "شخصان", cta: "تأكيد", tabs: ["الرئيسية", "احجز", "حسابي"], notif: "تذكير: حجزك غدًا.", notifTime: "الآن" },
      seo: { title: "الظهور في نتائج البحث", range: "آخر 28 يومًا", impressions: "مرات الظهور", clicks: "النقرات", queries: "عمليات البحث", q: ["رياض مراكش", "مطعم جليز", "سبا مراكش"], vitals: "Core Web Vitals", good: "جيد" },
      monitor: { title: "مراقبة الموقع", status: "متصل", rows: [["التوفر", "متصل"], ["شهادة SSL", "صالحة"], ["النسخ الاحتياطي", "تم"], ["التحديثات", "محدّثة"]], uptime: "آخر 30 يومًا", response: "زمن الاستجابة", alert: "تم النسخ الاحتياطي اليومي" },
      diag: { title: "تشخيص الموقع", done: "اكتمل الفحص", issues: [["نموذج الاتصال: فشل الإرسال", "0"], ["القائمة مخفية على الهاتف", "1"], ["صور ثقيلة جدًا", "2"], ["رابط معطل في التذييل", "3"]], levels: ["حرج", "مهم", "متوسط", "منخفض"], footer: "إصلاحات مرتبة حسب الأولوية، وعرض سعر قبل أي تدخل" },
      auto: { title: "الأتمتة", status: "نشطة", rows: [["طلب جديد", "مسجَّل"], ["الرد على العميل", "مُرسَل"], ["متابعة مبرمجة", "مجدولة"], ["إشعار الفريق", "مُرسَل"]], toast: "تم تحويل الطلب إلى فريقك" },
    },
    eyebrow: "خدمة",
    breadcrumb: "مسار التنقل",
    brief: { title: "باختصار", what: "الخدمة", where: "أين", whereText: "مقرّ إبداع ديجيتال في مراكش، ونعمل مع الشركات في جميع أنحاء المغرب وخارجه.", forWhom: "لمن", faqTitle: "أسئلة شائعة", qWhere: "هل تعملون خارج مراكش؟", qTools: "ما الأدوات والتقنيات التي تستخدمونها؟", qSteps: "كيف يسير المشروع؟", related: "خدمات ذات صلة", article: "اقرأ في المدونة", project: "مشروع", portfolio: "شاهد أعمالنا" },
    deliverablesTitle: "ما تحصل عليه",
    idealTitle: "مثالي لـ",
    sectors: {
      hotels: "الرياضات والفنادق",
      restaurants: "المطاعم",
      spas: "السبا والصالونات",
      shops: "المتاجر",
      brands: "العلامات والمبدعون",
      artisans: "الحرفيون",
      rental: "وكالات الكراء",
      companies: "الشركات",
      more: "وغيرها",
    },
    services: {
      web: {
        highlights: ["متجاوب", "محسّن لمحركات البحث", "نظام إدارة محتوى"],
        deliverables: ["موقع مصمم خصيصًا يعكس هويتك", "صفحات مهيأة للهاتف والحاسوب", "مساحة لتعديل محتواك", "أساسيات تحسين محركات البحث (SEO)", "مرافقة عند الإطلاق"],
      },
      ecommerce: {
        highlights: ["دفع آمن", "إدارة المخزون", "مصمم للهاتف"],
        deliverables: ["متجر إلكتروني يعكس هويتك", "كتالوج منتجات مع فلاتر وبحث", "الدفع الإلكتروني وخيارات التوصيل", "تتبع الطلبات والمخزون", "شرح لاستعمال لوحة الإدارة"],
      },
      mobile: {
        highlights: ["iOS و Android", "إشعارات فورية", "وضع دون اتصال"],
        deliverables: ["تطبيق لـ iOS و Android", "نماذج تصميم مُعتمدة قبل التطوير", "الإشعارات ومزامنة البيانات", "النشر على App Store و Play Store", "متابعة بعد الإطلاق"],
      },
      seo: {
        highlights: ["تدقيق تقني", "Core Web Vitals", "Search Console"],
        deliverables: ["تدقيق تقني لموقعك", "الكلمات المفتاحية والصفحات التي يجب العمل عليها", "تحسينات داخل الصفحات", "إعداد Search Console و Analytics", "تقارير مع توصيات"],
      },
      maintenance: {
        highlights: ["التحديثات", "الأمان", "النسخ الاحتياطية"],
        deliverables: ["تحديثات منتظمة", "نسخ احتياطية لموقعك", "مراقبة الأمان وتوفر الموقع", "دعم تقني", "تقارير منتظمة"],
      },
      "website-repair": {
        highlights: ["تشخيص مجاني", "إصلاحات", "الأداء"],
        deliverables: ["تشخيص أولي مجاني", "المشاكل مرتبة حسب الأولوية", "عرض سعر واضح قبل أي تدخل", "إصلاحات منجزة ومُتحقق منها", "مسار أبسط لعملائك"],
      },
      booking: {
        highlights: ["تقويم عبر الإنترنت", "تأكيد عبر البريد أو واتساب", "مُصمَّم للهواتف"],
        deliverables: ["مسار حجز مدمج في موقعك", "تقويم لمواعيدك المتاحة", "تأكيدات عبر البريد الإلكتروني أو واتساب", "متابعة الحجوزات لفريقك", "مرافقة عند الإطلاق"],
      },
      "ai-automation": {
        highlights: ["متابعات تلقائية", "مساعدون بالذكاء الاصطناعي", "أدوات مترابطة"],
        deliverables: ["تحديد مهامك المتكررة", "أتمتة: متابعات وإشعارات ونماذج", "مساعد ذكي للإجابة عن الأسئلة الشائعة، عند الحاجة", "الربط بين موقعك وأدواتك", "اختبارات على حالات فعلية ومرافقة"],
      },
    },
  },
};
