// Sector landing pages (/[locale]/creation-site-web/<sector>-marrakech). No prices, durations, results,
// statistics or ranking guarantees. Booking features stay within what the booking service page lists
// (availability calendar, e-mail/WhatsApp confirmation, booking tracking, notifications): no online payment,
// channel manager or PMS integration.
import type { DetailPageId } from "@/lib/services-catalog";

export type SxLocale = "fr" | "en" | "ar";
export const SECTOR_SLUGS = ["restaurant-marrakech", "riad-hotel-marrakech", "spa-salon-beaute-marrakech"] as const;
export type SectorSlug = (typeof SECTOR_SLUGS)[number];
export const isSectorSlug = (v: string): v is SectorSlug => (SECTOR_SLUGS as readonly string[]).includes(v);
/** Short id used in WhatsApp placements (sector_<id>_hero / _cta). */
export const SECTOR_KEY: Record<SectorSlug, string> = {
  "restaurant-marrakech": "restaurant",
  "riad-hotel-marrakech": "riad_hotel",
  "spa-salon-beaute-marrakech": "spa_beauty",
};
/** Portfolio references per page, in order. Client/concept comes from the project's own `kind`. */
export const SECTOR_PROJECTS: Record<SectorSlug, string[]> = {
  "restaurant-marrakech": ["dandana-cabaret"],
  "riad-hotel-marrakech": ["dandana-cabaret", "hammam-nour"],
  "spa-salon-beaute-marrakech": ["hammam-nour", "asrar-lalla"],
};

type Item = { name: string; text: string };
type Page = {
  crumb: string;
  title: string;
  desc: string;
  h1: string;
  intro: string;
  highlights: [string, string, string];
  needs: { label: string; title: string; text: string; items: Item[] };
  projects: { title: string; text: string; notes: Record<string, string> };
  links: { page: DetailPageId; text: string }[];
  faq: { q: string; a: string }[];
  final: { title: string; desc: string };
};
type Shared = {
  eyebrow: string;
  cta: string;
  steps: { label: string; title: string; items: { title: string; desc: string }[] };
  projectsLabel: string;
  caseStudy: string;
  linksTitle: string;
  see: string;
  faqTitle: string;
  others: string;
  article: string;
  client: string;
  concept: string;
};

export const SX_SHARED: Record<SxLocale, Shared> = {
  fr: {
    eyebrow: "Création de site web",
    cta: "Demander mon diagnostic gratuit",
    steps: {
      label: "Notre méthode",
      title: "Trois étapes, sans surprise",
      items: [
        { title: "Diagnostic gratuit", desc: "Nous analysons votre site actuel ou votre présence en ligne : design, mobile, vitesse, SEO et parcours client." },
        { title: "Proposition sur mesure", desc: "Pages, fonctionnalités et langues à prévoir, avec un devis détaillé. Vous décidez ensuite, sans engagement." },
        { title: "Conception et mise en ligne", desc: "Design, contenus et développement validés avec vous, puis mise en ligne et prise en main." },
      ],
    },
    projectsLabel: "Références",
    caseStudy: "Voir l’étude de cas",
    linksTitle: "Les services liés",
    see: "Voir le service",
    faqTitle: "Questions fréquentes",
    others: "Autres secteurs",
    article: "À lire",
    client: "Projet client",
    concept: "Concept",
  },
  en: {
    eyebrow: "Website design",
    cta: "Free website audit",
    steps: {
      label: "Our method",
      title: "Three steps, no surprises",
      items: [
        { title: "Free diagnosis", desc: "We review your current website or online presence: design, mobile, speed, SEO and customer journey." },
        { title: "Tailored proposal", desc: "The pages, features and languages you need, with a detailed quote. You decide afterwards, with no obligation." },
        { title: "Design and launch", desc: "Design, content and development approved with you, then launch and handover." },
      ],
    },
    projectsLabel: "References",
    caseStudy: "View the case study",
    linksTitle: "Related services",
    see: "See the service",
    faqTitle: "Frequently asked questions",
    others: "Other sectors",
    article: "Read",
    client: "Client project",
    concept: "Concept",
  },
  ar: {
    eyebrow: "تصميم المواقع الإلكترونية",
    cta: "اطلب تشخيصك المجاني",
    steps: {
      label: "طريقتنا",
      title: "ثلاث خطوات واضحة",
      items: [
        { title: "تشخيص مجاني", desc: "نحلّل موقعك الحالي أو حضورك على الإنترنت: التصميم والهاتف والسرعة والسيو ومسار العميل." },
        { title: "عرض مُصمَّم لك", desc: "الصفحات والوظائف واللغات المطلوبة، مع عرض سعر مفصّل. والقرار لك بعد ذلك، دون أي التزام." },
        { title: "التصميم والإطلاق", desc: "تصميم ومحتوى وتطوير نعتمده معك خطوة بخطوة، ثم الإطلاق وتسليم الموقع." },
      ],
    },
    projectsLabel: "مراجع",
    caseStudy: "عرض دراسة الحالة",
    linksTitle: "خدمات ذات صلة",
    see: "عرض الخدمة",
    faqTitle: "أسئلة شائعة",
    others: "قطاعات أخرى",
    article: "للقراءة",
    client: "مشروع عميل",
    concept: "مشروع تجريبي",
  },
};

export const SX: Record<SxLocale, Record<SectorSlug, Page>> = {
  fr: {
    "restaurant-marrakech": {
      crumb: "Restaurants",
      title: "Création de site web pour restaurant à Marrakech | Ibda3 Digital",
      desc: "Un site de restaurant rapide et pensé pour le mobile : carte lisible, photos, demandes de réservation et accès Google Maps, en français, anglais et arabe.",
      h1: "Création de site web pour restaurant à Marrakech",
      intro: "Vos clients regardent la carte, les photos et l’adresse avant de choisir où dîner. Nous concevons des sites de restaurant clairs et rapides, qui donnent envie de venir et rendent la réservation simple, pour les habitants comme pour les visiteurs.",
      highlights: ["Carte lisible sur mobile", "Demandes de réservation", "Français, anglais, arabe"],
      needs: {
        label: "Ce que votre site doit faire",
        title: "Un site qui donne envie de réserver",
        text: "Instagram montre l’ambiance, mais ne remplace pas une page claire avec la carte, les horaires et un moyen simple de réserver. Votre site rassemble l’essentiel au même endroit.",
        items: [
          { name: "Une carte lisible", text: "en texte sur la page, facile à parcourir sur téléphone, plutôt qu’un PDF à télécharger." },
          { name: "Des photos qui donnent faim", text: "plats, salle et ambiance, chargés rapidement même en 4G." },
          { name: "La réservation", text: "par formulaire ou par message WhatsApp prérempli, avec un calendrier des disponibilités si vous en avez besoin." },
          { name: "Trouver le restaurant", text: "adresse, plan Google Maps, horaires et téléphone en un geste." },
          { name: "Les visiteurs étrangers", text: "un site en français, anglais et arabe pour la clientèle de Marrakech." },
        ],
      },
      projects: {
        title: "Un projet de restaurant en ligne",
        text: "Dandana Cabaret est un projet client réel : un site de cabaret-restaurant avec la carte, les soirées et un parcours de demande de réservation.",
        notes: { "dandana-cabaret": "Site de cabaret-restaurant : carte, spectacles et demande de réservation par WhatsApp." },
      },
      links: [
        { page: "web", text: "le site vitrine sur mesure, pour toute activité." },
        { page: "booking", text: "un parcours de réservation intégré, avec confirmations et suivi." },
        { page: "seo", text: "être trouvé sur Google quand on cherche où manger." },
      ],
      faq: [
        { q: "Combien coûte un site pour un restaurant ?", a: "À partir de 2 500 MAD pour un site vitrine et 3 500 MAD avec réservation en ligne ; délais indicatifs de 5 à 10 jours et de 7 à 14 jours. Le prix final dépend du périmètre ; nom de domaine, hébergement et fonctionnalités avancées non inclus." },
        { q: "Vaut-il mieux une carte en ligne ou un menu PDF ?", a: "Une carte en texte sur le site se lit mieux sur téléphone, se met à jour plus facilement et peut être comprise par Google. Un PDF peut rester disponible en complément." },
        { q: "Comment fonctionne la réservation ?", a: "Selon votre organisation : un formulaire, un message WhatsApp prérempli que le client envoie lui-même, ou un système de réservation avec calendrier des disponibilités et confirmation par e-mail ou WhatsApp. La réservation reste confirmée par votre équipe." },
        { q: "Le site peut-il être en plusieurs langues ?", a: "Oui. Nous réalisons des sites en français, anglais et arabe, avec une version arabe de droite à gauche." },
        { q: "Mon restaurant sera-t-il visible sur Google ?", a: "Nous mettons en place les bases du référencement local : pages rapides, titres clairs, données structurées et lien avec votre fiche Google. Personne ne peut garantir une position, mais un site bien construit aide Google à comprendre votre établissement." },
      ],
      final: { title: "Votre restaurant mérite un site à sa hauteur", desc: "Commencez par un diagnostic gratuit de votre présence en ligne, sans engagement." },
    },
    "riad-hotel-marrakech": {
      crumb: "Riads et hôtels",
      title: "Création de site web pour riad et hôtel à Marrakech | Ibda3 Digital",
      desc: "Site pour riad, maison d’hôtes ou hôtel : chambres, photos, demandes de réservation directes et contenu multilingue pour vos voyageurs.",
      h1: "Création de site web pour riad et hôtel à Marrakech",
      intro: "Avant de réserver, un voyageur compare les photos, les chambres et l’emplacement. Nous créons des sites de riad et d’hôtel élégants et rapides, qui présentent votre établissement tel qu’il est et ouvrent la porte aux demandes en direct.",
      highlights: ["Chambres et photos", "Demandes de réservation directes", "Contenu multilingue"],
      needs: {
        label: "Ce que votre site doit faire",
        title: "Présenter votre établissement, recevoir des demandes",
        text: "Les plateformes de réservation vous apportent de la visibilité. Votre propre site, lui, raconte votre maison et permet aux voyageurs de vous écrire directement.",
        items: [
          { name: "Les chambres", text: "une page claire par chambre ou suite, avec photos, capacité et équipements." },
          { name: "L’atmosphère", text: "patio, terrasse, petit-déjeuner, quartier : ce qui rend votre adresse unique." },
          { name: "La demande de réservation", text: "un formulaire ou WhatsApp, ou un calendrier des disponibilités avec confirmation par e-mail ou WhatsApp." },
          { name: "L’accès", text: "plan, indications depuis l’aéroport ou la médina et contact en un geste." },
          { name: "Plusieurs langues", text: "français, anglais et arabe pour une clientèle internationale." },
        ],
      },
      projects: {
        title: "Des parcours de réservation déjà réalisés",
        text: "Nous n’avons pas encore de référence hôtelière publiée. Les projets ci-dessous montrent notre travail sur la réservation en ligne ; chacun indique s’il s’agit d’un projet client ou d’un concept réalisé en interne.",
        notes: {
          "dandana-cabaret": "Site avec parcours de demande de réservation par WhatsApp.",
          "hammam-nour": "Plateforme de réservation pour un spa et hammam.",
        },
      },
      links: [
        { page: "booking", text: "un parcours de réservation intégré à votre site, avec suivi des demandes." },
        { page: "web", text: "le site vitrine sur mesure, de la conception à la mise en ligne." },
        { page: "seo", text: "être trouvé par les voyageurs qui cherchent sur Google." },
      ],
      faq: [
        { q: "Combien coûte un site pour un riad ou un hôtel ?", a: "À partir de 2 500 MAD pour un site vitrine et 3 500 MAD avec réservation en ligne ; délais indicatifs de 5 à 10 jours et de 7 à 14 jours. Le prix final dépend du périmètre ; nom de domaine, hébergement et fonctionnalités avancées non inclus." },
        { q: "Un site remplace-t-il Booking ou Airbnb ?", a: "Non, il les complète. Les plateformes restent utiles pour la visibilité ; votre site présente votre établissement à votre façon et permet aux voyageurs de vous contacter directement." },
        { q: "Les voyageurs peuvent-ils réserver directement ?", a: "Ils peuvent envoyer une demande de réservation par formulaire ou WhatsApp, ou passer par un calendrier des disponibilités avec confirmation par e-mail ou WhatsApp. Le paiement en ligne et la synchronisation avec les plateformes ne font pas partie de cette offre." },
        { q: "Le site peut-il être en plusieurs langues ?", a: "Oui : français, anglais et arabe, avec une version arabe de droite à gauche." },
        { q: "Pourrai-je mettre à jour les chambres et les photos ?", a: "Les besoins de mise à jour sont définis ensemble lors du devis : modifications assurées par notre équipe dans le cadre d’une maintenance, ou outil d’édition selon le projet." },
      ],
      final: { title: "Donnez envie de séjourner chez vous", desc: "Commencez par un diagnostic gratuit de votre site actuel ou de votre présence en ligne." },
    },
    "spa-salon-beaute-marrakech": {
      crumb: "Spas et salons de beauté",
      title: "Création de site web pour spa et salon de beauté à Marrakech | Ibda3 Digital",
      desc: "Site pour spa, hammam ou salon de beauté : carte des soins, prise de rendez-vous, galerie et lien Instagram, en français, anglais et arabe.",
      h1: "Création de site web pour spa et salon de beauté à Marrakech",
      intro: "Vos clientes découvrent souvent votre adresse sur Instagram, puis cherchent vos soins, vos horaires et un moyen simple de prendre rendez-vous. Nous créons des sites de spa et de salon de beauté soignés, qui transforment cet intérêt en rendez-vous.",
      highlights: ["Carte des soins", "Prise de rendez-vous", "Lien avec Instagram"],
      needs: {
        label: "Ce que votre site doit faire",
        title: "Du coup de cœur au rendez-vous",
        text: "Un beau compte Instagram attire l’attention. Le site prend le relais : il détaille vos prestations et rend la prise de rendez-vous évidente.",
        items: [
          { name: "La carte des soins", text: "massages, hammam, soins du visage, coiffure ou ongles, présentés clairement." },
          { name: "La prise de rendez-vous", text: "par formulaire, WhatsApp ou créneaux disponibles, avec confirmation par e-mail ou WhatsApp." },
          { name: "L’univers du lieu", text: "une galerie de vos espaces, en accord avec votre identité." },
          { name: "Instagram et Google", text: "votre compte relié au site, et votre adresse facile à trouver." },
          { name: "Une clientèle variée", text: "habitants, touristes et clients d’hôtels, en français, anglais et arabe." },
        ],
      },
      projects: {
        title: "Projets dans l’univers du bien-être",
        text: "Ces projets montrent comment nous abordons la réservation de soins et la vente de produits de beauté ; chacun indique s’il s’agit d’un projet client ou d’un concept réalisé en interne.",
        notes: {
          "hammam-nour": "Plateforme de réservation pour un spa et hammam.",
          "asrar-lalla": "Boutique en ligne de produits de beauté.",
        },
      },
      links: [
        { page: "booking", text: "la prise de rendez-vous en ligne, avec confirmations et notifications." },
        { page: "web", text: "le site vitrine sur mesure, à l’image de votre lieu." },
        { page: "seo", text: "apparaître quand on cherche un spa ou un salon près de chez soi." },
      ],
      faq: [
        { q: "Combien coûte un site pour un spa ou un salon ?", a: "À partir de 2 500 MAD pour un site vitrine et 3 500 MAD avec réservation en ligne ; délais indicatifs de 5 à 10 jours et de 7 à 14 jours. Le prix final dépend du périmètre ; nom de domaine, hébergement et fonctionnalités avancées non inclus." },
        { q: "Mes clientes peuvent-elles réserver un créneau en ligne ?", a: "Oui, selon le projet : demande par formulaire ou WhatsApp, ou système de réservation avec calendrier des disponibilités, confirmation par e-mail ou WhatsApp et notification à votre équipe." },
        { q: "Le site peut-il être relié à Instagram ?", a: "Oui. Le site renvoie vers votre compte et vos réseaux renvoient vers le site, pour que l’intérêt suscité sur Instagram aboutisse à un rendez-vous." },
        { q: "Le site peut-il être en plusieurs langues ?", a: "Oui : français, anglais et arabe, avec une version arabe de droite à gauche." },
        { q: "Pourrai-je modifier mes soins et mes horaires ?", a: "Les mises à jour sont prévues ensemble lors du devis : prises en charge par notre équipe dans le cadre d’une maintenance, ou outil d’édition selon le projet." },
      ],
      final: { title: "Un site aussi soigné que vos soins", desc: "Commencez par un diagnostic gratuit de votre présence en ligne, sans engagement." },
    },
  },
  en: {
    "restaurant-marrakech": {
      crumb: "Restaurants",
      title: "Restaurant website design in Marrakech | Ibda3 Digital",
      desc: "A fast, mobile-first restaurant website: a readable menu, photos, booking requests and Google Maps directions, in French, English and Arabic.",
      h1: "Restaurant website design in Marrakech",
      intro: "Diners check the menu, the photos and the address before choosing where to eat. We build clear, fast restaurant websites that make people want to come and make booking easy, for locals and visitors alike.",
      highlights: ["Menu that reads well on mobile", "Booking requests", "French, English, Arabic"],
      needs: {
        label: "What your website should do",
        title: "A website that makes people book",
        text: "Instagram shows the atmosphere, but it does not replace a clear page with the menu, opening hours and a simple way to book. Your website brings the essentials together.",
        items: [
          { name: "A readable menu", text: "as text on the page, easy to browse on a phone, rather than a PDF to download." },
          { name: "Photos that make people hungry", text: "dishes, dining room and atmosphere, loading quickly even on 4G." },
          { name: "Bookings", text: "through a form or a pre-filled WhatsApp message, with an availability calendar if you need one." },
          { name: "Finding you", text: "address, Google Maps, opening hours and phone number in one tap." },
          { name: "International guests", text: "a site in French, English and Arabic for Marrakech’s mixed clientele." },
        ],
      },
      projects: {
        title: "A restaurant project online",
        text: "Dandana Cabaret is real client work: a cabaret-restaurant website with the menu, the shows and a booking request flow.",
        notes: { "dandana-cabaret": "Cabaret-restaurant website: menu, shows and booking requests via WhatsApp." },
      },
      links: [
        { page: "web", text: "a bespoke business website, for any activity." },
        { page: "booking", text: "a booking flow built into your site, with confirmations and tracking." },
        { page: "seo", text: "being found on Google when people look for somewhere to eat." },
      ],
      faq: [
        { q: "How much does a restaurant website cost?", a: "From 2,500 MAD for a business website and 3,500 MAD with online booking; indicative timelines of 5–10 days and 7–14 days. The final price depends on the scope; domain name, hosting and advanced features are not included." },
        { q: "Is an online menu better than a PDF?", a: "A text menu on the site is easier to read on a phone, simpler to update and can be understood by Google. A PDF can still be offered alongside it." },
        { q: "How do bookings work?", a: "It depends on how you work: a form, a pre-filled WhatsApp message the guest sends themselves, or a booking system with an availability calendar and confirmation by e-mail or WhatsApp. Your team still confirms each booking." },
        { q: "Can the website be in several languages?", a: "Yes. We build websites in French, English and Arabic, with a right-to-left Arabic version." },
        { q: "Will my restaurant be visible on Google?", a: "We put local SEO basics in place: fast pages, clear titles, structured data and a link to your Google Business Profile. Nobody can guarantee a ranking, but a well-built site helps Google understand your restaurant." },
      ],
      final: { title: "Give your restaurant the website it deserves", desc: "Start with a free diagnosis of your online presence, with no obligation." },
    },
    "riad-hotel-marrakech": {
      crumb: "Riads & hotels",
      title: "Riad & hotel website design in Marrakech | Ibda3 Digital",
      desc: "A website for your riad, guesthouse or hotel: rooms, photos, direct booking requests and multilingual content for your guests.",
      h1: "Riad & hotel website design in Marrakech",
      intro: "Before booking, travellers compare photos, rooms and location. We create elegant, fast websites for riads and hotels that show your property as it really is and open the door to direct enquiries.",
      highlights: ["Rooms and photos", "Direct booking requests", "Multilingual content"],
      needs: {
        label: "What your website should do",
        title: "Show your property, receive enquiries",
        text: "Booking platforms bring you visibility. Your own website tells the story of your house and lets travellers write to you directly.",
        items: [
          { name: "Rooms", text: "a clear page for each room or suite, with photos, capacity and amenities." },
          { name: "Atmosphere", text: "patio, rooftop, breakfast, neighbourhood: what makes your address unique." },
          { name: "Booking requests", text: "a form or WhatsApp, or an availability calendar with confirmation by e-mail or WhatsApp." },
          { name: "Getting there", text: "map, directions from the airport or the medina, and contact in one tap." },
          { name: "Several languages", text: "French, English and Arabic for an international clientele." },
        ],
      },
      projects: {
        title: "Booking flows we have built",
        text: "We do not have a published hospitality reference yet. The projects below show our online booking work; each one is labelled as client work or an in-house concept.",
        notes: {
          "dandana-cabaret": "Website with a WhatsApp booking request flow.",
          "hammam-nour": "Booking platform for a spa and hammam.",
        },
      },
      links: [
        { page: "booking", text: "a booking flow built into your website, with enquiry tracking." },
        { page: "web", text: "a bespoke website, from design to launch." },
        { page: "seo", text: "being found by travellers searching on Google." },
      ],
      faq: [
        { q: "How much does a riad or hotel website cost?", a: "From 2,500 MAD for a business website and 3,500 MAD with online booking; indicative timelines of 5–10 days and 7–14 days. The final price depends on the scope; domain name, hosting and advanced features are not included." },
        { q: "Does a website replace Booking.com or Airbnb?", a: "No, it complements them. Platforms remain useful for visibility; your website presents your property your way and lets travellers contact you directly." },
        { q: "Can guests book directly?", a: "They can send a booking request through a form or WhatsApp, or use an availability calendar with confirmation by e-mail or WhatsApp. Online payment and channel synchronisation are not part of this offer." },
        { q: "Can the website be in several languages?", a: "Yes: French, English and Arabic, with a right-to-left Arabic version." },
        { q: "Will I be able to update rooms and photos?", a: "Update needs are agreed together in the quote: changes handled by our team as part of maintenance, or an editing tool, depending on the project." },
      ],
      final: { title: "Make travellers want to stay with you", desc: "Start with a free diagnosis of your current website or online presence." },
    },
    "spa-salon-beaute-marrakech": {
      crumb: "Spas & beauty salons",
      title: "Spa & beauty salon website design in Marrakech | Ibda3 Digital",
      desc: "A website for your spa, hammam or beauty salon: treatment menu, appointment booking, gallery and Instagram link, in French, English and Arabic.",
      h1: "Spa & beauty salon website design in Marrakech",
      intro: "Clients often discover you on Instagram, then look for your treatments, opening hours and an easy way to book. We create polished spa and beauty salon websites that turn that interest into appointments.",
      highlights: ["Treatment menu", "Appointment booking", "Linked to Instagram"],
      needs: {
        label: "What your website should do",
        title: "From first look to booked appointment",
        text: "A beautiful Instagram account gets attention. Your website takes over: it details your services and makes booking obvious.",
        items: [
          { name: "The treatment menu", text: "massages, hammam, facials, hair or nails, clearly presented." },
          { name: "Appointment booking", text: "by form, WhatsApp or available time slots, with confirmation by e-mail or WhatsApp." },
          { name: "Your space", text: "a gallery of your rooms, in line with your brand." },
          { name: "Instagram and Google", text: "your account linked to the site, and your address easy to find." },
          { name: "A varied clientele", text: "residents, tourists and hotel guests, in French, English and Arabic." },
        ],
      },
      projects: {
        title: "Projects in the wellness world",
        text: "These projects show how we approach treatment booking and selling beauty products; each one is labelled as client work or an in-house concept.",
        notes: {
          "hammam-nour": "Booking platform for a spa and hammam.",
          "asrar-lalla": "Online shop for beauty products.",
        },
      },
      links: [
        { page: "booking", text: "online appointment booking, with confirmations and notifications." },
        { page: "web", text: "a bespoke website that reflects your space." },
        { page: "seo", text: "showing up when people search for a spa or salon nearby." },
      ],
      faq: [
        { q: "How much does a spa or salon website cost?", a: "From 2,500 MAD for a business website and 3,500 MAD with online booking; indicative timelines of 5–10 days and 7–14 days. The final price depends on the scope; domain name, hosting and advanced features are not included." },
        { q: "Can clients book a time slot online?", a: "Yes, depending on the project: a request by form or WhatsApp, or a booking system with an availability calendar, confirmation by e-mail or WhatsApp and a notification to your team." },
        { q: "Can the website be linked to Instagram?", a: "Yes. The site links to your account and your social profiles link back to the site, so interest on Instagram leads to a booking." },
        { q: "Can the website be in several languages?", a: "Yes: French, English and Arabic, with a right-to-left Arabic version." },
        { q: "Will I be able to change my treatments and opening hours?", a: "Updates are planned together in the quote: handled by our team as part of maintenance, or an editing tool, depending on the project." },
      ],
      final: { title: "A website as polished as your treatments", desc: "Start with a free diagnosis of your online presence, with no obligation." },
    },
  },
  ar: {
    "restaurant-marrakech": {
      crumb: "المطاعم",
      title: "تصميم موقع إلكتروني لمطعم في مراكش | Ibda3 Digital",
      desc: "موقع مطعم سريع ومناسب للهاتف: قائمة طعام واضحة، صور، طلبات حجز وموقعك على Google Maps، بالفرنسية والإنجليزية والعربية.",
      h1: "تصميم موقع إلكتروني لمطعم في مراكش",
      intro: "قبل اختيار مكان العشاء، يطّلع الزبائن على قائمة الطعام والصور والعنوان. نصمّم مواقع مطاعم واضحة وسريعة تشجّع على الزيارة وتجعل الحجز سهلاً، لسكان المدينة وزوّارها على حدّ سواء.",
      highlights: ["قائمة طعام سهلة القراءة على الهاتف", "طلبات الحجز", "الفرنسية والإنجليزية والعربية"],
      needs: {
        label: "ما يجب أن يقدّمه موقعك",
        title: "موقع يشجّع على الحجز",
        text: "يُظهر إنستغرام أجواء مطعمك، لكنه لا يغني عن صفحة واضحة تضم القائمة ومواعيد العمل وطريقة بسيطة للحجز. موقعك يجمع الأساسيات في مكان واحد.",
        items: [
          { name: "قائمة طعام واضحة", text: "نصّ مكتوب على الصفحة يسهل تصفّحه على الهاتف، بدل ملف PDF للتحميل." },
          { name: "صور تفتح الشهية", text: "الأطباق والقاعة والأجواء، بتحميل سريع حتى على شبكة 4G." },
          { name: "الحجز", text: "عبر استمارة أو رسالة واتساب جاهزة، مع تقويم للمواعيد المتاحة إن احتجت إليه." },
          { name: "الوصول إليك", text: "العنوان وخريطة Google Maps ومواعيد العمل ورقم الهاتف بلمسة واحدة." },
          { name: "الزوار الأجانب", text: "موقع بالفرنسية والإنجليزية والعربية يناسب زبائن مراكش المتنوّعين." },
        ],
      },
      projects: {
        title: "مشروع مطعم على الإنترنت",
        text: "Dandana Cabaret مشروع حقيقي لأحد عملائنا: موقع لمطعم وكباريه يعرض القائمة والسهرات ومسار طلب الحجز.",
        notes: { "dandana-cabaret": "موقع مطعم وكباريه: القائمة والعروض وطلب الحجز عبر واتساب." },
      },
      links: [
        { page: "web", text: "موقع تعريفي مصمَّم خصيصاً لأي نشاط." },
        { page: "booking", text: "مسار حجز مدمج في موقعك مع التأكيدات والمتابعة." },
        { page: "seo", text: "الظهور على Google عندما يبحث الناس عن مكان لتناول الطعام." },
      ],
      faq: [
        { q: "كم تبلغ تكلفة موقع لمطعم؟", a: "ابتداءً من 2500 درهم للموقع التعريفي و3500 درهم مع الحجز عبر الإنترنت، بمدة تقديرية من 5 إلى 10 أيام ومن 7 إلى 14 يوماً. يتوقف السعر النهائي على نطاق المشروع، ولا يشمل اسم النطاق والاستضافة والوظائف المتقدمة." },
        { q: "هل القائمة على الموقع أفضل من ملف PDF؟", a: "القائمة المكتوبة على الموقع أسهل قراءةً على الهاتف وأسهل تحديثاً، ويستطيع Google فهمها. ويمكن إبقاء ملف PDF متاحاً إلى جانبها." },
        { q: "كيف يعمل الحجز؟", a: "حسب طريقة عملك: استمارة، أو رسالة واتساب جاهزة يرسلها الزبون بنفسه، أو نظام حجز بتقويم للمواعيد المتاحة وتأكيد عبر البريد الإلكتروني أو واتساب. ويبقى تأكيد كل حجز بيد فريقك." },
        { q: "هل يمكن أن يكون الموقع بعدة لغات؟", a: "نعم. ننجز مواقع بالفرنسية والإنجليزية والعربية، مع نسخة عربية من اليمين إلى اليسار." },
        { q: "هل سيظهر مطعمي على Google؟", a: "نضع أسس السيو المحلي: صفحات سريعة وعناوين واضحة وبيانات منظَّمة وربط ببطاقتك على Google. لا أحد يستطيع ضمان ترتيب معيّن، لكن الموقع المبني جيداً يساعد Google على فهم مطعمك." },
      ],
      final: { title: "مطعمك يستحق موقعاً في مستواه", desc: "ابدأ بتشخيص مجاني لحضورك على الإنترنت، دون أي التزام." },
    },
    "riad-hotel-marrakech": {
      crumb: "دور الضيافة والفنادق",
      title: "تصميم موقع إلكتروني لرياض وفندق في مراكش | Ibda3 Digital",
      desc: "موقع لرياضك أو دار الضيافة أو الفندق: الغرف والصور وطلبات الحجز المباشر ومحتوى بعدة لغات لضيوفك.",
      h1: "تصميم موقع إلكتروني لرياض وفندق في مراكش",
      intro: "قبل الحجز، يقارن المسافر الصور والغرف والموقع. نصمّم مواقع أنيقة وسريعة للرياضات والفنادق، تعرض مؤسستك كما هي وتفتح الباب أمام الطلبات المباشرة.",
      highlights: ["الغرف والصور", "طلبات حجز مباشرة", "محتوى بعدة لغات"],
      needs: {
        label: "ما يجب أن يقدّمه موقعك",
        title: "اعرض مؤسستك واستقبل الطلبات",
        text: "تمنحك منصات الحجز الظهور، أما موقعك الخاص فيروي قصة دارك ويتيح للمسافرين مراسلتك مباشرة.",
        items: [
          { name: "الغرف", text: "صفحة واضحة لكل غرفة أو جناح، بالصور والسعة والتجهيزات." },
          { name: "الأجواء", text: "الفناء والسطح والفطور والحيّ: ما يجعل عنوانك مميّزاً." },
          { name: "طلب الحجز", text: "استمارة أو واتساب، أو تقويم للمواعيد المتاحة مع تأكيد عبر البريد الإلكتروني أو واتساب." },
          { name: "الوصول", text: "خريطة وإرشادات من المطار أو المدينة العتيقة، والتواصل بلمسة واحدة." },
          { name: "عدة لغات", text: "الفرنسية والإنجليزية والعربية لزبائن من مختلف البلدان." },
        ],
      },
      projects: {
        title: "مسارات حجز أنجزناها",
        text: "لا نملك بعدُ مرجعاً منشوراً في قطاع الضيافة. توضّح المشاريع التالية عملنا على الحجز عبر الإنترنت، مع الإشارة إلى ما إذا كان كل منها مشروع عميل أو مشروعاً تجريبياً أنجزناه داخلياً.",
        notes: {
          "dandana-cabaret": "موقع بمسار لطلب الحجز عبر واتساب.",
          "hammam-nour": "منصة حجز لسبا وحمّام.",
        },
      },
      links: [
        { page: "booking", text: "مسار حجز مدمج في موقعك مع متابعة الطلبات." },
        { page: "web", text: "موقع مصمَّم خصيصاً، من التصميم إلى الإطلاق." },
        { page: "seo", text: "أن يجدك المسافرون عند البحث على Google." },
      ],
      faq: [
        { q: "كم تبلغ تكلفة موقع لرياض أو فندق؟", a: "ابتداءً من 2500 درهم للموقع التعريفي و3500 درهم مع الحجز عبر الإنترنت، بمدة تقديرية من 5 إلى 10 أيام ومن 7 إلى 14 يوماً. يتوقف السعر النهائي على نطاق المشروع، ولا يشمل اسم النطاق والاستضافة والوظائف المتقدمة." },
        { q: "هل يعوّض الموقع منصتي Booking وAirbnb؟", a: "لا، بل يكمّلهما. تبقى المنصات مفيدة للظهور، بينما يعرض موقعك مؤسستك بطريقتك ويتيح للمسافرين التواصل معك مباشرة." },
        { q: "هل يمكن للضيوف الحجز مباشرة؟", a: "يمكنهم إرسال طلب حجز عبر استمارة أو واتساب، أو استخدام تقويم للمواعيد المتاحة مع تأكيد عبر البريد الإلكتروني أو واتساب. الدفع عبر الإنترنت والمزامنة مع المنصات ليسا ضمن هذا العرض." },
        { q: "هل يمكن أن يكون الموقع بعدة لغات؟", a: "نعم: الفرنسية والإنجليزية والعربية، مع نسخة عربية من اليمين إلى اليسار." },
        { q: "هل سأتمكّن من تحديث الغرف والصور؟", a: "نحدّد معاً احتياجات التحديث في عرض السعر: تعديلات يتولّاها فريقنا ضمن الصيانة، أو أداة تحرير، حسب المشروع." },
      ],
      final: { title: "اجعل المسافرين يرغبون في الإقامة عندك", desc: "ابدأ بتشخيص مجاني لموقعك الحالي أو لحضورك على الإنترنت." },
    },
    "spa-salon-beaute-marrakech": {
      crumb: "السبا وصالونات التجميل",
      title: "تصميم موقع إلكتروني لسبا وصالون تجميل في مراكش | Ibda3 Digital",
      desc: "موقع لسبا أو حمّام أو صالون تجميل: قائمة العلاجات وحجز المواعيد ومعرض الصور ورابط إنستغرام، بالفرنسية والإنجليزية والعربية.",
      h1: "تصميم موقع إلكتروني لسبا وصالون تجميل في مراكش",
      intro: "غالباً ما تكتشف زبوناتك عنوانك على إنستغرام، ثم يبحثن عن العلاجات ومواعيد العمل وطريقة سهلة لحجز موعد. نصمّم مواقع أنيقة للسبا وصالونات التجميل تحوّل هذا الاهتمام إلى مواعيد.",
      highlights: ["قائمة العلاجات", "حجز المواعيد", "ربط مع إنستغرام"],
      needs: {
        label: "ما يجب أن يقدّمه موقعك",
        title: "من الإعجاب الأول إلى الموعد",
        text: "حساب إنستغرام جميل يلفت الانتباه، ثم يتولّى الموقع الباقي: يعرض خدماتك بالتفصيل ويجعل حجز الموعد أمراً بديهياً.",
        items: [
          { name: "قائمة العلاجات", text: "التدليك والحمّام والعناية بالوجه وتصفيف الشعر أو الأظافر، معروضة بوضوح." },
          { name: "حجز المواعيد", text: "عبر استمارة أو واتساب أو المواعيد المتاحة، مع تأكيد عبر البريد الإلكتروني أو واتساب." },
          { name: "أجواء المكان", text: "معرض صور لفضاءاتك ينسجم مع هويتك." },
          { name: "إنستغرام وGoogle", text: "حسابك مرتبط بالموقع، وعنوانك سهل الوصول إليه." },
          { name: "زبائن متنوّعون", text: "سكان المدينة والسياح ونزلاء الفنادق، بالفرنسية والإنجليزية والعربية." },
        ],
      },
      projects: {
        title: "مشاريع في عالم العناية والجمال",
        text: "توضّح هذه المشاريع طريقتنا في حجز العلاجات وبيع منتجات التجميل، مع الإشارة إلى ما إذا كان كل منها مشروع عميل أو مشروعاً تجريبياً أنجزناه داخلياً.",
        notes: {
          "hammam-nour": "منصة حجز لسبا وحمّام.",
          "asrar-lalla": "متجر إلكتروني لمنتجات التجميل.",
        },
      },
      links: [
        { page: "booking", text: "حجز المواعيد عبر الإنترنت مع التأكيدات والإشعارات." },
        { page: "web", text: "موقع مصمَّم خصيصاً يعكس روح مكانك." },
        { page: "seo", text: "الظهور عندما يبحث الناس عن سبا أو صالون قريب." },
      ],
      faq: [
        { q: "كم تبلغ تكلفة موقع لسبا أو صالون؟", a: "ابتداءً من 2500 درهم للموقع التعريفي و3500 درهم مع الحجز عبر الإنترنت، بمدة تقديرية من 5 إلى 10 أيام ومن 7 إلى 14 يوماً. يتوقف السعر النهائي على نطاق المشروع، ولا يشمل اسم النطاق والاستضافة والوظائف المتقدمة." },
        { q: "هل يمكن للزبونات حجز موعد عبر الإنترنت؟", a: "نعم، حسب المشروع: طلب عبر استمارة أو واتساب، أو نظام حجز بتقويم للمواعيد المتاحة وتأكيد عبر البريد الإلكتروني أو واتساب وإشعار لفريقك." },
        { q: "هل يمكن ربط الموقع بإنستغرام؟", a: "نعم. يحيل الموقع إلى حسابك، وتحيل حساباتك إلى الموقع، حتى يتحوّل الاهتمام على إنستغرام إلى موعد." },
        { q: "هل يمكن أن يكون الموقع بعدة لغات؟", a: "نعم: الفرنسية والإنجليزية والعربية، مع نسخة عربية من اليمين إلى اليسار." },
        { q: "هل سأتمكّن من تعديل العلاجات ومواعيد العمل؟", a: "نخطّط للتحديثات معاً في عرض السعر: يتولّاها فريقنا ضمن الصيانة، أو أداة تحرير، حسب المشروع." },
      ],
      final: { title: "موقع بأناقة خدماتك", desc: "ابدأ بتشخيص مجاني لحضورك على الإنترنت، دون أي التزام." },
    },
  },
};
