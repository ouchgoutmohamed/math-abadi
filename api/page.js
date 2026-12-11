// Fichier généré depuis server/page.ts par scripts/build-api.mjs : ne pas modifier à la main.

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
function getAcademicLevel(levelId) {
  return ACADEMIC_LEVELS.find((level) => level.id === levelId) || null;
}
function getAcademicFiliere(filiereId) {
  return ACADEMIC_FILIERES.find((filiere) => filiere.id === filiereId) || null;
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
function parseSectionSlug(slug) {
  if (!slug) return null;
  return getAllSections().find((section) => sectionSlug(section.levelId, section.filiereId) === slug) || null;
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
function inSection(item, section) {
  if (item.levelId !== section.levelId) return false;
  if (!section.filiereId) return true;
  const ids = [...item.filiereIds || [], item.filiereId || ""].filter(Boolean);
  return ids.length === 0 || ids.includes(section.filiereId);
}
function findBySlug(items, sectionSlugValue, slug) {
  const section = parseSectionSlug(sectionSlugValue);
  if (!section) return null;
  const matches = items.filter((item) => inSection(item, section) && slugify(item.title || "") === slug);
  const primary = matches.find((item) => getPrimaryFiliere(item) === section.filiereId);
  return primary || matches[0] || null;
}
function truncateDescription(text, max = 150) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), 40)).replace(/[\s,;:–-]+$/, "")}\u2026`;
}
function lessonPageTitle(course) {
  return `${course.title} \u2013 ${getSectionLabel(getItemSection(course))}`;
}
function lessonDescription(course) {
  const keywords = (course.keywords || []).filter(Boolean);
  return truncateDescription(
    `${course.title} (${getSectionLabel(getItemSection(course))}) : cours, r\xE9sum\xE9 et exercices corrig\xE9s${keywords.length ? ` \u2013 ${keywords.join(", ")}` : ""}.`
  );
}
function devoirPageTitle(exercise) {
  return `${exercise.title} \u2013 ${getSectionLabel(getItemSection(exercise))}`;
}
function devoirDescription(exercise) {
  return truncateDescription(
    `${exercise.title} (${getSectionLabel(getItemSection(exercise))}) : \xE9nonc\xE9 et corrig\xE9 d\xE9taill\xE9 en PDF, Word et LaTeX.`
  );
}
function getSectionLabel(section) {
  const level = getAcademicLevel(section.levelId);
  const filiere = getAcademicFilieres(section.levelId).find((item) => item.id === section.filiereId);
  return [level?.name || section.levelId, filiere?.shortName || filiere?.name].filter(Boolean).join(" ");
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
var OLYMPIAD_DOMAINS = {
  algebre: { label: "Alg\xE8bre", labelAr: "\u0627\u0644\u062C\u0628\u0631", description: "In\xE9galit\xE9s, \xE9quations, polyn\xF4mes, suites" },
  arithmetique: { label: "Arithm\xE9tique", labelAr: "\u0627\u0644\u062D\u0633\u0627\u0628\u064A\u0627\u062A", description: "Divisibilit\xE9, congruences, nombres premiers, \xE9quations diophantiennes" },
  combinatoire: { label: "Combinatoire", labelAr: "\u0627\u0644\u062A\u0648\u0641\u064A\u0642\u064A\u0627\u062A", description: "D\xE9nombrement, principe des tiroirs, invariants, r\xE9currence, jeux" },
  geometrie: { label: "G\xE9om\xE9trie", labelAr: "\u0627\u0644\u0647\u0646\u062F\u0633\u0629", description: "Angles, triangles, cercles, transformations, longueurs et aires" },
  analyse: { label: "Analyse", labelAr: "\u0627\u0644\u062A\u062D\u0644\u064A\u0644", description: "Suites, fonctions, int\xE9grales, s\xE9ries" }
};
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
var OLYMPIAD_COMPETITIONS = {
  "mmc-junior": "MMC Junior",
  "mmc-senior": "MMC Senior",
  "ministere-regional": "Olympiades r\xE9gionales",
  "ministere-national": "Olympiades nationales",
  pamo: "PAMO",
  amo: "AMO",
  ofm: "OFM",
  imo: "IMO",
  imc: "IMC"
};
function starsLabel(stars) {
  const value = Math.min(Math.max(Math.round(stars || 1), 1), 4);
  return "\u2605".repeat(value);
}
function getOlympiadLevel(id) {
  return OLYMPIAD_LEVELS.find((level) => level.id === id) || null;
}
function isOlympiadDomain(value) {
  return Boolean(value && value in OLYMPIAD_DOMAINS);
}
function isOlympiadSeriesType(value) {
  return OLYMPIAD_SERIES_TYPE_ORDER.includes(value);
}
var OLYMPIADS_PATH = "/olympiades";
function olympiadLevelPath(levelId) {
  return `${OLYMPIADS_PATH}/${levelId}`;
}
function olympiadThemeSlug(theme) {
  return slugify(theme.title);
}
function olympiadThemePath(theme) {
  return `${olympiadLevelPath(theme.levelId)}/${theme.domain}/${olympiadThemeSlug(theme)}`;
}
function olympiadSeriesPath(theme, seriesType) {
  return `${olympiadThemePath(theme)}/${seriesType}`;
}
function olympiadQuizPath(theme, quizId) {
  return `${olympiadThemePath(theme)}/jeu/${quizId}`;
}
function findOlympiadTheme(themes, domain, slug) {
  return themes.find((theme) => theme.domain === domain && olympiadThemeSlug(theme) === slug) || null;
}
function sortOlympiadThemes(themes) {
  return [...themes].sort((left, right) => {
    const domains = getOlympiadLevel(left.levelId)?.domains || BASE_DOMAINS;
    const byDomain = domains.indexOf(left.domain) - domains.indexOf(right.domain);
    if (byDomain) return byDomain;
    return (left.order || 0) - (right.order || 0) || left.title.localeCompare(right.title, "fr");
  });
}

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
async function getPublished(collection, id) {
  if (!/^[A-Za-z0-9_-]{1,100}$/.test(id)) return null;
  const response = await fetch(`${BASE}/${collection}/${id}`);
  if (!response.ok) return null;
  const entity = toEntity(await response.json());
  return entity.status === "published" ? entity : null;
}

// src/admin/types.ts
var DOCUMENT_CATEGORY_OPTIONS = [
  { value: "cours", label: "Cours" },
  { value: "resume", label: "R\xE9sum\xE9" },
  { value: "exercices-depart", label: "Exercices pour un bon d\xE9part" },
  { value: "exercices-depart-corriges", label: "Exercices pour un bon d\xE9part \u2013 corrig\xE9s" },
  { value: "exercices", label: "Exercices" },
  { value: "exercices-corriges", label: "Exercices corrig\xE9s" },
  { value: "exercices-plus-loin", label: "Exercices pour aller plus loin" },
  { value: "exercices-plus-loin-corriges", label: "Exercices pour aller plus loin \u2013 corrig\xE9s" },
  { value: "ardoise", label: "Exercices type ardoise" },
  { value: "evaluation", label: "\xC9valuation" },
  { value: "autre", label: "Autre document" }
];
function isLessonDocument(resource) {
  return Boolean(resource.category && (resource.pdfUrl || resource.wordUrl || resource.latexUrl));
}
var DEVOIR_KIND_OPTIONS = [
  { value: "maison", label: "Devoir maison" },
  { value: "surveille", label: "Devoir surveill\xE9" },
  { value: "autre", label: "Autre" }
];
var EXAM_PART_OPTIONS = [
  { value: "enonce", label: "\xC9nonc\xE9" },
  { value: "indications", label: "Indications" },
  { value: "corrige", label: "Correction" }
];

// src/lib/brand.ts
var BRAND_NAME = "Abadi Maths";
var BRAND_LOGO_URL = "/logo-abadi-maths.png";
var SITE_URL = "https://www.abdellahabadi.com";

// src/lib/devoirDocuments.ts
var KIND_ORDER = { maison: 0, surveille: 1, autre: 2 };
function safeUrl(value) {
  const url = value?.trim() || "";
  return /^https?:\/\//i.test(url) ? url : "";
}
function inferDevoirKind(title) {
  const text = title.toLowerCase();
  if (/maison|\bdm\b/.test(text)) return "maison";
  if (/surveill|\bds\b|contr[ôo]le/.test(text)) return "surveille";
  return "autre";
}
function hasLink(document) {
  return Boolean(document.pdfUrl || document.wordUrl || document.latexUrl);
}
function getDevoirDocuments(exercise) {
  const documents = (exercise.documents || []).map((document) => ({
    kind: DEVOIR_KIND_OPTIONS.some((option) => option.value === document.kind) ? document.kind : "autre",
    version: Number.isFinite(document.version) && document.version > 0 ? Math.floor(document.version) : 1,
    part: document.part === "corrige" ? "corrige" : "enonce",
    label: document.label?.trim() || "",
    pdfUrl: safeUrl(document.pdfUrl),
    wordUrl: safeUrl(document.wordUrl),
    latexUrl: safeUrl(document.latexUrl)
  })).filter(hasLink);
  if (documents.length > 0) {
    return documents;
  }
  const kind = inferDevoirKind(exercise.title || "");
  const legacy = [];
  const fileUrl = safeUrl(exercise.fileUrl);
  const correctionUrl = safeUrl(exercise.correctionUrl);
  if (fileUrl) legacy.push({ kind, version: 1, part: "enonce", pdfUrl: fileUrl });
  if (correctionUrl) legacy.push({ kind, version: 1, part: "corrige", pdfUrl: correctionUrl });
  return legacy;
}
function kindLabel(kind, label) {
  if (kind === "autre") return label || "Document";
  return DEVOIR_KIND_OPTIONS.find((option) => option.value === kind)?.label || "Devoir";
}
function groupDevoirVariants(documents) {
  const variants = /* @__PURE__ */ new Map();
  for (const document of documents) {
    const name = document.kind === "autre" ? (document.label || "").toLowerCase() : "";
    const key = `${document.kind}:${name}:${document.version}`;
    let variant = variants.get(key);
    if (!variant) {
      variant = { key, kind: document.kind, version: document.version, label: kindLabel(document.kind, document.label) };
      variants.set(key, variant);
    }
    if (document.part === "enonce" && !variant.enonce) variant.enonce = document;
    if (document.part === "corrige" && !variant.corrige) variant.corrige = document;
  }
  const list = [...variants.values()].sort(
    (left, right) => KIND_ORDER[left.kind] - KIND_ORDER[right.kind] || left.label.localeCompare(right.label, "fr") || left.version - right.version
  );
  return list.map((variant) => {
    const siblings = list.filter((other) => other.kind === variant.kind && other.label === variant.label);
    const showVersion = siblings.length > 1 || variant.version > 1;
    return showVersion ? { ...variant, label: `${variant.label} \u2013 Version ${variant.version}` } : variant;
  });
}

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

// src/lib/lessonDocuments.ts
var COURSE_PDF_RESOURCE_ID = "course-pdf";
function inferDocumentFromTitle(title) {
  const text = title.toLowerCase();
  const audience = /version\s+[ée]l[èe]ve/.test(text) ? "eleve" : /version\s+prof/.test(text) ? "professeur" : "";
  let category = "cours";
  if (/corrig/.test(text)) category = "exercices-corriges";
  else if (/ardoise/.test(text)) category = "ardoise";
  else if (/s[ée]rie|exercice/.test(text)) category = "exercices";
  else if (/r[ée]sum[ée]/.test(text)) category = "resume";
  else if (/[ée]valuation|contr[ôo]le/.test(text)) category = "evaluation";
  return { category, audience };
}
function buildCoursePdfDocument(course, lessonDocuments) {
  const pdfUrl = course.pdfUrl?.trim();
  const { category } = inferDocumentFromTitle(course.title || "");
  if (!pdfUrl || lessonDocuments.some((resource) => resource.pdfUrl === pdfUrl || resource.category === category)) {
    return null;
  }
  return {
    id: COURSE_PDF_RESOURCE_ID,
    title: course.title,
    description: "",
    type: "pdf",
    status: "published",
    courseId: course.id,
    cycleId: course.cycleId,
    levelId: course.levelId,
    category,
    // Version non précisée : la ligne reste visible pour les élèves comme pour les professeurs.
    audience: "",
    pdfUrl
  };
}
function getLessonDocuments(course, resources) {
  const documents = resources.filter(isLessonDocument);
  const coursePdf = buildCoursePdfDocument(course, documents);
  return coursePdf ? [...documents, coursePdf] : documents;
}

// src/lib/examDocuments.ts
function safeUrl2(value) {
  const url = value?.trim() || "";
  return /^https?:\/\//i.test(url) ? url : "";
}
function getExamDocuments(exam) {
  const listed = /* @__PURE__ */ new Map();
  for (const document of exam.documents || []) {
    if (!EXAM_PART_OPTIONS.some((option) => option.value === document.part) || listed.has(document.part)) continue;
    const clean = {
      part: document.part,
      pdfUrl: safeUrl2(document.pdfUrl),
      wordUrl: safeUrl2(document.wordUrl),
      latexUrl: safeUrl2(document.latexUrl)
    };
    if (clean.pdfUrl || clean.wordUrl || clean.latexUrl) listed.set(document.part, clean);
  }
  if (listed.size === 0) {
    const fileUrl = safeUrl2(exam.fileUrl);
    const correctionUrl = safeUrl2(exam.correctionUrl);
    if (fileUrl) listed.set("enonce", { part: "enonce", pdfUrl: fileUrl });
    if (correctionUrl) listed.set("corrige", { part: "corrige", pdfUrl: correctionUrl });
  }
  return EXAM_PART_OPTIONS.filter((option) => listed.has(option.value)).map((option) => ({
    ...listed.get(option.value),
    label: option.label
  }));
}

// src/lib/lessons.ts
function getChapterNumber(course) {
  const match = (course.description || "").match(/chapitre\s+(\d{1,3})/i);
  return match ? Number(match[1]) : null;
}
function getLessonSummary(course) {
  const keywords = (course.keywords || []).map((keyword) => keyword.trim()).filter(Boolean);
  if (keywords.length > 0) {
    return { text: keywords.join(" \xB7 "), isProgramme: true };
  }
  const description = (course.description || "").trim();
  const programme = description.match(/au programme\s*:\s*(.+)$/is);
  if (programme) {
    return { text: programme[1].trim().replace(/\.$/, ""), isProgramme: true };
  }
  const text = description.replace(/^chapitre\s+\d+\s*[–—-][^:]*:\s*/i, "").trim().replace(/\.$/, "");
  return { text: text === course.title ? "" : text, isProgramme: false };
}
function sortLessons(courses) {
  return [...courses].sort((left, right) => {
    const a = getChapterNumber(left);
    const b = getChapterNumber(right);
    if (a !== null && b !== null && a !== b) return a - b;
    if (a !== null && b === null) return -1;
    if (a === null && b !== null) return 1;
    return left.title.localeCompare(right.title, "fr");
  });
}

// src/data/olympiadGuides.ts
var OLYMPIAD_TEACHERS_PATH = "/olympiades/enseignants";
var OLYMPIAD_PARENTS_PATH = "/olympiades/parents";
var PARENTS_INTRO = {
  fr: "Votre enfant s\u2019int\xE9resse aux olympiades de math\xE9matiques, ou son professeur le lui propose ? Voici l\u2019essentiel en cinq questions.",
  ar: "\u0647\u0644 \u064A\u0647\u062A\u0645 \u0637\u0641\u0644\u0643\u0645 \u0628\u0623\u0648\u0644\u0645\u0628\u064A\u0627\u062F \u0627\u0644\u0631\u064A\u0627\u0636\u064A\u0627\u062A\u060C \u0623\u0648 \u0627\u0642\u062A\u0631\u062D\u0647 \u0639\u0644\u064A\u0647 \u0623\u0633\u062A\u0627\u0630\u0647\u061F \u0625\u0644\u064A\u0643\u0645 \u0627\u0644\u0623\u0633\u0627\u0633\u064A \u0641\u064A \u062E\u0645\u0633\u0629 \u0623\u0633\u0626\u0644\u0629."
};
var PARENTS_FAQ = [
  {
    question: "C\u2019est quoi, une olympiade de math\xE9matiques ?",
    answer: [
      "Un concours de r\xE9solution de probl\xE8mes. On n\u2019y demande pas d\u2019appliquer une le\xE7on par c\u0153ur : il faut chercher, essayer des cas, trouver une id\xE9e, puis r\xE9diger une solution compl\xE8te.",
      "Les probl\xE8mes utilisent les math\xE9matiques de la classe, mais de fa\xE7on inattendue. Il existe des \xE9preuves \xE0 plusieurs \xE9tapes (\xE9tablissement, r\xE9gion, national), et les meilleurs \xE9l\xE8ves peuvent ensuite repr\xE9senter le pays dans des comp\xE9titions internationales."
    ],
    questionAr: "\u0645\u0627 \u0647\u0648 \u0623\u0648\u0644\u0645\u0628\u064A\u0627\u062F \u0627\u0644\u0631\u064A\u0627\u0636\u064A\u0627\u062A\u061F",
    answerAr: [
      "\u0645\u0628\u0627\u0631\u0627\u0629 \u0641\u064A \u062D\u0644\u0651 \u0627\u0644\u0645\u0633\u0627\u0626\u0644. \u0644\u0627 \u064A\u064F\u0637\u0644\u0628 \u0641\u064A\u0647\u0627 \u062A\u0637\u0628\u064A\u0642 \u062F\u0631\u0633 \u0645\u062D\u0641\u0648\u0638\u060C \u0628\u0644 \u0627\u0644\u0628\u062D\u062B \u0648\u062A\u062C\u0631\u064A\u0628 \u062D\u0627\u0644\u0627\u062A \u0648\u0625\u064A\u062C\u0627\u062F \u0641\u0643\u0631\u0629 \u062B\u0645 \u062A\u062D\u0631\u064A\u0631 \u062D\u0644\u0651 \u0643\u0627\u0645\u0644.",
      "\u062A\u0639\u062A\u0645\u062F \u0627\u0644\u0645\u0633\u0627\u0626\u0644 \u0639\u0644\u0649 \u0631\u064A\u0627\u0636\u064A\u0627\u062A \u0627\u0644\u0642\u0633\u0645 \u0644\u0643\u0646 \u0628\u0637\u0631\u064A\u0642\u0629 \u063A\u064A\u0631 \u0645\u0623\u0644\u0648\u0641\u0629. \u062A\u064F\u0646\u0638\u064E\u0651\u0645 \u0627\u0644\u0627\u062E\u062A\u0628\u0627\u0631\u0627\u062A \u0639\u0644\u0649 \u0639\u062F\u0629 \u0645\u0631\u0627\u062D\u0644 (\u0627\u0644\u0645\u0624\u0633\u0633\u0629\u060C \u0627\u0644\u062C\u0647\u0629\u060C \u0627\u0644\u0648\u0637\u0646\u064A)\u060C \u0648\u064A\u0645\u0643\u0646 \u0644\u0623\u0641\u0636\u0644 \u0627\u0644\u062A\u0644\u0627\u0645\u064A\u0630 \u0628\u0639\u062F \u0630\u0644\u0643 \u062A\u0645\u062B\u064A\u0644 \u0627\u0644\u0628\u0644\u0627\u062F \u0641\u064A \u0645\u0628\u0627\u0631\u064A\u0627\u062A \u062F\u0648\u0644\u064A\u0629."
    ]
  },
  {
    question: "Pour qui ?",
    answer: [
      "Pour tout \xE9l\xE8ve curieux qui aime chercher, du coll\xE8ge \xE0 l\u2019universit\xE9. Il n\u2019est pas n\xE9cessaire d\u2019\xEAtre le premier de la classe : la pers\xE9v\xE9rance compte plus que la vitesse.",
      "Le site propose cinq niveaux (Gamma, B\xEAta, Alpha, \xC9lite, Universit\xE9). Le questionnaire \xAB Par o\xF9 commencer ? \xBB indique le bon niveau en deux questions."
    ],
    questionAr: "\u0644\u0645\u0646 \u0647\u0630\u0627 \u0627\u0644\u0623\u0648\u0644\u0645\u0628\u064A\u0627\u062F\u061F",
    answerAr: [
      "\u0644\u0643\u0644 \u062A\u0644\u0645\u064A\u0630 \u0641\u0636\u0648\u0644\u064A \u064A\u062D\u0628 \u0627\u0644\u0628\u062D\u062B\u060C \u0645\u0646 \u0627\u0644\u0625\u0639\u062F\u0627\u062F\u064A \u0625\u0644\u0649 \u0627\u0644\u062C\u0627\u0645\u0639\u0629. \u0644\u064A\u0633 \u0645\u0646 \u0627\u0644\u0636\u0631\u0648\u0631\u064A \u0623\u0646 \u064A\u0643\u0648\u0646 \u0627\u0644\u0623\u0648\u0644 \u0641\u064A \u0627\u0644\u0642\u0633\u0645: \u0627\u0644\u0645\u062B\u0627\u0628\u0631\u0629 \u0623\u0647\u0645 \u0645\u0646 \u0627\u0644\u0633\u0631\u0639\u0629.",
      "\u064A\u0642\u062A\u0631\u062D \u0627\u0644\u0645\u0648\u0642\u0639 \u062E\u0645\u0633\u0629 \u0645\u0633\u062A\u0648\u064A\u0627\u062A (\u063A\u0627\u0645\u0627\u060C \u0628\u064A\u062A\u0627\u060C \u0623\u0644\u0641\u0627\u060C \u0627\u0644\u0646\u062E\u0628\u0629\u060C \u0627\u0644\u062C\u0627\u0645\u0639\u0629). \u0648\u064A\u062D\u062F\u062F \u0627\u0633\u062A\u0628\u064A\u0627\u0646 \xAB\u0645\u0646 \u0623\u064A\u0646 \u0623\u0628\u062F\u0623\u061F\xBB \u0627\u0644\u0645\u0633\u062A\u0648\u0649 \u0627\u0644\u0645\u0646\u0627\u0633\u0628 \u0641\u064A \u0633\u0624\u0627\u0644\u064A\u0646."
    ]
  },
  {
    question: "Combien \xE7a co\xFBte ? Comment s\u2019inscrire ?",
    answer: [
      "Tout le contenu de ce site est gratuit et ne demande aucun compte.",
      "L\u2019inscription aux \xE9preuves passe en g\xE9n\xE9ral par l\u2019\xE9tablissement : le plus simple est d\u2019en parler au professeur de math\xE9matiques, qui conna\xEEt les dates et le r\xE8glement de l\u2019ann\xE9e."
    ],
    questionAr: "\u0643\u0645 \u064A\u0643\u0644\u0641 \u0630\u0644\u0643\u061F \u0648\u0643\u064A\u0641 \u064A\u062A\u0645 \u0627\u0644\u062A\u0633\u062C\u064A\u0644\u061F",
    answerAr: [
      "\u0643\u0644 \u0645\u062D\u062A\u0648\u0649 \u0647\u0630\u0627 \u0627\u0644\u0645\u0648\u0642\u0639 \u0645\u062C\u0627\u0646\u064A \u0648\u0644\u0627 \u064A\u062A\u0637\u0644\u0628 \u0623\u064A \u062D\u0633\u0627\u0628.",
      "\u064A\u062A\u0645 \u0627\u0644\u062A\u0633\u062C\u064A\u0644 \u0641\u064A \u0627\u0644\u0627\u062E\u062A\u0628\u0627\u0631\u0627\u062A \u0639\u0627\u062F\u0629 \u0639\u0628\u0631 \u0627\u0644\u0645\u0624\u0633\u0633\u0629: \u0627\u0644\u0623\u0633\u0647\u0644 \u0647\u0648 \u0627\u0644\u062D\u062F\u064A\u062B \u0645\u0639 \u0623\u0633\u062A\u0627\u0630 \u0627\u0644\u0631\u064A\u0627\u0636\u064A\u0627\u062A \u0627\u0644\u0630\u064A \u064A\u0639\u0631\u0641 \u062A\u0648\u0627\u0631\u064A\u062E \u0627\u0644\u0633\u0646\u0629 \u0648\u0642\u0627\u0646\u0648\u0646\u0647\u0627."
    ]
  },
  {
    question: "Comment aider mon enfant \xE0 la maison ?",
    answer: [
      "Un peu, mais r\xE9guli\xE8rement : deux s\xE9ances de 30 minutes par semaine valent mieux qu\u2019un long apr\xE8s-midi de temps en temps.",
      "Encouragez la recherche plut\xF4t que le r\xE9sultat. Rester bloqu\xE9 fait partie du travail : sur ce site, l\u2019\xE9l\xE8ve ouvre d\u2019abord une indication, et la correction ne vient qu\u2019apr\xE8s. \xC9vitez de lui donner la solution trop vite.",
      "Demandez-lui d\u2019expliquer ce qu\u2019il a essay\xE9 : raconter son id\xE9e \xE0 voix haute aide \xE0 la clarifier. Un cahier de recherche, o\xF9 il garde ses essais, montre ses progr\xE8s au fil des semaines."
    ],
    questionAr: "\u0643\u064A\u0641 \u0623\u0633\u0627\u0639\u062F \u0637\u0641\u0644\u064A \u0641\u064A \u0627\u0644\u0628\u064A\u062A\u061F",
    answerAr: [
      "\u0642\u0644\u064A\u0644\u064B\u0627 \u0648\u0644\u0643\u0646 \u0628\u0627\u0646\u062A\u0638\u0627\u0645: \u062D\u0635\u062A\u0627\u0646 \u0645\u0646 30 \u062F\u0642\u064A\u0642\u0629 \u0641\u064A \u0627\u0644\u0623\u0633\u0628\u0648\u0639 \u0623\u0641\u0636\u0644 \u0645\u0646 \u0638\u0647\u064A\u0631\u0629 \u0637\u0648\u064A\u0644\u0629 \u0645\u0646 \u062D\u064A\u0646 \u0644\u0622\u062E\u0631.",
      "\u0634\u062C\u0651\u0639\u0648\u0627 \u0627\u0644\u0628\u062D\u062B \u0628\u062F\u0644 \u0627\u0644\u0646\u062A\u064A\u062C\u0629. \u0627\u0644\u062A\u0648\u0642\u0641 \u0623\u0645\u0627\u0645 \u0645\u0633\u0623\u0644\u0629 \u062C\u0632\u0621 \u0645\u0646 \u0627\u0644\u0639\u0645\u0644: \u0641\u064A \u0647\u0630\u0627 \u0627\u0644\u0645\u0648\u0642\u0639 \u064A\u0641\u062A\u062D \u0627\u0644\u062A\u0644\u0645\u064A\u0630 \u0623\u0648\u0644\u064B\u0627 \u0625\u0634\u0627\u0631\u0629\u060C \u0648\u0644\u0627 \u064A\u0623\u062A\u064A \u0627\u0644\u062A\u0635\u062D\u064A\u062D \u0625\u0644\u0627 \u0628\u0639\u062F \u0630\u0644\u0643. \u062A\u062C\u0646\u0628\u0648\u0627 \u0625\u0639\u0637\u0627\u0621\u0647 \u0627\u0644\u062D\u0644 \u0628\u0633\u0631\u0639\u0629.",
      "\u0627\u0637\u0644\u0628\u0648\u0627 \u0645\u0646\u0647 \u0623\u0646 \u064A\u0634\u0631\u062D \u0645\u0627 \u062C\u0631\u0651\u0628\u0647: \u0627\u0644\u062D\u062F\u064A\u062B \u0639\u0646 \u0627\u0644\u0641\u0643\u0631\u0629 \u0628\u0635\u0648\u062A \u0639\u0627\u0644\u064D \u064A\u0633\u0627\u0639\u062F \u0639\u0644\u0649 \u062A\u0648\u0636\u064A\u062D\u0647\u0627. \u0648\u062F\u0641\u062A\u0631 \u0628\u062D\u062B \u064A\u062D\u062A\u0641\u0638 \u0641\u064A\u0647 \u0628\u0645\u062D\u0627\u0648\u0644\u0627\u062A\u0647 \u064A\u064F\u0638\u0647\u0631 \u062A\u0642\u062F\u0645\u0647 \u0623\u0633\u0628\u0648\u0639\u064B\u0627 \u0628\u0639\u062F \u0623\u0633\u0628\u0648\u0639."
    ]
  },
  {
    question: "Qu\u2019est-ce qu\u2019il y gagne ?",
    answer: [
      "Une fa\xE7on de raisonner qui sert dans toutes les mati\xE8res : chercher m\xE9thodiquement, justifier chaque \xE9tape, r\xE9diger clairement.",
      "De la pers\xE9v\xE9rance et de la confiance en soi, car on apprend \xE0 ne pas abandonner devant un probl\xE8me difficile. Les r\xE9sultats aux olympiades sont aussi appr\xE9ci\xE9s dans un dossier scolaire, et le club est l\u2019occasion de rencontrer d\u2019autres \xE9l\xE8ves passionn\xE9s."
    ],
    questionAr: "\u0645\u0627\u0630\u0627 \u064A\u0633\u062A\u0641\u064A\u062F \u0645\u0646 \u0630\u0644\u0643\u061F",
    answerAr: [
      "\u0637\u0631\u064A\u0642\u0629 \u062A\u0641\u0643\u064A\u0631 \u062A\u0646\u0641\u0639 \u0641\u064A \u0643\u0644 \u0627\u0644\u0645\u0648\u0627\u062F: \u0627\u0644\u0628\u062D\u062B \u0628\u0645\u0646\u0647\u062C\u064A\u0629\u060C \u0648\u062A\u0639\u0644\u064A\u0644 \u0643\u0644 \u062E\u0637\u0648\u0629\u060C \u0648\u0627\u0644\u062A\u062D\u0631\u064A\u0631 \u0627\u0644\u0648\u0627\u0636\u062D.",
      "\u0627\u0644\u0645\u062B\u0627\u0628\u0631\u0629 \u0648\u0627\u0644\u062B\u0642\u0629 \u0628\u0627\u0644\u0646\u0641\u0633\u060C \u0644\u0623\u0646\u0647 \u064A\u062A\u0639\u0644\u0645 \u0623\u0644\u0627 \u064A\u0633\u062A\u0633\u0644\u0645 \u0623\u0645\u0627\u0645 \u0645\u0633\u0623\u0644\u0629 \u0635\u0639\u0628\u0629. \u0643\u0645\u0627 \u062A\u064F\u0642\u062F\u064E\u0651\u0631 \u0646\u062A\u0627\u0626\u062C \u0627\u0644\u0623\u0648\u0644\u0645\u0628\u064A\u0627\u062F \u0641\u064A \u0627\u0644\u0645\u0644\u0641 \u0627\u0644\u062F\u0631\u0627\u0633\u064A\u060C \u0648\u0627\u0644\u0646\u0627\u062F\u064A \u0641\u0631\u0635\u0629 \u0644\u0644\u0642\u0627\u0621 \u062A\u0644\u0627\u0645\u064A\u0630 \u0622\u062E\u0631\u064A\u0646 \u0634\u063A\u0648\u0641\u064A\u0646."
    ]
  }
];
var TEACHERS_INTRO = "Tout ce qu\u2019il faut pour animer un club olympiade dans votre \xE9tablissement : organisation, d\xE9roul\xE9 d\u2019une s\xE9ance, plan de 30 s\xE9ances par niveau et documents professeur.";
var CLUB_GUIDE = [
  {
    title: "Recruter les \xE9l\xE8ves",
    points: [
      "Ouvrir le club \xE0 tous les volontaires, sans s\xE9lection sur les notes : la motivation compte plus que la moyenne.",
      "Annoncer le club en classe et par affiche, avec un exemple de probl\xE8me amusant.",
      "Premi\xE8re s\xE9ance : une Ardoise de questions flash pour situer chacun, puis former des groupes de 10 \xE0 20 \xE9l\xE8ves du m\xEAme niveau."
    ]
  },
  {
    title: "Horaires et rythme",
    points: [
      "Une s\xE9ance de 90 minutes par semaine, d\u2019octobre \xE0 mai : environ 30 s\xE9ances.",
      "Choisir un cr\xE9neau sans cours (mercredi apr\xE8s-midi, samedi matin\u2026) et le garder toute l\u2019ann\xE9e.",
      "Pr\xE9voir deux tests blancs en conditions r\xE9elles, puis les annales le dernier mois."
    ]
  },
  {
    title: "Mat\xE9riel",
    points: [
      "Un tableau, et si possible un vid\xE9oprojecteur pour afficher l\u2019Ardoise et les jeux QCM.",
      "Un cahier de recherche par \xE9l\xE8ve : il y garde ses essais, pas seulement les solutions.",
      "Les \xE9nonc\xE9s imprim\xE9s (fichiers PDF ou Word de chaque th\xE8me) et le corrig\xE9 professeur."
    ]
  },
  {
    title: "Autorisations",
    points: [
      "Pr\xE9senter le projet \xE0 la direction (objectifs, horaires, salle) et obtenir son accord \xE9crit.",
      "Informer les parents, surtout si la s\xE9ance a lieu hors des heures de cours ; la page Parents du site peut leur \xEAtre transmise.",
      "Tenir une liste de pr\xE9sence : elle sert aussi \xE0 pr\xE9parer les inscriptions aux \xE9preuves."
    ]
  },
  {
    title: "Suivre les progr\xE8s",
    points: [
      "Le d\xE9fi de la semaine, rendu par \xE9crit \xE0 la s\xE9ance suivante, entra\xEEne \xE0 la r\xE9daction.",
      "Les \xE9l\xE8ves cochent les th\xE8mes faits sur le site : leur progression reste dans leur navigateur, sans compte.",
      "Apr\xE8s chaque test blanc, une s\xE9ance de correction : chaque \xE9l\xE8ve refait l\u2019exercice qu\u2019il a rat\xE9."
    ]
  }
];
var SESSION_FLOW = [
  { minutes: 10, activity: "Ardoise : questions flash projet\xE9es, r\xE9ponses sur l\u2019ardoise", seriesLabel: "Ardoise" },
  { minutes: 15, activity: "Id\xE9e cl\xE9 du th\xE8me : la fiche m\xE9thode et un exemple trait\xE9 ensemble", seriesLabel: "Fiche m\xE9thode" },
  { minutes: 20, activity: "Exercices en bin\xF4mes", seriesLabel: "Pour un bon d\xE9part" },
  { minutes: 30, activity: "Recherche individuelle, puis mise en commun au tableau", seriesLabel: "Entra\xEEnement" },
  { minutes: 10, activity: "Chasse aux erreurs ou r\xE9daction d\u2019une solution", seriesLabel: "Chasse aux erreurs" },
  { minutes: 5, activity: "D\xE9fi de la semaine, \xE0 rendre la s\xE9ance suivante", seriesLabel: "D\xE9fi olympique" }
];
var REGISTRATION_TIPS = [
  "V\xE9rifier chaque ann\xE9e le r\xE8glement officiel et les dates des \xE9preuves : ils changent d\u2019une \xE9dition \xE0 l\u2019autre.",
  "Pr\xE9parer t\xF4t la liste des \xE9l\xE8ves avec leur classe ; les inscriptions passent en g\xE9n\xE9ral par l\u2019\xE9tablissement.",
  "Faire passer au moins un test blanc en temps r\xE9el avant l\u2019\xE9preuve, et expliquer comment les copies sont not\xE9es.",
  "Rappeler aux \xE9l\xE8ves qu\u2019une solution partielle bien r\xE9dig\xE9e rapporte des points : il faut tout \xE9crire."
];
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
function findPlanTheme(themes, planLevelId, session) {
  const ref = session.theme;
  if (!ref) return null;
  const levelId = ref.levelId || planLevelId;
  const slug = olympiadThemeSlug({ title: ref.title });
  return themes.find((theme) => theme.levelId === levelId && theme.domain === ref.domain && olympiadThemeSlug(theme) === slug) || null;
}
function numberedPlan(levelId) {
  let number = 0;
  return SESSION_PLANS[levelId].map((month) => ({
    month: month.month,
    sessions: month.sessions.map((session) => ({ number: ++number, session }))
  }));
}

// src/lib/olympiadCalendar.ts
var OLYMPIAD_CALENDAR_PATH = "/olympiades/calendrier";
var ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
function isIsoDate(value) {
  if (!value || !ISO_DATE.test(value)) return false;
  const date = /* @__PURE__ */ new Date(`${value}T12:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
function todayIso(now = /* @__PURE__ */ new Date()) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
function formatDateFr(value, withYear = true) {
  if (!isIsoDate(value)) return "";
  return (/* @__PURE__ */ new Date(`${value}T12:00:00Z`)).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    ...withYear ? { year: "numeric" } : {},
    timeZone: "UTC"
  });
}
function formatDateRange(start, end) {
  if (!isIsoDate(end) || end === start || !isIsoDate(start)) return formatDateFr(start);
  if (start.slice(0, 7) === end.slice(0, 7)) return `${Number(start.slice(8, 10))} au ${formatDateFr(end)}`;
  const sameYear = start.slice(0, 4) === end.slice(0, 4);
  return `${formatDateFr(start, !sameYear)} au ${formatDateFr(end)}`;
}
function eventPhase(event, today = todayIso()) {
  const lastDay = isIsoDate(event.examEndDate) ? event.examEndDate : event.examDate;
  if (lastDay < today) return "passe";
  if (event.examDate <= today) return "en-cours";
  if (isIsoDate(event.registrationStart) && today < event.registrationStart) return "inscriptions-a-venir";
  if (isIsoDate(event.registrationEnd) && today <= event.registrationEnd && (!isIsoDate(event.registrationStart) || event.registrationStart <= today)) {
    return "inscriptions-ouvertes";
  }
  return "epreuve-a-venir";
}
var EVENT_PHASE_LABELS = {
  "inscriptions-a-venir": "Inscriptions bient\xF4t",
  "inscriptions-ouvertes": "Inscriptions ouvertes",
  "epreuve-a-venir": "\xC0 venir",
  "en-cours": "En cours",
  passe: "Pass\xE9"
};
function sortCalendar(events, today = todayIso()) {
  const lastDay = (event) => isIsoDate(event.examEndDate) ? event.examEndDate : event.examDate;
  const upcoming = events.filter((event) => lastDay(event) >= today).sort((left, right) => left.examDate.localeCompare(right.examDate));
  const past = events.filter((event) => lastDay(event) < today).sort((left, right) => right.examDate.localeCompare(left.examDate));
  return { upcoming, past };
}

// src/data/olympiadGlossary.ts
var OLYMPIAD_GLOSSARY_PATH = "/olympiades/glossaire";
var th = (levelId, domain, title) => ({ levelId, domain, title });
var ENTRIES = [
  {
    term: "Raisonnement par r\xE9currence",
    termAr: "\u0627\u0644\u0628\u0631\u0647\u0627\u0646 \u0628\u0627\u0644\u062A\u0631\u062C\u0639",
    definition: "Pour prouver une propri\xE9t\xE9 $P(n)$ pour tout entier $n \\ge n_0$ : on la v\xE9rifie pour $n_0$ (initialisation), puis on montre que $P(n)$ entra\xEEne $P(n+1)$ (h\xE9r\xE9dit\xE9).",
    example: "$1 + 3 + \\dots + (2n-1) = n^2$ : vrai pour $n = 1$, et si c\u2019est vrai pour $n$, on ajoute $2n + 1$ : $n^2 + 2n + 1 = (n+1)^2$.",
    themes: [th("beta", "combinatoire", "R\xE9currence (premiers pas)"), th("alpha", "algebre", "Suites et raisonnement par r\xE9currence"), th("alpha", "combinatoire", "R\xE9currence en combinatoire")]
  },
  {
    term: "Raisonnement par l\u2019absurde",
    termAr: "\u0627\u0644\u0628\u0631\u0647\u0627\u0646 \u0628\u0627\u0644\u062E\u0644\u0641",
    definition: "On suppose le contraire de ce qu\u2019on veut d\xE9montrer et on en d\xE9duit une contradiction : la supposition \xE9tait donc fausse.",
    example: "$\\sqrt2$ est irrationnel : si $\\sqrt2 = \\frac pq$ (fraction irr\xE9ductible), alors $p^2 = 2q^2$, donc $p$ est pair, puis $q$ aussi : contradiction.",
    themes: [th("beta", "combinatoire", "Raisonnement par l\u2019absurde et logique")]
  },
  {
    term: "Contrapos\xE9e",
    termAr: "\u0627\u0644\u0627\u0633\u062A\u0644\u0632\u0627\u0645 \u0627\u0644\u0645\u0636\u0627\u062F \u0644\u0644\u0639\u0643\u0633",
    definition: "\xAB Si $A$ alors $B$ \xBB \xE9quivaut \xE0 \xAB si non $B$ alors non $A$ \xBB. Il est parfois plus facile de d\xE9montrer la contrapos\xE9e.",
    example: "\xAB Si $n^2$ est pair, alors $n$ est pair \xBB : on prouve plut\xF4t que si $n$ est impair, $n^2 = (2k+1)^2 = 2(2k^2 + 2k) + 1$ est impair.",
    themes: [th("beta", "combinatoire", "Raisonnement par l\u2019absurde et logique")]
  },
  {
    term: "Invariant",
    termAr: "\u0627\u0644\u0644\u0627\u0645\u062A\u063A\u064A\u0631",
    definition: "Une quantit\xE9 qui ne change pas quand on applique les op\xE9rations permises. Si elle diff\xE8re entre la situation de d\xE9part et la situation vis\xE9e, celle-ci est impossible \xE0 atteindre.",
    example: "On remplace deux nombres $a$, $b$ du tableau par $a + b$ : la somme totale ne change pas, donc le dernier nombre est la somme de d\xE9part.",
    themes: [th("beta", "combinatoire", "Invariants"), th("alpha", "combinatoire", "Invariants et monovariants"), th("elite", "combinatoire", "Invariants et monovariants (avanc\xE9)")]
  },
  {
    term: "Monovariant",
    termAr: "\u0627\u0644\u0645\u062A\u063A\u064A\u0631 \u0627\u0644\u0631\u062A\u064A\u0628",
    definition: "Une quantit\xE9 qui varie toujours dans le m\xEAme sens (par exemple, elle diminue strictement). Elle sert \xE0 prouver qu\u2019un processus s\u2019arr\xEAte.",
    example: "Un entier naturel qui diminue d\u2019au moins 1 \xE0 chaque \xE9tape ne peut pas diminuer ind\xE9finiment : le processus s\u2019arr\xEAte.",
    themes: [th("alpha", "combinatoire", "Invariants et monovariants"), th("elite", "combinatoire", "Invariants et monovariants (avanc\xE9)")]
  },
  {
    term: "Principe des tiroirs",
    termAr: "\u0645\u0628\u062F\u0623 \u0627\u0644\u0623\u062F\u0631\u0627\u062C",
    definition: "Si on range $n + 1$ objets dans $n$ tiroirs, un tiroir contient au moins 2 objets. Plus g\xE9n\xE9ralement, $N$ objets dans $k$ tiroirs : un tiroir en contient au moins $\\lceil N/k \\rceil$.",
    example: "Parmi 13 personnes, deux sont n\xE9es le m\xEAme mois (13 objets, 12 tiroirs).",
    themes: [th("gamma", "combinatoire", "Principe des tiroirs (d\xE9couverte)"), th("beta", "combinatoire", "Principe des tiroirs"), th("alpha", "combinatoire", "Principe des tiroirs (version avanc\xE9e)")]
  },
  {
    term: "Principe extr\xE9mal",
    termAr: "\u0627\u0644\u0645\u0628\u062F\u0623 \u0627\u0644\u0642\u0635\u0648\u064A",
    definition: "On consid\xE8re un objet \xAB extr\xEAme \xBB (le plus grand, le plus petit, le plus long\u2026) : il poss\xE8de souvent une propri\xE9t\xE9 qui d\xE9bloque le probl\xE8me.",
    example: "Dans un ensemble fini de points non tous align\xE9s, on prend la paire point\u2013droite de distance minimale pour obtenir une contradiction (th\xE9or\xE8me de Sylvester-Gallai).",
    themes: [th("alpha", "combinatoire", "Principe extr\xE9mal"), th("elite", "combinatoire", "Principe extr\xE9mal et tiroirs (avanc\xE9)")]
  },
  {
    term: "Double comptage",
    termAr: "\u0627\u0644\u0639\u062F \u0627\u0644\u0645\u0632\u062F\u0648\u062C",
    definition: "On compte la m\xEAme quantit\xE9 de deux fa\xE7ons diff\xE9rentes : les deux r\xE9sultats sont \xE9gaux, ce qui donne une \xE9galit\xE9 ou une contradiction.",
    example: "Dans un groupe, la somme des nombres de poign\xE9es de main de chacun vaut le double du nombre de poign\xE9es de main : elle est donc paire.",
    themes: [th("alpha", "combinatoire", "Bijections et double comptage"), th("elite", "combinatoire", "Double comptage et bijections (avanc\xE9)")]
  },
  {
    term: "Bijection",
    termAr: "\u0627\u0644\u062A\u0642\u0627\u0628\u0644",
    definition: "Une correspondance qui associe \xE0 chaque \xE9l\xE9ment d\u2019un ensemble exactement un \xE9l\xE9ment d\u2019un autre, et r\xE9ciproquement : les deux ensembles ont alors le m\xEAme nombre d\u2019\xE9l\xE9ments.",
    example: "Les parties d\u2019un ensemble \xE0 $n$ \xE9l\xE9ments correspondent aux mots de $n$ lettres \xAB oui / non \xBB : il y en a $2^n$.",
    themes: [th("alpha", "combinatoire", "Bijections et double comptage"), th("elite", "combinatoire", "Double comptage et bijections (avanc\xE9)")]
  },
  {
    term: "Parit\xE9",
    termAr: "\u0627\u0644\u0632\u0648\u062C\u064A\u0629",
    definition: "Un entier est pair ($2k$) ou impair ($2k + 1$). La parit\xE9 d\u2019une somme ne d\xE9pend que du nombre de termes impairs.",
    example: "$1 + 2 + \\dots + 10 = 55$ est impair : en pla\xE7ant des signes $+$ ou $-$ devant ces nombres, on ne peut jamais obtenir $0$.",
    themes: [th("gamma", "arithmetique", "Parit\xE9 : pair, impair"), th("gamma", "combinatoire", "Parit\xE9 et coloriages de damiers")]
  },
  {
    term: "Coloriage",
    termAr: "\u0627\u0644\u062A\u0644\u0648\u064A\u0646",
    definition: "On colorie les cases (ou les points) astucieusement pour faire appara\xEEtre un invariant ou un comptage impossible.",
    example: "Un \xE9chiquier priv\xE9 de deux coins oppos\xE9s a 30 cases d\u2019une couleur et 32 de l\u2019autre ; chaque domino couvre une case de chaque couleur : pavage impossible.",
    themes: [th("gamma", "combinatoire", "Parit\xE9 et coloriages de damiers"), th("beta", "combinatoire", "Coloriages et pavages")]
  },
  {
    term: "In\xE9galit\xE9 arithm\xE9tico-g\xE9om\xE9trique (IAG)",
    termAr: "\u0645\u062A\u0641\u0627\u0648\u062A\u0629 \u0627\u0644\u0648\u0633\u0637\u064A\u0646 \u0627\u0644\u062D\u0633\u0627\u0628\u064A \u0648\u0627\u0644\u0647\u0646\u062F\u0633\u064A",
    definition: "Pour des r\xE9els positifs, la moyenne arithm\xE9tique est au moins \xE9gale \xE0 la moyenne g\xE9om\xE9trique : $\\frac{a_1 + \\dots + a_n}{n} \\ge \\sqrt[n]{a_1 \\cdots a_n}$, avec \xE9galit\xE9 si et seulement si tous les $a_i$ sont \xE9gaux.",
    example: "Pour $x > 0$ : $x + \\frac1x \\ge 2\\sqrt{x \\cdot \\frac1x} = 2$, avec \xE9galit\xE9 pour $x = 1$.",
    themes: [th("beta", "algebre", "In\xE9galit\xE9s de base : $x^2\\ge 0$ et IAG \xE0 2 variables"), th("alpha", "algebre", "In\xE9galit\xE9 arithm\xE9tico-g\xE9om\xE9trique (IAG)"), th("elite", "algebre", "In\xE9galit\xE9s classiques : IAG, Cauchy-Schwarz, Titu")]
  },
  {
    term: "In\xE9galit\xE9 de Cauchy-Schwarz",
    termAr: "\u0645\u062A\u0641\u0627\u0648\u062A\u0629 \u0643\u0648\u0634\u064A-\u0634\u0641\u0627\u0631\u062A\u0632",
    definition: "Pour tous r\xE9els : $(a_1b_1 + \\dots + a_nb_n)^2 \\le (a_1^2 + \\dots + a_n^2)(b_1^2 + \\dots + b_n^2)$, avec \xE9galit\xE9 quand les deux suites sont proportionnelles.",
    example: "Si $x + 2y + 3z = 14$, alors $14^2 \\le 14\\,(x^2 + y^2 + z^2)$, donc $x^2 + y^2 + z^2 \\ge 14$.",
    themes: [th("alpha", "algebre", "In\xE9galit\xE9 de Cauchy-Schwarz"), th("elite", "algebre", "In\xE9galit\xE9s classiques : IAG, Cauchy-Schwarz, Titu")]
  },
  {
    term: "In\xE9galit\xE9 du r\xE9ordonnement",
    termAr: "\u0645\u062A\u0641\u0627\u0648\u062A\u0629 \u0625\u0639\u0627\u062F\u0629 \u0627\u0644\u062A\u0631\u062A\u064A\u0628",
    definition: "Si $a_1 \\le \\dots \\le a_n$ et $b_1 \\le \\dots \\le b_n$, la somme $a_1b_{\\sigma(1)} + \\dots + a_nb_{\\sigma(n)}$ est la plus grande quand les $b$ sont rang\xE9s dans le m\xEAme ordre que les $a$, la plus petite dans l\u2019ordre inverse.",
    example: "Pour $a, b, c$ r\xE9els : $a^2 + b^2 + c^2 \\ge ab + bc + ca$ (on compare $a\\cdot a + b \\cdot b + c \\cdot c$ \xE0 $a \\cdot b + b \\cdot c + c \\cdot a$).",
    themes: [th("elite", "algebre", "R\xE9ordonnement et Tchebychev")]
  },
  {
    term: "T\xE9lescopage",
    termAr: "\u0627\u0644\u0645\u062C\u0645\u0648\u0639 \u0627\u0644\u062A\u0644\u0633\u0643\u0648\u0628\u064A",
    definition: "Quand chaque terme s\u2019\xE9crit comme une diff\xE9rence $u_{k+1} - u_k$, la somme se simplifie : seuls le premier et le dernier restent.",
    example: "$\\frac{1}{1\\cdot2} + \\frac{1}{2\\cdot3} + \\dots + \\frac{1}{99\\cdot100} = \\left(1 - \\frac12\\right) + \\dots + \\left(\\frac1{99} - \\frac1{100}\\right) = \\frac{99}{100}$.",
    themes: [th("beta", "algebre", "Sommes classiques et t\xE9lescopage"), th("alpha", "algebre", "Sommes, produits et t\xE9lescopage")]
  },
  {
    term: "Congruence",
    termAr: "\u0627\u0644\u0645\u0648\u0627\u0641\u0642\u0629",
    definition: "$a \\equiv b \\pmod n$ signifie que $n$ divise $a - b$ (m\xEAme reste dans la division par $n$). On peut additionner, multiplier et \xE9lever \xE0 une puissance des congruences.",
    example: "$10 \\equiv 1 \\pmod 9$, donc un nombre est congru \xE0 la somme de ses chiffres modulo $9$.",
    themes: [th("beta", "arithmetique", "Restes et congruences (introduction)"), th("alpha", "arithmetique", "Congruences et calcul modulaire")]
  },
  {
    term: "Petit th\xE9or\xE8me de Fermat",
    termAr: "\u0645\u0628\u0631\u0647\u0646\u0629 \u0641\u064A\u0631\u0645\u0627 \u0627\u0644\u0635\u063A\u0631\u0649",
    definition: "Si $p$ est premier et $p$ ne divise pas $a$, alors $a^{p-1} \\equiv 1 \\pmod p$. Pour tout entier $a$ : $a^p \\equiv a \\pmod p$.",
    example: "$3^6 \\equiv 1 \\pmod 7$, donc $3^{2026} = (3^6)^{337} \\times 3^4 \\equiv 81 \\equiv 4 \\pmod 7$.",
    themes: [th("alpha", "arithmetique", "Petit th\xE9or\xE8me de Fermat"), th("elite", "arithmetique", "Euler, Wilson et th\xE9or\xE8me chinois")]
  },
  {
    term: "Th\xE9or\xE8me de B\xE9zout",
    termAr: "\u0645\u0628\u0631\u0647\u0646\u0629 \u0628\u064A\u0632\u0648",
    definition: "Les entiers $a$ et $b$ sont premiers entre eux si et seulement s\u2019il existe des entiers $u$ et $v$ tels que $au + bv = 1$. Plus g\xE9n\xE9ralement, $au + bv$ d\xE9crit les multiples de $\\text{pgcd}(a, b)$.",
    example: "$3 \\times 5 - 2 \\times 7 = 1$ : $3$ est l\u2019inverse de $5$ modulo $7$.",
    themes: [th("alpha", "arithmetique", "B\xE9zout, Gauss et \xE9quations $ax+by=c$")]
  },
  {
    term: "Chasse aux angles",
    termAr: "\u062A\u062A\u0628\u0639 \u0627\u0644\u0632\u0648\u0627\u064A\u0627",
    definition: "On calcule les angles de la figure de proche en proche (somme des angles, parall\xE8les, triangles isoc\xE8les, angles inscrits) jusqu\u2019\xE0 obtenir l\u2019\xE9galit\xE9 voulue.",
    example: "Dans un triangle $ABC$, les bissectrices de $\\widehat B$ et $\\widehat C$ se coupent en $I$ et $\\widehat{BIC} = 90^\\circ + \\frac{\\widehat A}{2}$.",
    themes: [th("beta", "geometrie", "Chasse aux angles"), th("alpha", "geometrie", "Chasse aux angles avanc\xE9e, points cocycliques"), th("elite", "geometrie", "Cocyclicit\xE9 et chasse aux angles (niveau IMO)")]
  },
  {
    term: "Points cocycliques",
    termAr: "\u0627\u0644\u0646\u0642\u0637 \u0627\u0644\u0645\u062A\u062F\u0627\u0648\u0631\u0629",
    definition: "Des points situ\xE9s sur un m\xEAme cercle. Quatre points $A, B, C, D$ (quadrilat\xE8re convexe) sont cocycliques si et seulement si $\\widehat A + \\widehat C = 180^\\circ$, ou si $[AB]$ est vu sous le m\xEAme angle depuis $C$ et $D$.",
    example: "Les pieds $E$, $F$ des hauteurs issues de $B$ et $C$ voient $[BC]$ sous un angle droit : $B, C, E, F$ sont sur le cercle de diam\xE8tre $[BC]$.",
    themes: [th("beta", "geometrie", "Angles inscrits et angles au centre"), th("alpha", "geometrie", "Chasse aux angles avanc\xE9e, points cocycliques"), th("elite", "geometrie", "Cocyclicit\xE9 et chasse aux angles (niveau IMO)")]
  },
  {
    term: "Puissance d\u2019un point",
    termAr: "\u0642\u0648\u0629 \u0646\u0642\u0637\u0629 \u0628\u0627\u0644\u0646\u0633\u0628\u0629 \u0644\u062F\u0627\u0626\u0631\u0629",
    definition: "Pour un point $P$ et un cercle, le produit $PA \\cdot PB$ est le m\xEAme pour toute droite passant par $P$ qui coupe le cercle en $A$ et $B$ ; il vaut $PT^2$ si $(PT)$ est tangente.",
    example: "Si la tangente en $A$ au cercle circonscrit coupe $(BC)$ en $T$, alors $TA^2 = TB \\cdot TC$.",
    themes: [th("alpha", "geometrie", "Puissance d\u2019un point"), th("elite", "geometrie", "Puissance d\u2019un point et axe radical")]
  },
  {
    term: "Homoth\xE9tie",
    termAr: "\u0627\u0644\u062A\u062D\u0627\u0643\u064A",
    definition: "La transformation de centre $O$ et de rapport $k$ qui envoie $M$ sur $M'$ tel que $\\overrightarrow{OM'} =k\\,\\overrightarrow{OM}$. Elle conserve les angles et multiplie les longueurs par $|k|$.",
    example: "L\u2019homoth\xE9tie de centre le centre de gravit\xE9 $G$ et de rapport $-\\frac12$ envoie le triangle $ABC$ sur le triangle de ses milieux.",
    themes: [th("alpha", "geometrie", "Similitudes et homoth\xE9ties"), th("elite", "geometrie", "Homoth\xE9ties et similitudes (avanc\xE9)")]
  }
];
var GLOSSARY_ENTRIES = [...ENTRIES].sort((left, right) => left.term.localeCompare(right.term, "fr"));
function glossaryAnchor(entry) {
  return slugify(entry.term);
}
function glossaryThemes(entry, themes) {
  return entry.themes.map((ref) => {
    const slug = olympiadThemeSlug({ title: ref.title });
    return themes.find((theme) => theme.levelId === ref.levelId && theme.domain === ref.domain && olympiadThemeSlug(theme) === slug);
  }).filter((theme) => Boolean(theme));
}

// server/render.ts
var CONTENT_AUTHOR = "Abdellah El Abbadi";
function escapeHtml(value) {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function jsonForScript(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
function fullTitle(title) {
  return `${title} | ${BRAND_NAME}`;
}
var publisher = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: BRAND_NAME,
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}${BRAND_LOGO_URL}`
};
var author = { "@type": "Person", name: CONTENT_AUTHOR };
function breadcrumbJsonLd(crumbs) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: `${SITE_URL}${crumb.path}`
    }))
  };
}
function breadcrumbHtml(crumbs) {
  const items = crumbs.map(
    (crumb, index) => index === crumbs.length - 1 ? `<li aria-current="page" class="font-bold text-text-primary">${escapeHtml(crumb.name)}</li>` : `<li><a href="${escapeHtml(crumb.path)}" class="hover:text-primary">${escapeHtml(crumb.name)}</a></li><li aria-hidden="true">\u203A</li>`
  ).join("");
  return `<nav aria-label="Fil d'Ariane" class="text-sm text-text-secondary"><ol class="flex flex-wrap items-center gap-2">${items}</ol></nav>`;
}
function sectionCrumbs(section) {
  const crumbs = [{ name: "Accueil", path: "/" }];
  if (section.filiereId) crumbs.push({ name: getAcademicLevel(section.levelId)?.name || section.levelId, path: levelPath(section.levelId) });
  crumbs.push({ name: getSectionLabel(section), path: levelPath(section.levelId, section.filiereId) });
  return crumbs;
}
var FORMATS = [
  { key: "pdfUrl", label: "PDF" },
  { key: "wordUrl", label: "Word" },
  { key: "latexUrl", label: "LaTeX" }
];
function formatLinks(item) {
  return FORMATS.filter((format) => item[format.key]).map((format) => `<a href="${escapeHtml(item[format.key])}" rel="noopener" class="font-bold text-primary underline">${format.label}</a>`).join(" \xB7 ");
}
function page(inner) {
  return `<div class="container mx-auto px-4 py-10 space-y-8" data-prerendered="true">${inner}</div>`;
}
var CATEGORY_LABELS = new Map(DOCUMENT_CATEGORY_OPTIONS.map((option) => [option.value, option.label]));
var AUDIENCE_LABELS = { eleve: "version \xE9l\xE8ve", professeur: "version professeur" };
function renderLessonPage(course, resources, exercises) {
  const section = getItemSection(course);
  const path = lessonPath(course);
  const title = lessonPageTitle(course);
  const description = lessonDescription(course);
  const keywords = (course.keywords || []).filter(Boolean);
  const level = getAcademicLevel(course.levelId);
  const filieres = getFiliereIds(course).map((id) => getAcademicFiliere(id)?.name).filter(Boolean);
  const crumbs = [...sectionCrumbs(section), { name: course.title, path }];
  const summary = getLessonSummary(course);
  const documents = getLessonDocuments(course, resources);
  const documentRows = DOCUMENT_CATEGORY_OPTIONS.flatMap(
    (category) => documents.filter((document) => document.category === category.value).map((document) => {
      const audience = document.audience && AUDIENCE_LABELS[document.audience] ? ` (${AUDIENCE_LABELS[document.audience]})` : "";
      return `<li><strong>${escapeHtml(category.label)}</strong>${escapeHtml(audience)} \u2013 ${escapeHtml(document.title)} : ${formatLinks(document)}</li>`;
    })
  );
  const devoirs = exercises.map(
    (exercise) => `<li><a href="${escapeHtml(devoirPath(exercise))}" class="font-bold text-primary underline">${escapeHtml(exercise.title)}</a></li>`
  );
  const body = page(
    [
      breadcrumbHtml(crumbs),
      `<header class="space-y-4"><p class="text-xs font-bold uppercase tracking-widest text-secondary">Le\xE7on de math\xE9matiques \xB7 ${escapeHtml(getSectionLabel(section))}</p>`,
      `<h1 class="text-4xl md:text-5xl font-bold text-text-primary leading-tight">${escapeHtml(course.title)}</h1>`,
      `<p class="text-text-secondary">Niveau : ${escapeHtml(level?.name || course.levelId)}${filieres.length ? ` \u2013 ${escapeHtml(filieres.join(", "))}` : ""}</p>`,
      keywords.length ? `<ul aria-label="Mots-cl\xE9s de la le\xE7on" class="flex flex-wrap gap-3">${keywords.map((keyword) => `<li class="px-3 py-1 bg-surface-strong text-text-secondary rounded-full text-xs font-bold">${escapeHtml(keyword)}</li>`).join("")}</ul>` : "",
      course.description ? `<p class="text-text-secondary leading-relaxed">${escapeHtml(course.description)}</p>` : "",
      summary.text && summary.text !== course.description ? `<p class="text-text-secondary">${escapeHtml(summary.text)}</p>` : "",
      `</header>`,
      `<section class="space-y-3"><h2 class="text-2xl font-bold text-text-primary">Documents de la le\xE7on</h2>${documentRows.length ? `<ul class="space-y-2 text-text-secondary">${documentRows.join("")}</ul>` : "<p>Les documents de cette le\xE7on seront bient\xF4t disponibles.</p>"}</section>`,
      devoirs.length ? `<section class="space-y-3"><h2 class="text-2xl font-bold text-text-primary">Devoirs</h2><ul class="space-y-2">${devoirs.join("")}</ul></section>` : ""
    ].join("")
  );
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "LearningResource",
      "@id": `${SITE_URL}${path}#lecon`,
      name: course.title,
      headline: title,
      description,
      url: `${SITE_URL}${path}`,
      inLanguage: "fr",
      learningResourceType: "Le\xE7on",
      educationalLevel: getSectionLabel(section),
      about: { "@type": "Thing", name: "Math\xE9matiques" },
      teaches: keywords.length ? keywords : void 0,
      keywords: ["Math\xE9matiques", ...keywords].join(", "),
      isAccessibleForFree: true,
      author,
      publisher,
      dateModified: course.updatedAt && typeof course.updatedAt === "string" ? course.updatedAt : void 0,
      hasPart: documents.slice(0, 30).map((document) => ({
        "@type": "LearningResource",
        name: document.title,
        learningResourceType: CATEGORY_LABELS.get(document.category || "") || "Document",
        url: document.pdfUrl || document.wordUrl || document.latexUrl || void 0
      }))
    },
    breadcrumbJsonLd(crumbs)
  ];
  return { meta: { title: fullTitle(title), description, path, type: "article", jsonLd }, body };
}
function renderDevoirPage(exercise, course) {
  const section = getItemSection(exercise);
  const path = devoirPath(exercise);
  const title = devoirPageTitle(exercise);
  const description = devoirDescription(exercise);
  const crumbs = [...sectionCrumbs(section), { name: "Devoirs", path: `/exercises?cycle=${getAcademicLevel(section.levelId)?.cycleId}&niveau=${section.levelId}` }, { name: exercise.title, path }];
  const variants = groupDevoirVariants(getDevoirDocuments(exercise));
  const rows = variants.map((variant) => {
    const parts = [
      variant.enonce ? `\xC9nonc\xE9 : ${formatLinks(variant.enonce)}` : "",
      variant.corrige ? `Corrig\xE9 : ${formatLinks(variant.corrige)}` : ""
    ].filter(Boolean);
    return `<li><strong>${escapeHtml(variant.label)}</strong> \u2013 ${parts.join(" ; ")}</li>`;
  });
  const body = page(
    [
      breadcrumbHtml(crumbs),
      `<header class="space-y-4"><p class="text-xs font-bold uppercase tracking-widest text-secondary">Devoir \xB7 ${escapeHtml(getSectionLabel(section))}</p>`,
      `<h1 class="text-4xl md:text-5xl font-bold text-text-primary leading-tight">${escapeHtml(exercise.title)}</h1>`,
      exercise.description ? `<p class="text-text-secondary leading-relaxed">${escapeHtml(exercise.description)}</p>` : "",
      course ? `<p>Le\xE7on associ\xE9e : <a href="${escapeHtml(lessonPath(course))}" class="font-bold text-primary underline">${escapeHtml(course.title)}</a></p>` : "",
      `</header>`,
      `<section class="space-y-3"><h2 class="text-2xl font-bold text-text-primary">Documents du devoir</h2>${rows.length ? `<ul class="space-y-2 text-text-secondary">${rows.join("")}</ul>` : "<p>Les documents de ce devoir seront bient\xF4t disponibles.</p>"}</section>`
    ].join("")
  );
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "LearningResource",
      name: exercise.title,
      headline: title,
      description,
      url: `${SITE_URL}${path}`,
      inLanguage: "fr",
      learningResourceType: "Devoir corrig\xE9",
      educationalLevel: getSectionLabel(section),
      about: { "@type": "Thing", name: "Math\xE9matiques" },
      isAccessibleForFree: true,
      author,
      publisher
    },
    breadcrumbJsonLd(crumbs)
  ];
  return { meta: { title: fullTitle(title), description, path, type: "article", jsonLd }, body };
}
function renderSectionPage(section, courses, exercises) {
  const path = levelPath(section.levelId, section.filiereId);
  const label = getSectionLabel(section);
  const inSection2 = (item) => item.levelId === section.levelId && (!section.filiereId || getFiliereIds(item).length === 0 || getFiliereIds(item).includes(section.filiereId));
  const lessons = sortLessons(courses.filter(inSection2));
  const devoirs = exercises.filter(inSection2);
  const crumbs = sectionCrumbs(section);
  const description = truncateDescription(
    `Math\xE9matiques ${label} : ${lessons.length} le\xE7on${lessons.length > 1 ? "s" : ""} du programme marocain avec cours, r\xE9sum\xE9s, exercices corrig\xE9s et devoirs.`
  );
  const otherFilieres = section.filiereId ? [] : getAcademicFilieres(section.levelId).map(
    (filiere) => `<li><a href="${escapeHtml(levelPath(section.levelId, filiere.id))}" class="font-bold text-primary underline">${escapeHtml(filiere.name)}</a></li>`
  );
  const body = page(
    [
      breadcrumbHtml(crumbs),
      `<header class="space-y-4"><h1 class="text-4xl md:text-5xl font-bold text-text-primary">Math\xE9matiques \u2013 ${escapeHtml(label)}</h1>`,
      `<p class="text-text-secondary">Les le\xE7ons de ${escapeHtml(label)}, dans l\u2019ordre du programme marocain.</p></header>`,
      otherFilieres.length ? `<section><h2 class="text-xl font-bold">Fili\xE8res</h2><ul class="flex flex-wrap gap-3">${otherFilieres.join("")}</ul></section>` : "",
      `<section class="space-y-3"><h2 class="text-2xl font-bold text-text-primary">Le\xE7ons</h2><ol class="space-y-2">${lessons.map(
        (course) => `<li><a href="${escapeHtml(lessonPath(course))}" class="font-bold text-primary underline">${escapeHtml(course.title)}</a>${getLessonSummary(course).text ? ` \u2013 ${escapeHtml(getLessonSummary(course).text)}` : ""}</li>`
      ).join("")}</ol></section>`,
      devoirs.length ? `<section class="space-y-3"><h2 class="text-2xl font-bold text-text-primary">Devoirs</h2><ul class="space-y-2">${devoirs.map((exercise) => `<li><a href="${escapeHtml(devoirPath(exercise))}" class="font-bold text-primary underline">${escapeHtml(exercise.title)}</a></li>`).join("")}</ul></section>` : ""
    ].join("")
  );
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: `Math\xE9matiques \u2013 ${label}`,
      description,
      url: `${SITE_URL}${path}`,
      inLanguage: "fr",
      educationalLevel: label,
      about: { "@type": "Thing", name: "Math\xE9matiques" },
      publisher,
      hasPart: lessons.map((course) => ({ "@type": "LearningResource", name: course.title, url: `${SITE_URL}${lessonPath(course)}` }))
    },
    breadcrumbJsonLd(crumbs)
  ];
  return { meta: { title: fullTitle(`Math\xE9matiques ${label}`), description, path, jsonLd }, body };
}
function renderExamsPage(category, exams) {
  const config = EXAM_CATEGORIES[category];
  const list = exams.filter((exam) => isExamInCategory(exam, category)).sort((left, right) => (right.year || 0) - (left.year || 0));
  const crumbs = [
    { name: "Accueil", path: "/" },
    ...category === "olympiade" ? [{ name: "Olympiades", path: OLYMPIADS_PATH }] : [],
    { name: config.label, path: config.publicPath }
  ];
  const description = truncateDescription(config.seoDescription || config.description);
  const body = page(
    [
      breadcrumbHtml(crumbs),
      `<header class="space-y-4"><h1 class="text-4xl md:text-5xl font-bold text-text-primary">${escapeHtml(config.label)}</h1>`,
      `<p class="text-text-secondary">${escapeHtml(config.description)}</p></header>`,
      list.length ? `<ul class="space-y-2">${list.map(
        (exam) => `<li><strong>${escapeHtml(exam.title)}</strong>${exam.year ? ` (${escapeHtml(exam.year)})` : ""}${getAcademicLevel(exam.levelId) ? ` \u2013 ${escapeHtml(getAcademicLevel(exam.levelId).name)}` : ""} : ${getExamDocuments(exam).map((document) => `${escapeHtml(document.label)} (${formatLinks(document)})`).join(" ; ")}</li>`
      ).join("")}</ul>` : `<p>${escapeHtml(config.emptyMessage)}</p>`
    ].join("")
  );
  return {
    meta: { title: fullTitle(config.label), description, path: config.publicPath, jsonLd: [breadcrumbJsonLd(crumbs)] },
    body
  };
}
function renderOlympiadHomePage(themes) {
  const crumbs = [{ name: "Accueil", path: "/" }, { name: "Olympiades", path: OLYMPIADS_PATH }];
  const sorted = sortOlympiadThemes(themes);
  const levels = OLYMPIAD_LEVELS.map((level) => {
    const list = sorted.filter((theme) => theme.levelId === level.id);
    const competitions = level.competitions.map((competition) => OLYMPIAD_COMPETITIONS[competition]).join(", ");
    return `<section class="space-y-2"><h2 class="text-2xl font-bold text-text-primary"><a href="${escapeHtml(olympiadLevelPath(level.id))}">${escapeHtml(level.name)} \u2013 ${escapeHtml(level.tagline)}</a></h2><p class="text-text-secondary">${escapeHtml(level.classes)} \xB7 ${escapeHtml(competitions)}</p>${list.length ? `<ul class="list-disc pl-6">${list.map((theme) => `<li><a href="${escapeHtml(olympiadThemePath(theme))}" class="text-primary underline">${escapeHtml(theme.title)}</a></li>`).join("")}</ul>` : ""}</section>`;
  }).join("");
  const description = "Pr\xE9parer les olympiades de math\xE9matiques du coll\xE8ge \xE0 l\u2019universit\xE9 : MMC Junior, olympiades nationales, PAMO, IMO, IMC. Fiches m\xE9thode, exercices avec indications et corrig\xE9s.";
  return {
    meta: { title: fullTitle("Olympiades de math\xE9matiques"), description: truncateDescription(description), path: OLYMPIADS_PATH, jsonLd: [breadcrumbJsonLd(crumbs)] },
    body: page(
      [
        breadcrumbHtml(crumbs),
        '<header class="space-y-4"><h1 class="text-4xl md:text-5xl font-bold text-text-primary">Olympiades de math\xE9matiques</h1>',
        `<p class="text-text-secondary">${escapeHtml(description)}</p></header>`,
        levels,
        `<p><a href="/olympiades/annales" class="font-bold text-primary underline">Annales des olympiades</a></p>`
      ].join("")
    )
  };
}
function olympiadLevelCrumbs(levelId) {
  const level = getOlympiadLevel(levelId);
  return [
    { name: "Accueil", path: "/" },
    { name: "Olympiades", path: OLYMPIADS_PATH },
    { name: level?.name || levelId, path: olympiadLevelPath(levelId) }
  ];
}
function olympiadThemeCrumbs(theme) {
  return [...olympiadLevelCrumbs(theme.levelId), { name: theme.title, path: olympiadThemePath(theme) }];
}
function renderOlympiadLevelPage(levelId, themes) {
  const level = getOlympiadLevel(levelId);
  const path = olympiadLevelPath(level.id);
  const crumbs = olympiadLevelCrumbs(level.id);
  const sorted = sortOlympiadThemes(themes.filter((theme) => theme.levelId === level.id));
  const domains = level.domains.map((domain) => {
    const list = sorted.filter((theme) => theme.domain === domain);
    return `<section class="space-y-2"><h2 class="text-2xl font-bold text-text-primary">${escapeHtml(OLYMPIAD_DOMAINS[domain].label)}</h2><p class="text-text-secondary">${escapeHtml(OLYMPIAD_DOMAINS[domain].description)}</p>${list.length ? `<ol class="list-decimal pl-6">${list.map((theme) => `<li><a href="${escapeHtml(olympiadThemePath(theme))}" class="text-primary underline">${escapeHtml(theme.title)}</a>${theme.keywords?.length ? ` \u2013 ${escapeHtml(theme.keywords.join(", "))}` : ""}</li>`).join("")}</ol>` : "<p>Les th\xE8mes de ce domaine arrivent bient\xF4t.</p>"}</section>`;
  }).join("");
  const competitions = level.competitions.map((competition) => OLYMPIAD_COMPETITIONS[competition]).join(", ");
  const description = `Pr\xE9parer les olympiades de math\xE9matiques, niveau ${level.name} (${level.classes}) : alg\xE8bre, arithm\xE9tique, combinatoire et g\xE9om\xE9trie, th\xE8me par th\xE8me.`;
  return {
    meta: { title: fullTitle(`Olympiades \u2013 niveau ${level.name} (${level.classes})`), description: truncateDescription(description), path, jsonLd: [breadcrumbJsonLd(crumbs)] },
    body: page(
      [
        breadcrumbHtml(crumbs),
        `<header class="space-y-4"><h1 class="text-4xl md:text-5xl font-bold text-text-primary">${escapeHtml(level.name)} \u2014 ${escapeHtml(level.tagline)}</h1>`,
        `<p class="text-text-secondary"><strong>${escapeHtml(level.classes)}</strong> \xB7 Comp\xE9titions : ${escapeHtml(competitions)}</p></header>`,
        domains
      ].join("")
    )
  };
}
function renderOlympiadThemePage(theme, exercises, resources) {
  const level = getOlympiadLevel(theme.levelId);
  const path = olympiadThemePath(theme);
  const crumbs = olympiadThemeCrumbs(theme);
  const keywords = theme.keywords || [];
  const domain = OLYMPIAD_DOMAINS[theme.domain]?.label || theme.domain;
  const title = `${theme.title} \u2013 Olympiades ${level.name}`;
  const description = truncateDescription(
    `${theme.title} (olympiades, niveau ${level.name}, ${domain}) : fiche m\xE9thode, exercices avec indications et corrections${keywords.length ? ` \u2013 ${keywords.join(", ")}` : ""}.`
  );
  const documents = resources.filter((resource) => resource.type !== "quiz" && resource.audience !== "professeur");
  const documentRows = OLYMPIAD_DOCUMENT_TYPE_ORDER.flatMap(
    (type) => documents.filter((resource) => (resource.seriesType || "fiche-methode") === type).map((resource) => {
      const links = formatLinks(resource);
      return links ? `<li><strong>${escapeHtml(OLYMPIAD_DOCUMENT_TYPES[type].label)}</strong> \u2013 ${escapeHtml(resource.title)} : ${links}</li>` : "";
    })
  ).filter(Boolean);
  const series = OLYMPIAD_SERIES_TYPE_ORDER.map((type) => {
    const count = exercises.filter((exercise) => exercise.seriesType === type).length;
    return count ? `<li><a href="${escapeHtml(olympiadSeriesPath(theme, type))}" class="font-bold text-primary underline">${escapeHtml(OLYMPIAD_DOCUMENT_TYPES[type].label)}</a> (${count}) \u2013 ${escapeHtml(OLYMPIAD_DOCUMENT_TYPES[type].description)}</li>` : "";
  }).filter(Boolean);
  const quizzes = resources.filter((resource) => resource.type === "quiz").map((resource) => `<li><a href="${escapeHtml(olympiadQuizPath(theme, resource.id))}" class="text-primary underline">${escapeHtml(resource.title)}</a></li>`);
  const competitions = (theme.competitions || []).map((competition) => OLYMPIAD_COMPETITIONS[competition]).filter(Boolean);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "LearningResource",
      "@id": `${SITE_URL}${path}#theme`,
      name: theme.title,
      alternateName: theme.titleAr || void 0,
      description,
      url: `${SITE_URL}${path}`,
      inLanguage: "fr",
      learningResourceType: "Th\xE8me d\u2019olympiade",
      educationalLevel: `${level.name} (${level.classes})`,
      about: { "@type": "Thing", name: `Math\xE9matiques \u2013 ${domain}` },
      teaches: keywords.length ? keywords : void 0,
      isAccessibleForFree: true,
      author,
      publisher
    },
    breadcrumbJsonLd(crumbs)
  ];
  const body = page(
    [
      breadcrumbHtml(crumbs),
      `<header class="space-y-4"><p class="text-xs font-bold uppercase tracking-widest text-secondary">Olympiades \xB7 ${escapeHtml(level.name)} \xB7 ${escapeHtml(domain)}</p>`,
      `<h1 class="text-4xl md:text-5xl font-bold text-text-primary leading-tight">${escapeHtml(theme.title)}</h1>`,
      theme.titleAr ? `<p lang="ar" dir="rtl" class="text-2xl font-bold text-text-secondary">${escapeHtml(theme.titleAr)}</p>` : "",
      `<p class="text-text-secondary">Difficult\xE9 : ${escapeHtml(starsLabel(theme.stars))}${theme.sessions ? ` \xB7 ${theme.sessions} s\xE9ance${theme.sessions > 1 ? "s" : ""}` : ""}${competitions.length ? ` \xB7 Comp\xE9titions : ${escapeHtml(competitions.join(", "))}` : ""}</p>`,
      keywords.length ? `<ul aria-label="Mots-cl\xE9s du th\xE8me" class="flex flex-wrap gap-3">${keywords.map((keyword) => `<li class="px-3 py-1 bg-surface-strong text-text-secondary rounded-full text-xs font-bold">${escapeHtml(keyword)}</li>`).join("")}</ul>` : "",
      theme.summary ? `<p class="text-text-secondary leading-relaxed">${escapeHtml(theme.summary)}</p>` : "",
      `</header>`,
      `<section class="space-y-3"><h2 class="text-2xl font-bold text-text-primary">Documents du th\xE8me</h2>${documentRows.length ? `<ul class="space-y-2 text-text-secondary">${documentRows.join("")}</ul>` : "<p>Les documents de ce th\xE8me seront bient\xF4t disponibles.</p>"}</section>`,
      series.length ? `<section class="space-y-3"><h2 class="text-2xl font-bold text-text-primary">Exercices en ligne</h2><ul class="space-y-2">${series.join("")}</ul></section>` : "",
      quizzes.length ? `<section class="space-y-3"><h2 class="text-2xl font-bold text-text-primary">S\u2019entra\xEEner</h2><ul class="space-y-2">${quizzes.join("")}</ul></section>` : ""
    ].join("")
  );
  return { meta: { title: fullTitle(title), description, path, type: "article", jsonLd }, body };
}
function withFigures(escaped) {
  return escaped.replace(/!\[([^\]]*)\]\((\/olympiades\/figures\/[a-z0-9-]+\.svg)\)/g, (_match, alt, src) => `<img src="${src}" alt="${alt}" loading="lazy" class="my-3">`);
}
function renderOlympiadSeriesPage(theme, seriesType, exercises) {
  const level = getOlympiadLevel(theme.levelId);
  const info = OLYMPIAD_DOCUMENT_TYPES[seriesType];
  const path = olympiadSeriesPath(theme, seriesType);
  const crumbs = [...olympiadThemeCrumbs(theme), { name: info.label, path }];
  const list = exercises.filter((exercise) => exercise.seriesType === seriesType).sort((left, right) => (left.order || 0) - (right.order || 0));
  const label = seriesType === "ardoise" ? "Question" : "Exercice";
  const items = list.map(
    (exercise, index) => `<li class="space-y-1"><h2 class="text-lg font-bold text-text-primary">${label} ${index + 1}${exercise.title ? ` \u2014 ${escapeHtml(exercise.title)}` : ""}</h2><p class="text-text-secondary whitespace-pre-line">${withFigures(escapeHtml(exercise.statement))}</p></li>`
  ).join("");
  const description = `${info.label} sur \xAB ${theme.title} \xBB (olympiades, niveau ${level.name}) : \xE9nonc\xE9s, indications et corrections.`;
  return {
    meta: { title: fullTitle(`${info.label} \u2013 ${theme.title} \u2013 Olympiades ${level.name}`), description: truncateDescription(description), path, jsonLd: [breadcrumbJsonLd(crumbs)] },
    body: page(
      [
        breadcrumbHtml(crumbs),
        `<header class="space-y-2"><h1 class="text-3xl md:text-4xl font-bold text-text-primary">${escapeHtml(info.label)}</h1><p class="text-text-secondary">${escapeHtml(theme.title)} \xB7 ${escapeHtml(level.name)} \u2014 ${escapeHtml(info.description)}</p></header>`,
        list.length ? `<ol class="space-y-6">${items}</ol>` : "<p>Les exercices de cette s\xE9rie arrivent bient\xF4t.</p>",
        `<p><a href="${escapeHtml(olympiadThemePath(theme))}" class="font-bold text-primary underline">Retour au th\xE8me \xAB ${escapeHtml(theme.title)} \xBB</a></p>`
      ].join("")
    )
  };
}
function renderOlympiadTeachersPage(themes) {
  const crumbs = [{ name: "Accueil", path: "/" }, { name: "Olympiades", path: OLYMPIADS_PATH }, { name: "Enseignants", path: OLYMPIAD_TEACHERS_PATH }];
  const list = (items) => `<ul class="list-disc pl-6">${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
  const club = CLUB_GUIDE.map((part) => `<h3 class="font-bold">${escapeHtml(part.title)}</h3>${list(part.points)}`).join("");
  const plans = PLAN_LEVEL_IDS.map((levelId) => {
    const level = getOlympiadLevel(levelId);
    const months = numberedPlan(levelId).map((month) => {
      const sessions = month.sessions.map(({ number, session }) => {
        let label = session.label || "";
        if (session.mockTest) label = `Test blanc n\xB0${session.mockTest}`;
        if (session.theme) {
          const theme = findPlanTheme(themes, levelId, session);
          const name = `${session.theme.title} (${OLYMPIAD_DOMAINS[session.theme.domain].label})`;
          return `<li>S${number} \u2013 ${theme ? `<a href="${escapeHtml(olympiadThemePath(theme))}" class="text-primary underline">${escapeHtml(name)}</a>` : escapeHtml(name)}</li>`;
        }
        return `<li>S${number} \u2013 ${escapeHtml(label)}</li>`;
      }).join("");
      return `<h4 class="font-bold">${escapeHtml(month.month)}</h4><ul class="pl-6">${sessions}</ul>`;
    }).join("");
    return `<h3 class="text-xl font-bold">${escapeHtml(level?.name || levelId)} (${escapeHtml(level?.classes || "")})</h3>${months}`;
  }).join("");
  const flow = SESSION_FLOW.map((step) => `<li>${step.minutes} min \u2013 ${escapeHtml(step.activity)} (${escapeHtml(step.seriesLabel)})</li>`).join("");
  const description = "Animer un club olympiade de math\xE9matiques : organisation, plan de 30 s\xE9ances pour Gamma, B\xEAta et Alpha, d\xE9roul\xE9 d\u2019une s\xE9ance de 90 minutes, fiches professeur.";
  return {
    meta: { title: fullTitle("Espace enseignants \u2013 Olympiades de math\xE9matiques"), description: truncateDescription(description), path: OLYMPIAD_TEACHERS_PATH, jsonLd: [breadcrumbJsonLd(crumbs)] },
    body: page(
      [
        breadcrumbHtml(crumbs),
        `<header class="space-y-4"><h1 class="text-4xl md:text-5xl font-bold text-text-primary">Espace enseignants</h1><p class="text-text-secondary">${escapeHtml(TEACHERS_INTRO)}</p></header>`,
        `<section><h2 class="text-2xl font-bold">1. Monter un club olympiade</h2>${club}</section>`,
        `<section><h2 class="text-2xl font-bold">2. Plan de 30 s\xE9ances</h2>${plans}</section>`,
        `<section><h2 class="text-2xl font-bold">3. D\xE9roul\xE9 type d\u2019une s\xE9ance (90 min)</h2><ul class="pl-6">${flow}</ul></section>`,
        `<section><h2 class="text-2xl font-bold">4. Pr\xE9parer les inscriptions</h2>${list(REGISTRATION_TIPS)}</section>`,
        `<p><a href="${OLYMPIAD_PARENTS_PATH}" class="font-bold text-primary underline">Espace parents</a></p>`
      ].join("")
    )
  };
}
function renderOlympiadParentsPage() {
  const crumbs = [{ name: "Accueil", path: "/" }, { name: "Olympiades", path: OLYMPIADS_PATH }, { name: "Parents", path: OLYMPIAD_PARENTS_PATH }];
  const faq = (lang) => PARENTS_FAQ.map((item, index) => {
    const question = lang === "fr" ? item.question : item.questionAr;
    const answer = lang === "fr" ? item.answer : item.answerAr;
    return `<h2 class="text-xl font-bold">${index + 1}. ${escapeHtml(question)}</h2>${answer.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("")}`;
  }).join("");
  const description = "Olympiades de math\xE9matiques : c\u2019est quoi, pour qui, comment s\u2019inscrire, comment aider son enfant \xE0 la maison et ce qu\u2019il y gagne. En fran\xE7ais et en arabe.";
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: PARENTS_FAQ.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer.join(" ") } }))
  };
  return {
    meta: { title: fullTitle("Espace parents \u2013 Olympiades de math\xE9matiques"), description: truncateDescription(description), path: OLYMPIAD_PARENTS_PATH, jsonLd: [breadcrumbJsonLd(crumbs), faqJsonLd] },
    body: page(
      [
        breadcrumbHtml(crumbs),
        `<header class="space-y-4"><h1 class="text-4xl md:text-5xl font-bold text-text-primary">Espace parents</h1><p class="text-text-secondary">${escapeHtml(PARENTS_INTRO.fr)}</p></header>`,
        `<section class="space-y-3">${faq("fr")}</section>`,
        `<section lang="ar" dir="rtl" class="space-y-3"><p>${escapeHtml(PARENTS_INTRO.ar)}</p>${faq("ar")}</section>`,
        `<p><a href="${OLYMPIAD_TEACHERS_PATH}" class="font-bold text-primary underline">Espace enseignants</a></p>`
      ].join("")
    )
  };
}
function renderOlympiadGlossaryPage(themes) {
  const crumbs = [{ name: "Accueil", path: "/" }, { name: "Olympiades", path: OLYMPIADS_PATH }, { name: "Glossaire", path: OLYMPIAD_GLOSSARY_PATH }];
  const entries = GLOSSARY_ENTRIES.map((entry) => {
    const linked = glossaryThemes(entry, themes).map((theme) => `<a href="${escapeHtml(olympiadThemePath(theme))}" class="text-primary underline">${escapeHtml(theme.title)}</a>`).join(" \xB7 ");
    return `<dt id="${glossaryAnchor(entry)}" class="text-xl font-bold">${escapeHtml(entry.term)} <span lang="ar" dir="rtl">${escapeHtml(entry.termAr)}</span></dt><dd><p>${escapeHtml(entry.definition)}</p><p>Exemple : ${escapeHtml(entry.example)}</p>${linked ? `<p>\xC0 travailler : ${linked}</p>` : ""}</dd>`;
  }).join("");
  const description = "Les techniques des olympiades de math\xE9matiques en fran\xE7ais et en arabe : r\xE9currence, absurde, invariants, principe des tiroirs, IAG, Cauchy-Schwarz, congruences, Fermat, chasse aux angles\u2026";
  const termsJsonLd = {
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    name: "Glossaire des olympiades de math\xE9matiques",
    hasDefinedTerm: GLOSSARY_ENTRIES.map((entry) => ({ "@type": "DefinedTerm", name: entry.term, alternateName: entry.termAr, url: `${SITE_URL}${OLYMPIAD_GLOSSARY_PATH}#${glossaryAnchor(entry)}` }))
  };
  return {
    meta: { title: fullTitle("Glossaire des olympiades de math\xE9matiques"), description: truncateDescription(description), path: OLYMPIAD_GLOSSARY_PATH, jsonLd: [breadcrumbJsonLd(crumbs), termsJsonLd] },
    body: page(
      [
        breadcrumbHtml(crumbs),
        `<header class="space-y-4"><h1 class="text-4xl md:text-5xl font-bold text-text-primary">Glossaire</h1><p class="text-text-secondary">${escapeHtml(description)}</p></header>`,
        `<dl class="space-y-4">${entries}</dl>`
      ].join("")
    )
  };
}
function renderOlympiadCalendarPage(events, today = todayIso()) {
  const crumbs = [{ name: "Accueil", path: "/" }, { name: "Olympiades", path: OLYMPIADS_PATH }, { name: "Calendrier", path: OLYMPIAD_CALENDAR_PATH }];
  const { upcoming, past } = sortCalendar(events, today);
  const item = (event) => {
    const registration = event.registrationEnd ? ` \xB7 inscriptions jusqu\u2019au ${escapeHtml(formatDateFr(event.registrationEnd))}` : "";
    const link = event.officialUrl ? ` \xB7 <a href="${escapeHtml(event.officialUrl)}" rel="noopener" class="text-primary underline">site officiel</a>` : "";
    const levels = event.levels.map((levelId) => getOlympiadLevel(levelId)?.name || levelId).join(", ");
    return `<li><strong>${escapeHtml(OLYMPIAD_COMPETITIONS[event.competition])} \u2013 ${escapeHtml(event.title)}</strong> (${escapeHtml(levels)}) : ${escapeHtml(formatDateRange(event.examDate, event.examEndDate))}${event.location ? ` \xB7 ${escapeHtml(event.location)}` : ""}${registration} \xB7 ${escapeHtml(EVENT_PHASE_LABELS[eventPhase(event, today)])}${link}</li>`;
  };
  const description = "Dates des olympiades de math\xE9matiques : inscriptions, \xE9preuves, lieux et liens officiels, du coll\xE8ge \xE0 l\u2019universit\xE9 (MMC, olympiades nationales, PAMO, IMO, IMC).";
  return {
    meta: { title: fullTitle("Calendrier des olympiades de math\xE9matiques"), description: truncateDescription(description), path: OLYMPIAD_CALENDAR_PATH, jsonLd: [breadcrumbJsonLd(crumbs)] },
    body: page(
      [
        breadcrumbHtml(crumbs),
        `<header class="space-y-4"><h1 class="text-4xl md:text-5xl font-bold text-text-primary">Calendrier</h1><p class="text-text-secondary">${escapeHtml(description)}</p></header>`,
        `<section><h2 class="text-2xl font-bold">\xC0 venir</h2>${upcoming.length ? `<ul class="list-disc pl-6">${upcoming.map(item).join("")}</ul>` : "<p>Les dates de la prochaine \xE9dition seront publi\xE9es d\xE8s qu\u2019elles seront connues.</p>"}</section>`,
        past.length ? `<section><h2 class="text-2xl font-bold">Pass\xE9</h2><ul class="list-disc pl-6">${past.map(item).join("")}</ul></section>` : ""
      ].join("")
    )
  };
}
function upsertMeta(html, pattern, tag) {
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace("</head>", `    ${tag}
  </head>`);
}
function buildHtml(indexHtml, rendered) {
  const { meta } = rendered;
  const url = `${SITE_URL}${meta.path}`;
  const image = `${SITE_URL}${BRAND_LOGO_URL}`;
  let html = indexHtml.replace(/<html[^>]*>/, '<html lang="fr">');
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`);
  const mark = `data-prerender="${escapeHtml(meta.path)}"`;
  html = upsertMeta(
    html,
    /<meta\b[^>]*name="description"[^>]*\/>/,
    `<meta name="description" content="${escapeHtml(meta.description)}" ${mark} />`
  );
  const tags = [
    `<link rel="canonical" href="${escapeHtml(url)}" ${mark} />`,
    `<meta property="og:type" content="${meta.type || "website"}" ${mark} />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" ${mark} />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" ${mark} />`,
    `<meta property="og:url" content="${escapeHtml(url)}" ${mark} />`,
    `<meta property="og:image" content="${escapeHtml(image)}" ${mark} />`,
    `<meta property="og:locale" content="fr_MA" ${mark} />`,
    `<meta name="twitter:card" content="summary" ${mark} />`,
    ...meta.jsonLd.map((item) => `<script type="application/ld+json" ${mark}>${jsonForScript(item)}</script>`)
  ];
  html = html.replace("</head>", `    ${tags.join("\n    ")}
  </head>`);
  html = html.replace('<div id="root"></div>', () => `<div id="root">${rendered.body}</div>`);
  return html;
}

// server/page.ts
var EXAM_PATHS = { "/exams": "national", "/olympiades/annales": "olympiade", "/concours": "concours" };
var indexCache = null;
async function loadIndexHtml(origin) {
  if (indexCache && Date.now() - indexCache.at < 5 * 60 * 1e3) return indexCache.html;
  const response = await fetch(`${origin}/index.html`, { headers: { "x-prerender-fetch": "1" } });
  if (!response.ok) throw new Error(`index.html: ${response.status}`);
  const html = await response.text();
  indexCache = { html, at: Date.now() };
  return html;
}
async function resolvePage(path, query) {
  const segments = path.split("/").filter(Boolean).map((segment) => decodeURIComponent(segment));
  if (segments[0] === "curriculum") {
    if (segments.length === 3 && getAcademicLevel(segments[2])) {
      const filiere = query.get("filiere") || "";
      const valid = getAcademicFilieres(segments[2]).some((item) => item.id === filiere);
      return { kind: "redirect", location: levelPath(segments[2], valid ? filiere : "") };
    }
    if (segments.length === 5 && segments[3] === "course") {
      const course = await getPublished("courses", segments[4]);
      return course ? { kind: "redirect", location: lessonPath(course) } : { kind: "spa", status: 404 };
    }
    return { kind: "spa", status: 200 };
  }
  if (segments[0] === "exercises" && segments.length === 2) {
    const exercise = await getPublished("exercises", segments[1]);
    return exercise ? { kind: "redirect", location: devoirPath(exercise) } : { kind: "spa", status: 404 };
  }
  if (path === "/olympiades") {
    const themes = await queryPublished("olympiadThemes");
    return { kind: "page", rendered: renderOlympiadHomePage(themes) };
  }
  if (path === "/olympiades/enseignants") {
    const themes = await queryPublished("olympiadThemes");
    return { kind: "page", rendered: renderOlympiadTeachersPage(themes) };
  }
  if (path === "/olympiades/calendrier") {
    const events = await queryPublished("competitionEvents").catch(() => []);
    return { kind: "page", rendered: renderOlympiadCalendarPage(events) };
  }
  if (path === "/olympiades/glossaire") {
    const themes = await queryPublished("olympiadThemes");
    return { kind: "page", rendered: renderOlympiadGlossaryPage(themes) };
  }
  if (path === "/olympiades/parents") {
    return { kind: "page", rendered: renderOlympiadParentsPage() };
  }
  const olympiadLevel = segments[0] === "olympiades" ? getOlympiadLevel(segments[1]) : null;
  if (olympiadLevel) {
    if (segments.length > 5 || segments.length === 5 && !isOlympiadSeriesType(segments[4])) return { kind: "spa", status: 200 };
    if (segments.length === 3 && !isOlympiadDomain(segments[2])) return { kind: "spa", status: 404 };
    const themes = await queryPublished("olympiadThemes", { levelId: olympiadLevel.id });
    if (segments.length <= 3) return { kind: "page", rendered: renderOlympiadLevelPage(olympiadLevel.id, themes) };
    const theme = findOlympiadTheme(themes, segments[2], segments[3]);
    if (!theme) return { kind: "spa", status: 404 };
    const exercises = await queryPublished("olympiadExercises", { themeId: theme.id });
    if (segments.length === 5) return { kind: "page", rendered: renderOlympiadSeriesPage(theme, segments[4], exercises) };
    const resources = await queryPublished("resources", { courseId: theme.id });
    return { kind: "page", rendered: renderOlympiadThemePage(theme, exercises, resources) };
  }
  const examCategory = EXAM_PATHS[`/${segments.join("/")}`];
  if (examCategory) {
    const exams = await queryPublished("exams");
    return { kind: "page", rendered: renderExamsPage(examCategory, exams) };
  }
  const section = parseSectionSlug(segments[0]);
  if (!section) return { kind: "spa", status: 200 };
  if (segments.length === 1) {
    const [courses, exercises] = await Promise.all([
      queryPublished("courses", { levelId: section.levelId }),
      queryPublished("exercises", { levelId: section.levelId })
    ]);
    return { kind: "page", rendered: renderSectionPage(section, courses, exercises) };
  }
  if (segments.length === 3 && segments[1] === "devoirs") {
    const exercises = await queryPublished("exercises", { levelId: section.levelId });
    const exercise = findBySlug(exercises, segments[0], segments[2]);
    if (!exercise) return { kind: "spa", status: 404 };
    if (devoirPath(exercise) !== `/${segments.join("/")}`) return { kind: "redirect", location: devoirPath(exercise) };
    const course = exercise.courseId ? await getPublished("courses", exercise.courseId) : null;
    return { kind: "page", rendered: renderDevoirPage(exercise, course) };
  }
  if (segments.length === 2) {
    const courses = await queryPublished("courses", { levelId: section.levelId });
    const course = findBySlug(courses, segments[0], segments[1]);
    if (!course) return { kind: "spa", status: 404 };
    if (lessonPath(course) !== `/${segments.join("/")}`) return { kind: "redirect", location: lessonPath(course) };
    const [resources, exercises] = await Promise.all([
      queryPublished("resources", { courseId: course.id }),
      queryPublished("exercises", { courseId: course.id })
    ]);
    return { kind: "page", rendered: renderLessonPage(course, resources, exercises) };
  }
  return { kind: "spa", status: 404 };
}
function getOrigin(req) {
  const host = req.headers["x-forwarded-host"] || req.headers.host || "www.abdellahabadi.com";
  const proto = req.headers["x-forwarded-proto"] || "https";
  return `${proto.split(",")[0]}://${host.split(",")[0]}`;
}
async function handler(req, res) {
  const url = new URL(req.url || "/", "https://local");
  const rawPath = url.searchParams.get("path") || url.pathname;
  const path = `/${rawPath.split("/").filter(Boolean).join("/")}`;
  url.searchParams.delete("path");
  const origin = getOrigin(req);
  let result;
  try {
    result = await resolvePage(path, url.searchParams);
  } catch (error) {
    console.error("Prerender failed:", error);
    result = { kind: "spa", status: 200 };
  }
  if (result.kind === "redirect") {
    const rest = url.searchParams;
    for (const key of ["filiere", "cycle", "level", "id", "section", "rest", "category"]) rest.delete(key);
    const search = rest.toString();
    res.statusCode = 301;
    res.setHeader("Location", `${result.location}${search ? `?${search}` : ""}`);
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=3600");
    res.end();
    return;
  }
  let indexHtml;
  try {
    indexHtml = await loadIndexHtml(origin);
  } catch (error) {
    console.error("index.html unavailable:", error);
    res.statusCode = 302;
    res.setHeader("Location", "/");
    res.end();
    return;
  }
  res.statusCode = result.kind === "page" ? 200 : result.status;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=300, stale-while-revalidate=86400");
  res.end(result.kind === "page" ? buildHtml(indexHtml, result.rendered) : indexHtml);
}
export {
  handler as default,
  resolvePage
};
