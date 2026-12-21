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

/** Approved commercial copy (web + mobile only): hero text, types list, optional convert block, page FAQ. */
export type Commercial = {
  heroLine: string;
  heroText: string;
  types: { title: string; items: { name: string; text: string; page?: DetailPageId }[] };
  convert?: { title: string; text: string; page: DetailPageId; link: string };
  faq: { q: string; a: string }[];
};

type Copy = {
  commercial: Partial<Record<DetailPageId, Commercial>>;
  seeService: string;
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
    seeService: "Voir le service",
    commercial: {
      web: {
        heroLine: "Un site web conçu pour développer votre activité",
        heroText: "Nous créons des sites internet professionnels à Marrakech, adaptés à votre image, à votre secteur et à vos objectifs : attirer des clients, générer des demandes de devis ou faciliter les réservations.",
        types: {
          title: "Quel type de site internet pour votre entreprise ?",
          items: [
            { name: "Site vitrine", text: "présentez votre entreprise, vos services et vos coordonnées." },
            { name: "Site de réservation", text: "permettez à vos clients de réserver directement en ligne.", page: "booking" },
            { name: "Site e-commerce", text: "commercialisez vos produits avec une boutique adaptée à votre activité.", page: "ecommerce" },
            { name: "Refonte de site", text: "modernisez votre site existant et améliorez son expérience utilisateur.", page: "website-repair" },
            { name: "Plateforme sur mesure", text: "développez des fonctionnalités adaptées à vos besoins spécifiques." },
          ],
        },
        convert: {
          title: "Transformez vos visiteurs en clients",
          text: "Un site professionnel doit aller au-delà du design. Nous intégrons, selon vos besoins, des fonctionnalités qui simplifient le parcours de vos clients : contact WhatsApp, formulaires de devis, réservation en ligne, présentation de vos services et référencement local.",
          page: "seo",
          link: "En savoir plus sur le référencement",
        },
        faq: [
          { q: "Combien coûte la création d'un site web à Marrakech ?", a: "À partir de 2 500 MAD pour un site vitrine, 3 500 MAD avec réservation en ligne et 5 000 MAD pour une boutique e-commerce. Le prix final dépend du périmètre ; nom de domaine, hébergement et fonctionnalités avancées non inclus." },
          { q: "Combien de temps faut-il pour créer un site internet ?", a: "À titre indicatif : 5 à 10 jours pour un site vitrine, 7 à 14 jours avec réservation en ligne, 10 à 21 jours pour une boutique e-commerce. Le délai dépend du périmètre et de la disponibilité de vos contenus." },
          { q: "Pouvez-vous améliorer mon site existant ?", a: "Oui. Nous proposons un diagnostic gratuit pour identifier les problèmes de design, de performance, de référencement et d'expérience utilisateur." },
          { q: "Pouvez-vous intégrer WhatsApp et les réservations ?", a: "Oui. Nous pouvons intégrer des boutons WhatsApp, des formulaires et des systèmes de réservation adaptés à votre activité." },
          { q: "Mon site sera-t-il visible sur Google ?", a: "Nous intégrons les bases techniques du référencement naturel. Le positionnement dépend ensuite de la concurrence, du contenu et des optimisations continues." },
          { q: "Pourrai-je modifier mon site après sa livraison ?", a: "Selon la solution retenue, un espace de gestion vous permet de modifier vos contenus. Nous proposons également des services de maintenance et d'accompagnement." },
        ],
      },
      mobile: {
        heroLine: "Des applications web et mobiles adaptées à votre entreprise",
        heroText: "Ibda3 Digital développe des applications sur mesure à Marrakech pour améliorer l'expérience de vos clients, simplifier la gestion de votre activité et digitaliser vos processus métier.",
        types: {
          title: "Des applications pour vos besoins métier",
          items: [
            { name: "Applications mobiles", text: "solutions iOS et Android pour vos clients et collaborateurs." },
            { name: "Applications web", text: "outils accessibles directement depuis un navigateur." },
            { name: "Applications de gestion", text: "centralisation des informations et simplification des opérations." },
            { name: "Tableaux de bord", text: "suivi des indicateurs et visualisation des données." },
            { name: "Intégrations et automatisation", text: "connexion de vos outils et réduction des tâches manuelles.", page: "ai-automation" },
          ],
        },
        faq: [
          { q: "Combien coûte le développement d'une application ?", a: "Sur devis : le prix dépend des fonctionnalités, des plateformes ciblées et des intégrations nécessaires. Nous établissons le devis après étude de votre projet." },
          { q: "Quelle est la différence entre une application web et mobile ?", a: "Une application web fonctionne depuis un navigateur, tandis qu'une application mobile est installée sur un smartphone. Nous vous aidons à choisir la solution adaptée." },
          { q: "Pouvez-vous connecter une application à notre système existant ?", a: "Oui, sous réserve de compatibilité technique et des accès disponibles. Nous étudions les possibilités d'intégration avant le développement." },
          { q: "Pouvez-vous développer une première version MVP ?", a: "Oui. Une première version permet de tester les fonctionnalités essentielles avant d'investir dans un développement plus complet." },
          { q: "Proposez-vous un accompagnement après le lancement ?", a: "Nous proposons des solutions de maintenance, de support et d'évolution adaptées aux besoins du projet." },
        ],
      },
    },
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
    seeService: "See the service",
    commercial: {
      web: {
        heroLine: "A website built to grow your business",
        heroText: "We create professional websites in Marrakech, tailored to your brand, your sector and your goals: attracting customers, generating quote requests or making bookings easier.",
        types: {
          title: "What kind of website does your business need?",
          items: [
            { name: "Showcase website", text: "present your business, your services and your contact details." },
            { name: "Booking website", text: "let your customers book directly online.", page: "booking" },
            { name: "E-commerce website", text: "sell your products with a shop suited to your business.", page: "ecommerce" },
            { name: "Website redesign", text: "modernise your existing site and improve its user experience.", page: "website-repair" },
            { name: "Custom platform", text: "build features tailored to your specific needs." },
          ],
        },
        convert: {
          title: "Turn your visitors into customers",
          text: "A professional website has to go beyond design. Depending on your needs, we build in features that make your customers' journey simpler: WhatsApp contact, quote request forms, online booking, a clear presentation of your services and local SEO.",
          page: "seo",
          link: "More about SEO",
        },
        faq: [
          { q: "How much does a website cost in Marrakech?", a: "From 2,500 MAD for a business website, 3,500 MAD with online booking and 5,000 MAD for an e-commerce store. The final price depends on the scope; domain name, hosting and advanced features are not included." },
          { q: "How long does it take to build a website?", a: "As an indication: 5–10 days for a business website, 7–14 days with online booking, 10–21 days for an e-commerce store. The timeline depends on the scope and when your content is ready." },
          { q: "Can you improve my existing website?", a: "Yes. We offer a free diagnosis to identify design, performance, SEO and user-experience issues." },
          { q: "Can you integrate WhatsApp and bookings?", a: "Yes. We can add WhatsApp buttons, forms and booking systems suited to your business." },
          { q: "Will my website be visible on Google?", a: "We build in the technical foundations of SEO. Rankings then depend on the competition, the content and ongoing optimisation." },
          { q: "Will I be able to edit my website after delivery?", a: "Depending on the solution chosen, an admin area lets you edit your content. We also offer maintenance and support services." },
        ],
      },
      mobile: {
        heroLine: "Web and mobile applications built for your business",
        heroText: "Ibda3 Digital builds custom applications in Marrakech to improve your customers' experience, simplify how you run your business and digitise your business processes.",
        types: {
          title: "Applications for your business needs",
          items: [
            { name: "Mobile apps", text: "iOS and Android solutions for your customers and your team." },
            { name: "Web apps", text: "tools you can use straight from a browser." },
            { name: "Management apps", text: "information in one place and simpler operations." },
            { name: "Dashboards", text: "track your indicators and visualise your data." },
            { name: "Integrations & automation", text: "connect your tools and cut down on manual tasks.", page: "ai-automation" },
          ],
        },
        faq: [
          { q: "How much does it cost to develop an app?", a: "Quoted on request: the price depends on the features, the target platforms and the integrations needed. We prepare the quote after reviewing your project." },
          { q: "What is the difference between a web app and a mobile app?", a: "A web app runs in a browser, while a mobile app is installed on a smartphone. We help you choose the right solution." },
          { q: "Can you connect an app to our existing system?", a: "Yes, subject to technical compatibility and the access available. We review the integration options before development." },
          { q: "Can you build a first MVP version?", a: "Yes. A first version lets you test the essential features before investing in fuller development." },
          { q: "Do you offer support after launch?", a: "We offer maintenance, support and further development tailored to the project's needs." },
        ],
      },
    },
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
    seeService: "اكتشف الخدمة",
    commercial: {
      web: {
        heroLine: "موقع إلكتروني مصمَّم لتنمية نشاطك",
        heroText: "ننشئ مواقع إلكترونية احترافية في مراكش، تناسب هويتك وقطاعك وأهدافك: جذب العملاء، أو تلقّي طلبات عروض الأسعار، أو تسهيل الحجوزات.",
        types: {
          title: "أيّ موقع إلكتروني يناسب شركتك؟",
          items: [
            { name: "موقع تعريفي", text: "قدّم شركتك وخدماتك ومعلومات الاتصال بك." },
            { name: "موقع حجز", text: "مكّن عملاءك من الحجز مباشرة عبر الإنترنت.", page: "booking" },
            { name: "متجر إلكتروني", text: "بِع منتجاتك عبر متجر يناسب نشاطك.", page: "ecommerce" },
            { name: "إعادة تصميم الموقع", text: "حدّث موقعك الحالي وحسّن تجربة المستخدم فيه.", page: "website-repair" },
            { name: "منصة مخصّصة", text: "طوّر وظائف تلائم احتياجاتك الخاصة." },
          ],
        },
        convert: {
          title: "حوّل زوارك إلى عملاء",
          text: "الموقع الاحترافي يجب أن يتجاوز التصميم. ندمج فيه، حسب احتياجاتك، وظائف تسهّل مسار عملائك: التواصل عبر واتساب، ونماذج طلب عرض السعر، والحجز عبر الإنترنت، وعرض خدماتك، وتحسين الظهور في نتائج البحث المحلية.",
          page: "seo",
          link: "المزيد عن تحسين محركات البحث",
        },
        faq: [
          { q: "كم تكلفة إنشاء موقع إلكتروني في مراكش؟", a: "ابتداءً من 2500 درهم للموقع التعريفي، و3500 درهم للموقع مع حجز عبر الإنترنت، و5000 درهم للمتجر الإلكتروني. يتوقف السعر النهائي على نطاق المشروع، ولا يشمل اسم النطاق والاستضافة والوظائف المتقدمة." },
          { q: "كم يستغرق إنشاء موقع إلكتروني؟", a: "بشكل تقديري: من 5 إلى 10 أيام للموقع التعريفي، ومن 7 إلى 14 يوماً للموقع مع الحجز، ومن 10 إلى 21 يوماً للمتجر الإلكتروني. تتوقف المدة على نطاق المشروع وجاهزية محتواك." },
          { q: "هل يمكنكم تحسين موقعي الحالي؟", a: "نعم. نقدّم تشخيصًا مجانيًا لتحديد مشاكل التصميم والأداء والظهور في محركات البحث وتجربة المستخدم." },
          { q: "هل يمكنكم دمج واتساب والحجوزات؟", a: "نعم. يمكننا إضافة أزرار واتساب ونماذج وأنظمة حجز تناسب نشاطك." },
          { q: "هل سيظهر موقعي على Google؟", a: "ندمج الأسس التقنية لتحسين محركات البحث. أمّا الترتيب فيتوقف بعد ذلك على المنافسة والمحتوى والتحسينات المستمرة." },
          { q: "هل سأتمكن من تعديل موقعي بعد تسليمه؟", a: "حسب الحل المعتمد، تتيح لك لوحة إدارة تعديل محتواك. كما نقدّم خدمات الصيانة والمرافقة." },
        ],
      },
      mobile: {
        heroLine: "تطبيقات ويب وموبايل تناسب شركتك",
        heroText: "تطوّر إبداع ديجيتال تطبيقات مخصّصة في مراكش لتحسين تجربة عملائك، وتبسيط إدارة نشاطك، ورقمنة عملياتك.",
        types: {
          title: "تطبيقات تلبّي احتياجات عملك",
          items: [
            { name: "تطبيقات الموبايل", text: "حلول لـ iOS و Android لعملائك وفريقك." },
            { name: "تطبيقات الويب", text: "أدوات تعمل مباشرة من المتصفح." },
            { name: "تطبيقات الإدارة", text: "تجميع المعلومات في مكان واحد وتبسيط العمليات." },
            { name: "لوحات المتابعة", text: "تتبّع المؤشرات وعرض البيانات بصريًا." },
            { name: "الربط والأتمتة", text: "ربط أدواتك وتقليل المهام اليدوية.", page: "ai-automation" },
          ],
        },
        faq: [
          { q: "كم تكلفة تطوير تطبيق؟", a: "حسب عرض السعر: يتوقف السعر على الوظائف والمنصات المستهدفة وعمليات الربط المطلوبة. نُعدّ عرض السعر بعد دراسة مشروعك." },
          { q: "ما الفرق بين تطبيق الويب وتطبيق الموبايل؟", a: "يعمل تطبيق الويب من المتصفح، بينما يُثبَّت تطبيق الموبايل على الهاتف الذكي. نساعدك على اختيار الحل المناسب." },
          { q: "هل يمكنكم ربط تطبيق بنظامنا الحالي؟", a: "نعم، شريطة التوافق التقني وتوفّر صلاحيات الوصول. ندرس إمكانيات الربط قبل بدء التطوير." },
          { q: "هل يمكنكم تطوير نسخة أولى (MVP)؟", a: "نعم. تتيح النسخة الأولى اختبار الوظائف الأساسية قبل الاستثمار في تطوير أشمل." },
          { q: "هل تقدّمون مرافقة بعد الإطلاق؟", a: "نقدّم حلولًا للصيانة والدعم والتطوير تناسب احتياجات المشروع." },
        ],
      },
    },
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
