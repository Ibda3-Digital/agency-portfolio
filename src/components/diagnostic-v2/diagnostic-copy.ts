// Free website diagnosis landing page (/[locale]/diagnostic-gratuit). FR is the approved direction; EN/AR adapt it.
// No figures beyond what the site already states (homepage diagnosis: "24–48h").
import type { DetailPageId } from "@/lib/services-catalog";

export type DxLocale = "fr" | "en" | "ar";

type DxCopy = {
  crumb: string;
  eyebrow: string;
  h1: string;
  intro: string;
  cta: string;
  checks: { label: string; title: string; text: string; items: { name: string; text: string }[] };
  steps: { label: string; title: string; items: { title: string; desc: string }[] };
  services: { title: string; text: string; see: string; items: { page: DetailPageId; text: string }[] };
  faqTitle: string;
  faq: { q: string; a: string }[];
  final: { title: string; desc: string };
  /** Link from the homepage diagnosis section to this page. */
  homeLink: string;
};

export const DX: Record<DxLocale, DxCopy> = {
  fr: {
    crumb: "Diagnostic gratuit",
    eyebrow: "Diagnostic digital gratuit",
    h1: "Audit et diagnostic gratuit de votre site web à Marrakech",
    intro: "Identifiez les points faibles de votre site internet et découvrez des pistes concrètes pour améliorer votre visibilité, vos performances et votre expérience client.",
    cta: "Demander mon diagnostic gratuit",
    checks: {
      label: "Ce que nous examinons",
      title: "Cinq points clés de votre site",
      text: "Notre équipe examine votre site comme le ferait un visiteur, avec l'aide d'outils d'analyse automatisés.",
      items: [
        { name: "Design", text: "clarté, lisibilité et image que votre site donne de votre entreprise." },
        { name: "Mobile", text: "affichage et confort d'utilisation sur smartphone." },
        { name: "Vitesse", text: "temps de chargement des pages et éléments qui les ralentissent." },
        { name: "SEO", text: "bases techniques et contenus qui aident Google à comprendre votre site." },
        { name: "Parcours client", text: "facilité pour un visiteur de vous contacter, réserver ou acheter." },
      ],
    },
    steps: {
      label: "Comment ça marche",
      title: "Trois étapes, sans engagement",
      items: [
        { title: "Envoyez votre site", desc: "Indiquez l'adresse de votre site et comment vous recontacter, via le formulaire de cette page." },
        { title: "Nous analysons votre présence digitale", desc: "Notre équipe examine votre site, avec l'aide d'outils d'analyse automatisés. Rien n'y est modifié." },
        { title: "Recevez nos recommandations", desc: "Nous vous recontactons par email ou WhatsApp avec nos observations et des pistes concrètes. Chaque réponse est relue par notre équipe avant envoi." },
      ],
    },
    services: {
      title: "Et après le diagnostic ?",
      text: "Vous restez libre de la suite. Si vous souhaitez aller plus loin, nous pouvons vous accompagner :",
      see: "Voir le service",
      items: [
        { page: "website-repair", text: "corriger les problèmes repérés sur votre site actuel." },
        { page: "seo", text: "améliorer votre visibilité sur Google." },
        { page: "web", text: "repartir sur un nouveau site, si l'actuel ne suffit plus." },
      ],
    },
    faqTitle: "Questions fréquentes",
    faq: [
      { q: "Le diagnostic est-il vraiment gratuit ?", a: "Oui. Le diagnostic est gratuit et sans engagement." },
      { q: "Sous quel délai vais-je recevoir le diagnostic ?", a: "Nous visons un retour sous 24 à 48 h. Votre site est examiné par notre équipe et chaque réponse est relue avant envoi : le délai peut varier selon les demandes." },
      { q: "Que comprend l'analyse ?", a: "Cinq points : le design, l'affichage sur mobile, la vitesse de chargement, les bases du SEO et le parcours client, jusqu'à la prise de contact, la réservation ou l'achat." },
      { q: "Suis-je obligé d'acheter une prestation ensuite ?", a: "Non. Le diagnostic est sans obligation d'achat. Vous pouvez appliquer nos recommandations vous-même, avec un autre prestataire ou avec nous." },
      { q: "Allez-vous modifier mon site ?", a: "Non. Aucun accès à votre site n'est requis et rien n'y est modifié pendant le diagnostic. Des modifications ne sont faites que si vous choisissez d'aller plus loin avec l'un de nos services, sur devis." },
    ],
    final: { title: "Prêt à faire le point sur votre site ?", desc: "Envoyez simplement l'adresse de votre site : le diagnostic est gratuit et sans engagement." },
    homeLink: "En savoir plus sur le diagnostic",
  },
  en: {
    crumb: "Free website audit",
    eyebrow: "Free digital diagnosis",
    h1: "Free website audit and diagnosis in Marrakech",
    intro: "Find the weak points of your website and get concrete ideas to improve your visibility, your performance and your customer experience.",
    cta: "Request my free diagnosis",
    checks: {
      label: "What we check",
      title: "Five key areas of your website",
      text: "Our team looks at your website the way a visitor would, with the help of automated analysis tools.",
      items: [
        { name: "Design", text: "clarity, readability and the image your website gives of your business." },
        { name: "Mobile", text: "how your website looks and feels on a smartphone." },
        { name: "Speed", text: "page loading times and what slows them down." },
        { name: "SEO", text: "the technical basics and content that help Google understand your website." },
        { name: "Customer journey", text: "how easily a visitor can contact you, book or buy." },
      ],
    },
    steps: {
      label: "How it works",
      title: "Three steps, no obligation",
      items: [
        { title: "Send us your website", desc: "Enter your website address and how to reach you, using the form on this page." },
        { title: "We analyse your digital presence", desc: "Our team reviews your website with the help of automated analysis tools. Nothing on it is changed." },
        { title: "Receive our recommendations", desc: "We get back to you by email or WhatsApp with our observations and concrete ideas. Every reply is reviewed by our team before it is sent." },
      ],
    },
    services: {
      title: "What happens after the diagnosis?",
      text: "What you do next is up to you. If you want to go further, we can help:",
      see: "See the service",
      items: [
        { page: "website-repair", text: "fix the issues found on your current website." },
        { page: "seo", text: "improve your visibility on Google." },
        { page: "web", text: "start again with a new website, if the current one no longer does the job." },
      ],
    },
    faqTitle: "Frequently asked questions",
    faq: [
      { q: "Is the diagnosis really free?", a: "Yes. The diagnosis is free and comes with no obligation." },
      { q: "How long does it take to receive the diagnosis?", a: "We aim to get back to you within 24–48 hours. Your website is reviewed by our team and every reply is checked before it is sent, so timing can vary with demand." },
      { q: "What does the analysis cover?", a: "Five areas: design, mobile display, loading speed, SEO basics and the customer journey, up to contacting you, booking or buying." },
      { q: "Do I have to buy a service afterwards?", a: "No. There is no obligation to buy anything. You can apply our recommendations yourself, with another provider or with us." },
      { q: "Will you make changes to my website?", a: "No. No access to your website is needed and nothing on it is changed during the diagnosis. Changes are only made if you choose to go further with one of our services, based on a quote." },
    ],
    final: { title: "Ready to take stock of your website?", desc: "Just send us your website address: the diagnosis is free and comes with no obligation." },
    homeLink: "Learn more about the diagnosis",
  },
  ar: {
    crumb: "تشخيص مجاني",
    eyebrow: "تشخيص رقمي مجاني",
    h1: "تدقيق وتشخيص مجاني لموقعك الإلكتروني في مراكش",
    intro: "حدّد نقاط ضعف موقعك الإلكتروني واكتشف أفكارًا عملية لتحسين ظهورك وأداء موقعك وتجربة عملائك.",
    cta: "اطلب تشخيصي المجاني",
    checks: {
      label: "ما الذي نفحصه",
      title: "خمس نقاط أساسية في موقعك",
      text: "يفحص فريقنا موقعك كما يراه الزائر، بالاستعانة بأدوات تحليل آلية.",
      items: [
        { name: "التصميم", text: "الوضوح وسهولة القراءة والصورة التي يعكسها موقعك عن مؤسستك." },
        { name: "الهاتف المحمول", text: "طريقة العرض وسهولة الاستخدام على الهاتف الذكي." },
        { name: "السرعة", text: "مدة تحميل الصفحات والعناصر التي تبطئها." },
        { name: "تحسين محركات البحث (SEO)", text: "الأسس التقنية والمحتوى الذي يساعد Google على فهم موقعك." },
        { name: "مسار العميل", text: "مدى سهولة تواصل الزائر معك أو الحجز أو الشراء." },
      ],
    },
    steps: {
      label: "كيف يتم ذلك",
      title: "ثلاث خطوات دون أي التزام",
      items: [
        { title: "أرسل لنا موقعك", desc: "أدخل عنوان موقعك وطريقة التواصل معك عبر النموذج في هذه الصفحة." },
        { title: "نحلّل حضورك الرقمي", desc: "يفحص فريقنا موقعك بالاستعانة بأدوات تحليل آلية، دون إجراء أي تعديل عليه." },
        { title: "استلم توصياتنا", desc: "نتواصل معك عبر البريد الإلكتروني أو واتساب بملاحظاتنا وأفكار عملية. يراجع فريقنا كل ردّ قبل إرساله." },
      ],
    },
    services: {
      title: "ماذا بعد التشخيص؟",
      text: "القرار بعد ذلك لك. وإن أردت المضيّ أبعد، يمكننا مرافقتك:",
      see: "اكتشف الخدمة",
      items: [
        { page: "website-repair", text: "إصلاح المشاكل التي رصدناها في موقعك الحالي." },
        { page: "seo", text: "تحسين ظهورك على Google." },
        { page: "web", text: "إنشاء موقع جديد، إن لم يعد موقعك الحالي كافيًا." },
      ],
    },
    faqTitle: "أسئلة شائعة",
    faq: [
      { q: "هل التشخيص مجاني فعلًا؟", a: "نعم. التشخيص مجاني ودون أي التزام." },
      { q: "متى أستلم نتيجة التشخيص؟", a: "نسعى إلى الردّ خلال 24 إلى 48 ساعة. يفحص فريقنا موقعك ويراجع كل ردّ قبل إرساله، لذا قد تختلف المدة حسب عدد الطلبات." },
      { q: "ماذا يشمل التحليل؟", a: "خمس نقاط: التصميم، والعرض على الهاتف المحمول، وسرعة التحميل، وأسس تحسين محركات البحث، ومسار العميل حتى التواصل أو الحجز أو الشراء." },
      { q: "هل أنا ملزم بشراء خدمة بعد ذلك؟", a: "لا. التشخيص دون أي التزام بالشراء. يمكنك تطبيق توصياتنا بنفسك، أو مع مقدّم خدمة آخر، أو معنا." },
      { q: "هل ستعدّلون موقعي؟", a: "لا. لا نحتاج إلى أي صلاحية دخول إلى موقعك، ولا نعدّل فيه شيئًا خلال التشخيص. لا تتم أي تعديلات إلا إذا اخترت المضيّ أبعد مع إحدى خدماتنا، بناءً على عرض سعر." },
    ],
    final: { title: "هل أنت مستعد لتقييم موقعك؟", desc: "أرسل لنا عنوان موقعك فقط: التشخيص مجاني ودون أي التزام." },
    homeLink: "اعرف المزيد عن التشخيص",
  },
};
