// Contenu des 11 fiches méthode (LaTeX). Exemples choisis hors des séries d'exercices du site.
const r = String.raw;

export const fiches = [
// =====================================================================
{
  slug: 'gamma-parite', levelId: 'gamma', level: 'Gamma', classes: '1AC, 2AC', domain: 'Arithmétique',
  title: 'Parité : pair, impair', titleAr: 'الزوجية: زوجي وفردي',
  path: '/olympiades/gamma/arithmetique/parite-pair-impair',
  idea: r`Un entier est \textbf{pair} s'il s'écrit $2k$, \textbf{impair} s'il s'écrit $2k+1$ ($k$ entier). $0$ est pair, $-3$ est impair.
\begin{center}
\begin{tabular}{c|cc}
$+$ ou $-$ & pair & impair \\ \hline
pair & pair & impair \\
impair & impair & pair
\end{tabular}
\qquad
\begin{tabular}{c|cc}
$\times$ & pair & impair \\ \hline
pair & pair & pair \\
impair & pair & impair
\end{tabular}
\end{center}
\textbf{À retenir.} Une somme est impaire si et seulement si elle contient un nombre \emph{impair} de termes impairs. Un produit est impair si et seulement si \emph{tous} ses facteurs sont impairs.`,
  method: [
    r`\textbf{Ne garder que la parité} : remplacer chaque nombre par P (pair) ou I (impair), ou l'écrire $2k$ / $2k+1$.`,
    r`\textbf{Compter les impairs} dans une somme : leur nombre décide de tout.`,
    r`\textbf{Suivre la parité} d'une quantité quand on répète une opération (saut, coup de jeu, changement de signe) : souvent, elle ne change jamais, ou elle change à chaque fois.`,
    r`\textbf{Conclure} : si la situation voulue n'a pas la bonne parité, elle est \emph{impossible}.`,
  ],
  examples: [
    { title: 'Des signes $+$ et $-$', statement: r`Peut-on placer des signes $+$ ou $-$ dans $1 \;\square\; 2 \;\square\; 3 \;\square\; \cdots \;\square\; 10$ pour obtenir $0$ ?`,
      solution: r`Avec tous les signes $+$, on obtient $55$, impair. Remplacer $+x$ par $-x$ retire $2x$, un nombre pair : la parité du résultat ne change jamais. Le résultat est toujours impair : on ne peut pas obtenir $0$.` },
    { title: 'Cinq impairs', statement: r`Peut-on trouver cinq nombres impairs dont la somme vaut $30$ ?`,
      solution: r`Une somme de cinq impairs contient un nombre impair (cinq) de termes impairs : elle est impaire. Or $30$ est pair. C'est impossible.` },
    { title: 'Le jeton qui saute', statement: r`Un jeton est sur la case $0$ d'une ligne graduée. À chaque coup, il avance ou recule d'une case. Peut-il être revenu en $0$ après $7$ coups ?`,
      solution: r`À chaque coup, la parité de sa position change : après $1, 3, 5, 7$ coups, il est sur une case impaire. Après $7$ coups, il ne peut pas être en $0$, qui est pair.` },
  ],
  pitfalls: [
    r`$0$ est pair ; les entiers négatifs ont aussi une parité.`,
    r`« La somme est paire » ne veut pas dire « tous les termes sont pairs » : $3 + 5 = 8$.`,
    r`Pour dire « c'est possible », il faut \emph{donner un exemple} ; la parité sert surtout à prouver qu'une chose est \emph{impossible}.`,
  ],
  signals: [r`« Peut-on obtenir… ? », « est-il possible que… ? »`, r`des signes $\pm$ à placer, des sauts, des allers-retours`, r`un nombre impair de personnes, d'objets ou de coups`],
},
// =====================================================================
{
  slug: 'gamma-principe-des-tiroirs-decouverte', levelId: 'gamma', level: 'Gamma', classes: '1AC, 2AC', domain: 'Combinatoire',
  title: 'Principe des tiroirs (découverte)', titleAr: 'مبدأ الأدراج (اكتشاف)',
  path: '/olympiades/gamma/combinatoire/principe-des-tiroirs-decouverte',
  idea: r`\textbf{Principe des tiroirs.} Si l'on range $n+1$ objets dans $n$ tiroirs, alors un tiroir contient \textbf{au moins deux} objets.

\textbf{Version « au moins $k+1$ ».} Si l'on range plus de $k \times n$ objets dans $n$ tiroirs, un tiroir contient au moins $k+1$ objets.

\emph{Pourquoi ?} Si chaque tiroir contenait au plus $k$ objets, il y en aurait au plus $k \times n$ en tout.`,
  method: [
    r`\textbf{Les objets} : ce dont on cherche « deux pareils » (des élèves, des nombres, des chaussettes…).`,
    r`\textbf{Les tiroirs} : les « cases » possibles (les mois, les couleurs, les chiffres des unités…). Deux objets dans le même tiroir doivent donner la conclusion.`,
    r`\textbf{Compter} : plus d'objets que de tiroirs (ou plus de $k \times n$).`,
    r`\textbf{Rédiger} : « Il y a … objets et … tiroirs ; comme … $>$ …, deux objets sont dans le même tiroir, donc … ».`,
  ],
  examples: [
    { title: 'Quatre le même mois', statement: r`Montrer que dans un collège de $40$ élèves, au moins $4$ élèves sont nés le même mois.`,
      solution: r`Objets : $40$ élèves ; tiroirs : $12$ mois. Si chaque mois avait au plus $3$ élèves, il y en aurait au plus $3 \times 12 = 36 < 40$. Donc un mois en contient au moins $4$.` },
    { title: 'Le même chiffre des unités', statement: r`Montrer que parmi $11$ nombres entiers, deux ont le même chiffre des unités.`,
      solution: r`Tiroirs : les $10$ chiffres $0, 1, \dots, 9$. Onze nombres, dix chiffres : deux nombres ont le même chiffre des unités (et leur différence se termine par $0$).` },
    { title: 'Le pire des cas', statement: r`Un sac contient des billes rouges, vertes et bleues. Combien faut-il en tirer, sans regarder, pour être sûr d'en avoir deux de la même couleur ?`,
      solution: r`Avec $4$ billes (4 objets, 3 couleurs), c'est sûr. Avec $3$, ce n'est pas sûr : on peut tirer une bille de chaque couleur. La réponse est $4$.` },
  ],
  pitfalls: [
    r`Le principe dit qu'un tiroir contient deux objets, mais pas \emph{lequel}.`,
    r`Pour un « nombre minimum », il faut deux choses : montrer que c'est sûr à partir de ce nombre, et donner un exemple où cela rate juste en dessous.`,
    r`Chaque objet doit pouvoir entrer dans un tiroir : les tiroirs doivent couvrir tous les cas.`,
  ],
  signals: [r`« Montrer qu'il existe deux… », « au moins »`, r`un nombre d'objets juste un peu plus grand qu'un nombre de cas`, r`« combien faut-il en prendre pour être sûr… »`],
},
// =====================================================================
{
  slug: 'gamma-somme-des-angles', levelId: 'gamma', level: 'Gamma', classes: '1AC, 2AC', domain: 'Géométrie',
  title: 'Somme des angles d’un triangle et d’un polygone', titleAr: 'مجموع زوايا مثلث ومضلع',
  path: '/olympiades/gamma/geometrie/somme-des-angles-d-un-triangle-et-d-un-polygone',
  idea: r`\begin{itemize}[nosep]
\item Dans un \textbf{triangle}, la somme des angles vaut $180^\circ$.
\item Dans un \textbf{quadrilatère} convexe, elle vaut $360^\circ$ (deux triangles).
\item Dans un \textbf{polygone convexe à $n$ côtés}, elle vaut $(n-2) \times 180^\circ$ ; s'il est \textbf{régulier}, chaque angle mesure $\dfrac{(n-2) \times 180^\circ}{n}$.
\item L'\textbf{angle extérieur} d'un triangle est égal à la somme des deux angles intérieurs qui ne lui sont pas adjacents.
\end{itemize}`,
  method: [
    r`\textbf{Faire une grande figure} et y reporter tous les angles connus. Ne jamais mesurer sur la figure.`,
    r`\textbf{Nommer l'angle cherché} $x$ et exprimer les autres en fonction de $x$.`,
    r`\textbf{Utiliser les outils} : somme des angles d'un triangle ou d'un polygone, angles à la base d'un triangle isocèle, angle plat ($180^\circ$), tour complet ($360^\circ$), angles opposés par le sommet.`,
    r`\textbf{Résoudre l'équation} obtenue et vérifier que les angles trouvés sont positifs et cohérents.`,
  ],
  examples: [
    { title: 'Triangle isocèle', statement: r`Un triangle est isocèle et son angle au sommet mesure $40^\circ$. Calculer ses angles à la base.`,
      solution: r`Les deux angles à la base sont égaux : $2x + 40 = 180$, donc $x = 70^\circ$.` },
    { title: 'Angles en progression', statement: r`Les angles d'un triangle mesurent $x$, $2x$ et $3x$. Calculer $x$.`,
      solution: r`$x + 2x + 3x = 180$, donc $6x = 180$ et $x = 30^\circ$ : les angles mesurent $30^\circ$, $60^\circ$ et $90^\circ$ (triangle rectangle).` },
    { title: 'Hexagone régulier', statement: r`Combien mesure chaque angle d'un hexagone régulier ?`,
      solution: r`Somme : $(6 - 2) \times 180^\circ = 720^\circ$, partagée en $6$ angles égaux : $720 \div 6 = 120^\circ$.` },
  ],
  pitfalls: [
    r`La formule $(n-2) \times 180^\circ$ vaut pour un polygone \emph{convexe} ; compter les côtés avec soin.`,
    r`Ne pas confondre angle intérieur et angle extérieur (ils sont supplémentaires : leur somme vaut $180^\circ$).`,
    r`Un résultat négatif ou supérieur à $180^\circ$ pour un angle de triangle signale une erreur.`,
  ],
  signals: [r`un polygone régulier, un triangle isocèle ou équilatéral`, r`des angles donnés « en fonction de $x$ »`, r`plusieurs triangles qui se partagent un sommet ou un côté`],
},
// =====================================================================
{
  slug: 'beta-principe-des-tiroirs', levelId: 'beta', level: 'Bêta', classes: '3AC, TC', domain: 'Combinatoire',
  title: 'Principe des tiroirs', titleAr: 'مبدأ الأدراج',
  path: '/olympiades/beta/combinatoire/principe-des-tiroirs',
  idea: r`\textbf{Forme simple.} Si l'on range $n+1$ objets dans $n$ tiroirs, un tiroir contient au moins deux objets.

\textbf{Forme générale.} Si l'on range $N$ objets dans $n$ tiroirs, un tiroir contient au moins $\left\lceil \dfrac{N}{n} \right\rceil$ objets ($\lceil x \rceil$ : le plus petit entier $\ge x$). De façon équivalente : si $N > k\,n$, un tiroir contient au moins $k+1$ objets.

\emph{Preuve.} Si chaque tiroir contenait au plus $k$ objets, il y en aurait au plus $k\,n < N$.`,
  method: [
    r`\textbf{Repérer les objets} dont on veut trouver « deux pareils » (entiers, points, personnes…).`,
    r`\textbf{Fabriquer les tiroirs} : c'est l'idée clé. Tiroirs fréquents : les \emph{restes} modulo $m$ ; des \emph{paires} de somme fixée ou d'éléments consécutifs ; des \emph{morceaux} d'une figure ; les couleurs, les parités des coordonnées.`,
    r`\textbf{Compter} : plus d'objets que de tiroirs (ou plus de $k\,n$).`,
    r`\textbf{Rédiger} : « $N$ objets, $n$ tiroirs, $N > n$ ; deux objets sont dans le même tiroir, c'est-à-dire … ; donc … ».`,
  ],
  examples: [
    { title: 'Mois de naissance', statement: r`Dans une classe de $30$ élèves, montrer qu'au moins $3$ élèves sont nés le même mois.`,
      solution: r`Objets : $30$ élèves ; tiroirs : $12$ mois. $30 > 2 \times 12$, donc un mois contient au moins $3$ élèves ($\lceil 30/12 \rceil = 3$).` },
    { title: 'Points dans un carré', statement: r`On place $5$ points dans un carré de côté $2$. Montrer que deux d'entre eux sont à une distance au plus $\sqrt2$.`,
      solution: r`On découpe le carré en $4$ carrés de côté $1$ (les tiroirs) : deux des $5$ points sont dans le même petit carré, dont la plus grande dimension est la diagonale $\sqrt2$.` },
    { title: 'Paires de somme 11', statement: r`On choisit $6$ nombres distincts dans $\{1, 2, \dots, 10\}$. Montrer que deux ont pour somme $11$. Est-ce encore vrai avec $5$ nombres ?`,
      solution: r`Tiroirs : $\{1,10\}, \{2,9\}, \{3,8\}, \{4,7\}, \{5,6\}$. Six nombres, cinq paires : deux nombres choisis forment une paire, de somme $11$. Avec $5$ nombres, $\{1,2,3,4,5\}$ ne convient pas : $6$ est le minimum.` },
  ],
  pitfalls: [
    r`Le principe prouve l'\emph{existence}, sans dire quel tiroir ni quels objets.`,
    r`Les tiroirs doivent couvrir \emph{tous} les cas (un point sur un bord commun : le placer dans l'un des deux morceaux).`,
    r`Pour un minimum : preuve avec $N$ objets \emph{et} contre-exemple avec $N-1$ (le « pire des cas »).`,
    r`Arrondir au-dessus : $\lceil 20/6 \rceil = 4$, pas $3$.`,
  ],
  signals: [r`« Montrer qu'il existe deux… », « au moins »`, r`une différence divisible par $m$ (penser aux restes modulo $m$)`, r`des points dans une figure et une distance à majorer`],
},
// =====================================================================
{
  slug: 'beta-restes-et-congruences', levelId: 'beta', level: 'Bêta', classes: '3AC, TC', domain: 'Arithmétique',
  title: 'Restes et congruences (introduction)', titleAr: 'البواقي والموافقات (مدخل)',
  path: '/olympiades/beta/arithmetique/restes-et-congruences-introduction',
  idea: r`\textbf{Division euclidienne.} Pour $a$ entier et $n \ge 1$ : $a = nq + r$ avec $0 \le r < n$ ($r$ est le \emph{reste}).

\textbf{Congruence.} $a \equiv b \pmod n$ signifie que $n$ divise $a - b$ : $a$ et $b$ ont le même reste.

\textbf{Calcul.} Si $a \equiv a'$ et $b \equiv b' \pmod n$, alors $a + b \equiv a' + b'$, $ab \equiv a'b'$ et $a^k \equiv a'^k \pmod n$. On peut donc remplacer chaque nombre par son reste (ou par $-1$, $-2$… quand c'est plus simple).`,
  method: [
    r`\textbf{Choisir le module} : chiffre des unités $\to 10$ ; divisibilité par $n \to n$ ; carrés $\to 3, 4, 8$.`,
    r`\textbf{Réduire} : remplacer chaque nombre par son reste, ou par un petit négatif ($9 \equiv -1 \pmod{10}$).`,
    r`\textbf{Puissances} : calculer les premières puissances jusqu'à trouver $1$ (ou $-1$) ; le cycle se répète.`,
    r`\textbf{Preuve « pour tout $n$ »} : étudier les $n$ cas $0, 1, \dots, n-1$ dans un tableau.`,
  ],
  examples: [
    { title: 'Chiffre des unités', statement: r`Quel est le chiffre des unités de $3^{2026}$ ?`,
      solution: r`Les chiffres des unités de $3^1, 3^2, 3^3, 3^4$ sont $3, 9, 7, 1$, puis le cycle recommence (période $4$). $2026 = 4 \times 506 + 2$, donc $3^{2026}$ se termine comme $3^2$ : par $9$.` },
    { title: 'Utiliser $-1$', statement: r`Quel est le reste de $5^{100}$ dans la division par $6$ ?`,
      solution: r`$5 \equiv -1 \pmod 6$, donc $5^{100} \equiv (-1)^{100} = 1$. Le reste est $1$.` },
    { title: 'Carrés modulo 3', statement: r`Montrer qu'un carré parfait n'a jamais pour reste $2$ dans la division par $3$.`,
      solution: r`Si $n \equiv 0$, $n^2 \equiv 0$ ; si $n \equiv 1$, $n^2 \equiv 1$ ; si $n \equiv 2$, $n^2 \equiv 4 \equiv 1 \pmod 3$. Les restes possibles sont $0$ et $1$.` },
  ],
  pitfalls: [
    r`Un reste est toujours entre $0$ et $n-1$ : le reste de $-7$ par $3$ est $2$ (car $-7 = 3 \times (-3) + 2$).`,
    r`On ne « simplifie » pas une congruence par un nombre comme une égalité : $2 \times 3 \equiv 2 \times 0 \pmod 6$ mais $3 \not\equiv 0$.`,
    r`Pour un cycle, bien repérer la position : reste $0$ de l'exposant $\to$ \emph{dernier} terme du cycle.`,
  ],
  signals: [r`de très grands exposants, « chiffre des unités »`, r`« montrer que … est divisible par … pour tout $n$ »`, r`une équation en entiers qui semble impossible`],
},
// =====================================================================
{
  slug: 'beta-chasse-aux-angles', levelId: 'beta', level: 'Bêta', classes: '3AC, TC', domain: 'Géométrie',
  title: 'Chasse aux angles', titleAr: 'تتبع الزوايا',
  path: '/olympiades/beta/geometrie/chasse-aux-angles',
  idea: r`On calcule les angles de la figure de proche en proche, avec une boîte à outils réduite :
\begin{itemize}[nosep]
\item \textbf{parallèles} : angles alternes-internes et correspondants égaux ;
\item \textbf{triangle} : somme $180^\circ$ ; angle extérieur $=$ somme des deux autres ;
\item \textbf{triangle isocèle} : deux côtés égaux $\iff$ deux angles égaux ;
\item \textbf{cercle} : angle inscrit $=$ moitié de l'angle au centre ; angle droit $\iff$ point sur le cercle de diamètre le côté opposé.
\end{itemize}`,
  method: [
    r`\textbf{Figure grande et juste} (règle, compas), pour voir les égalités sans les mesurer.`,
    r`\textbf{Nommer les angles} du triangle ($\widehat A$, $\widehat B$, $\widehat C$) ou un angle inconnu $x$, et exprimer tous les autres en fonction d'eux.`,
    r`\textbf{Chercher les triangles isocèles} : des longueurs égales donnent des angles égaux, et réciproquement.`,
    r`\textbf{Conclure} : deux angles égaux donnent un triangle isocèle, des droites parallèles, ou des points alignés (angle plat).`,
  ],
  examples: [
    { title: 'Pentagone régulier', statement: r`$ABCDE$ est un pentagone régulier. Calculer $\widehat{CAD}$.`,
      solution: r`Chaque angle vaut $\frac{3 \times 180^\circ}{5} = 108^\circ$. Le triangle $ABC$ est isocèle en $B$ : $\widehat{BAC} = \frac{180 - 108}{2} = 36^\circ$ ; de même $\widehat{EAD} = 36^\circ$. Donc $\widehat{CAD} = 108 - 36 - 36 = 36^\circ$.` },
    { title: 'Médiane d’un triangle rectangle', statement: r`$ABC$ est rectangle en $A$ et $M$ est le milieu de $[BC]$. Montrer que $\widehat{MAB} = \widehat{B}$.`,
      solution: r`$A$ est sur le cercle de diamètre $[BC]$, de centre $M$ : $MA = MB$. Le triangle $MAB$ est isocèle en $M$, donc $\widehat{MAB} = \widehat{MBA} = \widehat B$.` },
  ],
  pitfalls: [
    r`Ne jamais lire un angle ou une égalité sur la figure : tout se justifie.`,
    r`Préciser la position des points (entre, du même côté) avant d'additionner ou de soustraire des angles.`,
    r`« Isocèle » se conclut avec deux angles égaux \emph{du même triangle}.`,
  ],
  signals: [r`des triangles isocèles ou des longueurs égales`, r`des parallèles, des bissectrices, des hauteurs`, r`montrer qu'un triangle est isocèle ou que deux droites sont parallèles`],
},
// =====================================================================
{
  slug: 'alpha-inegalite-arithmetico-geometrique', levelId: 'alpha', level: 'Alpha', classes: '1BAC, 2BAC', domain: 'Algèbre',
  title: 'Inégalité arithmético-géométrique (IAG)', titleAr: 'متفاوتة الوسطين الحسابي والهندسي',
  path: '/olympiades/alpha/algebre/inegalite-arithmetico-geometrique-iag',
  idea: r`Pour des réels \textbf{positifs} $a_1, \dots, a_n$ :
\[ \frac{a_1 + a_2 + \cdots + a_n}{n} \ \ge\ \sqrt[n]{a_1 a_2 \cdots a_n}, \]
avec égalité si et seulement si $a_1 = a_2 = \cdots = a_n$.

\textbf{Cas utiles.} $a + b \ge 2\sqrt{ab}$ ; $\ a^2 + b^2 \ge 2ab$ ; $\ x + \dfrac1x \ge 2$ pour $x > 0$ ; $\ a + b + c \ge 3\sqrt[3]{abc}$.`,
  method: [
    r`\textbf{Repérer ce qui est fixé} : un produit constant donne une somme minimale ; une somme constante donne un produit maximal.`,
    r`\textbf{Découper les termes} pour que le produit se simplifie : par exemple $x^2 + \dfrac{16}{x} = x^2 + \dfrac8x + \dfrac8x$.`,
    r`\textbf{Appliquer l'IAG} à tout le paquet, ou terme à terme puis additionner.`,
    r`\textbf{Cas d'égalité} : pour un minimum ou un maximum, vérifier qu'il est \emph{atteint} (tous les termes égaux possible).`,
  ],
  examples: [
    { title: 'Une somme minimale', statement: r`Montrer que pour $x > 0$, $x + \dfrac4x \ge 4$. Quand y a-t-il égalité ?`,
      solution: r`IAG : $x + \frac4x \ge 2\sqrt{x \cdot \frac4x} = 4$, avec égalité pour $x = \frac4x$, soit $x = 2$.` },
    { title: 'Le rectangle de périmètre minimal', statement: r`Parmi les rectangles d'aire $36$, lequel a le plus petit périmètre ?`,
      solution: r`Côtés $a, b > 0$ avec $ab = 36$ : $2(a + b) \ge 4\sqrt{ab} = 24$, avec égalité pour $a = b = 6$. C'est le carré de côté $6$.` },
    { title: 'Découper pour simplifier', statement: r`Trouver le minimum de $f(x) = x^2 + \dfrac{16}{x}$ pour $x > 0$.`,
      solution: r`$x^2 + \frac8x + \frac8x \ge 3\sqrt[3]{x^2 \cdot \frac8x \cdot \frac8x} = 3\sqrt[3]{64} = 12$, avec égalité pour $x^2 = \frac8x$, soit $x = 2$ ; et $f(2) = 4 + 8 = 12$. Le minimum vaut $12$.` },
  ],
  pitfalls: [
    r`L'IAG exige des nombres \emph{positifs}.`,
    r`Une minoration qui dépend de $x$ (comme $f(x) \ge 2\sqrt x$) n'est pas un minimum.`,
    r`Le cas d'égalité doit être réalisable ; sinon la borne n'est pas atteinte et il faut découper autrement.`,
  ],
  signals: [r`un produit fixé ($abc = 1$) ou une somme fixée`, r`des termes inverses l'un de l'autre ($x$ et $\frac1x$)`, r`un minimum ou un maximum à trouver sans étude de fonction`],
},
// =====================================================================
{
  slug: 'alpha-congruences-et-calcul-modulaire', levelId: 'alpha', level: 'Alpha', classes: '1BAC, 2BAC', domain: 'Arithmétique',
  title: 'Congruences et calcul modulaire', titleAr: 'الموافقات والحساب بترديد',
  path: '/olympiades/alpha/arithmetique/congruences-et-calcul-modulaire',
  idea: r`$a \equiv b \pmod n \iff n \mid a - b$. On additionne, multiplie et élève à une puissance des congruences.

\textbf{Inverse.} $a$ a un inverse modulo $n$ (un $u$ avec $au \equiv 1$) si et seulement si $\mathrm{pgcd}(a, n) = 1$ (Bézout). On peut alors « diviser » par $a$.

\textbf{Petit théorème de Fermat.} Si $p$ est premier et ne divise pas $a$ : $a^{p-1} \equiv 1 \pmod p$.`,
  method: [
    r`\textbf{Réduire la base} : remplacer le nombre par son reste (ou par un petit négatif).`,
    r`\textbf{Réduire l'exposant} : trouver une puissance égale à $1$ (période, ou Fermat) et réduire l'exposant \emph{modulo cette période}.`,
    r`\textbf{Résoudre $ax \equiv b$} : multiplier par l'inverse de $a$ (trouvé par essais ou par Bézout).`,
    r`\textbf{Raisonner par cas} : dresser le tableau des valeurs modulo $n$ (carrés, cubes…) pour montrer qu'une équation est impossible.`,
  ],
  examples: [
    { title: 'Une grande puissance', statement: r`Reste de $3^{100}$ dans la division par $7$ ?`,
      solution: r`Fermat : $3^6 \equiv 1 \pmod 7$. $100 = 6 \times 16 + 4$, donc $3^{100} \equiv 3^4 = 81 \equiv 4 \pmod 7$. Le reste est $4$.` },
    { title: 'Une équation linéaire', statement: r`Résoudre $4x \equiv 3 \pmod 7$.`,
      solution: r`$4 \times 2 = 8 \equiv 1$ : l'inverse de $4$ est $2$. En multipliant par $2$ : $x \equiv 6 \pmod 7$. Vérification : $4 \times 6 = 24 \equiv 3$.` },
    { title: 'Une équation impossible', statement: r`Montrer que $x^2 \equiv -1 \pmod 7$ n'a pas de solution.`,
      solution: r`Les carrés modulo $7$ sont $0, 1, 4, 2$ (pour $x \equiv 0, \pm1, \pm2, \pm3$). Or $-1 \equiv 6$ n'en fait pas partie.` },
  ],
  pitfalls: [
    r`On ne divise par $a$ que si $a$ est premier avec le module ; sinon, on divise aussi le module.`,
    r`L'exposant se réduit modulo la \emph{période} (par exemple $p - 1$), pas modulo $p$.`,
    r`Donner les solutions sous la forme « $x \equiv \dots \pmod n$ », et toutes : modulo $10$, $6x \equiv 4$ a deux solutions.`,
  ],
  signals: [r`de grandes puissances, des restes à calculer`, r`une équation diophantienne à prouver impossible`, r`« pour tout entier $n$, … est divisible par … »`],
},
// =====================================================================
{
  slug: 'alpha-invariants-et-monovariants', levelId: 'alpha', level: 'Alpha', classes: '1BAC, 2BAC', domain: 'Combinatoire',
  title: 'Invariants et monovariants', titleAr: 'اللامتغيرات والمتغيرات الرتيبة',
  path: '/olympiades/alpha/combinatoire/invariants-et-monovariants',
  idea: r`\textbf{Invariant} : une quantité qui ne change pas quand on applique les opérations permises (somme, parité, reste modulo $k$, produit, somme des carrés, coloriage…). Si elle n'a pas la même valeur au départ et à l'arrivée voulue, l'arrivée est \emph{impossible}.

\textbf{Monovariant} : une quantité qui varie toujours dans le même sens. Une quantité \emph{entière}, positive, qui diminue strictement à chaque étape ne peut pas diminuer indéfiniment : le processus \emph{s'arrête}.`,
  method: [
    r`\textbf{Jouer quelques coups} à la main pour sentir ce qui se passe.`,
    r`\textbf{Chercher ce qui ne bouge pas} : tester la somme, la parité, le reste modulo $2, 3, \dots$, le produit, la somme des carrés.`,
    r`\textbf{Prouver l'invariance} pour \emph{chaque} type de coup, puis comparer départ et arrivée.`,
    r`\textbf{Pour l'arrêt} : trouver une quantité entière positive qui diminue strictement (ou un nombre fini d'états et une quantité qui augmente strictement).`,
  ],
  examples: [
    { title: 'Le dernier nombre', statement: r`On écrit $1, 2, \dots, 20$. Un coup : effacer deux nombres $a$ et $b$ et écrire $a + b - 1$. Quel est le dernier nombre ?`,
      solution: r`Soit $S$ la somme et $m$ le nombre de nombres. Un coup remplace $S$ par $S - 1$ et $m$ par $m - 1$ : $S - m$ est invariant. Au départ $210 - 20 = 190$ ; à la fin $x - 1 = 190$, donc $x = 191$.` },
    { title: 'L’algorithme s’arrête', statement: r`On part de deux entiers $a, b \ge 1$. Tant qu'ils sont différents, on remplace le plus grand par leur différence. Montrer que le processus s'arrête, et sur quoi.`,
      solution: r`\emph{Monovariant} : la somme reste un entier positif et diminue strictement à chaque coup, donc le processus s'arrête, sur deux nombres égaux $(d, d)$. \emph{Invariant} : $\mathrm{pgcd}(a, b) = \mathrm{pgcd}(a - b, b)$, donc $d = \mathrm{pgcd}(a, b)$.` },
  ],
  pitfalls: [
    r`Un invariant prouve qu'une chose est impossible ; pour montrer qu'elle est possible, il faut une construction.`,
    r`Vérifier l'invariance pour \emph{tous} les coups permis, pas seulement pour un exemple.`,
    r`Une quantité qui diminue sans être entière (comme $\frac1n$) peut diminuer indéfiniment : il faut des valeurs entières ou en nombre fini.`,
  ],
  signals: [r`« peut-on atteindre… ? », « peut-on obtenir… ? »`, r`une opération répétée sur un tableau, des jetons, des pièces`, r`« montrer que le processus s'arrête »`],
},
// =====================================================================
{
  slug: 'elite-inegalites-classiques', levelId: 'elite', level: 'Élite', classes: 'PAMO, AMO, OFM, IMO', domain: 'Algèbre',
  title: 'Inégalités classiques : IAG, Cauchy-Schwarz, Titu', titleAr: 'المتفاوتات الكلاسيكية',
  path: '/olympiades/elite/algebre/inegalites-classiques-iag-cauchy-schwarz-titu',
  idea: r`\begin{itemize}[nosep]
\item \textbf{IAG} : $\dfrac{a_1 + \cdots + a_n}{n} \ge \sqrt[n]{a_1 \cdots a_n}$ pour $a_i \ge 0$.
\item \textbf{Cauchy-Schwarz} : $\left(\sum a_i b_i\right)^2 \le \left(\sum a_i^2\right)\left(\sum b_i^2\right)$, égalité si les suites sont proportionnelles.
\item \textbf{Titu (Engel)} : $\dfrac{x_1^2}{y_1} + \cdots + \dfrac{x_n^2}{y_n} \ge \dfrac{(x_1 + \cdots + x_n)^2}{y_1 + \cdots + y_n}$ pour $y_i > 0$.
\item \textbf{Base} : $a^2 + b^2 + c^2 \ge ab + bc + ca$, donc $(a + b + c)^2 \ge 3(ab + bc + ca)$.
\end{itemize}`,
  method: [
    r`\textbf{Deviner le cas d'égalité} (souvent $a = b = c$) : chaque étape doit le respecter.`,
    r`\textbf{Homogénéiser ou normaliser} : utiliser la contrainte ($a + b + c = 3$, $abc = 1$) pour rendre tous les termes de même degré.`,
    r`\textbf{Choisir l'outil} : des fractions $\frac{\text{carré}}{\cdot}$ $\to$ Titu (au besoin, écrire $\frac ab = \frac{a^2}{ab}$) ; un produit fixé $\to$ IAG ; des sommes de produits $\to$ Cauchy-Schwarz.`,
    r`\textbf{Compléter un terme} pour l'IAG : par exemple $\dfrac{a^3}{b^2} + b + b \ge 3a$ (tangente au cas d'égalité).`,
  ],
  examples: [
    { title: 'Titu après multiplication', statement: r`Montrer que pour $x, y, z > 0$ : $\dfrac{x}{y + 2z} + \dfrac{y}{z + 2x} + \dfrac{z}{x + 2y} \ge 1$.`,
      solution: r`On écrit $\frac{x}{y + 2z} = \frac{x^2}{xy + 2xz}$. Par Titu, la somme est $\ge \frac{(x + y + z)^2}{3(xy + yz + zx)} \ge 1$, car $(x + y + z)^2 \ge 3(xy + yz + zx)$. Égalité pour $x = y = z$.` },
    { title: 'Utiliser la contrainte', statement: r`Pour $a, b > 0$ avec $a + b = 1$, montrer que $\left(1 + \dfrac1a\right)\left(1 + \dfrac1b\right) \ge 9$.`,
      solution: r`En développant : $1 + \frac{a + b}{ab} + \frac{1}{ab} = 1 + \frac{2}{ab}$. Par l'IAG, $ab \le \left(\frac{a + b}{2}\right)^2 = \frac14$, donc l'expression est $\ge 1 + 8 = 9$. Égalité pour $a = b = \frac12$.` },
  ],
  pitfalls: [
    r`Titu et l'IAG demandent des dénominateurs ou des nombres \emph{positifs}.`,
    r`Deux étapes dont les cas d'égalité sont différents donnent une borne qui n'est pas atteinte (et souvent fausse pour conclure).`,
    r`Ne pas « remonter » une inégalité dans le mauvais sens : partir de ce qu'on sait vers ce qu'on veut.`,
  ],
  signals: [r`des sommes cycliques de fractions`, r`une contrainte symétrique ($a + b + c = 1$, $abc = 1$)`, r`un cas d'égalité évident pour $a = b = c$`],
},
// =====================================================================
{
  slug: 'elite-cocyclicite-et-chasse-aux-angles', levelId: 'elite', level: 'Élite', classes: 'PAMO, AMO, OFM, IMO', domain: 'Géométrie',
  title: 'Cocyclicité et chasse aux angles (niveau IMO)', titleAr: 'التداور وتتبع الزوايا',
  path: '/olympiades/elite/geometrie/cocyclicite-et-chasse-aux-angles-niveau-imo',
  idea: r`Quatre points $A, B, C, D$ sont \textbf{cocycliques} (sur un même cercle) si et seulement si :
\begin{itemize}[nosep]
\item $ABCD$ convexe et $\widehat A + \widehat C = 180^\circ$ (angles opposés supplémentaires) ;
\item ou $[AB]$ est vu sous le même angle depuis $C$ et $D$, situés du même côté de $(AB)$ ;
\item ou (puissance d'un point) $(AB)$ et $(CD)$ se coupent en $P$ avec $PA \cdot PB = PC \cdot PD$.
\end{itemize}
\textbf{Angle tangente-corde} : l'angle entre une tangente et une corde est égal à l'angle inscrit qui intercepte cette corde.`,
  method: [
    r`\textbf{Figure exacte} (au compas, éventuellement avec un logiciel) pour conjecturer les cercles cachés.`,
    r`\textbf{Repérer les cercles « gratuits »} : deux angles droits sur un même segment donnent un cercle de diamètre ce segment (pieds des hauteurs).`,
    r`\textbf{Chasser les angles} avec les angles inscrits, en passant d'un cercle à l'autre par les points communs.`,
    r`\textbf{Conclure par un critère}, après avoir précisé la configuration (positions des points) ; les angles orientés modulo $180^\circ$ évitent les cas de figure.`,
  ],
  examples: [
    { title: 'Deux tangentes', statement: r`Deux cercles se coupent en $P$ et $Q$. Une droite passant par $P$ recoupe le premier cercle en $A$ et le second en $B$ ($P$ entre $A$ et $B$). Les tangentes en $A$ et en $B$ se coupent en $T$. Montrer que $A, T, B, Q$ sont cocycliques (cas où $T$ et $Q$ sont de part et d'autre de $(AB)$).`,
      solution: r`Angle tangente-corde : $\widehat{TAP} = \widehat{AQP}$ dans le premier cercle et $\widehat{TBP} = \widehat{BQP}$ dans le second. Dans le triangle $TAB$ : $\widehat{ATB} = 180^\circ - \widehat{TAB} - \widehat{TBA} = 180^\circ - (\widehat{AQP} + \widehat{PQB}) = 180^\circ - \widehat{AQB}$. Les angles opposés $\widehat{ATB}$ et $\widehat{AQB}$ sont supplémentaires : $ATBQ$ est inscriptible.` },
  ],
  configurations: [
    r`pieds des hauteurs : $B, C, E, F$ sur le cercle de diamètre $[BC]$ et $\widehat{AEF} = \widehat{ABC}$ ;`,
    r`le symétrique de l'orthocentre par rapport à un côté est sur le cercle circonscrit ;`,
    r`lemme du pôle sud : la bissectrice $(AI)$ recoupe le cercle circonscrit en $M$ avec $MB = MC = MI$ ;`,
    r`point de Miquel ; droite de Simson.`,
  ],
  pitfalls: [
    r`Les critères dépendent de la configuration : préciser « du même côté », « entre », ou travailler en angles orientés.`,
    r`Ne pas utiliser la cocyclicité que l'on cherche à démontrer.`,
    r`Une figure fausse suggère des égalités fausses : la construire au compas.`,
  ],
  signals: [r`des angles droits, des pieds de hauteurs, des tangentes`, r`montrer que des points sont alignés ou que des droites sont concourantes`, r`deux cercles qui se coupent`],
},
// =====================================================================
{
  slug: 'gamma-calcul-astucieux-et-priorites-operatoires', levelId: 'gamma', level: 'Gamma', classes: '1AC, 2AC', domain: 'Algèbre',
  title: 'Calcul astucieux et priorités opératoires', titleAr: 'الحساب الذكي وأولويات العمليات',
  path: '/olympiades/gamma/algebre/calcul-astucieux-et-priorites-operatoires',
  idea: r`\textbf{Priorités.} On calcule d'abord les parenthèses, puis les puissances, puis les multiplications et divisions (de gauche à droite), enfin les additions et soustractions (de gauche à droite).

\textbf{Outils du calcul astucieux.}
\begin{itemize}[nosep]
\item on peut changer l'ordre et regrouper les termes d'une somme, les facteurs d'un produit : $25 \times 4 = 100$, $125 \times 8 = 1000$ ;
\item distributivité, dans les deux sens : $k \times (a + b) = k \times a + k \times b$ ;
\item somme de Gauss : $1 + 2 + \cdots + n = \dfrac{n(n+1)}{2}$.
\end{itemize}`,
  method: [
    r`\textbf{Observer avant de calculer} : nombres proches de $10$, $100$, $1000$ ; facteur commun ; termes qui se compensent.`,
    r`\textbf{Regrouper} les termes ou les facteurs qui « tombent juste » ($25$ et $4$, $48$ et $52$…).`,
    r`\textbf{Décomposer} un nombre : $99 = 100 - 1$, $101 = 100 + 1$, puis distribuer.`,
    r`\textbf{Nommer} un grand nombre par une lettre ($a = 2025$) quand plusieurs nombres voisins apparaissent, puis simplifier.`,
  ],
  examples: [
    { title: 'Regrouper', statement: r`Calculer $4 \times 37 \times 25$.`, solution: r`$4 \times 25 = 100$, donc le produit vaut $3700$.` },
    { title: 'Décomposer', statement: r`Calculer $48 \times 52$.`, solution: r`$48 \times 52 = (50 - 2)(50 + 2) = 2500 + 100 - 100 - 4 = 2496$.` },
    { title: 'Somme de Gauss', statement: r`Calculer $1 + 2 + \cdots + 50$.`, solution: r`$25$ paires $1 + 50$, $2 + 49$, …, de somme $51$ : $25 \times 51 = 1275$.` },
    { title: 'Nommer', statement: r`Calculer $2024 \times 2026 - 2025^2$.`, solution: r`Avec $a = 2025$ : $(a - 1)(a + 1) - a^2 = a^2 - 1 - a^2 = -1$.` },
  ],
  pitfalls: [
    r`La multiplication passe avant l'addition : $2 + 3 \times 4 = 14$, pas $20$.`,
    r`Divisions et multiplications enchaînées : de gauche à droite ($12 \div 4 \times 3 = 9$).`,
    r`$(a + b)^2 \neq a^2 + b^2$ ; et un signe $-$ devant une parenthèse change tous les signes.`,
  ],
  signals: [r`des nombres proches de $100$ ou $1000$, des nombres voisins (2024, 2025, 2026)`, r`une longue somme régulière`, r`un produit de fractions qui « s'emboîtent »`],
},
// =====================================================================
{
  slug: 'beta-identites-remarquables-et-factorisations-astucieuses', levelId: 'beta', level: 'Bêta', classes: '3AC, TC', domain: 'Algèbre',
  title: 'Identités remarquables et factorisations astucieuses', titleAr: 'المتطابقات الهامة والتعميل الذكي',
  path: '/olympiades/beta/algebre/identites-remarquables-et-factorisations-astucieuses',
  idea: r`\begin{itemize}[nosep]
\item $(a + b)^2 = a^2 + 2ab + b^2$ \qquad $(a - b)^2 = a^2 - 2ab + b^2$ \qquad $a^2 - b^2 = (a - b)(a + b)$
\item $(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3$ \qquad $a^3 - b^3 = (a - b)(a^2 + ab + b^2)$
\item Avec $s = a + b$ et $p = ab$ : $a^2 + b^2 = s^2 - 2p$ et $a^3 + b^3 = s^3 - 3ps$.
\end{itemize}
Elles s'utilisent \textbf{dans les deux sens} : développer, mais surtout \textbf{factoriser}.`,
  method: [
    r`\textbf{Reconnaître la forme} : un carré parfait ($a^2 \pm 2ab + b^2$) ou une différence de deux carrés, éventuellement après avoir écrit $9x^2 = (3x)^2$.`,
    r`\textbf{Factoriser pour résoudre} : passer tout d'un côté, factoriser, puis « un produit est nul si l'un des facteurs est nul ».`,
    r`\textbf{Compléter le carré} pour un minimum : $x^2 + bx + c = \left(x + \frac b2\right)^2 + \left(c - \frac{b^2}{4}\right)$.`,
    r`\textbf{Factoriser pour montrer qu'un nombre n'est pas premier} : l'écrire comme différence de deux carrés.`,
  ],
  examples: [
    { title: 'Calcul', statement: r`Calculer $1001^2 - 999^2$.`, solution: r`$(1001 - 999)(1001 + 999) = 2 \times 2000 = 4000$.` },
    { title: 'Résoudre', statement: r`Résoudre $x^2 = 6x - 9$.`, solution: r`$x^2 - 6x + 9 = 0 \iff (x - 3)^2 = 0 \iff x = 3$.` },
    { title: 'Minimum', statement: r`Trouver le minimum de $x^2 + 8x + 20$.`, solution: r`$(x + 4)^2 + 4 \ge 4$, avec égalité pour $x = -4$ : le minimum vaut $4$.` },
    { title: 'Pas premier', statement: r`Montrer que $2^8 - 1$ n'est pas premier.`, solution: r`$2^8 - 1 = (2^4 - 1)(2^4 + 1) = 15 \times 17 = 255$.` },
  ],
  pitfalls: [
    r`$(a + b)^2 \neq a^2 + b^2$ : ne pas oublier le double produit $2ab$.`,
    r`$a^2 + b^2$ ne se factorise pas comme $a^2 - b^2$ (pas de factorisation réelle de $x^2 + 4$).`,
    r`Un produit est nul si l'un \emph{ou} l'autre facteur est nul ; garder toutes les solutions.`,
  ],
  signals: [r`des nombres proches d'un nombre rond ($99 \times 101$, $1001^2$)`, r`une expression du second degré à résoudre ou à minimiser`, r`« montrer que … n'est pas premier »`],
},
// =====================================================================
{
  slug: 'alpha-chasse-aux-angles-avancee-points-cocycliques', levelId: 'alpha', level: 'Alpha', classes: '1BAC, 2BAC', domain: 'Géométrie',
  title: 'Chasse aux angles avancée, points cocycliques', titleAr: 'تتبع الزوايا والنقط المتداورة',
  path: '/olympiades/alpha/geometrie/chasse-aux-angles-avancee-points-cocycliques',
  idea: r`\begin{itemize}[nosep]
\item \textbf{Angle inscrit} : il vaut la moitié de l'angle au centre qui intercepte le même arc ; deux angles inscrits qui interceptent le même arc (du même côté) sont égaux.
\item \textbf{Quadrilatère inscrit} : $ABCD$ convexe est inscriptible $\iff \widehat A + \widehat C = 180^\circ$.
\item \textbf{Angle droit} : $\widehat{ACB} = 90^\circ \iff C$ est sur le cercle de diamètre $[AB]$.
\item \textbf{Tangente} : l'angle entre une tangente et une corde est égal à l'angle inscrit qui intercepte cette corde.
\item \textbf{Puissance d'un point} : si deux cordes $[AB]$ et $[CD]$ se coupent en $P$, $PA \cdot PB = PC \cdot PD$.
\end{itemize}`,
  method: [
    r`\textbf{Faire une figure exacte} au compas pour repérer les cercles cachés.`,
    r`\textbf{Chercher les angles droits} : deux angles droits sur un même segment donnent un cercle (pieds des hauteurs).`,
    r`\textbf{Passer d'un angle à l'autre} par les angles inscrits, en restant dans un même cercle à chaque étape.`,
    r`\textbf{Conclure par un critère} (angles égaux ou supplémentaires) après avoir précisé la position des points.`,
  ],
  examples: [
    { title: 'Tangente', statement: r`$ABC$ est inscrit dans un cercle et $\widehat{ACB} = 50^\circ$. Quel angle la tangente en $A$ fait-elle avec $(AB)$ ?`, solution: r`Angle tangente-corde : $50^\circ$ (du côté opposé à $C$).` },
    { title: 'Critère puis angles égaux', statement: r`$ABCD$ est convexe avec $\widehat{DAB} = 100^\circ$, $\widehat{BCD} = 80^\circ$ et $\widehat{ABD} = 30^\circ$. Calculer $\widehat{ACD}$.`, solution: r`$100^\circ + 80^\circ = 180^\circ$ : $ABCD$ est inscriptible. Alors $\widehat{ACD} = \widehat{ABD} = 30^\circ$ (même arc $AD$).` },
    { title: 'Hauteurs', statement: r`$E$ et $F$ sont les pieds des hauteurs issues de $B$ et $C$ dans un triangle $ABC$. Montrer que $B, C, E, F$ sont cocycliques.`, solution: r`$\widehat{BEC} = \widehat{BFC} = 90^\circ$ : $E$ et $F$ sont sur le cercle de diamètre $[BC]$.` },
  ],
  pitfalls: [
    r`Confondre angle inscrit et angle au centre (le premier vaut la \emph{moitié}).`,
    r`Dans un quadrilatère inscrit, les angles opposés sont \emph{supplémentaires}, pas égaux.`,
    r`Un critère d'angles égaux exige que les points soient du même côté de la corde.`,
  ],
  signals: [r`des angles droits, des hauteurs, des tangentes`, r`un quadrilatère dont on connaît deux angles opposés`, r`montrer que deux angles sont égaux ou que des points sont sur un cercle`],
},
];
