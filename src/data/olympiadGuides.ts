/**
 * Espaces « Enseignants » et « Parents » de la partie Olympiades : contenu fixe, écrit ici
 * (comme olympiadConfig.ts, sans dépendance au navigateur : il sert aussi au rendu serveur).
 *
 * Les séances du plan citent un thème par son niveau, son domaine et son titre : la page le
 * relie au thème publié qui porte ce titre, et l'affiche sans lien tant qu'il n'existe pas.
 */
import { olympiadThemeSlug, type OlympiadDomain, type OlympiadLevelId } from './olympiadConfig';

export const OLYMPIAD_TEACHERS_PATH = '/olympiades/enseignants';
export const OLYMPIAD_PARENTS_PATH = '/olympiades/parents';

// ---------- Parents ----------

export interface GuideQuestion {
  question: string;
  answer: string[];
  questionAr: string;
  answerAr: string[];
}

export const PARENTS_INTRO = {
  fr: 'Votre enfant s’intéresse aux olympiades de mathématiques, ou son professeur le lui propose ? Voici l’essentiel en cinq questions.',
  ar: 'هل يهتم طفلكم بأولمبياد الرياضيات، أو اقترحه عليه أستاذه؟ إليكم الأساسي في خمسة أسئلة.',
};

export const PARENTS_FAQ: GuideQuestion[] = [
  {
    question: 'C’est quoi, une olympiade de mathématiques ?',
    answer: [
      'Un concours de résolution de problèmes. On n’y demande pas d’appliquer une leçon par cœur : il faut chercher, essayer des cas, trouver une idée, puis rédiger une solution complète.',
      'Les problèmes utilisent les mathématiques de la classe, mais de façon inattendue. Il existe des épreuves à plusieurs étapes (établissement, région, national), et les meilleurs élèves peuvent ensuite représenter le pays dans des compétitions internationales.',
    ],
    questionAr: 'ما هو أولمبياد الرياضيات؟',
    answerAr: [
      'مباراة في حلّ المسائل. لا يُطلب فيها تطبيق درس محفوظ، بل البحث وتجريب حالات وإيجاد فكرة ثم تحرير حلّ كامل.',
      'تعتمد المسائل على رياضيات القسم لكن بطريقة غير مألوفة. تُنظَّم الاختبارات على عدة مراحل (المؤسسة، الجهة، الوطني)، ويمكن لأفضل التلاميذ بعد ذلك تمثيل البلاد في مباريات دولية.',
    ],
  },
  {
    question: 'Pour qui ?',
    answer: [
      'Pour tout élève curieux qui aime chercher, du collège à l’université. Il n’est pas nécessaire d’être le premier de la classe : la persévérance compte plus que la vitesse.',
      'Le site propose cinq niveaux (Gamma, Bêta, Alpha, Élite, Université). Le questionnaire « Par où commencer ? » indique le bon niveau en deux questions.',
    ],
    questionAr: 'لمن هذا الأولمبياد؟',
    answerAr: [
      'لكل تلميذ فضولي يحب البحث، من الإعدادي إلى الجامعة. ليس من الضروري أن يكون الأول في القسم: المثابرة أهم من السرعة.',
      'يقترح الموقع خمسة مستويات (غاما، بيتا، ألفا، النخبة، الجامعة). ويحدد استبيان «من أين أبدأ؟» المستوى المناسب في سؤالين.',
    ],
  },
  {
    question: 'Combien ça coûte ? Comment s’inscrire ?',
    answer: [
      'Tout le contenu de ce site est gratuit et ne demande aucun compte.',
      'L’inscription aux épreuves passe en général par l’établissement : le plus simple est d’en parler au professeur de mathématiques, qui connaît les dates et le règlement de l’année.',
    ],
    questionAr: 'كم يكلف ذلك؟ وكيف يتم التسجيل؟',
    answerAr: [
      'كل محتوى هذا الموقع مجاني ولا يتطلب أي حساب.',
      'يتم التسجيل في الاختبارات عادة عبر المؤسسة: الأسهل هو الحديث مع أستاذ الرياضيات الذي يعرف تواريخ السنة وقانونها.',
    ],
  },
  {
    question: 'Comment aider mon enfant à la maison ?',
    answer: [
      'Un peu, mais régulièrement : deux séances de 30 minutes par semaine valent mieux qu’un long après-midi de temps en temps.',
      'Encouragez la recherche plutôt que le résultat. Rester bloqué fait partie du travail : sur ce site, l’élève ouvre d’abord une indication, et la correction ne vient qu’après. Évitez de lui donner la solution trop vite.',
      'Demandez-lui d’expliquer ce qu’il a essayé : raconter son idée à voix haute aide à la clarifier. Un cahier de recherche, où il garde ses essais, montre ses progrès au fil des semaines.',
    ],
    questionAr: 'كيف أساعد طفلي في البيت؟',
    answerAr: [
      'قليلًا ولكن بانتظام: حصتان من 30 دقيقة في الأسبوع أفضل من ظهيرة طويلة من حين لآخر.',
      'شجّعوا البحث بدل النتيجة. التوقف أمام مسألة جزء من العمل: في هذا الموقع يفتح التلميذ أولًا إشارة، ولا يأتي التصحيح إلا بعد ذلك. تجنبوا إعطاءه الحل بسرعة.',
      'اطلبوا منه أن يشرح ما جرّبه: الحديث عن الفكرة بصوت عالٍ يساعد على توضيحها. ودفتر بحث يحتفظ فيه بمحاولاته يُظهر تقدمه أسبوعًا بعد أسبوع.',
    ],
  },
  {
    question: 'Qu’est-ce qu’il y gagne ?',
    answer: [
      'Une façon de raisonner qui sert dans toutes les matières : chercher méthodiquement, justifier chaque étape, rédiger clairement.',
      'De la persévérance et de la confiance en soi, car on apprend à ne pas abandonner devant un problème difficile. Les résultats aux olympiades sont aussi appréciés dans un dossier scolaire, et le club est l’occasion de rencontrer d’autres élèves passionnés.',
    ],
    questionAr: 'ماذا يستفيد من ذلك؟',
    answerAr: [
      'طريقة تفكير تنفع في كل المواد: البحث بمنهجية، وتعليل كل خطوة، والتحرير الواضح.',
      'المثابرة والثقة بالنفس، لأنه يتعلم ألا يستسلم أمام مسألة صعبة. كما تُقدَّر نتائج الأولمبياد في الملف الدراسي، والنادي فرصة للقاء تلاميذ آخرين شغوفين.',
    ],
  },
];

// ---------- Enseignants ----------

export const TEACHERS_INTRO =
  'Tout ce qu’il faut pour animer un club olympiade dans votre établissement : organisation, déroulé d’une séance, plan de 30 séances par niveau et documents professeur.';

export interface GuideSection {
  title: string;
  points: string[];
}

/** « Monter un club olympiade » : conseils pratiques (à adapter au règlement de l'établissement). */
export const CLUB_GUIDE: GuideSection[] = [
  {
    title: 'Recruter les élèves',
    points: [
      'Ouvrir le club à tous les volontaires, sans sélection sur les notes : la motivation compte plus que la moyenne.',
      'Annoncer le club en classe et par affiche, avec un exemple de problème amusant.',
      'Première séance : une Ardoise de questions flash pour situer chacun, puis former des groupes de 10 à 20 élèves du même niveau.',
    ],
  },
  {
    title: 'Horaires et rythme',
    points: [
      'Une séance de 90 minutes par semaine, d’octobre à mai : environ 30 séances.',
      'Choisir un créneau sans cours (mercredi après-midi, samedi matin…) et le garder toute l’année.',
      'Prévoir deux tests blancs en conditions réelles, puis les annales le dernier mois.',
    ],
  },
  {
    title: 'Matériel',
    points: [
      'Un tableau, et si possible un vidéoprojecteur pour afficher l’Ardoise et les jeux QCM.',
      'Un cahier de recherche par élève : il y garde ses essais, pas seulement les solutions.',
      'Les énoncés imprimés (fichiers PDF ou Word de chaque thème) et le corrigé professeur.',
    ],
  },
  {
    title: 'Autorisations',
    points: [
      'Présenter le projet à la direction (objectifs, horaires, salle) et obtenir son accord écrit.',
      'Informer les parents, surtout si la séance a lieu hors des heures de cours ; la page Parents du site peut leur être transmise.',
      'Tenir une liste de présence : elle sert aussi à préparer les inscriptions aux épreuves.',
    ],
  },
  {
    title: 'Suivre les progrès',
    points: [
      'Le défi de la semaine, rendu par écrit à la séance suivante, entraîne à la rédaction.',
      'Les élèves cochent les thèmes faits sur le site : leur progression reste dans leur navigateur, sans compte.',
      'Après chaque test blanc, une séance de correction : chaque élève refait l’exercice qu’il a raté.',
    ],
  },
];

/** Déroulé type d'une séance de club (90 min). */
export const SESSION_FLOW: Array<{ minutes: number; activity: string; seriesLabel: string }> = [
  { minutes: 10, activity: 'Ardoise : questions flash projetées, réponses sur l’ardoise', seriesLabel: 'Ardoise' },
  { minutes: 15, activity: 'Idée clé du thème : la fiche méthode et un exemple traité ensemble', seriesLabel: 'Fiche méthode' },
  { minutes: 20, activity: 'Exercices en binômes', seriesLabel: 'Pour un bon départ' },
  { minutes: 30, activity: 'Recherche individuelle, puis mise en commun au tableau', seriesLabel: 'Entraînement' },
  { minutes: 10, activity: 'Chasse aux erreurs ou rédaction d’une solution', seriesLabel: 'Chasse aux erreurs' },
  { minutes: 5, activity: 'Défi de la semaine, à rendre la séance suivante', seriesLabel: 'Défi olympique' },
];

export const REGISTRATION_TIPS: string[] = [
  'Vérifier chaque année le règlement officiel et les dates des épreuves : ils changent d’une édition à l’autre.',
  'Préparer tôt la liste des élèves avec leur classe ; les inscriptions passent en général par l’établissement.',
  'Faire passer au moins un test blanc en temps réel avant l’épreuve, et expliquer comment les copies sont notées.',
  'Rappeler aux élèves qu’une solution partielle bien rédigée rapporte des points : il faut tout écrire.',
];

export type PlanLevelId = Extract<OlympiadLevelId, 'gamma' | 'beta' | 'alpha'>;

export interface PlanSession {
  /** Thème du site (niveau du plan sauf mention contraire). */
  theme?: { domain: OlympiadDomain; title: string; levelId?: OlympiadLevelId };
  /** Test blanc n° (du niveau du plan). */
  mockTest?: number;
  /** Séance sans thème (méthode, correction, annales, bilan). */
  label?: string;
  /** Précision affichée après le titre (« 2 séances », « révision Gamma »). */
  note?: string;
}

export interface PlanMonth {
  month: string;
  sessions: PlanSession[];
}

const t = (domain: OlympiadDomain, title: string, extra: Partial<PlanSession> = {}): PlanSession => ({ theme: { domain, title }, ...extra });
const methode = (label: string): PlanSession => ({ label });

/** Plan de 30 séances (octobre → mai), à recaler sur les dates réelles des épreuves. */
export const SESSION_PLANS: Record<PlanLevelId, PlanMonth[]> = {
  gamma: [
    { month: 'Octobre', sessions: [t('algebre', 'Calcul astucieux et priorités opératoires'), t('arithmetique', 'Parité : pair, impair'), t('combinatoire', 'Compter avec méthode : listes et arbres'), t('geometrie', 'Angles : opposés, alternes-internes, correspondants')] },
    { month: 'Novembre', sessions: [t('arithmetique', 'Multiples, diviseurs et critères de divisibilité'), t('combinatoire', 'Principe des tiroirs (découverte)'), t('geometrie', 'Somme des angles d’un triangle et d’un polygone'), t('algebre', 'Fractions : calculs malins et comparaisons')] },
    { month: 'Décembre', sessions: [t('combinatoire', 'Logique : vrais, menteurs et tableaux'), t('arithmetique', 'Division euclidienne et restes'), { mockTest: 1 }] },
    { month: 'Janvier', sessions: [methode('Correction du test blanc n°1'), t('geometrie', 'Triangles particuliers (isocèle, équilatéral)'), t('algebre', 'Puissances et écritures astucieuses'), t('combinatoire', 'Parité et coloriages de damiers')] },
    { month: 'Février', sessions: [t('arithmetique', 'Nombres premiers et décomposition'), t('geometrie', 'Périmètres et aires : formules et découpages'), t('algebre', 'Équations du premier degré et mise en équation'), t('combinatoire', 'Chemins dans un quadrillage')] },
    { month: 'Mars', sessions: [t('arithmetique', 'Chiffre des unités d’une puissance'), t('geometrie', 'Symétries axiale et centrale'), t('algebre', 'Problèmes d’âges, de vitesses et de partages'), { mockTest: 2 }] },
    { month: 'Avril', sessions: [methode('Correction du test blanc n°2'), t('combinatoire', 'Calendriers, horloges et cycles'), t('geometrie', 'Théorème de Pythagore (premiers problèmes)'), t('combinatoire', 'Jeux à deux joueurs : stratégie gagnante')] },
    { month: 'Mai', sessions: [methode('Annales en conditions réelles (1)'), methode('Annales en conditions réelles (2)'), methode('Bilan de l’année et défis pour l’été')] },
  ],
  beta: [
    { month: 'Octobre', sessions: [methode('Rédiger une preuve : hypothèses, étapes, conclusion'), t('arithmetique', 'Parité : pair, impair', { theme: { domain: 'arithmetique', title: 'Parité : pair, impair', levelId: 'gamma' }, note: 'révision Gamma' }), t('combinatoire', 'Principes additif et multiplicatif'), t('geometrie', 'Chasse aux angles')] },
    { month: 'Novembre', sessions: [t('arithmetique', 'Divisibilité et factorisation ($a^2-b^2$, $a^n-b^n$)'), t('combinatoire', 'Principe des tiroirs', { note: '2 séances' }), t('combinatoire', 'Principe des tiroirs', { note: 'suite : plus loin et défis' }), t('algebre', 'Identités remarquables et factorisations astucieuses')] },
    { month: 'Décembre', sessions: [t('arithmetique', 'Restes et congruences (introduction)'), t('geometrie', 'Théorème de Pythagore et calculs de longueurs'), { mockTest: 1 }] },
    { month: 'Janvier', sessions: [methode('Correction du test blanc n°1'), t('combinatoire', 'Invariants'), t('algebre', 'Racines carrées et radicaux'), t('geometrie', 'Théorème de Thalès et triangles semblables')] },
    { month: 'Février', sessions: [t('algebre', 'Inégalités de base : $x^2\\ge 0$ et IAG à 2 variables'), t('arithmetique', 'Carrés parfaits et restes modulo 3, 4, 8'), t('geometrie', 'Angles inscrits et angles au centre'), t('combinatoire', 'Arrangements, permutations, combinaisons simples')] },
    { month: 'Mars', sessions: [t('combinatoire', 'Raisonnement par l’absurde et logique'), t('geometrie', 'Aires et rapports d’aires'), t('arithmetique', 'Équations diophantiennes simples (factorisation)'), { mockTest: 2 }] },
    { month: 'Avril', sessions: [methode('Correction du test blanc n°2'), t('combinatoire', 'Coloriages et pavages'), t('algebre', 'Sommes classiques et télescopage'), t('combinatoire', 'Jeux : positions gagnantes et perdantes')] },
    { month: 'Mai', sessions: [methode('Annales en conditions réelles (1)'), methode('Annales en conditions réelles (2)'), methode('Bilan de l’année et défis pour l’été')] },
  ],
  alpha: [
    { month: 'Octobre', sessions: [methode('Rédiger une preuve : récurrence, absurde, contraposée'), t('algebre', 'Inégalité arithmético-géométrique (IAG)'), t('arithmetique', 'Congruences et calcul modulaire'), t('geometrie', 'Chasse aux angles avancée, points cocycliques')] },
    { month: 'Novembre', sessions: [t('combinatoire', 'Invariants et monovariants'), t('algebre', 'Inégalité de Cauchy-Schwarz'), t('arithmetique', 'Bézout, Gauss et équations $ax+by=c$'), t('combinatoire', 'Dénombrement avancé et formule du binôme')] },
    { month: 'Décembre', sessions: [t('arithmetique', 'Petit théorème de Fermat'), t('geometrie', 'Similitudes et homothéties'), { mockTest: 1 }] },
    { month: 'Janvier', sessions: [methode('Correction du test blanc n°1'), t('algebre', 'Suites et raisonnement par récurrence'), t('combinatoire', 'Principe des tiroirs (version avancée)'), t('geometrie', 'Puissance d’un point')] },
    { month: 'Février', sessions: [t('algebre', 'Polynômes : racines et relations de Viète'), t('arithmetique', 'Équations diophantiennes : factoriser, modulo, encadrer'), t('combinatoire', 'Bijections et double comptage'), t('geometrie', 'Lois des sinus et d’Al-Kashi')] },
    { month: 'Mars', sessions: [t('combinatoire', 'Principe extrémal'), t('algebre', 'Équations fonctionnelles (introduction)'), t('geometrie', 'Ceva et Ménélaüs'), { mockTest: 2 }] },
    { month: 'Avril', sessions: [methode('Correction du test blanc n°2'), t('arithmetique', 'Valuations $p$-adiques et factorielles (Legendre)'), t('combinatoire', 'Graphes (introduction)'), t('geometrie', 'Inégalités géométriques')] },
    { month: 'Mai', sessions: [methode('Annales en conditions réelles (1)'), methode('Annales en conditions réelles (2)'), methode('Bilan de l’année et défis pour l’été')] },
  ],
};

export const PLAN_LEVEL_IDS = Object.keys(SESSION_PLANS) as PlanLevelId[];

/** Le thème publié d'une séance du plan (même niveau, domaine et titre), ou null. */
export function findPlanTheme<T extends { levelId: string; domain: string; title: string }>(
  themes: T[],
  planLevelId: PlanLevelId,
  session: PlanSession
): T | null {
  const ref = session.theme;
  if (!ref) return null;
  const levelId = ref.levelId || planLevelId;
  const slug = olympiadThemeSlug({ title: ref.title });
  return themes.find((theme) => theme.levelId === levelId && theme.domain === ref.domain && olympiadThemeSlug(theme) === slug) || null;
}

/** Les 30 séances d'un plan, numérotées S1 → S30. */
export function numberedPlan(levelId: PlanLevelId) {
  let number = 0;
  return SESSION_PLANS[levelId].map((month) => ({
    month: month.month,
    sessions: month.sessions.map((session) => ({ number: ++number, session })),
  }));
}
