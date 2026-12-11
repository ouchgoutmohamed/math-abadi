// Fichier généré depuis server/sitemap.ts par scripts/build-api.mjs : ne pas modifier à la main.

// src/lib/brand.ts
var SITE_URL = "https://www.abdellahabadi.com";

// src/lib/examCategories.ts
var EXAM_CATEGORIES = {
  national: {
    category: "national",
    label: "Examens nationaux",
    publicPath: "/exams",
    adminPath: "/admin/exams",
    eyebrow: "Examens",
    description: "Sujets d\u2019examens r\xE9gionaux et nationaux avec leurs corrig\xE9s, class\xE9s par niveau et par fili\xE8re.",
    seoDescription: "Sujets et corrections des examens nationaux et r\xE9gionaux de math\xE9matiques, publi\xE9s sur Abadi Maths.",
    emptyMessage: "Les sujets d\u2019examens nationaux seront bient\xF4t disponibles.",
    searchPlaceholder: "Rechercher un examen...",
    itemLabel: "examen",
    adminTitle: "Examens nationaux",
    adminDescription: "Sujets d\u2019examens r\xE9gionaux et nationaux et leurs corrections.",
    addLabel: "Ajouter un examen"
  },
  olympiade: {
    category: "olympiade",
    label: "Annales des olympiades",
    publicPath: "/olympiades/annales",
    adminPath: "/admin/olympiades",
    eyebrow: "Olympiades",
    description: "Sujets r\xE9els des olympiades de math\xE9matiques (MMC Junior, olympiades nationales, PAMO, IMO\u2026) avec leurs corrig\xE9s.",
    seoDescription: "Sujets et corrig\xE9s des olympiades de math\xE9matiques, du coll\xE8ge au lyc\xE9e, sur Abadi Maths.",
    emptyMessage: "Les sujets d\u2019olympiades seront bient\xF4t disponibles.",
    searchPlaceholder: "Rechercher un sujet d\u2019olympiade...",
    itemLabel: "sujet d\u2019olympiade",
    adminTitle: "Annales des olympiades",
    adminDescription: "Sujets r\xE9els d\u2019olympiades (liens officiels) et leurs corrig\xE9s : ils forment la page Annales.",
    addLabel: "Ajouter un sujet d\u2019olympiade",
    organizerLabel: "\xC9tape ou organisateur",
    organizerPlaceholder: "Olympiades nationales \u2013 1er tour"
  },
  concours: {
    category: "concours",
    label: "Pr\xE9paration au concours",
    publicPath: "/concours",
    adminPath: "/admin/concours",
    eyebrow: "Concours",
    description: "Sujets des concours d\u2019acc\xE8s aux grandes \xE9coles (ENSA, ENSAM, M\xE9decine, CPGE\u2026) avec leurs corrig\xE9s.",
    seoDescription: "Pr\xE9paration aux concours d\u2019acc\xE8s aux grandes \xE9coles marocaines : sujets et corrig\xE9s de math\xE9matiques.",
    emptyMessage: "Les sujets de concours seront bient\xF4t disponibles.",
    searchPlaceholder: "Rechercher un concours...",
    itemLabel: "sujet de concours",
    adminTitle: "Pr\xE9paration au concours",
    adminDescription: "Sujets de concours d\u2019acc\xE8s aux grandes \xE9coles et leurs corrig\xE9s.",
    addLabel: "Ajouter un sujet de concours",
    organizerLabel: "Concours ou \xE9cole",
    organizerPlaceholder: "ENSA, ENSAM, M\xE9decine, CPGE\u2026"
  }
};
function getExamCategory(exam) {
  return exam.category || "national";
}
function isExamInCategory(exam, category) {
  return getExamCategory(exam) === category;
}

// src/data/academicConfig.ts
var ACADEMIC_LEVELS = [
  {
    id: "1apic",
    cycleId: "college",
    name: "1\xE8re ann\xE9e coll\xE8ge",
    description: "Premi\xE8re ann\xE9e du coll\xE8ge.",
    order: 1,
    isActive: true
  },
  {
    id: "2apic",
    cycleId: "college",
    name: "2\xE8me ann\xE9e coll\xE8ge",
    description: "Deuxi\xE8me ann\xE9e du coll\xE8ge.",
    order: 2,
    isActive: true
  },
  {
    id: "3apic",
    cycleId: "college",
    name: "3\xE8me ann\xE9e coll\xE8ge",
    description: "Troisi\xE8me ann\xE9e du coll\xE8ge.",
    order: 3,
    isActive: true
  },
  {
    id: "tc",
    cycleId: "lycee",
    name: "Tronc commun",
    description: "Tronc commun du lyc\xE9e.",
    order: 4,
    isActive: true
  },
  {
    id: "1bac",
    cycleId: "lycee",
    name: "1\xE8re ann\xE9e baccalaur\xE9at",
    description: "Premi\xE8re ann\xE9e du baccalaur\xE9at.",
    order: 5,
    isActive: true
  },
  {
    id: "2bac",
    cycleId: "lycee",
    name: "2\xE8me ann\xE9e baccalaur\xE9at",
    description: "Deuxi\xE8me ann\xE9e du baccalaur\xE9at.",
    order: 6,
    isActive: true
  }
];
var ACADEMIC_FILIERES = [
  {
    id: "sm",
    name: "Sciences Math\xE9matiques",
    shortName: "SM",
    description: "Fili\xE8re scientifique orient\xE9e math\xE9matiques.",
    levelIds: ["1bac", "2bac"],
    isActive: true,
    order: 1
  },
  {
    id: "sc-exp",
    name: "Sciences Exp\xE9rimentales",
    shortName: "SE",
    description: "Fili\xE8re sciences exp\xE9rimentales.",
    levelIds: ["1bac"],
    isActive: true,
    order: 2
  },
  {
    id: "lsh",
    name: "Lettres et Sciences Humaines",
    shortName: "LSH",
    description: "Fili\xE8re lettres et sciences humaines.",
    levelIds: ["1bac"],
    isActive: true,
    order: 3
  },
  {
    id: "sp",
    name: "Sciences Exp\xE9rimentales (PC/SVT)",
    shortName: "PC/SVT",
    description: "Fili\xE8res sciences physiques (PC) et sciences de la vie et de la Terre (SVT).",
    levelIds: ["2bac"],
    isActive: true,
    order: 4
  },
  {
    id: "eco",
    name: "Sciences \xC9conomiques",
    shortName: "\xC9CO",
    description: "Fili\xE8re sciences \xE9conomiques.",
    levelIds: ["2bac"],
    isActive: true,
    order: 5
  }
];
function getAcademicLevels(cycleId) {
  return cycleId ? ACADEMIC_LEVELS.filter((level) => level.cycleId === cycleId) : [...ACADEMIC_LEVELS];
}
function getAcademicFilieres(levelId) {
  return levelId ? ACADEMIC_FILIERES.filter((filiere) => filiere.levelIds.includes(levelId)) : [...ACADEMIC_FILIERES];
}
function getFiliereIds(selection) {
  const ids = selection?.filiereIds?.length ? selection.filiereIds : selection?.filiereId ? [selection.filiereId] : [];
  return Array.from(new Set(ids.filter((id) => Boolean(id))));
}

// src/lib/seoRoutes.ts
var LEVEL_SLUGS = {
  "1apic": "1ere-annee-college",
  "2apic": "2eme-annee-college",
  "3apic": "3eme-annee-college",
  tc: "tronc-commun",
  "1bac": "1ere-bac",
  "2bac": "2eme-bac"
};
var FILIERE_SLUGS = {
  sm: "sm",
  "sc-exp": "se",
  lsh: "lsh",
  sp: "pc-svt",
  eco: "eco"
};
function slugify(text) {
  return (text || "").replace(/ℕ/g, "N").replace(/ℤ/g, "Z").replace(/ℚ/g, "Q").replace(/ℝ/g, "R").replace(/[œŒ]/g, "oe").replace(/[æÆ]/g, "ae").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/n°\s*/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
function sectionSlug(levelId, filiereId = "") {
  const level = LEVEL_SLUGS[levelId];
  if (!level) return "";
  return filiereId && FILIERE_SLUGS[filiereId] ? `${level}-${FILIERE_SLUGS[filiereId]}` : level;
}
function getAllSections() {
  return getAcademicLevels().flatMap((level) => [
    { levelId: level.id, filiereId: "" },
    ...getAcademicFilieres(level.id).map((filiere) => ({ levelId: level.id, filiereId: filiere.id }))
  ]).filter((section) => sectionSlug(section.levelId, section.filiereId));
}
function getPrimaryFiliere(item) {
  const ids = [...item.filiereIds || [], item.filiereId || ""].filter(Boolean);
  const filieres = getAcademicFilieres(item.levelId || "");
  return filieres.find((filiere) => ids.includes(filiere.id))?.id || "";
}
function getItemSection(item) {
  return { levelId: item.levelId || "", filiereId: getPrimaryFiliere(item) };
}
function levelPath(levelId, filiereId = "") {
  const slug = sectionSlug(levelId, filiereId);
  return slug ? `/${slug}` : "/curriculum";
}
function lessonPath(course) {
  const section = getItemSection(course);
  const slug = sectionSlug(section.levelId, section.filiereId);
  return slug ? `/${slug}/${slugify(course.title)}` : "/curriculum";
}
function devoirPath(exercise) {
  const section = getItemSection(exercise);
  const slug = sectionSlug(section.levelId, section.filiereId);
  return slug ? `/${slug}/devoirs/${slugify(exercise.title)}` : "/exercises";
}

// src/data/olympiadConfig.ts
var BASE_DOMAINS = ["algebre", "arithmetique", "combinatoire", "geometrie"];
var OLYMPIAD_LEVELS = [
  {
    id: "gamma",
    name: "Gamma",
    nameAr: "\u063A\u0627\u0645\u0627",
    tagline: "D\xE9butants",
    classes: "1AC, 2AC",
    competitions: ["mmc-junior", "ministere-regional"],
    domains: BASE_DOMAINS,
    color: { solid: "bg-emerald-600", soft: "bg-emerald-50 dark:bg-emerald-950/40", text: "text-emerald-700 dark:text-emerald-300", border: "border-emerald-500", bar: "bg-emerald-500" },
    order: 1
  },
  {
    id: "beta",
    name: "B\xEAta",
    nameAr: "\u0628\u064A\u062A\u0627",
    tagline: "Interm\xE9diaires",
    classes: "3AC, TC",
    competitions: ["mmc-junior", "ministere-regional", "ministere-national"],
    domains: BASE_DOMAINS,
    color: { solid: "bg-blue-600", soft: "bg-blue-50 dark:bg-blue-950/40", text: "text-blue-700 dark:text-blue-300", border: "border-blue-500", bar: "bg-blue-500" },
    order: 2
  },
  {
    id: "alpha",
    name: "Alpha",
    nameAr: "\u0623\u0644\u0641\u0627",
    tagline: "Lyc\xE9e",
    classes: "1BAC, 2BAC",
    competitions: ["mmc-junior", "ministere-national"],
    domains: BASE_DOMAINS,
    color: { solid: "bg-violet-600", soft: "bg-violet-50 dark:bg-violet-950/40", text: "text-violet-700 dark:text-violet-300", border: "border-violet-500", bar: "bg-violet-500" },
    order: 3
  },
  {
    id: "elite",
    name: "\xC9lite",
    nameAr: "\u0627\u0644\u0646\u062E\u0628\u0629",
    tagline: "Pr\xE9paration internationale",
    classes: "PAMO, AMO, OFM, IMO",
    competitions: ["pamo", "amo", "ofm", "imo"],
    domains: BASE_DOMAINS,
    color: { solid: "bg-amber-600", soft: "bg-amber-50 dark:bg-amber-950/40", text: "text-amber-700 dark:text-amber-300", border: "border-amber-500", bar: "bg-amber-500" },
    order: 4
  },
  {
    id: "universite",
    name: "Universit\xE9",
    nameAr: "\u0627\u0644\u062C\u0627\u0645\u0639\u0629",
    tagline: "MMC Senior, IMC",
    classes: "CPGE, licence, \xE9coles",
    competitions: ["mmc-senior", "imc"],
    domains: ["algebre", "analyse", "arithmetique", "combinatoire", "geometrie"],
    color: { solid: "bg-slate-600", soft: "bg-slate-100 dark:bg-slate-900/60", text: "text-slate-700 dark:text-slate-300", border: "border-slate-500", bar: "bg-slate-500" },
    order: 5
  }
];
var OLYMPIAD_DOCUMENT_TYPES = {
  "fiche-methode": { label: "Fiche m\xE9thode", labelAr: "\u0628\u0637\u0627\u0642\u0629 \u0645\u0646\u0647\u062C\u064A\u0629", description: "Id\xE9es cl\xE9s et exemples r\xE9solus", className: "bg-info-soft text-info" },
  "bon-depart": { label: "Pour un bon d\xE9part", labelAr: "\u0627\u0646\u0637\u0644\u0627\u0642\u0629 \u062C\u064A\u062F\u0629", description: "Exercices courts pour entrer dans le th\xE8me", className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300" },
  ardoise: { label: "Ardoise", labelAr: "\u0627\u0644\u0633\u0628\u0648\u0631\u0629 \u0627\u0644\u0635\u063A\u064A\u0631\u0629", description: "Questions flash \xE0 r\xE9ponse courte", className: "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200" },
  "chasse-erreurs": { label: "Chasse aux erreurs", labelAr: "\u062A\u0635\u064A\u062F \u0627\u0644\u0623\u062E\u0637\u0627\u0621", description: "Rep\xE9rer et corriger les erreurs d\u2019une solution", className: "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300" },
  entrainement: { label: "Entra\xEEnement", labelAr: "\u062A\u0645\u0627\u0631\u064A\u0646 \u062A\u0637\u0628\u064A\u0642\u064A\u0629", description: "Exercices classiques du th\xE8me", className: "bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300" },
  "plus-loin": { label: "Pour aller plus loin", labelAr: "\u0644\u0644\u062A\u0639\u0645\u0642 \u0623\u0643\u062B\u0631", description: "Exercices qui combinent plusieurs id\xE9es", className: "bg-violet-100 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300" },
  defi: { label: "D\xE9fi olympique", labelAr: "\u062A\u062D\u062F\u064D\u0651 \u0623\u0648\u0644\u0645\u0628\u064A", description: "Probl\xE8mes du niveau de la comp\xE9tition", className: "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300" },
  "test-blanc": { label: "Test blanc", labelAr: "\u0627\u062E\u062A\u0628\u0627\u0631 \u062A\u062C\u0631\u064A\u0628\u064A", description: "Sujet chronom\xE9tr\xE9 au format de l\u2019\xE9preuve", className: "bg-orange-100 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300" },
  annale: { label: "Annales", labelAr: "\u0645\u0648\u0627\u0636\u064A\u0639 \u0633\u0627\u0628\u0642\u0629", description: "Sujets r\xE9els des comp\xE9titions", className: "bg-teal-100 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300" },
  "guide-seance": { label: "Guide de s\xE9ance", labelAr: "\u062F\u0644\u064A\u0644 \u0627\u0644\u062D\u0635\u0629", description: "D\xE9roul\xE9, dur\xE9e et conseils d\u2019animation", className: "bg-surface-strong text-text-secondary" }
};
var OLYMPIAD_DOCUMENT_TYPE_ORDER = Object.keys(OLYMPIAD_DOCUMENT_TYPES);
var OLYMPIAD_SERIES_TYPE_ORDER = OLYMPIAD_DOCUMENT_TYPE_ORDER.filter(
  (type) => type !== "fiche-methode" && type !== "guide-seance"
);
var OLYMPIAD_FILE_VARIANTS = {
  enonces: "\xC9nonc\xE9s",
  "enonces-indications": "\xC9nonc\xE9s + indications",
  "corrige-eleve": "Corrig\xE9",
  "corrige-prof": "Corrig\xE9 professeur"
};
var OLYMPIAD_FILE_VARIANT_ORDER = Object.keys(OLYMPIAD_FILE_VARIANTS);
var OLYMPIADS_PATH = "/olympiades";
var OLYMPIAD_MOCK_TESTS_PATH = "/olympiades/tests-blancs";
function olympiadMockTestPath(test) {
  return `${OLYMPIAD_MOCK_TESTS_PATH}/${test.levelId}/${test.number}`;
}
function olympiadLevelPath(levelId) {
  return `${OLYMPIADS_PATH}/${levelId}`;
}
function olympiadThemeSlug(theme) {
  return slugify(theme.title);
}
function olympiadThemePath(theme) {
  return `${olympiadLevelPath(theme.levelId)}/${theme.domain}/${olympiadThemeSlug(theme)}`;
}

// src/data/olympiadGuides.ts
var OLYMPIAD_TEACHERS_PATH = "/olympiades/enseignants";
var OLYMPIAD_PARENTS_PATH = "/olympiades/parents";
var t = (domain, title, extra = {}) => ({ theme: { domain, title }, ...extra });
var methode = (label) => ({ label });
var SESSION_PLANS = {
  gamma: [
    { month: "Octobre", sessions: [t("algebre", "Calcul astucieux et priorit\xE9s op\xE9ratoires"), t("arithmetique", "Parit\xE9 : pair, impair"), t("combinatoire", "Compter avec m\xE9thode : listes et arbres"), t("geometrie", "Angles : oppos\xE9s, alternes-internes, correspondants")] },
    { month: "Novembre", sessions: [t("arithmetique", "Multiples, diviseurs et crit\xE8res de divisibilit\xE9"), t("combinatoire", "Principe des tiroirs (d\xE9couverte)"), t("geometrie", "Somme des angles d\u2019un triangle et d\u2019un polygone"), t("algebre", "Fractions : calculs malins et comparaisons")] },
    { month: "D\xE9cembre", sessions: [t("combinatoire", "Logique : vrais, menteurs et tableaux"), t("arithmetique", "Division euclidienne et restes"), { mockTest: 1 }] },
    { month: "Janvier", sessions: [methode("Correction du test blanc n\xB01"), t("geometrie", "Triangles particuliers (isoc\xE8le, \xE9quilat\xE9ral)"), t("algebre", "Puissances et \xE9critures astucieuses"), t("combinatoire", "Parit\xE9 et coloriages de damiers")] },
    { month: "F\xE9vrier", sessions: [t("arithmetique", "Nombres premiers et d\xE9composition"), t("geometrie", "P\xE9rim\xE8tres et aires : formules et d\xE9coupages"), t("algebre", "\xC9quations du premier degr\xE9 et mise en \xE9quation"), t("combinatoire", "Chemins dans un quadrillage")] },
    { month: "Mars", sessions: [t("arithmetique", "Chiffre des unit\xE9s d\u2019une puissance"), t("geometrie", "Sym\xE9tries axiale et centrale"), t("algebre", "Probl\xE8mes d\u2019\xE2ges, de vitesses et de partages"), { mockTest: 2 }] },
    { month: "Avril", sessions: [methode("Correction du test blanc n\xB02"), t("combinatoire", "Calendriers, horloges et cycles"), t("geometrie", "Th\xE9or\xE8me de Pythagore (premiers probl\xE8mes)"), t("combinatoire", "Jeux \xE0 deux joueurs : strat\xE9gie gagnante")] },
    { month: "Mai", sessions: [methode("Annales en conditions r\xE9elles (1)"), methode("Annales en conditions r\xE9elles (2)"), methode("Bilan de l\u2019ann\xE9e et d\xE9fis pour l\u2019\xE9t\xE9")] }
  ],
  beta: [
    { month: "Octobre", sessions: [methode("R\xE9diger une preuve : hypoth\xE8ses, \xE9tapes, conclusion"), t("arithmetique", "Parit\xE9 : pair, impair", { theme: { domain: "arithmetique", title: "Parit\xE9 : pair, impair", levelId: "gamma" }, note: "r\xE9vision Gamma" }), t("combinatoire", "Principes additif et multiplicatif"), t("geometrie", "Chasse aux angles")] },
    { month: "Novembre", sessions: [t("arithmetique", "Divisibilit\xE9 et factorisation ($a^2-b^2$, $a^n-b^n$)"), t("combinatoire", "Principe des tiroirs", { note: "2 s\xE9ances" }), t("combinatoire", "Principe des tiroirs", { note: "suite : plus loin et d\xE9fis" }), t("algebre", "Identit\xE9s remarquables et factorisations astucieuses")] },
    { month: "D\xE9cembre", sessions: [t("arithmetique", "Restes et congruences (introduction)"), t("geometrie", "Th\xE9or\xE8me de Pythagore et calculs de longueurs"), { mockTest: 1 }] },
    { month: "Janvier", sessions: [methode("Correction du test blanc n\xB01"), t("combinatoire", "Invariants"), t("algebre", "Racines carr\xE9es et radicaux"), t("geometrie", "Th\xE9or\xE8me de Thal\xE8s et triangles semblables")] },
    { month: "F\xE9vrier", sessions: [t("algebre", "In\xE9galit\xE9s de base : $x^2\\ge 0$ et IAG \xE0 2 variables"), t("arithmetique", "Carr\xE9s parfaits et restes modulo 3, 4, 8"), t("geometrie", "Angles inscrits et angles au centre"), t("combinatoire", "Arrangements, permutations, combinaisons simples")] },
    { month: "Mars", sessions: [t("combinatoire", "Raisonnement par l\u2019absurde et logique"), t("geometrie", "Aires et rapports d\u2019aires"), t("arithmetique", "\xC9quations diophantiennes simples (factorisation)"), { mockTest: 2 }] },
    { month: "Avril", sessions: [methode("Correction du test blanc n\xB02"), t("combinatoire", "Coloriages et pavages"), t("algebre", "Sommes classiques et t\xE9lescopage"), t("combinatoire", "Jeux : positions gagnantes et perdantes")] },
    { month: "Mai", sessions: [methode("Annales en conditions r\xE9elles (1)"), methode("Annales en conditions r\xE9elles (2)"), methode("Bilan de l\u2019ann\xE9e et d\xE9fis pour l\u2019\xE9t\xE9")] }
  ],
  alpha: [
    { month: "Octobre", sessions: [methode("R\xE9diger une preuve : r\xE9currence, absurde, contrapos\xE9e"), t("algebre", "In\xE9galit\xE9 arithm\xE9tico-g\xE9om\xE9trique (IAG)"), t("arithmetique", "Congruences et calcul modulaire"), t("geometrie", "Chasse aux angles avanc\xE9e, points cocycliques")] },
    { month: "Novembre", sessions: [t("combinatoire", "Invariants et monovariants"), t("algebre", "In\xE9galit\xE9 de Cauchy-Schwarz"), t("arithmetique", "B\xE9zout, Gauss et \xE9quations $ax+by=c$"), t("combinatoire", "D\xE9nombrement avanc\xE9 et formule du bin\xF4me")] },
    { month: "D\xE9cembre", sessions: [t("arithmetique", "Petit th\xE9or\xE8me de Fermat"), t("geometrie", "Similitudes et homoth\xE9ties"), { mockTest: 1 }] },
    { month: "Janvier", sessions: [methode("Correction du test blanc n\xB01"), t("algebre", "Suites et raisonnement par r\xE9currence"), t("combinatoire", "Principe des tiroirs (version avanc\xE9e)"), t("geometrie", "Puissance d\u2019un point")] },
    { month: "F\xE9vrier", sessions: [t("algebre", "Polyn\xF4mes : racines et relations de Vi\xE8te"), t("arithmetique", "\xC9quations diophantiennes : factoriser, modulo, encadrer"), t("combinatoire", "Bijections et double comptage"), t("geometrie", "Lois des sinus et d\u2019Al-Kashi")] },
    { month: "Mars", sessions: [t("combinatoire", "Principe extr\xE9mal"), t("algebre", "\xC9quations fonctionnelles (introduction)"), t("geometrie", "Ceva et M\xE9n\xE9la\xFCs"), { mockTest: 2 }] },
    { month: "Avril", sessions: [methode("Correction du test blanc n\xB02"), t("arithmetique", "Valuations $p$-adiques et factorielles (Legendre)"), t("combinatoire", "Graphes (introduction)"), t("geometrie", "In\xE9galit\xE9s g\xE9om\xE9triques")] },
    { month: "Mai", sessions: [methode("Annales en conditions r\xE9elles (1)"), methode("Annales en conditions r\xE9elles (2)"), methode("Bilan de l\u2019ann\xE9e et d\xE9fis pour l\u2019\xE9t\xE9")] }
  ]
};
var PLAN_LEVEL_IDS = Object.keys(SESSION_PLANS);

// server/firestoreRest.ts
var PROJECT_ID = process.env.FIREBASE_PROJECT_ID || "gen-lang-client-0119614386";
var DATABASE_ID = process.env.FIREBASE_DATABASE_ID || "ai-studio-e0739e51-9a37-4f5e-bdda-f858a3b0087c";
var BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/${DATABASE_ID}/documents`;
function decode(value) {
  if ("stringValue" in value) return value.stringValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return Number(value.doubleValue);
  if ("booleanValue" in value) return value.booleanValue;
  if ("timestampValue" in value) return value.timestampValue;
  if ("nullValue" in value) return null;
  if ("arrayValue" in value) {
    const values = value.arrayValue.values || [];
    return values.map(decode);
  }
  if ("mapValue" in value) {
    return decodeFields(value.mapValue.fields || {});
  }
  return void 0;
}
function decodeFields(fields) {
  return Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, decode(value)]));
}
function toEntity(document) {
  return { ...decodeFields(document.fields || {}), id: document.name.split("/").pop() || "", updateTime: document.updateTime };
}
async function queryPublished(collection, filters = {}) {
  const conditions = Object.entries({ status: "published", ...filters }).map(([field, value]) => ({
    fieldFilter: { field: { fieldPath: field }, op: "EQUAL", value: { stringValue: value } }
  }));
  const response = await fetch(`${BASE}:runQuery`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: collection }],
        where: conditions.length === 1 ? conditions[0] : { compositeFilter: { op: "AND", filters: conditions } },
        limit: 2e3
      }
    })
  });
  if (!response.ok) throw new Error(`Firestore ${collection}: ${response.status}`);
  const rows = await response.json();
  return rows.filter((row) => row.document).map((row) => toEntity(row.document));
}

// server/sitemap.ts
function day(value) {
  return value ? value.slice(0, 10) : void 0;
}
function latest(values) {
  return values.filter(Boolean).sort().pop();
}
function buildSitemapEntries(courses, exercises, exams, olympiadThemes = [], mockTests = []) {
  const entries = [
    { path: "/", priority: "1.0", changefreq: "daily", lastmod: latest([...courses, ...exercises].map((item) => item.updateTime)) },
    { path: "/curriculum", priority: "0.8", changefreq: "weekly" },
    { path: "/exercises", priority: "0.8", changefreq: "weekly", lastmod: latest(exercises.map((item) => item.updateTime)) },
    { path: "/resources", priority: "0.6", changefreq: "weekly" }
  ];
  for (const category of Object.values(EXAM_CATEGORIES)) {
    const list = exams.filter((exam) => isExamInCategory(exam, category.category));
    entries.push({ path: category.publicPath, priority: "0.7", changefreq: "weekly", lastmod: latest(list.map((item) => item.updateTime)) });
  }
  for (const section of getAllSections()) {
    const lessons = courses.filter(
      (course) => course.levelId === section.levelId && (!section.filiereId || getFiliereIds(course).includes(section.filiereId))
    );
    if (lessons.length) {
      entries.push({ path: levelPath(section.levelId, section.filiereId), priority: "0.9", changefreq: "weekly", lastmod: latest(lessons.map((item) => item.updateTime)) });
    }
  }
  for (const course of courses) {
    if (getItemSection(course).levelId) entries.push({ path: lessonPath(course), priority: "0.9", changefreq: "weekly", lastmod: course.updateTime });
  }
  for (const exercise of exercises) {
    if (getItemSection(exercise).levelId) entries.push({ path: devoirPath(exercise), priority: "0.7", changefreq: "monthly", lastmod: exercise.updateTime });
  }
  entries.push({ path: OLYMPIADS_PATH, priority: "0.8", changefreq: "weekly", lastmod: latest(olympiadThemes.map((item) => item.updateTime)) });
  for (const level of OLYMPIAD_LEVELS) {
    const themes = olympiadThemes.filter((theme) => theme.levelId === level.id);
    if (themes.length) {
      entries.push({ path: olympiadLevelPath(level.id), priority: "0.8", changefreq: "weekly", lastmod: latest(themes.map((item) => item.updateTime)) });
    }
  }
  for (const theme of olympiadThemes) {
    entries.push({ path: olympiadThemePath(theme), priority: "0.8", changefreq: "weekly", lastmod: theme.updateTime });
  }
  entries.push({ path: OLYMPIAD_TEACHERS_PATH, priority: "0.6", changefreq: "monthly" });
  entries.push({ path: OLYMPIAD_PARENTS_PATH, priority: "0.6", changefreq: "monthly" });
  if (mockTests.length) {
    entries.push({ path: OLYMPIAD_MOCK_TESTS_PATH, priority: "0.7", changefreq: "monthly", lastmod: latest(mockTests.map((item) => item.updateTime)) });
    for (const test of mockTests) {
      entries.push({ path: olympiadMockTestPath(test), priority: "0.6", changefreq: "monthly", lastmod: test.updateTime });
    }
  }
  const seen = /* @__PURE__ */ new Set();
  return entries.filter((entry) => !seen.has(entry.path) && seen.add(entry.path));
}
function buildSitemapXml(entries) {
  const escape = (value) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const urls = entries.map(
    (entry) => `  <url>
    <loc>${escape(`${SITE_URL}${entry.path}`)}</loc>
${entry.lastmod ? `    <lastmod>${day(entry.lastmod)}</lastmod>
` : ""}    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  ).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}
async function handler(_req, res) {
  try {
    const [courses, exercises, exams, olympiadThemes, mockTests] = await Promise.all([
      queryPublished("courses"),
      queryPublished("exercises"),
      queryPublished("exams"),
      // Règles pas encore publiées ou collection vide : le reste du plan du site reste servi.
      queryPublished("olympiadThemes").catch(() => []),
      queryPublished("olympiadMockTests").catch(() => [])
    ]);
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400");
    res.end(buildSitemapXml(buildSitemapEntries(courses, exercises, exams, olympiadThemes, mockTests)));
  } catch (error) {
    console.error("Sitemap failed:", error);
    res.statusCode = 503;
    res.setHeader("Retry-After", "600");
    res.end("Sitemap temporairement indisponible.");
  }
}
export {
  buildSitemapEntries,
  buildSitemapXml,
  handler as default
};
