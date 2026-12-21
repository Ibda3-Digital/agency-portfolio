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
  /** Founder: only the facts provided by the owner (name, role, degree). No invented experience or credentials. */
  founder: { title: string; name: string; role: string; text: string; degree: string; field: string };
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
    founder: {
      title: "Le fondateur",
      name: "Ayoub Khyat",
      role: "Fondateur et développeur web",
      text: "Ayoub Khyat a fondé Ibda3 Digital à Marrakech. Développeur web, il est titulaire d’une licence en développement web et programmation.",
      degree: "Licence",
      field: "Développement web et programmation",
    },
    valuesTitle: "Nos valeurs",
    values: [
      { title: "Objectifs concrets", text: "Des solutions pensées pour vos objectifs : attirer des clients et simplifier votre quotidien." },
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
    founder: {
      title: "The founder",
      name: "Ayoub Khyat",
      role: "Founder and web developer",
      text: "Ayoub Khyat founded Ibda3 Digital in Marrakech. A web developer, he holds a bachelor’s degree in web development and programming.",
      degree: "Bachelor’s degree",
      field: "Web development and programming",
    },
    valuesTitle: "Our values",
    values: [
      { title: "Concrete goals", text: "Solutions designed around your goals: attracting customers and simplifying your day-to-day work." },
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
    founder: {
      title: "المؤسس",
      name: "Ayoub Khyat",
      role: "مؤسس ومطوّر ويب",
      text: "أسّس Ayoub Khyat وكالة إبداع ديجيتال في مراكش. وهو مطوّر ويب حاصل على إجازة في تطوير الويب والبرمجة.",
      degree: "إجازة",
      field: "تطوير الويب والبرمجة",
    },
    valuesTitle: "قيمنا",
    values: [
      { title: "أهداف ملموسة", text: "حلول مصمَّمة وفق أهدافك: جذب العملاء وتبسيط عملك اليومي." },
      { title: "حلول حسب الطلب", text: "مشاريع مكيَّفة مع احتياجاتك وقطاعك وأهدافك." },
      { title: "الفعالية والابتكار", text: "الأدوات المناسبة وتقنيات الذكاء الاصطناعي لأداء أفضل." },
      { title: "المرافقة", text: "من الاستراتيجية إلى الإطلاق، نبقى إلى جانبك في كل مرحلة." },
    ],
    ctaTitle: ["مستعد لتنمية", "مقاولتك؟"],
    ctaText: "لنتحدث عن مشروعك ونرى كيف يمكن للرقمي أن يساعدك على بلوغ أهدافك.",
    ctaButton: "تواصل معنا",
  },
};
