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
function buildSitemapEntries(courses, exercises, exams) {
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
    const [courses, exercises, exams] = await Promise.all([
      queryPublished("courses"),
      queryPublished("exercises"),
      queryPublished("exams")
    ]);
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400");
    res.end(buildSitemapXml(buildSitemapEntries(courses, exercises, exams)));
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
