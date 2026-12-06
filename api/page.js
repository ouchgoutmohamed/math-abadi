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
    label: "Olympiades",
    publicPath: "/olympiades",
    adminPath: "/admin/olympiades",
    eyebrow: "Olympiades",
    description: "Sujets d\u2019olympiades de math\xE9matiques avec leurs corrig\xE9s, pour aller plus loin et se d\xE9passer.",
    seoDescription: "Sujets et corrig\xE9s des olympiades de math\xE9matiques, du coll\xE8ge au lyc\xE9e, sur Abadi Maths.",
    emptyMessage: "Les sujets d\u2019olympiades seront bient\xF4t disponibles.",
    searchPlaceholder: "Rechercher un sujet d\u2019olympiade...",
    itemLabel: "sujet d\u2019olympiade",
    adminTitle: "Olympiades",
    adminDescription: "Sujets d\u2019olympiades de math\xE9matiques et leurs corrig\xE9s.",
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
  const crumbs = [{ name: "Accueil", path: "/" }, { name: config.label, path: config.publicPath }];
  const description = truncateDescription(config.seoDescription || config.description);
  const body = page(
    [
      breadcrumbHtml(crumbs),
      `<header class="space-y-4"><h1 class="text-4xl md:text-5xl font-bold text-text-primary">${escapeHtml(config.label)}</h1>`,
      `<p class="text-text-secondary">${escapeHtml(config.description)}</p></header>`,
      list.length ? `<ul class="space-y-2">${list.map(
        (exam) => `<li><strong>${escapeHtml(exam.title)}</strong>${exam.year ? ` (${escapeHtml(exam.year)})` : ""}${getAcademicLevel(exam.levelId) ? ` \u2013 ${escapeHtml(getAcademicLevel(exam.levelId).name)}` : ""} : ${[
          exam.fileUrl ? `<a href="${escapeHtml(exam.fileUrl)}" class="font-bold text-primary underline">Sujet</a>` : "",
          exam.correctionUrl ? `<a href="${escapeHtml(exam.correctionUrl)}" class="font-bold text-primary underline">Corrig\xE9</a>` : ""
        ].filter(Boolean).join(" \xB7 ")}</li>`
      ).join("")}</ul>` : `<p>${escapeHtml(config.emptyMessage)}</p>`
    ].join("")
  );
  return {
    meta: { title: fullTitle(config.label), description, path: config.publicPath, jsonLd: [breadcrumbJsonLd(crumbs)] },
    body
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
var EXAM_PATHS = { "/exams": "national", "/olympiades": "olympiade", "/concours": "concours" };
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
  const examCategory = EXAM_PATHS[`/${segments[0]}`];
  if (examCategory && segments.length === 1) {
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
