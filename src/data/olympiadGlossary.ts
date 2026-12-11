/**
 * Glossaire des olympiades (/olympiades/glossaire) : une entrée par technique, en français et en
 * arabe, avec une définition courte, un exemple et les thèmes où on la travaille. Contenu fixe,
 * sans dépendance au navigateur (il sert aussi au rendu serveur).
 *
 * Les thèmes sont cités par niveau, domaine et titre : la page relie ceux qui sont publiés.
 */
import { slugify } from '../lib/seoRoutes';
import { olympiadThemeSlug, type OlympiadDomain, type OlympiadLevelId } from './olympiadConfig';

export const OLYMPIAD_GLOSSARY_PATH = '/olympiades/glossaire';

export interface GlossaryThemeRef {
  levelId: OlympiadLevelId;
  domain: OlympiadDomain;
  title: string;
}

export interface GlossaryEntry {
  term: string;
  termAr: string;
  /** Deux lignes au plus (Markdown, LaTeX entre $…$). */
  definition: string;
  example: string;
  themes: GlossaryThemeRef[];
}

const th = (levelId: OlympiadLevelId, domain: OlympiadDomain, title: string): GlossaryThemeRef => ({ levelId, domain, title });

const ENTRIES: GlossaryEntry[] = [
  {
    term: 'Raisonnement par récurrence',
    termAr: 'البرهان بالترجع',
    definition: 'Pour prouver une propriété $P(n)$ pour tout entier $n \\ge n_0$ : on la vérifie pour $n_0$ (initialisation), puis on montre que $P(n)$ entraîne $P(n+1)$ (hérédité).',
    example: '$1 + 3 + \\dots + (2n-1) = n^2$ : vrai pour $n = 1$, et si c’est vrai pour $n$, on ajoute $2n + 1$ : $n^2 + 2n + 1 = (n+1)^2$.',
    themes: [th('beta', 'combinatoire', 'Récurrence (premiers pas)'), th('alpha', 'algebre', 'Suites et raisonnement par récurrence'), th('alpha', 'combinatoire', 'Récurrence en combinatoire')],
  },
  {
    term: 'Raisonnement par l’absurde',
    termAr: 'البرهان بالخلف',
    definition: 'On suppose le contraire de ce qu’on veut démontrer et on en déduit une contradiction : la supposition était donc fausse.',
    example: '$\\sqrt2$ est irrationnel : si $\\sqrt2 = \\frac pq$ (fraction irréductible), alors $p^2 = 2q^2$, donc $p$ est pair, puis $q$ aussi : contradiction.',
    themes: [th('beta', 'combinatoire', 'Raisonnement par l’absurde et logique')],
  },
  {
    term: 'Contraposée',
    termAr: 'الاستلزام المضاد للعكس',
    definition: '« Si $A$ alors $B$ » équivaut à « si non $B$ alors non $A$ ». Il est parfois plus facile de démontrer la contraposée.',
    example: '« Si $n^2$ est pair, alors $n$ est pair » : on prouve plutôt que si $n$ est impair, $n^2 = (2k+1)^2 = 2(2k^2 + 2k) + 1$ est impair.',
    themes: [th('beta', 'combinatoire', 'Raisonnement par l’absurde et logique')],
  },
  {
    term: 'Invariant',
    termAr: 'اللامتغير',
    definition: 'Une quantité qui ne change pas quand on applique les opérations permises. Si elle diffère entre la situation de départ et la situation visée, celle-ci est impossible à atteindre.',
    example: 'On remplace deux nombres $a$, $b$ du tableau par $a + b$ : la somme totale ne change pas, donc le dernier nombre est la somme de départ.',
    themes: [th('beta', 'combinatoire', 'Invariants'), th('alpha', 'combinatoire', 'Invariants et monovariants'), th('elite', 'combinatoire', 'Invariants et monovariants (avancé)')],
  },
  {
    term: 'Monovariant',
    termAr: 'المتغير الرتيب',
    definition: 'Une quantité qui varie toujours dans le même sens (par exemple, elle diminue strictement). Elle sert à prouver qu’un processus s’arrête.',
    example: 'Un entier naturel qui diminue d’au moins 1 à chaque étape ne peut pas diminuer indéfiniment : le processus s’arrête.',
    themes: [th('alpha', 'combinatoire', 'Invariants et monovariants'), th('elite', 'combinatoire', 'Invariants et monovariants (avancé)')],
  },
  {
    term: 'Principe des tiroirs',
    termAr: 'مبدأ الأدراج',
    definition: 'Si on range $n + 1$ objets dans $n$ tiroirs, un tiroir contient au moins 2 objets. Plus généralement, $N$ objets dans $k$ tiroirs : un tiroir en contient au moins $\\lceil N/k \\rceil$.',
    example: 'Parmi 13 personnes, deux sont nées le même mois (13 objets, 12 tiroirs).',
    themes: [th('gamma', 'combinatoire', 'Principe des tiroirs (découverte)'), th('beta', 'combinatoire', 'Principe des tiroirs'), th('alpha', 'combinatoire', 'Principe des tiroirs (version avancée)')],
  },
  {
    term: 'Principe extrémal',
    termAr: 'المبدأ القصوي',
    definition: 'On considère un objet « extrême » (le plus grand, le plus petit, le plus long…) : il possède souvent une propriété qui débloque le problème.',
    example: 'Dans un ensemble fini de points non tous alignés, on prend la paire point–droite de distance minimale pour obtenir une contradiction (théorème de Sylvester-Gallai).',
    themes: [th('alpha', 'combinatoire', 'Principe extrémal'), th('elite', 'combinatoire', 'Principe extrémal et tiroirs (avancé)')],
  },
  {
    term: 'Double comptage',
    termAr: 'العد المزدوج',
    definition: 'On compte la même quantité de deux façons différentes : les deux résultats sont égaux, ce qui donne une égalité ou une contradiction.',
    example: 'Dans un groupe, la somme des nombres de poignées de main de chacun vaut le double du nombre de poignées de main : elle est donc paire.',
    themes: [th('alpha', 'combinatoire', 'Bijections et double comptage'), th('elite', 'combinatoire', 'Double comptage et bijections (avancé)')],
  },
  {
    term: 'Bijection',
    termAr: 'التقابل',
    definition: 'Une correspondance qui associe à chaque élément d’un ensemble exactement un élément d’un autre, et réciproquement : les deux ensembles ont alors le même nombre d’éléments.',
    example: 'Les parties d’un ensemble à $n$ éléments correspondent aux mots de $n$ lettres « oui / non » : il y en a $2^n$.',
    themes: [th('alpha', 'combinatoire', 'Bijections et double comptage'), th('elite', 'combinatoire', 'Double comptage et bijections (avancé)')],
  },
  {
    term: 'Parité',
    termAr: 'الزوجية',
    definition: 'Un entier est pair ($2k$) ou impair ($2k + 1$). La parité d’une somme ne dépend que du nombre de termes impairs.',
    example: '$1 + 2 + \\dots + 10 = 55$ est impair : en plaçant des signes $+$ ou $-$ devant ces nombres, on ne peut jamais obtenir $0$.',
    themes: [th('gamma', 'arithmetique', 'Parité : pair, impair'), th('gamma', 'combinatoire', 'Parité et coloriages de damiers')],
  },
  {
    term: 'Coloriage',
    termAr: 'التلوين',
    definition: 'On colorie les cases (ou les points) astucieusement pour faire apparaître un invariant ou un comptage impossible.',
    example: 'Un échiquier privé de deux coins opposés a 30 cases d’une couleur et 32 de l’autre ; chaque domino couvre une case de chaque couleur : pavage impossible.',
    themes: [th('gamma', 'combinatoire', 'Parité et coloriages de damiers'), th('beta', 'combinatoire', 'Coloriages et pavages')],
  },
  {
    term: 'Inégalité arithmético-géométrique (IAG)',
    termAr: 'متفاوتة الوسطين الحسابي والهندسي',
    definition: 'Pour des réels positifs, la moyenne arithmétique est au moins égale à la moyenne géométrique : $\\frac{a_1 + \\dots + a_n}{n} \\ge \\sqrt[n]{a_1 \\cdots a_n}$, avec égalité si et seulement si tous les $a_i$ sont égaux.',
    example: 'Pour $x > 0$ : $x + \\frac1x \\ge 2\\sqrt{x \\cdot \\frac1x} = 2$, avec égalité pour $x = 1$.',
    themes: [th('beta', 'algebre', 'Inégalités de base : $x^2\\ge 0$ et IAG à 2 variables'), th('alpha', 'algebre', 'Inégalité arithmético-géométrique (IAG)'), th('elite', 'algebre', 'Inégalités classiques : IAG, Cauchy-Schwarz, Titu')],
  },
  {
    term: 'Inégalité de Cauchy-Schwarz',
    termAr: 'متفاوتة كوشي-شفارتز',
    definition: 'Pour tous réels : $(a_1b_1 + \\dots + a_nb_n)^2 \\le (a_1^2 + \\dots + a_n^2)(b_1^2 + \\dots + b_n^2)$, avec égalité quand les deux suites sont proportionnelles.',
    example: 'Si $x + 2y + 3z = 14$, alors $14^2 \\le 14\\,(x^2 + y^2 + z^2)$, donc $x^2 + y^2 + z^2 \\ge 14$.',
    themes: [th('alpha', 'algebre', 'Inégalité de Cauchy-Schwarz'), th('elite', 'algebre', 'Inégalités classiques : IAG, Cauchy-Schwarz, Titu')],
  },
  {
    term: 'Inégalité du réordonnement',
    termAr: 'متفاوتة إعادة الترتيب',
    definition: 'Si $a_1 \\le \\dots \\le a_n$ et $b_1 \\le \\dots \\le b_n$, la somme $a_1b_{\\sigma(1)} + \\dots + a_nb_{\\sigma(n)}$ est la plus grande quand les $b$ sont rangés dans le même ordre que les $a$, la plus petite dans l’ordre inverse.',
    example: 'Pour $a, b, c$ réels : $a^2 + b^2 + c^2 \\ge ab + bc + ca$ (on compare $a\\cdot a + b \\cdot b + c \\cdot c$ à $a \\cdot b + b \\cdot c + c \\cdot a$).',
    themes: [th('elite', 'algebre', 'Réordonnement et Tchebychev')],
  },
  {
    term: 'Télescopage',
    termAr: 'المجموع التلسكوبي',
    definition: 'Quand chaque terme s’écrit comme une différence $u_{k+1} - u_k$, la somme se simplifie : seuls le premier et le dernier restent.',
    example: '$\\frac{1}{1\\cdot2} + \\frac{1}{2\\cdot3} + \\dots + \\frac{1}{99\\cdot100} = \\left(1 - \\frac12\\right) + \\dots + \\left(\\frac1{99} - \\frac1{100}\\right) = \\frac{99}{100}$.',
    themes: [th('beta', 'algebre', 'Sommes classiques et télescopage'), th('alpha', 'algebre', 'Sommes, produits et télescopage')],
  },
  {
    term: 'Congruence',
    termAr: 'الموافقة',
    definition: '$a \\equiv b \\pmod n$ signifie que $n$ divise $a - b$ (même reste dans la division par $n$). On peut additionner, multiplier et élever à une puissance des congruences.',
    example: '$10 \\equiv 1 \\pmod 9$, donc un nombre est congru à la somme de ses chiffres modulo $9$.',
    themes: [th('beta', 'arithmetique', 'Restes et congruences (introduction)'), th('alpha', 'arithmetique', 'Congruences et calcul modulaire')],
  },
  {
    term: 'Petit théorème de Fermat',
    termAr: 'مبرهنة فيرما الصغرى',
    definition: 'Si $p$ est premier et $p$ ne divise pas $a$, alors $a^{p-1} \\equiv 1 \\pmod p$. Pour tout entier $a$ : $a^p \\equiv a \\pmod p$.',
    example: '$3^6 \\equiv 1 \\pmod 7$, donc $3^{2026} = (3^6)^{337} \\times 3^4 \\equiv 81 \\equiv 4 \\pmod 7$.',
    themes: [th('alpha', 'arithmetique', 'Petit théorème de Fermat'), th('elite', 'arithmetique', 'Euler, Wilson et théorème chinois')],
  },
  {
    term: 'Théorème de Bézout',
    termAr: 'مبرهنة بيزو',
    definition: 'Les entiers $a$ et $b$ sont premiers entre eux si et seulement s’il existe des entiers $u$ et $v$ tels que $au + bv = 1$. Plus généralement, $au + bv$ décrit les multiples de $\\text{pgcd}(a, b)$.',
    example: '$3 \\times 5 - 2 \\times 7 = 1$ : $3$ est l’inverse de $5$ modulo $7$.',
    themes: [th('alpha', 'arithmetique', 'Bézout, Gauss et équations $ax+by=c$')],
  },
  {
    term: 'Chasse aux angles',
    termAr: 'تتبع الزوايا',
    definition: 'On calcule les angles de la figure de proche en proche (somme des angles, parallèles, triangles isocèles, angles inscrits) jusqu’à obtenir l’égalité voulue.',
    example: 'Dans un triangle $ABC$, les bissectrices de $\\widehat B$ et $\\widehat C$ se coupent en $I$ et $\\widehat{BIC} = 90^\\circ + \\frac{\\widehat A}{2}$.',
    themes: [th('beta', 'geometrie', 'Chasse aux angles'), th('alpha', 'geometrie', 'Chasse aux angles avancée, points cocycliques'), th('elite', 'geometrie', 'Cocyclicité et chasse aux angles (niveau IMO)')],
  },
  {
    term: 'Points cocycliques',
    termAr: 'النقط المتداورة',
    definition: 'Des points situés sur un même cercle. Quatre points $A, B, C, D$ (quadrilatère convexe) sont cocycliques si et seulement si $\\widehat A + \\widehat C = 180^\\circ$, ou si $[AB]$ est vu sous le même angle depuis $C$ et $D$.',
    example: 'Les pieds $E$, $F$ des hauteurs issues de $B$ et $C$ voient $[BC]$ sous un angle droit : $B, C, E, F$ sont sur le cercle de diamètre $[BC]$.',
    themes: [th('beta', 'geometrie', 'Angles inscrits et angles au centre'), th('alpha', 'geometrie', 'Chasse aux angles avancée, points cocycliques'), th('elite', 'geometrie', 'Cocyclicité et chasse aux angles (niveau IMO)')],
  },
  {
    term: 'Puissance d’un point',
    termAr: 'قوة نقطة بالنسبة لدائرة',
    definition: 'Pour un point $P$ et un cercle, le produit $PA \\cdot PB$ est le même pour toute droite passant par $P$ qui coupe le cercle en $A$ et $B$ ; il vaut $PT^2$ si $(PT)$ est tangente.',
    example: 'Si la tangente en $A$ au cercle circonscrit coupe $(BC)$ en $T$, alors $TA^2 = TB \\cdot TC$.',
    themes: [th('alpha', 'geometrie', 'Puissance d’un point'), th('elite', 'geometrie', 'Puissance d’un point et axe radical')],
  },
  {
    term: 'Homothétie',
    termAr: 'التحاكي',
    definition: 'La transformation de centre $O$ et de rapport $k$ qui envoie $M$ sur $M\'$ tel que $\\overrightarrow{OM\'} =k\\,\\overrightarrow{OM}$. Elle conserve les angles et multiplie les longueurs par $|k|$.',
    example: 'L’homothétie de centre le centre de gravité $G$ et de rapport $-\\frac12$ envoie le triangle $ABC$ sur le triangle de ses milieux.',
    themes: [th('alpha', 'geometrie', 'Similitudes et homothéties'), th('elite', 'geometrie', 'Homothéties et similitudes (avancé)')],
  },
];

/** Entrées par ordre alphabétique (français). */
export const GLOSSARY_ENTRIES = [...ENTRIES].sort((left, right) => left.term.localeCompare(right.term, 'fr'));

/** Ancre de l'entrée : /olympiades/glossaire#principe-des-tiroirs. */
export function glossaryAnchor(entry: Pick<GlossaryEntry, 'term'>) {
  return slugify(entry.term);
}

/** Thèmes publiés d'une entrée, dans l'ordre de l'entrée. */
export function glossaryThemes<T extends { levelId: string; domain: string; title: string }>(entry: GlossaryEntry, themes: T[]): T[] {
  return entry.themes
    .map((ref) => {
      const slug = olympiadThemeSlug({ title: ref.title });
      return themes.find((theme) => theme.levelId === ref.levelId && theme.domain === ref.domain && olympiadThemeSlug(theme) === slug);
    })
    .filter((theme): theme is T => Boolean(theme));
}

/** Recherche sans accents, dans le terme, le terme arabe et la définition. */
export function searchGlossary(query: string, entries = GLOSSARY_ENTRIES) {
  const needle = slugify(query).replace(/-/g, ' ').trim();
  if (!needle && !query.trim()) return entries;
  return entries.filter((entry) => {
    const haystack = slugify(`${entry.term} ${entry.definition}`).replace(/-/g, ' ');
    return (needle && haystack.includes(needle)) || entry.termAr.includes(query.trim());
  });
}
