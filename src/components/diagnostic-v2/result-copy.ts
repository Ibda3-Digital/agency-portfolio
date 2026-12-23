// Visitor result page (/[locale]/diagnostic-gratuit/resultat/[token]). Every sentence describes what the
// automatic check actually measured (one public page, robots.txt, sitemap, one response-time sample).
// No traffic, ranking, conversion or speed-score claims; impacts say "can", never "will".
import type { DxLocale } from "./diagnostic-copy";

type CheckCopy = { label: string; impact: string; action: string };
type ResultCopy = {
  crumb: string;
  eyebrow: string;
  title: string;
  scoreLabel: string;
  scoreNote: string;
  coverage: (known: number, total: number) => string;
  pendingTitle: string;
  pendingText: string;
  pendingSlow: string;
  manualTitle: string;
  manualText: string;
  insufficientTitle: string;
  insufficientText: string;
  unreadableTitle: string;
  unreadableText: Record<string, string> & { default: string };
  failedTitle: string;
  failedText: string;
  notFoundTitle: string;
  notFoundText: string;
  topTitle: (n: number) => string;
  quality: { complete: string; partial: (known: number, total: number) => string; badge: string };
  perf: {
    labTitle: string; fieldTitle: string; separate: string; source: string; fieldSource: string; pending: string; unavailable: string; failed: string;
    insufficient: string; origin: string; score: string; m: Record<"lcp" | "cls" | "tbt" | "fcp" | "inp", string>; cat: Record<"good" | "ni" | "poor", string>; until: (d: string) => string;
  };
  legacyNote: string;
  offsiteText: (host: string | null) => string;
  tags: { heuristic: string; info: string; na: string };
  noIssues: string;
  impact: string;
  action: string;
  severity: Record<"critical" | "high" | "medium" | "low", string>;
  checksTitle: string;
  status: Record<"pass" | "fail" | "unknown", string>;
  limits: string;
  ctaTitle: string;
  ctaText: string;
  ctaConsult: string;
  ctaWa: string;
  waPrefill: (host: string) => string;
  analysedOn: (date: string) => string;
  checks: Record<string, CheckCopy>;
};

export const RX: Record<DxLocale, ResultCopy> = {
  fr: {
    crumb: "Résultat du diagnostic",
    eyebrow: "Diagnostic technique automatique",
    title: "Votre diagnostic technique",
    scoreLabel: "Score de santé technique",
    scoreNote: "Calculé uniquement à partir des vérifications mesurées, pondérées selon leur importance.",
    coverage: (k, t) => `${k} vérifications mesurées sur ${t}`,
    pendingTitle: "Analyse en cours…",
    pendingText: "Nous lisons la page d'accueil publique de votre site. Cela prend généralement moins d'une minute.",
    pendingSlow: "L'analyse prend plus de temps que prévu. Vous pouvez fermer cette page : votre demande est enregistrée et notre équipe vous recontactera.",
    manualTitle: "Demande enregistrée",
    manualText: "Votre site sera examiné par notre équipe, qui vous recontactera par email ou WhatsApp avec ses observations.",
    insufficientTitle: "Pas assez d'éléments pour un score",
    insufficientText: "Votre page a répondu, mais trop peu d'éléments ont pu être lus pour calculer un score fiable. Notre équipe vérifiera manuellement.",
    unreadableTitle: "Votre site n'a pas pu être lu automatiquement",
    unreadableText: {
      ROBOTS_DISALLOWED: "Le fichier robots.txt de votre site demande aux outils automatiques de ne pas lire cette page. Nous l'avons respecté.",
      ROBOTS_UNREACHABLE: "Le fichier robots.txt de votre site n'a pas répondu correctement ; par prudence, la page n'a pas été lue.",
      BLOCKED: "Cette adresse ne correspond pas à un site public accessible.",
      UNVERIFIED: "La page a répondu, mais avec une protection anti-robot ou sans contenu lisible.",
      default: "Le site n'a pas répondu, ou a répondu avec une erreur, au moment de l'analyse.",
    },
    failedTitle: "L'analyse automatique n'a pas abouti",
    failedText: "Votre demande est bien enregistrée. Notre équipe examinera votre site manuellement.",
    notFoundTitle: "Lien invalide ou expiré",
    notFoundText: "Ce lien de résultat n'existe pas ou a expiré (30 jours). Vous pouvez demander un nouveau diagnostic.",
    topTitle: (n) => (n === 0 ? "Points prioritaires" : n === 1 ? "Le point prioritaire" : `Les ${n} points prioritaires`),
    quality: {
      complete: "Résultat complet : tous les critères notés ont été mesurés.",
      partial: (k, t) => `Score partiel : calculé uniquement sur les ${k} critères mesurés (sur ${t}). ${t - k === 1 ? "Le critère non mesuré n'est pas inclus et pourrait modifier ce score." : `Les ${t - k} critères non mesurés ne sont pas inclus et pourraient modifier ce score.`}`,
      badge: "Score partiel",
    },
    perf: {
      labTitle: "Performance mobile — test simulé (Lighthouse)",
      fieldTitle: "Expérience réelle sur mobile (Chrome, 28 jours)",
      separate: "Mesure séparée : elle ne change pas le score de santé technique.",
      source: "Mesuré avec PageSpeed Insights (Google).",
      fieldSource: "Données du rapport Chrome UX (Google), 75e percentile des visites.",
      pending: "Mesure de la performance mobile en cours…",
      unavailable: "Performance mobile indisponible pour le moment. Aucun chiffre n'est affiché plutôt qu'une estimation.",
      failed: "La mesure de la performance mobile n'a pas abouti. Aucun chiffre n'est affiché.",
      insufficient: "Pas assez de visites Chrome réelles pour publier ces données.",
      origin: "Données de l'ensemble du site (pas assez de visites sur cette page seule).",
      score: "Score Lighthouse",
      m: { lcp: "Affichage du contenu principal (LCP)", cls: "Stabilité visuelle (CLS)", tbt: "Temps de blocage (TBT)", fcp: "Premier affichage (FCP)", inp: "Réactivité (INP)" },
      cat: { good: "Bon", ni: "À améliorer", poor: "Lent" },
      until: (d) => `Période jusqu'au ${d}`,
    },
    legacyNote: "Score calculé avec une version antérieure de nos critères.",
    offsiteText: (host) => `Cette adresse redirige vers un autre site web${host ? ` (${host})` : ""}. Nous n'attribuons pas son résultat à votre domaine : aucun score n'est affiché.`,
    tags: { heuristic: "Estimation", info: "Information", na: "Non applicable" },
    noIssues: "Aucun problème détecté parmi les vérifications mesurées.",
    impact: "Impact possible",
    action: "Action recommandée",
    severity: { critical: "Critique", high: "Élevée", medium: "Moyenne", low: "Faible" },
    checksTitle: "Vérifications mesurées",
    status: { pass: "OK", fail: "À corriger", unknown: "Non mesuré" },
    limits: "Ce diagnostic lit une seule page publique, son robots.txt et son sitemap, avec une seule mesure du temps de réponse. Il ne mesure ni le trafic, ni le classement Google, ni l'expérience réelle sur mobile.",
    ctaTitle: "Envie d'aller plus loin ?",
    ctaText: "Nous pouvons passer ces résultats en revue avec vous et vous proposer un plan d'action adapté.",
    ctaConsult: "Demander une consultation",
    ctaWa: "Discuter sur WhatsApp",
    waPrefill: (h) => `Bonjour, j'ai reçu le diagnostic de ${h} et j'aimerais en parler.`,
    analysedOn: (d) => `Analysé le ${d}`,
    checks: {
      E_REACHABLE: { label: "La page répond", impact: "Une page qui ne répond pas est inaccessible aux visiteurs comme aux moteurs de recherche.", action: "Vérifiez l'hébergement et la configuration du serveur pour que la page réponde correctement." },
      E_HTTPS: { label: "Adresse en HTTPS", impact: "Sans HTTPS, les navigateurs peuvent signaler le site comme « non sécurisé ».", action: "Installez un certificat SSL et servez le site en HTTPS." },
      E_VIEWPORT: { label: "Balise viewport mobile", impact: "Sans cette balise, les téléphones peuvent afficher la page en version réduite. (Seule la balise est vérifiée, pas l'affichage réel.)", action: "Ajoutez la balise meta viewport (width=device-width)." },
      E_CONTACT: { label: "Lien ou formulaire de contact", impact: "Aucun moyen de contact n'a été trouvé sur la page lue, ce qui peut freiner les demandes.", action: "Ajoutez un lien téléphone, email, WhatsApp ou un formulaire visible." },
      E_TITLE: { label: "Titre de la page", impact: "Le titre est souvent repris dans les résultats de recherche ; absent, la page est moins claire.", action: "Ajoutez une balise title décrivant votre activité." },
      E_DESCRIPTION: { label: "Meta description", impact: "Sans description, les moteurs choisissent eux-mêmes l'extrait affiché.", action: "Rédigez une meta description courte et précise." },
      E_HTTP_REDIRECT: { label: "Redirection http → https", impact: "Les visiteurs arrivant en http peuvent rester sur la version non sécurisée.", action: "Redirigez toutes les adresses http vers https (301)." },
      E_RESPONSE_TIME: { label: "Réponse du serveur (une mesure)", impact: "Une mesure depuis notre serveur a dépassé 3 secondes ; une page lente peut décourager les visiteurs.", action: "Vérifiez l'hébergement, le cache et le poids de la page." },
      E_H1: { label: "Titre principal (H1)", impact: "La page n'a aucun titre H1, ce qui rend sa structure moins claire.", action: "Ajoutez un titre H1 décrivant le sujet de la page." },
      E_PAGE_SIZE: { label: "Taille du HTML", impact: "Le HTML dépasse 500 Ko. C'est un indice, pas une preuve de lenteur : seule une mesure de performance peut le confirmer.", action: "Vérifiez si le code intégré à la page (scripts, données) peut être allégé." },
      E_HSTS: { label: "En-tête HSTS", impact: "Sans HSTS, le navigateur n'impose pas automatiquement HTTPS.", action: "Activez l'en-tête Strict-Transport-Security." },
      E_CANONICAL: { label: "Lien canonique", impact: "Sans lien canonique, des versions en double de la page peuvent coexister.", action: "Ajoutez une balise link rel=\"canonical\"." },
      E_SITEMAP: { label: "Sitemap", impact: "Sans sitemap, les moteurs découvrent vos pages moins facilement.", action: "Publiez un sitemap.xml et déclarez-le dans robots.txt." },
      E_STRUCTURED_DATA: { label: "Données structurées", impact: "Sans données structurées, les moteurs comprennent moins bien votre activité.", action: "Ajoutez des données Schema.org (LocalBusiness, Organization…)." },
      E_LANG: { label: "Langue déclarée", impact: "Sans langue déclarée, navigateurs et lecteurs d'écran devinent la langue.", action: "Ajoutez l'attribut lang sur la balise html." },
      E_IMAGE_ALT: { label: "Textes alternatifs des images", impact: "Des images sans texte alternatif sont inaccessibles aux lecteurs d'écran.", action: "Ajoutez un attribut alt descriptif aux images." },
      E_ROBOTS: { label: "Fichier robots.txt", impact: "Sans robots.txt, aucune consigne n'est donnée aux moteurs.", action: "Publiez un robots.txt simple qui référence votre sitemap." },
      E_OPEN_GRAPH: { label: "Balises de partage social", impact: "Sans ces balises, les liens partagés sur les réseaux s'affichent sans aperçu soigné.", action: "Ajoutez les balises Open Graph (titre, description, image)." },
    },
  },
  en: {
    crumb: "Diagnosis result",
    eyebrow: "Automatic technical diagnosis",
    title: "Your technical diagnosis",
    scoreLabel: "Technical Health Score",
    scoreNote: "Calculated only from the checks that were measured, weighted by importance.",
    coverage: (k, t) => `${k} of ${t} checks measured`,
    pendingTitle: "Analysing…",
    pendingText: "We are reading your site's public home page. This usually takes less than a minute.",
    pendingSlow: "This is taking longer than expected. You can close this page: your request is saved and our team will get back to you.",
    manualTitle: "Request saved",
    manualText: "Our team will review your site and get back to you by email or WhatsApp with its observations.",
    insufficientTitle: "Not enough evidence for a score",
    insufficientText: "Your page answered, but too little of it could be read to calculate a reliable score. Our team will check it manually.",
    unreadableTitle: "Your site could not be read automatically",
    unreadableText: {
      ROBOTS_DISALLOWED: "Your site's robots.txt asks automated tools not to read this page. We respected it.",
      ROBOTS_UNREACHABLE: "Your site's robots.txt did not answer correctly, so the page was not read, as a precaution.",
      BLOCKED: "This address is not a reachable public website.",
      UNVERIFIED: "The page answered, but with a bot check or no readable content.",
      default: "The site did not answer, or answered with an error, at the time of the analysis.",
    },
    failedTitle: "The automatic analysis did not complete",
    failedText: "Your request is saved. Our team will review your site manually.",
    notFoundTitle: "Invalid or expired link",
    notFoundText: "This result link does not exist or has expired (30 days). You can request a new diagnosis.",
    topTitle: (n) => (n === 0 ? "Priorities" : n === 1 ? "Top priority" : `Top ${n} priorities`),
    quality: {
      complete: "Complete result: every scored criterion was measured.",
      partial: (k, t) => `Partial score: based only on the ${k} criteria that were measured (of ${t}). ${t - k === 1 ? "The unmeasured criterion is not included and could change this score." : `The ${t - k} unmeasured criteria are not included and could change this score.`}`,
      badge: "Partial score",
    },
    perf: {
      labTitle: "Mobile performance — simulated test (Lighthouse)",
      fieldTitle: "Real mobile experience (Chrome, 28 days)",
      separate: "Measured separately: it does not change the technical health score.",
      source: "Measured with PageSpeed Insights (Google).",
      fieldSource: "Chrome UX Report data (Google), 75th percentile of visits.",
      pending: "Measuring mobile performance…",
      unavailable: "Mobile performance is unavailable right now. No figure is shown rather than an estimate.",
      failed: "The mobile performance measurement did not complete. No figure is shown.",
      insufficient: "Not enough real Chrome visits to publish this data.",
      origin: "Data for the whole site (not enough visits to this page alone).",
      score: "Lighthouse score",
      m: { lcp: "Main content display (LCP)", cls: "Visual stability (CLS)", tbt: "Blocking time (TBT)", fcp: "First display (FCP)", inp: "Responsiveness (INP)" },
      cat: { good: "Good", ni: "Needs improvement", poor: "Poor" },
      until: (d) => `Period ending ${d}`,
    },
    legacyNote: "Scored with an earlier version of our criteria.",
    offsiteText: (host) => `This address redirects to another website${host ? ` (${host})` : ""}. We don't attribute its result to your domain, so no score is shown.`,
    tags: { heuristic: "Estimate", info: "Information", na: "Not applicable" },
    noIssues: "No issue found among the checks that were measured.",
    impact: "Possible impact",
    action: "Recommended action",
    severity: { critical: "Critical", high: "High", medium: "Medium", low: "Low" },
    checksTitle: "Measured checks",
    status: { pass: "OK", fail: "To fix", unknown: "Not measured" },
    limits: "This diagnosis reads one public page, its robots.txt and sitemap, with a single response-time sample. It does not measure traffic, Google rankings or the real mobile experience.",
    ctaTitle: "Want to go further?",
    ctaText: "We can go through these results with you and suggest a suitable action plan.",
    ctaConsult: "Request a consultation",
    ctaWa: "Chat on WhatsApp",
    waPrefill: (h) => `Hello, I received the diagnosis for ${h} and would like to discuss it.`,
    analysedOn: (d) => `Analysed on ${d}`,
    checks: {
      E_REACHABLE: { label: "Page responds", impact: "A page that does not respond cannot be reached by visitors or search engines.", action: "Check the hosting and server configuration so the page answers correctly." },
      E_HTTPS: { label: "HTTPS address", impact: "Without HTTPS, browsers can flag the site as \"not secure\".", action: "Install an SSL certificate and serve the site over HTTPS." },
      E_VIEWPORT: { label: "Mobile viewport tag", impact: "Without this tag, phones can show a zoomed-out page. (Only the tag is checked, not the real display.)", action: "Add the meta viewport tag (width=device-width)." },
      E_CONTACT: { label: "Contact link or form", impact: "No contact option was found on the page that was read, which can hold back enquiries.", action: "Add a visible phone, email, WhatsApp link or a form." },
      E_TITLE: { label: "Page title", impact: "The title is often shown in search results; without it the page is less clear.", action: "Add a title tag describing your business." },
      E_DESCRIPTION: { label: "Meta description", impact: "Without a description, search engines pick the snippet themselves.", action: "Write a short, precise meta description." },
      E_HTTP_REDIRECT: { label: "http → https redirect", impact: "Visitors arriving over http can stay on the insecure version.", action: "Redirect every http address to https (301)." },
      E_RESPONSE_TIME: { label: "Server response (one sample)", impact: "One sample from our server took over 3 seconds; a slow page can put visitors off.", action: "Check the hosting, caching and page weight." },
      E_H1: { label: "Main heading (H1)", impact: "The page has no H1 heading, which makes its structure less clear.", action: "Add an H1 heading that describes the page." },
      E_PAGE_SIZE: { label: "HTML size", impact: "The HTML is over 500 KB. This is a hint, not proof of a slow page: only a performance measurement can confirm it.", action: "Check whether inline scripts and data in the page can be reduced." },
      E_HSTS: { label: "HSTS header", impact: "Without HSTS, the browser does not enforce HTTPS automatically.", action: "Enable the Strict-Transport-Security header." },
      E_CANONICAL: { label: "Canonical link", impact: "Without a canonical link, duplicate versions of the page can coexist.", action: "Add a link rel=\"canonical\" tag." },
      E_SITEMAP: { label: "Sitemap", impact: "Without a sitemap, search engines find your pages less easily.", action: "Publish a sitemap.xml and declare it in robots.txt." },
      E_STRUCTURED_DATA: { label: "Structured data", impact: "Without structured data, search engines understand your business less well.", action: "Add Schema.org data (LocalBusiness, Organization…)." },
      E_LANG: { label: "Declared language", impact: "Without a declared language, browsers and screen readers have to guess.", action: "Add the lang attribute to the html tag." },
      E_IMAGE_ALT: { label: "Image alt text", impact: "Images without alt text are inaccessible to screen readers.", action: "Add descriptive alt attributes to images." },
      E_ROBOTS: { label: "robots.txt file", impact: "Without robots.txt, search engines get no instructions.", action: "Publish a simple robots.txt that points to your sitemap." },
      E_OPEN_GRAPH: { label: "Social sharing tags", impact: "Without these tags, shared links show no proper preview.", action: "Add Open Graph tags (title, description, image)." },
    },
  },
  ar: {
    crumb: "نتيجة التشخيص",
    eyebrow: "تشخيص تقني تلقائي",
    title: "التشخيص التقني لموقعكم",
    scoreLabel: "مؤشر الصحة التقنية",
    scoreNote: "يُحسب فقط من الفحوصات التي تم قياسها، مع ترجيحها حسب أهميتها.",
    coverage: (k, t) => `تم قياس ${k} من أصل ${t} فحصاً`,
    pendingTitle: "جارٍ التحليل…",
    pendingText: "نقرأ الآن الصفحة الرئيسية العامة لموقعكم. يستغرق ذلك عادةً أقل من دقيقة.",
    pendingSlow: "يستغرق التحليل وقتاً أطول من المتوقع. يمكنكم إغلاق هذه الصفحة: طلبكم مسجَّل وسيتواصل معكم فريقنا.",
    manualTitle: "تم تسجيل طلبكم",
    manualText: "سيراجع فريقنا موقعكم ويتواصل معكم عبر البريد الإلكتروني أو واتساب بملاحظاته.",
    insufficientTitle: "لا توجد معطيات كافية لحساب المؤشر",
    insufficientText: "استجابت صفحتكم، لكن ما أمكن قراءته منها قليل جداً لحساب مؤشر موثوق. سيتحقق فريقنا يدوياً.",
    unreadableTitle: "تعذّرت قراءة موقعكم تلقائياً",
    unreadableText: {
      ROBOTS_DISALLOWED: "يطلب ملف robots.txt في موقعكم من الأدوات الآلية عدم قراءة هذه الصفحة، وقد احترمنا ذلك.",
      ROBOTS_UNREACHABLE: "لم يستجب ملف robots.txt في موقعكم بشكل صحيح، لذلك لم نقرأ الصفحة احتياطاً.",
      BLOCKED: "هذا العنوان ليس موقعاً عاماً يمكن الوصول إليه.",
      UNVERIFIED: "استجابت الصفحة، لكن مع حماية ضد الروبوتات أو دون محتوى مقروء.",
      default: "لم يستجب الموقع، أو استجاب بخطأ، وقت التحليل.",
    },
    failedTitle: "لم يكتمل التحليل التلقائي",
    failedText: "طلبكم مسجَّل. سيراجع فريقنا موقعكم يدوياً.",
    notFoundTitle: "رابط غير صالح أو منتهي الصلاحية",
    notFoundText: "رابط النتيجة هذا غير موجود أو انتهت صلاحيته (30 يوماً). يمكنكم طلب تشخيص جديد.",
    topTitle: (n) => (n === 0 ? "الأولويات" : n === 1 ? "الأولوية الأهم" : n === 2 ? "أهم أولويتين" : `أهم ${n} أولويات`),
    quality: {
      complete: "نتيجة كاملة: تم قياس جميع المعايير المحتسبة.",
      partial: (k, t) => `نتيجة جزئية: محسوبة فقط على ${k} من المعايير التي تم قياسها (من أصل ${t}). المعايير غير المقاسة (${t - k}) غير مشمولة وقد تغيّر هذه النتيجة.`,
      badge: "نتيجة جزئية",
    },
    perf: {
      labTitle: "الأداء على الهاتف — اختبار محاكى (Lighthouse)",
      fieldTitle: "التجربة الفعلية على الهاتف (Chrome، 28 يومًا)",
      separate: "قياس منفصل: لا يغيّر نتيجة الصحة التقنية.",
      source: "تم القياس باستخدام PageSpeed Insights (Google).",
      fieldSource: "بيانات تقرير Chrome UX (Google)، المئين 75 من الزيارات.",
      pending: "جارٍ قياس الأداء على الهاتف…",
      unavailable: "الأداء على الهاتف غير متاح حاليًا. لا نعرض أي رقم بدل التقدير.",
      failed: "لم يكتمل قياس الأداء على الهاتف. لا نعرض أي رقم.",
      insufficient: "لا توجد زيارات Chrome فعلية كافية لنشر هذه البيانات.",
      origin: "بيانات الموقع بأكمله (زيارات هذه الصفحة وحدها غير كافية).",
      score: "نتيجة Lighthouse",
      m: { lcp: "عرض المحتوى الرئيسي (LCP)", cls: "الثبات البصري (CLS)", tbt: "وقت الحظر (TBT)", fcp: "أول عرض (FCP)", inp: "سرعة الاستجابة (INP)" },
      cat: { good: "جيد", ni: "يحتاج إلى تحسين", poor: "بطيء" },
      until: (d) => `فترة تنتهي في ${d}`,
    },
    legacyNote: "محسوبة بنسخة سابقة من معاييرنا.",
    offsiteText: (host) => `هذا العنوان يُحوِّل إلى موقع آخر${host ? ` (${host})` : ""}. لا ننسب نتيجته إلى نطاقكم، لذلك لا تُعرض أي نتيجة.`,
    tags: { heuristic: "تقدير", info: "للمعلومة", na: "غير منطبق" },
    noIssues: "لم نرصد أي مشكلة ضمن الفحوصات التي تم قياسها.",
    impact: "الأثر المحتمل",
    action: "الإجراء المقترح",
    severity: { critical: "حرجة", high: "مرتفعة", medium: "متوسطة", low: "منخفضة" },
    checksTitle: "الفحوصات المقاسة",
    status: { pass: "سليم", fail: "يحتاج إصلاحاً", unknown: "غير مقاس" },
    limits: "يقرأ هذا التشخيص صفحة عامة واحدة وملفي robots.txt وsitemap، مع قياس واحد لزمن الاستجابة. ولا يقيس عدد الزوار ولا الترتيب في Google ولا التجربة الفعلية على الهاتف.",
    ctaTitle: "هل تريدون الذهاب أبعد؟",
    ctaText: "يمكننا مراجعة هذه النتائج معكم واقتراح خطة عمل مناسبة.",
    ctaConsult: "طلب استشارة",
    ctaWa: "تواصلوا عبر واتساب",
    waPrefill: (h) => `مرحباً، توصلت بتشخيص موقع ${h} وأود مناقشته.`,
    analysedOn: (d) => `تاريخ التحليل: ${d}`,
    checks: {
      E_REACHABLE: { label: "الصفحة تستجيب", impact: "الصفحة التي لا تستجيب لا يصل إليها الزوار ولا محركات البحث.", action: "تحققوا من الاستضافة وإعدادات الخادم حتى تستجيب الصفحة بشكل صحيح." },
      E_HTTPS: { label: "عنوان HTTPS", impact: "بدون HTTPS قد تعرض المتصفحات الموقع على أنه «غير آمن».", action: "ثبّتوا شهادة SSL وقدّموا الموقع عبر HTTPS." },
      E_VIEWPORT: { label: "وسم viewport للهاتف", impact: "بدون هذا الوسم قد تعرض الهواتف الصفحة بحجم مصغَّر. (نتحقق من الوسم فقط، لا من العرض الفعلي.)", action: "أضيفوا وسم meta viewport ‏(width=device-width)." },
      E_CONTACT: { label: "رابط أو نموذج تواصل", impact: "لم نجد وسيلة تواصل في الصفحة المقروءة، مما قد يحدّ من الطلبات.", action: "أضيفوا رابط هاتف أو بريد أو واتساب أو نموذجاً ظاهراً." },
      E_TITLE: { label: "عنوان الصفحة", impact: "يظهر العنوان غالباً في نتائج البحث؛ وغيابه يجعل الصفحة أقل وضوحاً.", action: "أضيفوا وسم title يصف نشاطكم." },
      E_DESCRIPTION: { label: "الوصف التعريفي", impact: "بدون وصف، تختار محركات البحث المقتطف المعروض بنفسها.", action: "اكتبوا وصفاً تعريفياً قصيراً ودقيقاً." },
      E_HTTP_REDIRECT: { label: "تحويل http إلى https", impact: "قد يبقى الزوار القادمون عبر http على النسخة غير الآمنة.", action: "حوّلوا كل عناوين http إلى https ‏(301)." },
      E_RESPONSE_TIME: { label: "استجابة الخادم (قياس واحد)", impact: "تجاوز قياس واحد من خادمنا 3 ثوانٍ؛ والصفحة البطيئة قد تُنفّر الزوار.", action: "تحققوا من الاستضافة والتخزين المؤقت وحجم الصفحة." },
      E_H1: { label: "العنوان الرئيسي (H1)", impact: "لا تحتوي الصفحة على أي عنوان H1، مما يجعل بنيتها أقل وضوحاً.", action: "أضيفوا عنوان H1 يصف موضوع الصفحة." },
      E_PAGE_SIZE: { label: "حجم HTML", impact: "يتجاوز HTML حجم 500 كيلوبايت. هذا مؤشر وليس دليلاً على بطء الصفحة؛ وحده قياس الأداء يمكنه تأكيد ذلك.", action: "تحقّقوا مما إذا كان يمكن تخفيف الشيفرة والبيانات المدمجة في الصفحة." },
      E_HSTS: { label: "ترويسة HSTS", impact: "بدون HSTS لا يفرض المتصفح HTTPS تلقائياً.", action: "فعّلوا ترويسة Strict-Transport-Security." },
      E_CANONICAL: { label: "الرابط المرجعي (canonical)", impact: "بدون رابط مرجعي قد تتعايش نسخ مكررة من الصفحة.", action: "أضيفوا وسم link rel=\"canonical\"." },
      E_SITEMAP: { label: "خريطة الموقع", impact: "بدون خريطة موقع تكتشف محركات البحث صفحاتكم بصعوبة أكبر.", action: "انشروا ملف sitemap.xml وصرّحوا به في robots.txt." },
      E_STRUCTURED_DATA: { label: "البيانات المنظَّمة", impact: "بدون بيانات منظَّمة تفهم محركات البحث نشاطكم بدرجة أقل.", action: "أضيفوا بيانات Schema.org ‏(LocalBusiness وOrganization…)." },
      E_LANG: { label: "اللغة المصرَّح بها", impact: "بدون تصريح باللغة، تضطر المتصفحات وقارئات الشاشة إلى التخمين.", action: "أضيفوا الخاصية lang إلى وسم html." },
      E_IMAGE_ALT: { label: "النص البديل للصور", impact: "الصور بدون نص بديل غير متاحة لقارئات الشاشة.", action: "أضيفوا خاصية alt وصفية للصور." },
      E_ROBOTS: { label: "ملف robots.txt", impact: "بدون robots.txt لا تتلقى محركات البحث أي تعليمات.", action: "انشروا ملف robots.txt بسيطاً يشير إلى خريطة الموقع." },
      E_OPEN_GRAPH: { label: "وسوم المشاركة الاجتماعية", impact: "بدون هذه الوسوم تظهر الروابط المشارَكة دون معاينة مناسبة.", action: "أضيفوا وسوم Open Graph (العنوان والوصف والصورة)." },
    },
  },
};
