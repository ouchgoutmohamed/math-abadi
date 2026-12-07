# Thème témoin — Principe des tiroirs (niveau Bêta)

| Champ            | Valeur                                                                   |
|------------------|--------------------------------------------------------------------------|
| Titre            | Principe des tiroirs — مبدأ الأدراج                                       |
| Niveau           | Bêta (3AC, TC)                                                           |
| Domaine          | Combinatoire — التوفيقيات                                                 |
| Difficulté       | ★★                                                                       |
| Mots-clés        | principe des tiroirs, pigeonhole, existence, restes, pire des cas, paires |
| Compétitions     | MMC Junior Bêta, Olympiades régionales / nationales                      |
| Durée indicative | 3 séances de 90 min                                                      |
| Prérequis        | Division euclidienne et restes (Gamma), Principe des tiroirs découverte (Gamma) |
| Thèmes liés      | Restes et congruences (Bêta), Pythagore et longueurs (Bêta), Principe des tiroirs avancé (Alpha) |
| Jeux QCM         | `jeux-qcm/olympiades/beta-tiroirs-1-je-verifie-la-methode.json`, `beta-tiroirs-2-je-m-entraine.json` |

Contenu : fiche méthode · 4 « Pour un bon départ » · 1 ardoise de 8 questions ·
1 chasse aux erreurs · 6 entraînements · 3 « Pour aller plus loin » · 2 défis ·
10 + 10 questions QCM (fichiers JSON séparés) · notes professeur.

---

## 1. Fiche méthode 📘 (ressource commune)

### 1.1 Le principe

> **Principe des tiroirs (forme simple).** Si l'on range $n+1$ objets dans $n$ tiroirs,
> alors au moins un tiroir contient **au moins deux** objets.

> **Forme générale.** Si l'on range $N$ objets dans $n$ tiroirs, alors au moins un tiroir
> contient **au moins** $\left\lceil \dfrac{N}{n} \right\rceil$ objets
> ($\lceil x\rceil$ = le plus petit entier supérieur ou égal à $x$).
> Formulation équivalente : si $N > k\,n$, un tiroir contient au moins $k+1$ objets.

**Pourquoi c'est vrai ?** Par l'absurde : si chaque tiroir contenait au plus $k$ objets,
il y aurait au plus $k\,n$ objets en tout ; or $N > k\,n$. Contradiction.

### 1.2 La méthode en 4 étapes

1. **Repérer les objets** : ce dont on veut trouver « deux pareils » (des entiers, des points,
   des personnes…).
2. **Fabriquer les tiroirs** : c'est l'idée clé. Deux objets dans le même tiroir doivent
   donner la conclusion voulue. Tiroirs fréquents :
   - les **restes** dans la division par $m$ (différence divisible par $m$) ;
   - des **paires** $\{a, b\}$ de somme fixée, ou d'éléments consécutifs ;
   - des **morceaux** d'une figure (petits carrés, petits triangles) ;
   - les **couleurs**, les **mois**, les **jours**, les **parités** des coordonnées.
3. **Compter** : vérifier qu'il y a plus d'objets que de tiroirs (ou plus de $k\,n$).
4. **Conclure** en rédigeant :
   « Il y a … objets et … tiroirs. Comme … > …, d'après le principe des tiroirs, deux objets
   sont dans le même tiroir, c'est-à-dire … ; donc … »

### 1.3 Pièges à éviter

- Le principe prouve **l'existence** : il ne dit pas **quel** tiroir, ni quels objets.
- Chaque objet doit tomber dans **un** tiroir : les tiroirs doivent couvrir **tous** les cas.
- Pour un « nombre minimum » : il faut **deux** preuves. (1) Avec $N$ objets, c'est sûr
  (tiroirs). (2) Avec $N-1$ objets, ce n'est **pas** sûr : on donne un **contre-exemple**
  (le « pire des cas »).
- Arrondir **au-dessus** : $\lceil 20/6\rceil = 4$, pas $3$.

### 1.4 Exemples résolus

**Exemple 1 (mois de naissance).** Dans une classe de 30 élèves, montrer qu'au moins 3 élèves
sont nés le même mois.
*Solution.* Objets : 30 élèves. Tiroirs : 12 mois. $30 > 2\times 12 = 24$, donc un mois
contient au moins $3$ élèves ($\lceil 30/12\rceil = 3$).

**Exemple 2 (restes).** Montrer que parmi 6 entiers quelconques, deux ont une différence
divisible par 5.
*Solution.* Tiroirs : les 5 restes possibles $0,1,2,3,4$ dans la division par 5. Six entiers,
cinq restes : deux entiers $a$ et $b$ ont le même reste $r$. Alors $a = 5q+r$, $b = 5q'+r$,
donc $a-b = 5(q-q')$ est divisible par 5.

**Exemple 3 (géométrie).** On place 5 points dans un carré de côté 2. Montrer que deux d'entre
eux sont à une distance au plus $\sqrt2$.
*Solution.* On découpe le carré en 4 carrés de côté 1 (tiroirs). Deux des 5 points sont dans
le même petit carré. La plus grande distance entre deux points d'un carré de côté 1 est sa
diagonale $\sqrt{1^2+1^2} = \sqrt2$. Donc ces deux points sont à distance $\le \sqrt2$.

**Exemple 4 (paires).** On choisit 6 nombres distincts dans $\{1,2,\dots,10\}$. Montrer que deux
d'entre eux ont pour somme 11.
*Solution.* Tiroirs : les 5 paires $\{1,10\},\{2,9\},\{3,8\},\{4,7\},\{5,6\}$ ; chaque
nombre de 1 à 10 est dans exactement une paire. Six nombres, cinq paires : deux nombres
choisis sont dans la même paire, et leur somme vaut 11.
*Minimum ?* Avec 5 nombres, ce n'est pas sûr : $\{1,2,3,4,5\}$ ne contient aucune paire de
somme 11. Donc 6 est le nombre minimum.

---

## 2. Pour un bon départ 🌱 (★)

### Exercice BD1 — Chaussettes dans le noir
**Énoncé.** Un tiroir contient des chaussettes de 4 couleurs différentes, en grand nombre.
Dans le noir, combien faut-il en prendre au minimum pour être **sûr** d'avoir deux chaussettes
de la même couleur ?

**Indication.** Imagine le cas le plus malchanceux : jusqu'à quand peux-tu tirer des
chaussettes toutes de couleurs différentes ?

**Correction.** Avec 4 chaussettes, on peut tomber sur 4 couleurs différentes : ce n'est pas
sûr. Avec 5 chaussettes (objets) et 4 couleurs (tiroirs), comme $5 > 4$, deux chaussettes ont
la même couleur. Réponse : **5**.

### Exercice BD2 — Anniversaires
**Énoncé.** Montrer que dans un groupe de 367 personnes, deux personnes ont la même date
d'anniversaire (jour et mois).

**Indication.** Combien y a-t-il de dates possibles dans une année, en comptant le 29 février ?

**Correction.** Il y a 366 dates possibles (tiroirs) et 367 personnes (objets). Comme
$367 > 366$, deux personnes ont la même date d'anniversaire.

### Exercice BD3 — Le même chiffre des unités
**Énoncé.** Montrer que parmi 11 entiers naturels quelconques, on peut en trouver deux dont la
différence est divisible par 10.

**Indication.** Regarde le chiffre des unités. Combien de valeurs peut-il prendre ?

**Correction.** Le chiffre des unités d'un entier est l'un des 10 chiffres $0,1,\dots,9$
(tiroirs). Onze entiers, dix chiffres : deux entiers $a$ et $b$ ont le même chiffre des unités.
Alors $a-b$ se termine par 0, donc $a-b$ est divisible par 10.

### Exercice BD4 — Une grande école
**Énoncé.** Une école compte 1000 élèves. Quel est le plus grand nombre $k$ tel qu'on soit sûr
que $k$ élèves fêtent leur anniversaire le même jour ?

**Indication.** Utilise la forme générale : calcule $\lceil 1000/366 \rceil$. Puis vérifie qu'on
ne peut pas garantir davantage.

**Correction.** $2 \times 366 = 732 < 1000$, donc un jour est partagé par au moins $3$ élèves
($\lceil 1000/366\rceil = 3$). On ne peut pas garantir 4 : on peut répartir 1000 élèves avec au
plus 3 par jour, puisque $3\times 366 = 1098 \ge 1000$. Réponse : $k = 3$.

---

## 3. Ardoise 📝 (8 questions flash — 8 minutes)

| #  | Question                                                                                                   | Réponse |
|----|------------------------------------------------------------------------------------------------------------|---------|
| 1  | Vrai ou faux : parmi 13 personnes, deux sont nées le même mois.                                            | Vrai (13 > 12) |
| 2  | On range 25 objets dans 6 tiroirs. Un tiroir contient au moins combien d'objets ?                           | 5 ($\lceil 25/6\rceil$) |
| 3  | Combien d'entiers au minimum pour être sûr que deux aient le même reste dans la division par 7 ?            | 8 |
| 4  | Vrai ou faux : parmi 12 personnes, deux sont nées le même mois.                                            | Faux (une par mois possible) |
| 5  | Jeu de 52 cartes, 4 couleurs. Combien de cartes tirer pour être sûr d'en avoir 3 de la même couleur ?       | 9 ($2\times4+1$) |
| 6  | Trouve l'erreur : « 20 billes dans 6 boîtes ; $20 \div 6 \approx 3{,}3$, donc une boîte contient au moins 3 billes. » | Il faut arrondir au-dessus : au moins **4** |
| 7  | Combien de nombres choisir au minimum dans $\{1,\dots,20\}$ pour être sûr que deux aient pour somme 21 ?   | 11 (10 paires) |
| 8  | Un tiroir contient 10 chaussettes rouges et 10 bleues. Combien en prendre pour être sûr d'avoir 2 rouges ?  | 12 (10 bleues + 2 rouges) |

**Indication générale (affichée en un seul bouton).** Pour chaque question : quels sont les
tiroirs ? Quel est le pire des cas ?

---

## 4. Chasse aux erreurs 🔍 (★★)

**Énoncé.** Un élève a rédigé la solution ci-dessous. Elle contient **3 erreurs**. Repère
chaque ligne fausse et corrige-la.

> *Problème.* On place 5 points à l'intérieur (ou sur le bord) d'un triangle équilatéral de
> côté 2. Montrer que deux d'entre eux sont à une distance au plus 1.

> *Solution de l'élève.*
> 1. En joignant les milieux des trois côtés, on découpe le triangle en 4 triangles
>    équilatéraux de côté 1.
> 2. Ces 4 petits triangles sont les tiroirs ; les 5 points sont les objets (un point situé sur
>    un bord commun est placé dans l'un des deux triangles).
> 3. Comme $5 > 4$, un petit triangle contient au moins 3 points.
> 4. Dans un triangle équilatéral de côté 1, la plus grande distance entre deux points est la
>    hauteur, égale à $\dfrac{\sqrt3}{2}$.
> 5. Donc deux points du même petit triangle sont à une distance au plus 1.
> 6. Le résultat resterait vrai avec seulement 4 points.

**Indication 1.** Relis la ligne 3 : avec 5 objets et 4 tiroirs, que garantit vraiment le
principe ?
**Indication 2.** Ligne 4 : deux sommets d'un petit triangle sont-ils plus éloignés que la
hauteur ?
**Indication 3.** Ligne 6 : essaie de placer 4 points dans le grand triangle, deux à deux à
distance plus grande que 1 (pense aux sommets et au centre).

**Correction.**

| Ligne | Erreur                                                                 | Correction                                                                                         |
|-------|------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------|
| 3     | « au moins 3 points »                                                  | Au moins **2** points ($\lceil 5/4\rceil = 2$).                                                    |
| 4     | La plus grande distance n'est pas la hauteur                           | C'est le **côté**, égal à 1 (la plus grande distance dans un triangle est son plus grand côté) ; la hauteur $\frac{\sqrt3}{2} < 1$. |
| 6     | Faux                                                                   | Les 3 sommets du grand triangle (distances 2) et son centre (distance $\frac{2}{\sqrt3}\approx 1{,}15$ à chaque sommet) : 4 points deux à deux à distance $> 1$. |

Les lignes 1, 2 et 5 sont justes (la ligne 5 devient correcte une fois les lignes 3 et 4 corrigées).

---

## 5. Entraînement 🏋 (★★ → ★★★)

### Exercice E1 — Deux consécutifs (★★)
**Énoncé.** On choisit 51 nombres distincts dans $\{1, 2, \dots, 100\}$. Montrer que deux
d'entre eux sont consécutifs. Peut-on remplacer 51 par 50 ?

**Indication.** Regroupe les nombres de 1 à 100 en 50 paires bien choisies.

**Correction.** Tiroirs : $\{1,2\},\{3,4\},\dots,\{99,100\}$, soit 50 paires. Les 51 nombres
choisis tombent dans 50 paires, donc deux d'entre eux sont dans la même paire $\{2k-1, 2k\}$ :
ils sont consécutifs. Avec 50 nombres, ce n'est pas sûr : les 50 nombres impairs
$1, 3, \dots, 99$ n'en contiennent aucun couple de consécutifs.

### Exercice E2 — Milieu à coordonnées entières (★★)
**Énoncé.** On place 5 points à coordonnées entières dans un repère. Montrer que le milieu de
l'un des segments joignant deux de ces points a des coordonnées entières.

**Indication.** Le milieu de $(x_1,y_1)$ et $(x_2,y_2)$ est $\left(\frac{x_1+x_2}{2},\frac{y_1+y_2}{2}\right)$.
Quand $x_1+x_2$ est-il pair ?

**Correction.** $x_1+x_2$ est pair si et seulement si $x_1$ et $x_2$ ont la même parité ; de même
pour $y$. Tiroirs : les 4 « types de parité » (pair, pair), (pair, impair), (impair, pair),
(impair, impair). Cinq points, quatre types : deux points ont le même type, donc
$x_1+x_2$ et $y_1+y_2$ sont pairs, et leur milieu a des coordonnées entières.

### Exercice E3 — Somme ou différence (★★)
**Énoncé.** Montrer que parmi 7 entiers quelconques, on peut en trouver deux dont la somme ou
la différence est divisible par 10.

**Indication 1.** Regarde les restes dans la division par 10. Il y en a 10 : il en faut moins.
**Indication 2.** Deux restes $r$ et $10-r$ donnent une somme divisible par 10 : regroupe-les
dans un même tiroir.

**Correction.** On forme 6 tiroirs avec les restes modulo 10 :
$\{0\},\ \{5\},\ \{1,9\},\ \{2,8\},\ \{3,7\},\ \{4,6\}$.
Sept entiers, six tiroirs : deux entiers $a$ et $b$ sont dans le même tiroir.
- S'ils ont le même reste, $a-b$ est divisible par 10.
- Sinon leurs restes sont $r$ et $10-r$, et $a+b$ a pour reste $r+(10-r) = 10$, donc $a+b$ est
  divisible par 10.

*Remarque (minimum).* 6 entiers ne suffisent pas : $0,1,2,3,4,5$ ne conviennent pas.

### Exercice E4 — Trois entiers dont la somme est divisible par 3 (★★★)
**Énoncé.** Montrer que parmi 5 entiers quelconques, on peut en choisir 3 dont la somme est
divisible par 3.

**Indication 1.** Classe les 5 entiers selon leur reste dans la division par 3.
**Indication 2.** Deux cas : les trois restes $0, 1, 2$ apparaissent tous, ou non.
**Indication 3.** Si un reste manque, 5 entiers se répartissent dans 2 tiroirs seulement.

**Correction.** Restes possibles : 0, 1, 2.
- *Cas 1 : les trois restes apparaissent.* On prend un entier de chaque reste ; la somme a
  pour reste $0+1+2 = 3$, donc elle est divisible par 3.
- *Cas 2 : au plus deux restes apparaissent.* Cinq entiers dans au plus 2 tiroirs :
  $5 > 2\times 2$, donc un tiroir contient au moins 3 entiers, de même reste $r$. Leur somme a
  pour reste $3r$, divisible par 3.

### Exercice E5 — Poignées de mains (★★★)
**Énoncé.** Lors d'une réunion de $n \ge 2$ personnes, certaines se serrent la main (au plus une
fois par couple). Montrer que deux personnes ont serré le même nombre de mains.

**Indication 1.** Chaque personne a serré entre $0$ et $n-1$ mains : cela fait $n$ valeurs pour
$n$ personnes… il faut un tiroir de moins.
**Indication 2.** Les valeurs $0$ et $n-1$ peuvent-elles être atteintes en même temps ?

**Correction.** Le nombre de mains serrées par une personne est dans $\{0, 1, \dots, n-1\}$.
Si quelqu'un a serré $n-1$ mains, il a serré la main de tout le monde, donc personne n'a serré
$0$ main. Ainsi, les valeurs $0$ et $n-1$ ne sont jamais atteintes toutes les deux : les nombres
de mains prennent au plus $n-1$ valeurs (tiroirs) pour $n$ personnes (objets). Deux personnes
ont donc serré le même nombre de mains.

### Exercice E6 — 51 points dans un carré (★★★)
**Énoncé.** On place 51 points dans un carré de côté 1. Montrer que 3 d'entre eux sont dans un
même disque de rayon $\dfrac17$.

**Indication 1.** Découpe le carré en 25 petits carrés égaux. Combien de points dans l'un d'eux ?
**Indication 2.** Quel est le rayon du disque qui contient un carré de côté $\frac15$ ?

**Correction.** On découpe le carré en $5\times 5 = 25$ carrés de côté $\frac15$.
Comme $51 > 2 \times 25$, un petit carré contient au moins 3 points.
Le disque centré au centre de ce petit carré et de rayon la demi-diagonale
$\dfrac{1}{2}\cdot\dfrac{\sqrt2}{5} = \dfrac{\sqrt2}{10}$ contient tout le petit carré.
Or $\dfrac{\sqrt2}{10} < \dfrac17$ car $7\sqrt2 < 10 \iff 98 < 100$. Le disque de même centre
et de rayon $\frac17$ contient donc ces 3 points.

---

## 6. Pour aller plus loin ⛰ (★★★)

### Exercice PL1 — Un multiple écrit avec des 1 et des 0
**Énoncé.** Montrer que tout entier $n \ge 1$ possède un multiple qui ne s'écrit qu'avec les
chiffres 1 et 0 (par exemple $3 \mid 111$, $4 \mid 100$).

**Indication 1.** Considère les nombres $1, 11, 111, \dots$ (formés de $1, 2, 3, \dots$ chiffres 1).
**Indication 2.** Prends-en $n+1$ et regarde leurs restes dans la division par $n$.
**Indication 3.** Que vaut la différence de deux de ces nombres ?

**Correction.** Soit $R_k = \underbrace{11\dots1}_{k}$. Les $n+1$ nombres $R_1, \dots, R_{n+1}$ ont
chacun un reste parmi les $n$ restes $0, 1, \dots, n-1$. Deux d'entre eux, $R_i$ et $R_j$ avec
$i < j$, ont le même reste, donc $n \mid R_j - R_i$. Or
$R_j - R_i = \underbrace{1\dots1}_{j-i}\underbrace{0\dots0}_{i}$, qui ne s'écrit qu'avec des 1 et des 0.

### Exercice PL2 — Termes consécutifs de somme divisible par $n$
**Énoncé.** Soient $a_1, a_2, \dots, a_n$ des entiers quelconques. Montrer qu'on peut trouver des
termes **consécutifs** $a_{i+1}, \dots, a_j$ dont la somme est divisible par $n$.

**Indication 1.** Pose $S_k = a_1 + \dots + a_k$ pour $k = 1, \dots, n$.
**Indication 2.** $a_{i+1} + \dots + a_j = S_j - S_i$. Il suffit que $S_i$ et $S_j$ aient le même reste.
**Indication 3.** Traite à part le cas où un $S_k$ est divisible par $n$.

**Correction.** Si l'un des $S_k$ est divisible par $n$, les termes $a_1, \dots, a_k$ conviennent.
Sinon, les $n$ sommes $S_1, \dots, S_n$ ont leurs restes parmi les $n-1$ restes non nuls
$1, \dots, n-1$. Deux d'entre elles, $S_i$ et $S_j$ ($i<j$), ont le même reste, donc
$n \mid S_j - S_i = a_{i+1} + \dots + a_j$.

### Exercice PL3 — Rectangle monochrome
**Énoncé.** On colorie chaque case d'un tableau de 3 lignes et 7 colonnes en noir ou en blanc.
Montrer qu'il existe un rectangle dont les 4 coins sont 4 cases de la même couleur.

**Indication 1.** Dans une colonne de 3 cases et 2 couleurs, une couleur apparaît au moins deux fois.
**Indication 2.** Associe à chaque colonne une couleur répétée et les 2 lignes où elle se trouve.
Combien y a-t-il de telles « étiquettes » ?

**Correction.** Dans chaque colonne (3 cases, 2 couleurs), une couleur apparaît au moins deux
fois (tiroirs). On associe à la colonne l'étiquette (couleur, paire de lignes) d'une telle
couleur. Il y a $2$ couleurs et $3$ paires de lignes ($\{1,2\},\{1,3\},\{2,3\}$), soit
$6$ étiquettes. Sept colonnes, six étiquettes : deux colonnes ont la même étiquette, par
exemple « noir, lignes 1 et 3 ». Les 4 cases (lignes 1 et 3) × (ces deux colonnes) sont noires :
ce sont les coins d'un rectangle monochrome.

---

## 7. Défi olympique 🏆 (★★★★)

### Défi D1 — L'un divise l'autre
**Énoncé.** On choisit 51 nombres distincts dans $\{1, 2, \dots, 100\}$. Montrer que l'un d'eux
divise un autre. Le résultat reste-t-il vrai avec 50 nombres ?

**Indication 1.** Tout entier $m \ge 1$ s'écrit $m = 2^k \times q$ avec $q$ impair.
**Indication 2.** Combien de valeurs peut prendre la partie impaire $q$ quand $m \le 100$ ?
**Indication 3.** Si deux nombres ont la même partie impaire, que peux-tu dire du plus petit et
du plus grand ?

**Correction.** Écrivons chaque nombre choisi sous la forme $2^k q$ avec $q$ impair. Comme
$q \le 100$ est impair, $q$ prend au plus 50 valeurs ($1, 3, \dots, 99$) : ce sont les tiroirs.
Avec 51 nombres, deux nombres distincts ont la même partie impaire : $a = 2^k q$ et $b = 2^l q$
avec, par exemple, $k < l$. Alors $b = 2^{l-k} a$, donc $a$ divise $b$.
Avec 50 nombres, ce n'est pas vrai : dans $\{51, 52, \dots, 100\}$, le double de chaque nombre
dépasse 100, donc aucun ne divise un autre.

*Barème (prof) :* idée de la décomposition $2^k q$ : 2 pts ; tiroirs = parties impaires,
comptage 50 : 2 pts ; conclusion $a \mid b$ : 1 pt ; contre-exemple pour 50 : 2 pts. Total 7.

### Défi D2 — Amis ou inconnus
**Énoncé.** Dans un groupe de 6 personnes, deux personnes quelconques sont soit amies, soit
inconnues. Montrer qu'il existe 3 personnes deux à deux amies, ou 3 personnes deux à deux
inconnues. Est-ce encore vrai pour 5 personnes ?

**Indication 1.** Choisis une personne $A$. Elle a 5 relations avec les autres, de 2 types.
**Indication 2.** Par le principe des tiroirs, $A$ a au moins 3 amis (ou au moins 3 inconnus).
**Indication 3.** Regarde les relations entre ces 3 personnes-là.

**Correction.** Soit $A$ l'une des personnes. Elle est reliée aux 5 autres par l'une des deux
relations ; $5 > 2 \times 2$, donc une relation se répète au moins 3 fois. Supposons (l'autre
cas est symétrique) que $A$ a trois amis $B, C, D$.
- Si deux d'entre eux, par exemple $B$ et $C$, sont amis, alors $A, B, C$ sont deux à deux amis.
- Sinon, $B, C, D$ sont deux à deux inconnus.
Dans les deux cas, on a trouvé 3 personnes qui conviennent.
Pour 5 personnes, c'est faux : place-les autour d'une table ronde, chacun ami de ses deux voisins
seulement. Trois personnes contiennent toujours deux non-voisins (donc pas 3 amis) et toujours
deux voisins (donc pas 3 inconnus).

*Barème (prof) :* tiroirs sur les 5 relations de $A$ : 2 pts ; étude des 3 personnes : 3 pts ;
contre-exemple à 5 : 2 pts. Total 7.

---

## 8. Jeux QCM 🎯

Les deux jeux sont au format du site (`src/lib/quiz.ts`), prêts à coller dans le champ JSON :
- « Je vérifie la méthode » (mode `revision`, 10 questions) :
  [beta-tiroirs-1-je-verifie-la-methode.json](../../jeux-qcm/olympiades/beta-tiroirs-1-je-verifie-la-methode.json)
- « Je m'entraîne » (mode `exercices`, 10 questions : QCM 4 choix, 2 choix, vrai/faux) :
  [beta-tiroirs-2-je-m-entraine.json](../../jeux-qcm/olympiades/beta-tiroirs-2-je-m-entraine.json)

---

## 9. Version professeur (onglet Professeur uniquement)

### 9.1 Déroulé sur 3 séances de 90 min

| Séance | Contenu                                                                                   |
|--------|-------------------------------------------------------------------------------------------|
| 1      | Ardoise Q1–Q4 (10 min) · Fiche méthode §1.1–1.2 + exemples 1 et 2 (20 min) · BD1–BD4 en binômes (25 min) · E1, E2 (30 min) · Défi D1 à chercher pour la séance 3 (5 min) |
| 2      | Ardoise Q5–Q8 (10 min) · Exemples 3 et 4, pièges §1.3 (15 min) · Chasse aux erreurs (15 min) · E3, E4, E5 (45 min) · QCM « Je vérifie la méthode » à la maison (5 min) |
| 3      | Mise en commun D1 (15 min) · E6 (15 min) · PL1, PL2, PL3 en groupes (40 min) · D2 (15 min) · Bilan, QCM « Je m'entraîne » à la maison (5 min) |

### 9.2 Erreurs fréquentes des élèves

- Arrondir au-dessous : écrire $\lfloor N/n\rfloor$ au lieu de $\lceil N/n\rceil$.
- Oublier le contre-exemple quand on demande un **minimum** (BD1, E1, D1).
- Choisir des tiroirs qui ne couvrent pas tous les cas (E3 : oublier les restes 0 et 5).
- Confondre « au moins 2 dans un tiroir » et « exactement 2 ».
- En géométrie : prendre la hauteur ou le rayon au lieu de la **plus grande distance**
  (diagonale du carré, côté du triangle).
- Rédiger « par le principe des tiroirs » sans dire **qui** sont les objets et les tiroirs.

### 9.3 Barème type d'un exercice de rédaction (sur 7, format olympiade)

| Critère                                         | Points |
|-------------------------------------------------|--------|
| Objets et tiroirs clairement définis            | 2      |
| Comptage correct (objets > tiroirs)             | 1      |
| Conclusion tirée du tiroir commun               | 2      |
| Optimalité / contre-exemple (si demandé)        | 2      |

### 9.4 Conseils d'animation

- Commencer par un **défi physique** : « Je parie que deux d'entre vous sont nés le même mois »
  (si la classe a plus de 12 élèves) ; laisser les élèves vérifier.
- Faire **toujours** dire à voix haute : « Mes objets sont…, mes tiroirs sont… ».
- Pour les exercices ★★★, donner les indications une par une, au tableau, après 5 à 10 minutes
  de recherche.
- Valoriser le contre-exemple : c'est souvent la partie la moins réussie en compétition.
