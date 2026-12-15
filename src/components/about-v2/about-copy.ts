// About V2 copy (design-references/about-v2). No invented figures: numbers come from the live portfolio.
export type AboutLocale = "fr" | "en" | "ar";
type Value = { title: string; text: string };
export type AboutCopy = {
  eyebrow: string;
  h1: [string, string];
  lead: string;
  storyTitle: string;
  story: [string, string];
  stats: { projects: string; custom: string; customLabel: string; base: string; city: string };
  valuesTitle: string;
  values: [Value, Value, Value, Value];
  ctaTitle: [string, string];
  ctaText: string;
  ctaButton: string;
};

export const ABOUT: Record<AboutLocale, AboutCopy> = {
  fr: {
    eyebrow: "À propos d’Ibda3 Digital",
    h1: ["Une agence digitale au service de votre", "croissance."],
    lead: "Nous concevons des sites web, des applications et des solutions basées sur l’IA pour aider les entreprises à attirer plus de clients, gagner en efficacité et se développer durablement.",
    storyTitle: "Notre histoire",
    story: [
      "Ibda3 Digital est une agence digitale basée à Marrakech, née d’une conviction simple : le digital doit être un véritable levier de croissance pour les entreprises, pas seulement une présence en ligne.",
      "Nous accompagnons des entreprises de différents secteurs dans la création de solutions digitales modernes, performantes et adaptées à leurs objectifs réels.",
    ],
    stats: { projects: "Projets au portfolio", custom: "Sur mesure", customLabel: "Solutions adaptées à vos besoins", base: "Notre base", city: "Marrakech" },
    valuesTitle: "Nos valeurs",
    values: [
      { title: "Résultats concrets", text: "Des solutions pensées pour attirer plus de clients et générer de la croissance." },
      { title: "Solutions sur mesure", text: "Des projets adaptés à vos besoins, votre secteur et vos objectifs." },
      { title: "Efficacité & innovation", text: "Les bons outils et les technologies d’IA pour gagner en performance." },
      { title: "Accompagnement", text: "De la stratégie à la mise en ligne, nous restons à vos côtés à chaque étape." },
    ],
    ctaTitle: ["Prêt à faire grandir", "votre entreprise ?"],
    ctaText: "Discutons de votre projet et voyons comment le digital peut vous aider à atteindre vos objectifs.",
    ctaButton: "Contactez-nous",
  },
  en: {
    eyebrow: "About Ibda3 Digital",
    h1: ["A digital agency built for your", "growth."],
    lead: "We design websites, applications and AI-based solutions that help businesses attract more customers, work more efficiently and grow for the long term.",
    storyTitle: "Our story",
    story: [
      "Ibda3 Digital is a digital agency based in Marrakech, founded on a simple belief: digital should be a real growth lever for businesses, not just an online presence.",
      "We work with businesses across different sectors to build modern, high-performing digital solutions shaped around their real goals.",
    ],
    stats: { projects: "Portfolio projects", custom: "Tailor-made", customLabel: "Solutions shaped around your needs", base: "Our base", city: "Marrakech" },
    valuesTitle: "Our values",
    values: [
      { title: "Concrete results", text: "Solutions designed to attract more customers and drive growth." },
      { title: "Tailored solutions", text: "Projects shaped around your needs, your sector and your goals." },
      { title: "Efficiency & innovation", text: "The right tools and AI technologies to perform better." },
      { title: "Support", text: "From strategy to launch, we stay by your side at every step." },
    ],
    ctaTitle: ["Ready to grow", "your business?"],
    ctaText: "Let’s talk about your project and see how digital can help you reach your goals.",
    ctaButton: "Contact us",
  },
  ar: {
    eyebrow: "عن إبداع ديجيتال",
    h1: ["وكالة رقمية في خدمة", "نموّ مشروعك."],
    lead: "نصمّم مواقع إلكترونية وتطبيقات وحلولاً قائمة على الذكاء الاصطناعي لمساعدة المقاولات على جذب عملاء أكثر، ورفع الفعالية، والنمو بشكل مستدام.",
    storyTitle: "قصتنا",
    story: [
      "إبداع ديجيتال وكالة رقمية مقرّها مراكش، وُلدت من قناعة بسيطة: يجب أن يكون الرقمي رافعة حقيقية لنمو المقاولات، لا مجرد حضور على الإنترنت.",
      "نرافق مقاولات من قطاعات مختلفة في بناء حلول رقمية حديثة وفعّالة ومصمَّمة وفق أهدافها الحقيقية.",
    ],
    stats: { projects: "مشاريع في معرض أعمالنا", custom: "حسب الطلب", customLabel: "حلول مكيَّفة مع احتياجاتك", base: "مقرّنا", city: "مراكش" },
    valuesTitle: "قيمنا",
    values: [
      { title: "نتائج ملموسة", text: "حلول مصمَّمة لجذب عملاء أكثر وتحقيق النمو." },
      { title: "حلول حسب الطلب", text: "مشاريع مكيَّفة مع احتياجاتك وقطاعك وأهدافك." },
      { title: "الفعالية والابتكار", text: "الأدوات المناسبة وتقنيات الذكاء الاصطناعي لأداء أفضل." },
      { title: "المرافقة", text: "من الاستراتيجية إلى الإطلاق، نبقى إلى جانبك في كل مرحلة." },
    ],
    ctaTitle: ["مستعد لتنمية", "مقاولتك؟"],
    ctaText: "لنتحدث عن مشروعك ونرى كيف يمكن للرقمي أن يساعدك على بلوغ أهدافك.",
    ctaButton: "تواصل معنا",
  },
};
