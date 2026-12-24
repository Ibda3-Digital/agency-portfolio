/**
 * Ibda3 OS interface language (English default, French). Plain words a non-technical user understands.
 * Keys missing a French text fall back to English, and unknown keys are shown as written.
 */
export type Lang = "en" | "fr";
export const LANGS: readonly Lang[] = ["en", "fr"];

const D: Record<string, [string, string]> = {
  // navigation
  "nav.today": ["Today", "Aujourd'hui"], "nav.sales": ["Sales", "Ventes"], "nav.clients": ["Clients", "Clients"],
  "nav.projects": ["Projects", "Projets"], "nav.money": ["Money", "Finances"], "nav.marketing": ["Marketing", "Marketing"],
  "nav.website": ["Website", "Site web"], "nav.tools": ["Tools", "Outils"], "nav.settings": ["Settings", "Paramètres"],
  "tab.board": ["Sales board", "Tableau des ventes"], "tab.contacts": ["Contacts", "Contacts"], "tab.offers": ["Offers & contracts", "Offres et contrats"],
  "tab.meetings": ["Meetings", "Rendez-vous"], "tab.archive": ["Archive", "Archives"],
  "tab.invoices": ["Invoices", "Factures"], "tab.expenses": ["Expenses", "Dépenses"], "tab.revenue": ["Revenue", "Revenus"],
  "tab.content": ["Content", "Contenu"], "tab.ads": ["Ads", "Publicités"], "tab.results": ["Results", "Résultats"],
  "tab.portfolio": ["Portfolio", "Portfolio"], "tab.blog": ["Blog", "Blog"], "tab.requests": ["Requests", "Demandes"], "tab.seo": ["SEO", "SEO"],
  "tab.websiteSettings": ["Settings", "Réglages"], "tab.settings": ["Settings", "Paramètres"], "tab.team": ["Team", "Équipe"], "tab.profile": ["Profile", "Profil"],
  // shell
  "shell.search": ["Search or jump to…", "Rechercher ou aller à…"], "shell.create": ["Create", "Créer"],
  "shell.notifications": ["Notifications", "Notifications"], "shell.logout": ["Log out", "Se déconnecter"],
  "shell.language": ["Language", "Langue"], "shell.dark": ["Switch to dark mode", "Passer en mode sombre"], "shell.light": ["Switch to light mode", "Passer en mode clair"],
  "create.contact": ["Contact", "Contact"], "create.offer": ["Offer", "Offre"], "create.client": ["Client", "Client"], "create.meeting": ["Meeting", "Rendez-vous"],
  "create.project": ["Project", "Projet"], "create.invoice": ["Invoice", "Facture"], "create.task": ["Task", "Tâche"], "create.post": ["Content post", "Publication"],
  // common
  "c.save": ["Save", "Enregistrer"], "c.cancel": ["Cancel", "Annuler"], "c.close": ["Close", "Fermer"], "c.add": ["Add", "Ajouter"],
  "c.search": ["Search", "Rechercher"], "c.open": ["Open", "Ouvrir"], "c.restore": ["Restore", "Restaurer"], "c.archive": ["Archive", "Archiver"],
  "c.none": ["None", "Aucun"], "c.optional": ["Optional", "Facultatif"], "c.loading": ["Loading…", "Chargement…"], "c.edit": ["Edit", "Modifier"],
  "c.all": ["All", "Tous"], "c.previous": ["Previous", "Précédent"], "c.next": ["Next", "Suivant"], "c.today": ["Today", "Aujourd'hui"],
  "c.error": ["Something went wrong. Try again.", "Un problème est survenu. Réessayez."],
  // sales
  "s.addContact": ["Add contact", "Ajouter un contact"], "s.businessName": ["Business name", "Nom de l'entreprise"],
  "s.phone": ["Phone / WhatsApp", "Téléphone / WhatsApp"], "s.instagram": ["Instagram", "Instagram"], "s.email": ["Email", "E-mail"],
  "s.website": ["Website", "Site web"], "s.source": ["Source", "Source"], "s.campaign": ["Ad campaign", "Campagne publicitaire"],
  "s.need": ["Business need", "Besoin"], "s.price": ["Price offered (MAD)", "Prix proposé (MAD)"], "s.nextStep": ["Next step", "Prochaine étape"],
  "s.followUp": ["Follow-up date", "Date de relance"], "s.notes": ["Notes", "Notes"], "s.conversation": ["Conversation so far", "Conversation jusqu'ici"],
  "s.stage": ["Stage", "Étape"], "s.owner": ["Owner", "Responsable"], "s.searchContacts": ["Search contacts…", "Rechercher des contacts…"],
  "s.searchArchive": ["Search the archive…", "Rechercher dans les archives…"], "s.noContacts": ["No contacts here yet.", "Aucun contact pour l'instant."],
  "s.archived": ["Archived", "Archivé"], "s.archivedOn": ["Archived on", "Archivé le"], "s.restoreDone": ["Restored to Sales.", "Restauré dans les ventes."],
  "s.dupFound": ["This contact already exists:", "Ce contact existe déjà :"], "s.dupArchived": ["It is in the archive.", "Il est dans les archives."],
  "s.confirmSent": ["Did you actually send them a message? Only move to Contacted once it was sent.", "Avez-vous vraiment envoyé un message ? Passez à « Contacté » seulement après l'envoi."],
  "s.moveTo": ["Move to", "Déplacer vers"], "s.client": ["Client", "Client"], "s.inboundHint": ["They wrote to us first", "Ils nous ont écrit en premier"],
  "s.needPhoneOrIg": ["Add a phone number or an Instagram handle.", "Ajoutez un téléphone ou un compte Instagram."],
  "s.archiveIntro": ["Older contacts kept for reference. They are not in Sales, statistics or reminders. Restore one to work with it again.", "Anciens contacts conservés pour référence. Ils ne sont ni dans les ventes, ni dans les statistiques, ni dans les rappels. Restaurez-en un pour le retravailler."],
  "s.overdue": ["overdue", "en retard"], "s.inboundStart": ["Start as", "Commencer en"],
  // today
  "t.newLeads": ["New leads", "Nouveaux contacts"], "t.waiting": ["Waiting for a reply", "En attente de réponse"], "t.offers": ["Offers sent", "Offres envoyées"],
  "t.received": ["Received this month", "Reçu ce mois-ci"], "t.todo": ["To do today", "À faire aujourd'hui"], "t.meetings": ["Upcoming meetings", "Prochains rendez-vous"],
  "t.recordPayment": ["Record payment", "Enregistrer un paiement"], "t.createOffer": ["Create offer", "Créer une offre"], "t.addTask": ["Add task", "Ajouter une tâche"],
  "t.report": ["Business report", "Rapport d'activité"],
  "wd.title": ["Website diagnostics", "Diagnostics de sites"], "wd.all": ["All", "Tous"],
  "wd.NOT_ANALYSED": ["Not analysed", "Non analysé"], "wd.ANALYSED": ["Analysed", "Analysé"],
  "wd.INSUFFICIENT": ["Not enough evidence", "Données insuffisantes"], "wd.UNREADABLE": ["Site not readable", "Site illisible"],
  "wd.site": ["Website", "Site"], "wd.contact": ["Contact", "Contact"], "wd.score": ["Technical Health Score", "Score de santé technique"],
  "wd.diag": ["Diagnosis", "Diagnostic"], "wd.lead": ["Lead", "Contact (statut)"], "wd.date": ["Submitted", "Reçu le"],
  "wd.coverage": ["checks measured", "vérifications mesurées"], "wd.noScore": ["No score", "Pas de score"], "wd.empty": ["No diagnosis requests yet.", "Aucune demande de diagnostic pour l'instant."],
  "wd.unavailable": ["Website diagnostics are not available yet (database update pending).", "Diagnostics indisponibles pour l'instant (mise à jour de la base en attente)."],
  "wd.QUEUED": ["In progress", "En cours"], "wd.RUNNING": ["In progress", "En cours"], "wd.FAILED": ["Check failed", "Échec de l'analyse"],
  "wd.new": ["New", "Nouveau"], "wd.evidence": ["Evidence", "Preuves"], "wd.repeats": ["repeat requests", "demandes répétées"],
  "wd.notifyFailed": ["Telegram alert failed", "Alerte Telegram échouée"], "wd.check": ["Check", "Vérification"], "wd.observed": ["Observed", "Observé"],
  "wd.pass": ["Pass", "OK"], "wd.fail": ["Fail", "À corriger"], "wd.unknown": ["Not measured", "Non mesuré"],
  "wd.partial": ["Partial score", "Score partiel"], "wd.offsite": ["Redirects to another site", "Redirige vers un autre site"], "wd.legacy": ["Scoring v1", "Barème v1"],
  "wd.perf": ["Mobile perf", "Perf mobile"], "wd.perf_pending": ["measuring", "mesure en cours"], "wd.perf_unavailable": ["unavailable", "indisponible"], "wd.perf_failed": ["failed", "échec"], "wd.perf_done": ["done", "mesuré"],
  "wd.heuristic": ["estimate", "estimation"], "wd.notScored": ["not scored", "non noté"], "wd.na": ["Not applicable", "Non applicable"],
  // lead page: stored V3 diagnosis card + legacy AI panel
  "lv.title": ["Automatic diagnosis (V3)", "Diagnostic automatique (V3)"],
  "lv.subtitle": ["Stored result of the automatic analysis, the same one the visitor sees. Viewing it runs nothing.", "Résultat enregistré de l'analyse automatique, le même que celui vu par le visiteur. L'afficher ne lance rien."],
  "lv.quality": ["Analysis quality", "Qualité de l'analyse"],
  "lv.coverage": ["Checks measured", "Vérifications mesurées"], "lv.version": ["Scoring version", "Version du barème"],
  "lv.complete": ["Complete", "Complet"], "lv.partial": ["Partial", "Partiel"], "lv.unverifiable": ["Unverifiable", "Invérifiable"],
  "lv.partialNote": ["Some checks could not be measured: the score covers only the measured checks.", "Certaines vérifications n'ont pas pu être mesurées : le score ne porte que sur celles mesurées."],
  "lv.unverifiableNote": ["Not enough could be measured to give a score. No score is shown.", "Trop peu de vérifications mesurées pour donner un score. Aucun score n'est affiché."],
  "lv.missing": ["No automatic diagnosis is stored for this lead.", "Aucun diagnostic automatique n'est enregistré pour ce contact."],
  "lv.historical": ["Request received before automatic diagnosis: it was never analysed automatically.", "Demande reçue avant le diagnostic automatique : elle n'a jamais été analysée automatiquement."],
  "lv.pending": ["Analysis in progress.", "Analyse en cours."], "lv.failed": ["The automatic analysis failed. No score.", "L'analyse automatique a échoué. Pas de score."],
  "lv.v1": ["v1 (historical rules)", "v1 (règles historiques)"], "lv.findings": ["Priority findings", "Points prioritaires"], "lv.noFindings": ["No priority findings.", "Aucun point prioritaire."],
  "lv.telegram": ["Telegram alert", "Alerte Telegram"], "lv.notify_NONE": ["Not applicable", "Sans objet"], "lv.notify_PENDING": ["Pending", "En attente"],
  "lv.notify_SENDING": ["Sending", "Envoi en cours"], "lv.notify_SENT": ["Sent", "Envoyée"], "lv.notify_FAILED": ["Failed", "Échec"], "lv.notify_DISABLED": ["Not configured", "Non configurée"],
  "lv.analysedOn": ["Analysed on", "Analysé le"], "lv.unavailable": ["The automatic diagnosis could not be loaded.", "Le diagnostic automatique n'a pas pu être chargé."],
  "ai.title": ["AI-assisted reply", "Réponse assistée par IA"],
  "ai.subtitle": ["Raw checks and an AI reply draft for you to review. These raw checks are not the V3 score above. Nothing is sent by the app.", "Vérifications brutes et brouillon de réponse IA à relire. Ces vérifications brutes ne sont pas le score V3 ci-dessus. L'application n'envoie rien."],
  "ai.rawEvidence": ["Raw evidence (not the V3 score)", "Preuves brutes (pas le score V3)"], "ai.checks": ["checks", "vérifications"], "ai.failed": ["failed", "en échec"],
  "ai.rawNote": ["V3 scoring reads these differently: robots.txt is not scored, and a contact link to a page that was not read counts as not measured.", "Le score V3 les lit autrement : robots.txt n'est pas noté, et un lien vers une page de contact non lue compte comme non mesuré."],
  "lead.NEW": ["New", "Nouveau"], "lead.CONTACTED": ["Contacted", "Contacté"], "lead.QUALIFIED": ["Qualified", "Qualifié"], "lead.CLOSED": ["Closed", "Clôturé"],
  "t.nothing": ["Nothing here. You're up to date.", "Rien ici. Vous êtes à jour."], "t.followUps": ["Follow-ups due", "Relances à faire"],
  // money / settings
  "m.received": ["Money received", "Argent reçu"], "m.toReceive": ["Money to receive", "Argent à recevoir"], "m.expenses": ["Expenses", "Dépenses"], "m.profit": ["Profit", "Bénéfice"],
  "set.agency": ["Agency", "Agence"], "set.money": ["Money", "Finances"], "set.currency": ["Currency", "Devise"], "set.vat": ["Default VAT (%)", "TVA par défaut (%)"],
  "set.notifications": ["Notifications", "Notifications"], "set.appearance": ["Appearance", "Apparence"], "set.security": ["Security", "Sécurité"],
  "set.saved": ["Saved.", "Enregistré."],
};

export function translate(lang: Lang, key: string): string {
  const e = D[key];
  if (!e) return key;
  return lang === "fr" ? e[1] || e[0] : e[0];
}

/** True when every key has both languages (checked by a test). */
export function missingFrench(): string[] {
  return Object.entries(D).filter(([, v]) => !v[1]).map(([k]) => k);
}
