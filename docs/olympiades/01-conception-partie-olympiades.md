# Partie « Olympiades » — Conception complète

> Document de conception pour abdellahabadi.com (Abadi Maths / EduAdmin).
> Le thème témoin complet (« Principe des tiroirs », niveau Bêta) est dans
> [02-theme-temoin-beta-principe-des-tiroirs.md](02-theme-temoin-beta-principe-des-tiroirs.md),
> et ses deux jeux QCM, prêts à coller dans l'admin, dans [jeux-qcm/olympiades/](../../jeux-qcm/olympiades/).

Sommaire
- 0. Principes et codes visuels
- A. Arborescence complète (niveaux → domaines → thèmes)
- B. Modèles de pages (avec l'affichage Énoncé / Indication / Correction)
- C. Structure des données pour l'admin
- D. Plan de remplissage

---

## 0. Principes et codes visuels

### 0.1 Correspondance avec la partie « Cours »

| Partie Cours (existant)          | Partie Olympiades (nouveau)                                  |
|----------------------------------|--------------------------------------------------------------|
| Cycle (Collège, Lycée)           | Partie « Olympiades »                                       |
| Niveau (1APIC, 2APIC… 2BAC)      | Niveau olympique (Gamma, Bêta, Alpha, Élite, Université)     |
| —                                | Domaine (Algèbre, Arithmétique, Combinatoire, Géométrie)     |
| Leçon (Chapter + son Cours)      | Thème                                                        |
| Ressources (Cours, Résumé…)      | Fiche méthode + séries d'exercices par type                  |
| Élève / Professeur / Commune     | identique (commune = bleu)                                   |
| PDF / Word / LaTeX               | identique                                                    |
| Mots-clés sous le titre          | identique                                                    |
| 2 jeux QCM                       | « Je vérifie la méthode » + « Je m'entraîne » (même moteur)  |
| Statistiques de téléchargement   | identique + clics « indication » / « correction »            |

Le moteur de QCM actuel (`src/lib/quiz.ts`, formats `qcm4` / `qcm2` / `vrai_faux`,
modes `revision` / `exercices`) est réutilisé tel quel : « Je vérifie la méthode » = mode
`revision`, « Je m'entraîne » = mode `exercices`.

### 0.2 Les 5 niveaux (couleur fixe partout)

| Niveau      | العنوان              | Public                        | Compétitions visées                                   | Couleur         |
|-------------|----------------------|-------------------------------|-------------------------------------------------------|-----------------|
| Gamma       | غاما — المبتدئون     | 1AC, 2AC                      | MMC Junior Gamma, Olympiades régionales (collège)     | Vert `#16a34a`  |
| Bêta        | بيتا — المتوسطون     | 3AC, TC                       | MMC Junior Bêta, Olympiades régionales / nationales   | Bleu `#2563eb`  |
| Alpha       | ألفا — الثانوي       | 1BAC, 2BAC                    | MMC Junior Alpha, Olympiades nationales (lycée)       | Violet `#7c3aed`|
| Élite       | النخبة — التحضير الدولي | Sélectionnés, lycéens forts | PAMO, AMO, OFM, IMO                                   | Or `#d97706`    |
| Université  | الجامعة              | CPGE, licence, écoles         | MMC Senior, IMC                                       | Ardoise `#475569`|

### 0.3 Les 4 domaines (icône fixe)

| Domaine       | المجال        | Icône (lucide) | Contenu                                                        |
|---------------|---------------|----------------|----------------------------------------------------------------|
| Algèbre       | الجبر         | `Sigma`        | inégalités, équations, polynômes, suites                       |
| Arithmétique  | الحسابيات     | `Hash`         | divisibilité, congruences, premiers, équations diophantiennes  |
| Combinatoire  | التوفيقيات    | `Shapes`       | dénombrement, tiroirs, invariants, récurrence, jeux            |
| Géométrie     | الهندسة       | `Triangle`     | angles, triangles, cercles, transformations, longueurs, aires  |
| *Analyse*     | *التحليل*     | `TrendingUp`   | *uniquement au niveau Université (voir A.5)*                   |

### 0.4 Les 8 types d'exercices (même icône, même couleur dans tous les niveaux)

| Ordre | Type                   | نوع التمرين          | Difficulté | Icône (lucide) | Couleur          | Rôle                                                    |
|-------|------------------------|----------------------|------------|----------------|------------------|---------------------------------------------------------|
| a     | Pour un bon départ     | انطلاقة جيدة         | ★          | `Sprout`       | Vert clair       | Entrer dans le thème, prendre confiance                 |
| b     | Ardoise                | السبورة الصغيرة      | ★          | `PencilLine`   | Gris ardoise     | Questions flash, réponse courte, 5 à 10 min             |
| c     | Chasse aux erreurs     | تصيد الأخطاء         | ★★         | `SearchCheck`  | Rouge            | Repérer et corriger les erreurs d'une solution rédigée  |
| d     | Entraînement           | تمارين تطبيقية       | ★★ → ★★★   | `Dumbbell`     | Bleu             | Exercices classiques du thème                           |
| e     | Pour aller plus loin   | للتعمق أكثر          | ★★★        | `Mountain`     | Violet           | Combiner plusieurs idées                                |
| f     | Défi olympique         | تحدٍّ أولمبي         | ★★★★       | `Trophy`       | Or               | Niveau de la compétition visée                          |
| g     | Test blanc             | اختبار تجريبي        | variable   | `Timer`        | Orange           | Sujet chronométré au format de l'épreuve               |
| h     | Annales                | مواضيع سابقة         | variable   | `Archive`      | Turquoise        | Sujets réels (liens officiels) + mes corrections        |

### 0.5 La règle des 3 couches (pour TOUT exercice)

```
1. Énoncé                 → toujours visible
2. Indication(s)          → bouton « Voir l'indication » (fermé par défaut)
                             exercices ★★★ et ★★★★ : Indication 1 (piste),
                             Indication 2 (étape clé), Indication 3 (presque la solution),
                             ouvertes une par une
3. Correction             → bouton « Voir la correction » (fermé par défaut)
   Version professeur     → corrigé détaillé + barème + erreurs fréquentes (PDF prof uniquement)
```

Pour chaque série, 4 fichiers, chacun en PDF / Word / LaTeX :
`Énoncés seuls` · `Énoncés + indications` · `Corrigé élève` · `Corrigé professeur`.

### 0.6 Adresses (3 clics maximum)

```
/olympiades                                              accueil
/olympiades/beta                                         niveau          (clic 1)
/olympiades/beta/combinatoire/principe-des-tiroirs        thème           (clic 2)
/olympiades/beta/combinatoire/principe-des-tiroirs/entrainement   série  (clic 3, ou téléchargement direct depuis le thème)
/olympiades/par-ou-commencer   /olympiades/parcours/beta   /olympiades/tests-blancs/beta
/olympiades/annales            /olympiades/annales/pamo/2025
/olympiades/calendrier   /olympiades/enseignants   /olympiades/parents   /olympiades/glossaire
```

Le domaine n'est pas une page à part : sur la page Niveau, ce sont des onglets
(pas de clic supplémentaire, juste un filtre). L'adresse contient le domaine pour le référencement.

⚠ Aujourd'hui `/olympiades` affiche la liste des sujets (catégorie `olympiade` des examens).
Ces sujets deviennent la page **Annales** (`/olympiades/annales`) ; prévoir la redirection 301
des anciennes adresses de sujets.

---

## A. Arborescence complète

Ordre = ordre de progression conseillé. ★ = difficulté indicative du thème au sein du niveau.
Les thèmes repris d'un niveau à l'autre (tiroirs, invariants, congruences…) sont
approfondis : on les relie par le champ « Thèmes liés ».

### A.1 Gamma — Débutants (1AC, 2AC) — غاما

**Algèbre — الجبر**

| # | Thème                                               | العنوان                                  | ★  |
|---|-----------------------------------------------------|------------------------------------------|----|
| 1 | Calcul astucieux et priorités opératoires           | الحساب الذكي وأولويات العمليات            | ★  |
| 2 | Fractions : calculs malins et comparaisons          | الكسور: حساب ذكي ومقارنة                  | ★  |
| 3 | Puissances et écritures astucieuses                 | القوى والكتابات الذكية                    | ★★ |
| 4 | Développer et factoriser (distributivité)           | النشر والتعميل                            | ★★ |
| 5 | Équations du premier degré et mise en équation      | معادلات الدرجة الأولى وترييض المسائل      | ★★ |
| 6 | Problèmes d'âges, de vitesses et de partages         | مسائل الأعمار والسرعات والتقسيم           | ★★ |
| 7 | Suites de nombres et régularités                    | متتاليات الأعداد والانتظامات              | ★★ |
| 8 | Comparer et encadrer des nombres                    | مقارنة الأعداد وتأطيرها                   | ★★★|

**Arithmétique — الحسابيات**

| # | Thème                                               | العنوان                                  | ★  |
|---|-----------------------------------------------------|------------------------------------------|----|
| 1 | Parité : pair, impair                               | الزوجية: زوجي وفردي                       | ★  |
| 2 | Multiples, diviseurs et critères de divisibilité    | المضاعفات والقواسم ومعايير القسمة         | ★  |
| 3 | Division euclidienne et restes                      | القسمة الإقليدية والبواقي                 | ★  |
| 4 | Nombres premiers et décomposition                   | الأعداد الأولية والتفكيك                  | ★★ |
| 5 | PGCD, PPCM et problèmes de périodes                 | القاسم والمضاعف المشترك ومسائل الدورية    | ★★ |
| 6 | Chiffre des unités d'une puissance                  | رقم الوحدات لقوة عدد                      | ★★ |
| 7 | Problèmes de chiffres (écriture décimale)           | مسائل الأرقام والكتابة العشرية            | ★★ |
| 8 | Nombre de diviseurs                                 | عدد القواسم                               | ★★★|

**Combinatoire — التوفيقيات**

| # | Thème                                               | العنوان                                  | ★  |
|---|-----------------------------------------------------|------------------------------------------|----|
| 1 | Compter avec méthode : listes et arbres             | العد المنظم: القوائم والشجرات             | ★  |
| 2 | Logique : vrais, menteurs et tableaux               | المنطق: الصادقون والكاذبون                | ★  |
| 3 | Principe des tiroirs (découverte)                   | مبدأ الأدراج (اكتشاف)                     | ★  |
| 4 | Parité et coloriages de damiers                     | الزوجية وتلوين الرقعة                     | ★★ |
| 5 | Chemins dans un quadrillage                         | المسارات في شبكة                          | ★★ |
| 6 | Pesées, transvasements et énigmes d'algorithmes     | الأوزان والسكب وألغاز الخوارزميات         | ★★ |
| 7 | Jeux à deux joueurs : stratégie gagnante            | ألعاب لاعبين: الاستراتيجية الرابحة        | ★★★|
| 8 | Calendriers, horloges et cycles                     | التقويم والساعات والدورات                 | ★★ |

**Géométrie — الهندسة**

| # | Thème                                               | العنوان                                  | ★  |
|---|-----------------------------------------------------|------------------------------------------|----|
| 1 | Angles : opposés, alternes-internes, correspondants | الزوايا: المتقابلة، المتبادلة، المتناظرة  | ★  |
| 2 | Somme des angles d'un triangle et d'un polygone     | مجموع زوايا مثلث ومضلع                    | ★  |
| 3 | Triangles particuliers (isocèle, équilatéral)       | المثلثات الخاصة                           | ★  |
| 4 | Périmètres et aires : formules et découpages        | المحيطات والمساحات: الصيغ والتقطيع         | ★★ |
| 5 | Symétries axiale et centrale                        | التماثل المحوري والمركزي                  | ★★ |
| 6 | Compter les figures dans une figure                 | عد الأشكال داخل شكل                       | ★★ |
| 7 | Théorème de Pythagore (premiers problèmes)          | مبرهنة فيتاغورس (مسائل أولى)              | ★★ |
| 8 | Aires dans un quadrillage                           | المساحات في شبكة                          | ★★★|

### A.2 Bêta — Intermédiaires (3AC, TC) — بيتا

**Algèbre**

| # | Thème                                               | العنوان                                  | ★  |
|---|-----------------------------------------------------|------------------------------------------|----|
| 1 | Identités remarquables et factorisations astucieuses| المتطابقات الهامة والتعميل الذكي          | ★  |
| 2 | Racines carrées et radicaux                         | الجذور المربعة                            | ★★ |
| 3 | Équations et systèmes (méthodes astucieuses)        | المعادلات والنظمات                        | ★★ |
| 4 | Valeur absolue : équations et inégalités            | القيمة المطلقة                            | ★★ |
| 5 | Inégalités de base : $x^2\ge 0$ et IAG à 2 variables | متفاوتات أساسية                         | ★★ |
| 6 | Sommes classiques et télescopage                    | المجاميع الكلاسيكية والتلسكوب             | ★★ |
| 7 | Partie entière                                      | الجزء الصحيح                              | ★★★|
| 8 | Fonctions affines et problèmes                      | الدوال التآلفية والمسائل                  | ★★ |

**Arithmétique**

| # | Thème                                               | العنوان                                  | ★  |
|---|-----------------------------------------------------|------------------------------------------|----|
| 1 | Divisibilité et factorisation ($a^2-b^2$, $a^n-b^n$) | القسمة والتعميل                         | ★  |
| 2 | Nombres premiers et décomposition                   | الأعداد الأولية                           | ★★ |
| 3 | PGCD, PPCM et algorithme d'Euclide                  | القاسم المشترك الأكبر وخوارزمية أقليدس    | ★★ |
| 4 | Restes et congruences (introduction)                | البواقي والموافقات (مدخل)                 | ★★ |
| 5 | Carrés parfaits et restes modulo 3, 4, 8            | المربعات الكاملة                          | ★★ |
| 6 | Somme des chiffres et divisibilité par 3, 9, 11     | مجموع الأرقام والقسمة على 3 و9 و11        | ★★ |
| 7 | Équations diophantiennes simples (factorisation)    | معادلات ديوفانتية بسيطة                   | ★★★|
| 8 | Chiffre des unités et cycles de restes              | رقم الوحدات ودورات البواقي                | ★★ |

**Combinatoire**

| # | Thème                                               | العنوان                                  | ★  |
|---|-----------------------------------------------------|------------------------------------------|----|
| 1 | Principes additif et multiplicatif                  | مبدأ الجمع ومبدأ الضرب                    | ★  |
| 2 | Arrangements, permutations, combinaisons simples    | الترتيبات والتبديلات والتأليفات           | ★★ |
| 3 | **Principe des tiroirs** *(thème témoin)*           | **مبدأ الأدراج**                          | ★★ |
| 4 | Raisonnement par l'absurde et logique               | البرهان بالخلف والمنطق                    | ★★ |
| 5 | Invariants                                          | اللامتغيرات                               | ★★ |
| 6 | Coloriages et pavages                               | التلوين والتبليط                          | ★★★|
| 7 | Récurrence (premiers pas)                           | البرهان بالترجع (خطوات أولى)              | ★★ |
| 8 | Jeux : positions gagnantes et perdantes             | الألعاب: الوضعيات الرابحة والخاسرة        | ★★★|

**Géométrie**

| # | Thème                                               | العنوان                                  | ★  |
|---|-----------------------------------------------------|------------------------------------------|----|
| 1 | Chasse aux angles                                   | تتبع الزوايا                              | ★  |
| 2 | Théorème de Pythagore et calculs de longueurs       | مبرهنة فيتاغورس وحساب الأطوال             | ★  |
| 3 | Théorème de Thalès et triangles semblables          | مبرهنة طاليس والمثلثات المتشابهة          | ★★ |
| 4 | Angles inscrits et angles au centre                 | الزوايا المحيطية والمركزية                | ★★ |
| 5 | Aires et rapports d'aires                           | المساحات ونسب المساحات                    | ★★ |
| 6 | Droites remarquables du triangle                    | المستقيمات الهامة في المثلث               | ★★ |
| 7 | Trigonométrie dans le triangle rectangle            | حساب المثلثات في المثلث القائم            | ★★ |
| 8 | Vecteurs, translations et symétries                 | المتجهات والإزاحة والتماثل                | ★★★|

### A.3 Alpha — Lycée (1BAC, 2BAC) — ألفا

**Algèbre**

| # | Thème                                               | العنوان                                  | ★  |
|---|-----------------------------------------------------|------------------------------------------|----|
| 1 | Inégalité arithmético-géométrique (IAG)             | متفاوتة الوسطين الحسابي والهندسي          | ★★ |
| 2 | Inégalité de Cauchy-Schwarz                         | متفاوتة كوشي-شفارتز                       | ★★ |
| 3 | Suites et raisonnement par récurrence               | المتتاليات والبرهان بالترجع               | ★★ |
| 4 | Polynômes : racines et relations de Viète           | الحدوديات: الجذور وعلاقات فييت            | ★★ |
| 5 | Sommes, produits et télescopage                     | المجاميع والجداءات                        | ★★ |
| 6 | Systèmes et équations symétriques                   | النظمات والمعادلات المتماثلة              | ★★ |
| 7 | Équations fonctionnelles (introduction)             | المعادلات الدالية (مدخل)                  | ★★★|
| 8 | Nombres complexes au service de l'algèbre (2BAC)    | الأعداد العقدية في خدمة الجبر             | ★★★|

**Arithmétique**

| # | Thème                                               | العنوان                                  | ★  |
|---|-----------------------------------------------------|------------------------------------------|----|
| 1 | Congruences et calcul modulaire                     | الموافقات والحساب بترديد                  | ★★ |
| 2 | Bézout, Gauss et équations $ax+by=c$                | بيزو وغوص                                 | ★★ |
| 3 | Petit théorème de Fermat                            | مبرهنة فيرما الصغرى                       | ★★ |
| 4 | Équations diophantiennes : factoriser, modulo, encadrer | المعادلات الديوفانتية                 | ★★★|
| 5 | Valuations $p$-adiques et factorielles (Legendre)   | التقييم p-adique والعاملي                 | ★★★|
| 6 | Carrés parfaits et puissances                       | المربعات والقوى الكاملة                   | ★★ |
| 7 | Bases de numération                                 | أنظمة العد                                | ★★ |
| 8 | Ordre d'un entier modulo $n$ (introduction)         | رتبة عدد بترديد n                         | ★★★|

**Combinatoire**

| # | Thème                                               | العنوان                                  | ★  |
|---|-----------------------------------------------------|------------------------------------------|----|
| 1 | Dénombrement avancé et formule du binôme            | التعداد المتقدم وصيغة الحدانية            | ★★ |
| 2 | Bijections et double comptage                       | التقابلات والعد المزدوج                   | ★★★|
| 3 | Principe des tiroirs (version avancée)              | مبدأ الأدراج (متقدم)                      | ★★ |
| 4 | Invariants et monovariants                          | اللامتغيرات والمتغيرات الرتيبة            | ★★ |
| 5 | Principe extrémal                                   | المبدأ القصوي                             | ★★★|
| 6 | Récurrence en combinatoire                          | الترجع في التوفيقيات                      | ★★ |
| 7 | Graphes (introduction)                              | البيانات (مدخل)                           | ★★★|
| 8 | Jeux et stratégies (symétrie, appariement)          | الألعاب والاستراتيجيات                    | ★★★|

**Géométrie**

| # | Thème                                               | العنوان                                  | ★  |
|---|-----------------------------------------------------|------------------------------------------|----|
| 1 | Chasse aux angles avancée, points cocycliques       | تتبع الزوايا والنقط المتداورة             | ★★ |
| 2 | Lois des sinus et d'Al-Kashi                        | قانون الجيوب وقانون الكاشي                | ★★ |
| 3 | Similitudes et homothéties                          | التشابه والتحاكي                          | ★★ |
| 4 | Puissance d'un point                                | قوة نقطة بالنسبة لدائرة                   | ★★★|
| 5 | Ceva et Ménélaüs                                    | مبرهنتا سيفا ومينيلاوس                    | ★★★|
| 6 | Barycentres et géométrie analytique                 | المرجح والهندسة التحليلية                 | ★★ |
| 7 | Produit scalaire et calcul de longueurs             | الجداء السلمي وحساب الأطوال               | ★★ |
| 8 | Inégalités géométriques                             | المتفاوتات الهندسية                       | ★★★|

### A.4 Élite — Préparation internationale (PAMO, AMO, OFM, IMO) — النخبة

**Algèbre**

| # | Thème                                               | العنوان                                  | ★   |
|---|-----------------------------------------------------|------------------------------------------|-----|
| 1 | Inégalités classiques : IAG, Cauchy-Schwarz, Titu   | المتفاوتات الكلاسيكية                     | ★★★ |
| 2 | Réordonnement et Tchebychev                         | متفاوتة إعادة الترتيب وتشيبيشيف           | ★★★ |
| 3 | Convexité, Jensen, Hölder                           | التحدب، ينسن، هولدر                       | ★★★★|
| 4 | Inégalités homogènes, Schur, SOS                    | المتفاوتات المتجانسة وشور                 | ★★★★|
| 5 | Équations fonctionnelles sur $\mathbb{R}$, $\mathbb{N}$, $\mathbb{Q}$ | المعادلات الدالية       | ★★★★|
| 6 | Polynômes avancés (racines, irréductibilité)        | الحدوديات المتقدمة                        | ★★★★|
| 7 | Suites récurrentes et suites d'entiers              | المتتاليات الترجعية                       | ★★★ |

**Arithmétique**

| # | Thème                                               | العنوان                                  | ★   |
|---|-----------------------------------------------------|------------------------------------------|-----|
| 1 | Euler, Wilson et théorème chinois                   | أويلر وويلسون والمبرهنة الصينية           | ★★★ |
| 2 | Ordre multiplicatif et racines primitives           | الرتبة والجذور البدائية                   | ★★★★|
| 3 | Lemme LTE (Lifting The Exponent)                    | مبرهنة رفع الأس LTE                       | ★★★★|
| 4 | Résidus quadratiques                                | البواقي التربيعية                         | ★★★★|
| 5 | Équations diophantiennes avancées (descente, Pell)  | المعادلات الديوفانتية المتقدمة            | ★★★★|
| 6 | Valuations et factorielles (niveau olympique)       | التقييمات والعاملي                        | ★★★ |
| 7 | Polynômes et arithmétique                           | الحدوديات والحسابيات                      | ★★★★|
| 8 | Fonctions arithmétiques ($\varphi$, $\sigma$, $d$)  | الدوال الحسابية                           | ★★★ |

**Combinatoire**

| # | Thème                                               | العنوان                                  | ★   |
|---|-----------------------------------------------------|------------------------------------------|-----|
| 1 | Double comptage et bijections (avancé)              | العد المزدوج (متقدم)                      | ★★★ |
| 2 | Principe extrémal et tiroirs (avancé)               | المبدأ القصوي والأدراج                    | ★★★ |
| 3 | Invariants et monovariants (avancé)                 | اللامتغيرات (متقدم)                       | ★★★★|
| 4 | Théorie des graphes                                 | نظرية البيانات                            | ★★★★|
| 5 | Jeux combinatoires                                  | الألعاب التوفيقية                         | ★★★★|
| 6 | Combinatoire des ensembles                          | توفيقيات المجموعات                        | ★★★★|
| 7 | Algorithmes et processus                            | الخوارزميات والسيرورات                    | ★★★★|
| 8 | Géométrie combinatoire                              | الهندسة التوفيقية                         | ★★★★|

**Géométrie**

| # | Thème                                               | العنوان                                  | ★   |
|---|-----------------------------------------------------|------------------------------------------|-----|
| 1 | Cocyclicité et chasse aux angles (niveau IMO)       | التداور وتتبع الزوايا                     | ★★★ |
| 2 | Puissance d'un point et axe radical                 | قوة نقطة والمحور الجذري                   | ★★★ |
| 3 | Centres du triangle, droite et cercle d'Euler       | مراكز المثلث، مستقيم ودائرة أويلر         | ★★★ |
| 4 | Lemmes classiques (incentre, exincentre, symédiane) | المبرهنات الكلاسيكية المساعدة             | ★★★★|
| 5 | Homothéties et similitudes (avancé)                 | التحاكي والتشابه                          | ★★★★|
| 6 | Inversion                                           | الانعكاس                                  | ★★★★|
| 7 | Coordonnées : complexes et barycentriques           | الإحداثيات العقدية والمرجحية              | ★★★★|
| 8 | Trigonométrie au service de la géométrie            | حساب المثلثات في الهندسة                  | ★★★ |

### A.5 Université — MMC Senior / IMC — الجامعة

Recommandation : à ce niveau, l'**Analyse** est incontournable (une grande partie des épreuves
IMC). On garde les 4 domaines et on ajoute un 5ᵉ domaine « Analyse » **uniquement ici** ;
la géométrie y est plus courte.

| Domaine                       | Thèmes dans l'ordre                                                                                                                                                                      |
|-------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Algèbre (et algèbre linéaire) | 1 Polynômes (racines, interpolation) · 2 Matrices et calcul matriciel · 3 Déterminants · 4 Réduction (valeurs propres, diagonalisation) · 5 Polynômes de matrices, Cayley-Hamilton · 6 Groupes et structures · 7 Inégalités (niveau supérieur) |
| Analyse                       | 1 Suites réelles et limites · 2 Continuité, valeurs intermédiaires · 3 Dérivabilité, Rolle, accroissements finis · 4 Intégrales et inégalités intégrales · 5 Séries numériques · 6 Équations fonctionnelles en analyse · 7 Convexité |
| Arithmétique                  | 1 Congruences et groupes $(\mathbb{Z}/n\mathbb{Z})^\times$ · 2 Polynômes à coefficients entiers · 3 Équations diophantiennes · 4 Nombres algébriques et irrationalité · 5 Fonctions arithmétiques · 6 Résidus quadratiques |
| Combinatoire (et probabilités)| 1 Dénombrement et fonctions génératrices · 2 Graphes · 3 Probabilités discrètes · 4 Espérance et méthode probabiliste · 5 Combinatoire et algèbre linéaire · 6 Invariants et jeux |
| Géométrie                     | 1 Géométrie vectorielle et produit scalaire · 2 Coniques · 3 Isométries · 4 Géométrie et inégalités · 5 Géométrie combinatoire · 6 Géométrie et analyse (aires, convexes) |

Titres arabes à prévoir dans le champ `titleAr` (même logique que ci-dessus).

---

## B. Modèles de pages (mobile d'abord)

Gabarits pensés pour un écran de 375 px ; sur ordinateur, les blocs passent en 2 ou 3 colonnes.

### B.1 Composant commun : la carte « Exercice » (3 couches)

C'est la brique de toutes les séries, tests blancs, annales et examens.

```
┌─────────────────────────────────────────────┐
│ [🌱 Bon départ]  Exercice 2        ★        │
│ Mots-clés : restes, différence              │
│─────────────────────────────────────────────│
│ ÉNONCÉ (KaTeX)                              │
│ Montrer que parmi 11 entiers quelconques…   │
│                                             │
│ [ 💡 Voir l'indication ]                    │  ← fermé par défaut
│   ┌ Indication 1 — piste ─────────────────┐ │
│   │ À quoi ressemble le chiffre des…      │ │
│   └───────────────────────────────────────┘ │
│   [ Indication suivante (2/3) ]             │  ← ★★★ et plus : une par une
│                                             │
│ [ ✅ Voir la correction ]                   │  ← fermé par défaut
│   (si aucune indication n'a été ouverte :   │
│    « Tu as cherché au moins 5 minutes ? »   │
│    [Oui, je veux la correction] )           │
│                                             │
│ ☐ J'ai réussi seul  ☐ Avec indication       │  ← stocké dans le navigateur
└─────────────────────────────────────────────┘
```

- Chaque ouverture envoie un événement de statistique (`hint_open` avec son numéro, `solution_open`).
- Le corrigé professeur (barème, erreurs fréquentes) n'apparaît **jamais** sur la page publique :
  il est seulement dans les fichiers de l'onglet Professeur.
- « Chasse aux erreurs » : l'énoncé affiche une solution aux lignes numérotées ; la
  correction affiche le tableau « Ligne · Erreur · Correction ».
- « Ardoise » : affichage compact, une question par ligne, bouton unique
  « Voir les réponses » ; mode « Projeter en classe » (plein écran, gros caractères,
  une question à la fois).

### B.2 Accueil Olympiades — `/olympiades`

```
┌─────────────────────────────────────────────┐
│ Olympiades de mathématiques                 │
│ الأولمبياد في الرياضيات                     │
│ Du collège à l'université : MMC Junior,     │
│ Olympiades nationales, PAMO, IMO, IMC…      │
├─────────────────────────────────────────────┤
│ 🧭 PAR OÙ COMMENCER ?                        │
│ Ta classe : [ 3AC ▾ ]  Déjà participé ? (o/n)│
│ [ Trouver mon niveau → ]                    │
├─────────────────────────────────────────────┤
│ 📅 PROCHAINE COMPÉTITION                     │
│ MMC Junior — clôture des inscriptions        │
│ dans 12 jours (jj/mm/aaaa)                   │
│ [ Voir le calendrier ]                       │
├─────────────────────────────────────────────┤
│ ┌───────── GAMMA (vert) ─────────┐          │
│ │ Débutants · 1AC – 2AC          │          │
│ │ 32 thèmes · ▓▓▓░░░ 40 % (moi)  │          │
│ └────────────────────────────────┘          │
│ ┌───────── BÊTA (bleu) ──────────┐          │
│ │ Intermédiaires · 3AC – TC      │          │
│ └────────────────────────────────┘          │
│ ┌───────── ALPHA (violet) ───────┐          │
│ │ Lycée · 1BAC – 2BAC            │          │
│ └────────────────────────────────┘          │
│ ┌───────── ÉLITE (or) ───────────┐          │
│ │ PAMO · AMO · OFM · IMO         │          │
│ └────────────────────────────────┘          │
│ ┌───────── UNIVERSITÉ (ardoise) ─┐          │
│ │ MMC Senior · IMC               │          │
│ └────────────────────────────────┘          │
├─────────────────────────────────────────────┤
│ Accès rapides (icônes) :                    │
│ ⏱ Tests blancs · 🗄 Annales · 📖 Glossaire   │
│ 👩‍🏫 Enseignants · 👪 Parents                 │
└─────────────────────────────────────────────┘
```

La barre de progression de chaque carte n'apparaît que si l'élève a coché des thèmes « fait ».

### B.3 Page Niveau — `/olympiades/beta`

```
┌─────────────────────────────────────────────┐
│ ← Olympiades                                 │
│ BÊTA — Intermédiaires (3AC, TC)  بيتا        │
│ Compétitions : MMC Junior Bêta, Olympiades   │
│ régionales / nationales                      │
│ Ma progression : ▓▓▓▓░░░░░░ 9 / 32 thèmes    │
│ [▶ Parcours conseillé]  [⏱ Test blanc Bêta]  │
├─────────────────────────────────────────────┤
│ [Algèbre][Arithmétique][Combinatoire][Géom.] │  ← onglets, défilables
├─────────────────────────────────────────────┤
│ 1 Principes additif et multiplicatif ★   ✔   │
│ 2 Arrangements, permutations…        ★★     │
│ 3 Principe des tiroirs               ★★  🆕 │
│   mots-clés : existence, restes, paires      │
│   🌱 📝 🔍 🏋 ⛰ 🏆   (types disponibles)       │
│ 4 Raisonnement par l'absurde         ★★     │
│ …                                            │
└─────────────────────────────────────────────┘
```

Un thème « bientôt disponible » reste listé en gris (on voit la progression complète).

### B.4 Page Thème — `/olympiades/beta/combinatoire/principe-des-tiroirs`

```
┌─────────────────────────────────────────────┐
│ ← Bêta · Combinatoire                        │
│ Principe des tiroirs   مبدأ الأدراج          │
│ [BÊTA]  [★★]  ⏱ 3 séances                    │
│ Mots-clés : tiroirs, pigeonhole, existence,  │
│ restes, pire des cas                         │
│ Compétitions : MMC Junior Bêta, Olympiades   │
│ ☐ Thème fait                                 │
├─────────────────────────────────────────────┤
│ DOCUMENTS DU THÈME   [ Élève | Professeur ]  │
│                                             │
│ 📘 Fiche méthode           PDF  Word  LaTeX │  ← commune : fond bleu
│ 🌱 Pour un bon départ (4)  ▾                │
│    Énoncés                 PDF  Word  LaTeX │
│    Énoncés + indications   PDF  Word  LaTeX │
│    Corrigé                 PDF  Word  LaTeX │
│    [ Faire en ligne → ]                     │
│ 📝 Ardoise (8 questions)   ▾                │
│ 🔍 Chasse aux erreurs (1)  ▾                │
│ 🏋 Entraînement (6)        ▾                │
│ ⛰ Pour aller plus loin (3) ▾                │
│ 🏆 Défi olympique (2)      ▾                │
│ (onglet Professeur : + Corrigé professeur,  │
│  + Guide de séance, durée, barème)          │
├─────────────────────────────────────────────┤
│ JEUX QCM                                    │
│ [🎯 Je vérifie la méthode · 10 questions]    │
│ [🎲 Je m'entraîne]   Meilleur score : 8/10  │
├─────────────────────────────────────────────┤
│ ← Thème précédent        Thème suivant →    │
│ Thèmes liés : Restes et congruences (Bêta), │
│ Tiroirs avancé (Alpha), Tiroirs (Gamma)     │
└─────────────────────────────────────────────┘
```

- Chaque type est un accordéon : sur téléphone, on ouvre seulement ce qui intéresse.
- « Faire en ligne » ouvre la page de la série (clic 3) : les cartes Exercice de B.1.
- Les téléchargements directs depuis la page Thème respectent la règle des 3 clics.
- Seuls les types qui ont du contenu s'affichent.

### B.5 Page Test blanc — `/olympiades/tests-blancs/beta/1`

```
AVANT                                   PENDANT                       APRÈS
┌──────────────────────────────┐  ┌────────────────────────────┐  ┌──────────────────────────────┐
│ Test blanc Bêta n°1          │  │ ⏱ 01:23:45   [Terminer]    │  │ Test terminé (2 h 31)         │
│ Format : MMC Junior Bêta     │  │ Exercice 1 / 4             │  │ Auto-évaluation :             │
│ Durée : 2 h 30 · 4 exercices │  │ (énoncés seulement,        │  │ Ex 1 [0..7]  Ex 2 [0..7] …    │
│ Barème : 7 pts / exercice    │  │  indications masquées)     │  │ → total, comparé au barème    │
│ Consignes : sans calculatrice│  │                            │  │ Pour chaque exercice :        │
│ [Télécharger le sujet PDF]   │  │ ← Ex. préc.   Ex. suiv. →  │  │  💡 Indications  ✅ Correction│
│ [▶ Démarrer le chrono]       │  └────────────────────────────┘  │ [Corrigé PDF] [Barème PDF]    │
└──────────────────────────────┘                                  │ Thèmes à revoir : liens       │
                                                                  └──────────────────────────────┘
```

- Le chrono est enregistré dans le navigateur (on peut fermer et revenir).
- Le format (durée, nombre d'exercices, barème) est un champ de l'admin : il suit le règlement
  officiel de l'édition en cours, **à vérifier chaque année**.
- Variante « papier » pour la classe : PDF du sujet + PDF du corrigé, sans chrono en ligne.

### B.6 Page Annales — `/olympiades/annales`

```
┌─────────────────────────────────────────────┐
│ Annales                                      │
│ [MMC Junior][Ministère][PAMO][AMO][OFM][IMO] │  ← onglets compétition
│ Niveau : [Tous ▾]  Domaine : [Tous ▾]        │
├─────────────────────────────────────────────┤
│ PAMO 2025                                    │
│  🔗 Sujet officiel (site source)  ↗          │
│  Pb 1 Arithmétique ★★★  💡 ✅  (mes corr.)    │
│  Pb 2 Géométrie   ★★★★  — corrigé à venir    │
│ PAMO 2024                                    │
│  …                                           │
└─────────────────────────────────────────────┘
```

- Le sujet est un **lien** vers la source officielle (pas de copie du sujet si les droits ne
  sont pas clairs) ; mes indications et corrections sont mes propres documents.
- Chaque problème d'annale est aussi rattaché à un thème : il apparaît sur la page du thème
  dans « Annales liées ».

### B.7 Espace Enseignants — `/olympiades/enseignants`

```
┌─────────────────────────────────────────────┐
│ Espace enseignants  فضاء الأساتذة            │
│ 1. Monter un club olympiade (guide PDF)      │
│    recrutement, horaires, matériel,          │
│    autorisation de l'établissement            │
│ 2. Plan de 30 séances  [Gamma|Bêta|Alpha]    │
│    S1  Ardoise · Bon départ : Parité  ▸ docs │
│    S2  …                                     │
│ 3. Déroulé type d'une séance (90 min)        │
│ 4. Fiches professeur (filtre niveau/domaine) │
│ 5. Préparer les élèves à l'inscription       │
└─────────────────────────────────────────────┘
```

**Déroulé type d'une séance de club (90 min)**

| Temps   | Activité                                         | Type utilisé          |
|---------|--------------------------------------------------|-----------------------|
| 10 min  | Ardoise (questions flash, projetées)             | Ardoise               |
| 15 min  | Idée clé du thème (fiche méthode, 1 exemple)     | Fiche méthode         |
| 20 min  | Exercices en binômes                             | Pour un bon départ    |
| 30 min  | Recherche individuelle puis mise en commun       | Entraînement          |
| 10 min  | Chasse aux erreurs ou rédaction d'une solution   | Chasse aux erreurs    |
| 5 min   | Défi de la semaine (à rendre la séance suivante) | Défi olympique        |

**Plan sur l'année (30 séances, exemple niveau Bêta)**

| Période        | Séances | Contenu                                                                          |
|----------------|---------|----------------------------------------------------------------------------------|
| Octobre        | S1–S4   | Rédaction d'une preuve · Parité · Principes de comptage · Chasse aux angles     |
| Novembre       | S5–S8   | Divisibilité et factorisation · Principe des tiroirs (2 séances) · Identités    |
| Décembre       | S9–S11  | Restes et congruences · Pythagore et longueurs · **Test blanc n°1**              |
| Janvier        | S12–S15 | Correction du test · Invariants · Racines carrées · Thalès et similitudes        |
| Février        | S16–S19 | Inégalités de base · Carrés parfaits · Angles inscrits · Combinaisons            |
| Mars           | S20–S23 | Absurde et logique · Aires et rapports · Diophantiennes simples · **Test blanc n°2** |
| Avril          | S24–S27 | Correction · Coloriages · Télescopage · Jeux                                     |
| Mai            | S28–S30 | Annales (MMC Junior, Ministère) en conditions réelles · Bilan                    |

À recaler sur les dates réelles des épreuves de l'année (page Calendrier).

### B.8 Autres pages transversales

**« Par où commencer ? »** — 2 questions, résultat immédiat (aucune donnée envoyée) :

| Classe          | Jamais participé / débute | A déjà participé ou est à l'aise | Qualifié national / stage |
|-----------------|---------------------------|----------------------------------|---------------------------|
| 1AC, 2AC        | Gamma                     | Gamma → Bêta                     | Bêta                      |
| 3AC, TC         | Bêta                      | Bêta                             | Alpha                     |
| 1BAC, 2BAC      | Alpha                     | Alpha                            | Élite                     |
| CPGE, licence   | Université                | Université                       | Université                |

Le résultat propose : « Commence par les séries 🌱 Pour un bon départ de ces 3 thèmes : … »
(les 3 premiers thèmes du parcours du niveau).

**Parcours progressif** — liste unique et ordonnée (domaines entrelacés), case « fait » et
barre de progression stockées dans `localStorage` (clé `olymp-progress-<niveau>`), aucun compte
nécessaire.

**Calendrier** — tableau par compétition : inscription (début / fin), épreuve, lieu, lien
officiel ; mention « dates vérifiées le jj/mm/aaaa ». Les dates passées passent en gris ;
la prochaine échéance alimente le bloc de l'accueil.

**Espace Parents** — 5 questions-réponses courtes : C'est quoi une olympiade ? Pour qui ?
Combien ça coûte / comment s'inscrire ? Comment aider mon enfant à la maison (temps,
encouragement, ne pas donner la correction trop vite) ? Que gagne-t-il (raisonnement,
confiance, dossier scolaire) ? Avec liens vers le calendrier et « Par où commencer ? ».
Version arabe complète conseillée pour cette page.

**Glossaire** — une entrée par technique : nom FR + AR, définition en 2 lignes, un exemple
court, liens vers les thèmes. Premières entrées : récurrence, absurde, contraposée, invariant,
monovariant, principe des tiroirs, principe extrémal, double comptage, bijection, parité,
coloriage, IAG, Cauchy-Schwarz, réordonnement, télescopage, congruence, Fermat, Bézout,
chasse aux angles, points cocycliques, puissance d'un point, homothétie.

---

## C. Structure des données (admin EduAdmin)

Principe : **réutiliser** l'existant (`Resource` avec `category` / `audience` / `pdfUrl` /
`wordUrl` / `latexUrl` / `quizJson`, `Exam` catégorie `olympiade`, statistiques) et ajouter
uniquement ce qui manque. Types proposés en TypeScript pour coller à `src/admin/types.ts`.

### C.1 Référentiels (fichier de config, comme `academicConfig.ts`)

```ts
type OlympiadLevelId = 'gamma' | 'beta' | 'alpha' | 'elite' | 'universite';
type OlympiadDomain = 'algebre' | 'arithmetique' | 'combinatoire' | 'geometrie' | 'analyse';
type OlympiadSeriesType =
  | 'bon-depart' | 'ardoise' | 'chasse-erreurs' | 'entrainement'
  | 'plus-loin' | 'defi' | 'test-blanc' | 'annale';
type Stars = 1 | 2 | 3 | 4;
type Competition =
  | 'mmc-junior' | 'mmc-senior' | 'ministere-regional' | 'ministere-national'
  | 'pamo' | 'amo' | 'ofm' | 'imo' | 'imc';

interface OlympiadLevel {
  id: OlympiadLevelId; name: string; nameAr: string; subtitle: string;  // « Débutants (1AC, 2AC) »
  classes: string[];                 // ['1apic','2apic'] → lien avec les niveaux de la partie Cours
  competitions: Competition[]; color: string; order: number; isActive: boolean;
  domains: OlympiadDomain[];         // Université : + 'analyse'
}
```

### C.2 Thème (`olympiadThemes`) — équivalent Chapter + Course

| Champ                | Type                    | Obligatoire | Rôle                                                   |
|----------------------|-------------------------|-------------|--------------------------------------------------------|
| `title` / `titleAr`  | string                  | oui / non   | Titre FR / AR                                          |
| `slug`               | string                  | oui         | `principe-des-tiroirs` (adresse)                       |
| `levelId`            | OlympiadLevelId         | oui         |                                                        |
| `domain`             | OlympiadDomain          | oui         |                                                        |
| `order`              | number                  | oui         | Ordre dans le domaine                                  |
| `pathOrder`          | number                  | non         | Position dans le parcours progressif du niveau         |
| `stars`              | Stars                   | oui         | Badge ★                                                |
| `keywords`           | string[]                | oui         | Mots-clés sous le titre                                |
| `competitions`       | Competition[]           | non         | Badges « compétitions visées »                         |
| `summary`            | string (KaTeX)          | non         | 2 lignes d'intro (référencement)                       |
| `prerequisites`      | themeId[]               | non         | « À voir avant »                                       |
| `relatedThemeIds`    | themeId[]               | non         | « Thèmes liés »                                        |
| `sessions`           | number                  | non         | Durée indicative (en séances)                          |
| `teacherNotes`       | string                  | non         | Conseils d'animation (onglet Professeur)               |
| `status`             | 'draft' \| 'published'  | oui         | Un thème « draft » apparaît « bientôt disponible »     |

### C.3 Ressource (fichier) — **extension** de `Resource`

Même formulaire que les ressources de cours, avec en plus :

| Champ ajouté         | Type                       | Rôle                                                           |
|----------------------|----------------------------|----------------------------------------------------------------|
| `section`            | `'cours' \| 'olympiades'`  | Sépare les deux parties (défaut : `cours`)                     |
| `olympiadLevelId`    | OlympiadLevelId            |                                                                |
| `domain`             | OlympiadDomain             |                                                                |
| `themeId`            | string                     | Rattachement au thème (remplace `chapterId`)                   |
| `seriesType`         | OlympiadSeriesType \| `'fiche-methode'` \| `'guide-seance'` | Type d'exercice      |
| `fileVariant`        | `'enonces' \| 'enonces-indications' \| 'corrige-eleve' \| 'corrige-prof'` | Les 4 fichiers d'une série |
| `stars`              | Stars                      |                                                                |
| `competition`        | Competition                | Compétition visée                                              |
| `year`               | number                     | Annales et tests blancs                                        |
| `audience`           | existant                   | `corrige-prof` ⇒ forcé à `professeur`                          |
| `pdfUrl`/`wordUrl`/`latexUrl` | existant          | Les 3 formats                                                  |
| `quizJson`           | existant                   | Les 2 jeux QCM (`type: 'quiz'`, `mode` revision / exercices)    |

### C.4 Exercice (`olympiadExercises`) — les 3 couches, champ par champ

C'est ce qui permet d'afficher / masquer chaque couche sur le site.

| Champ               | Type                          | Rôle                                                              |
|---------------------|-------------------------------|-------------------------------------------------------------------|
| `themeId`           | string                        | Thème (facultatif pour les tests blancs mixtes)                   |
| `levelId`, `domain` | —                             | Copiés du thème pour les filtres                                  |
| `seriesType`        | OlympiadSeriesType            |                                                                   |
| `order`             | number                        | Numéro dans la série                                              |
| `title`             | string                        | Titre court (« Restes modulo 10 »)                                |
| `stars`             | Stars                         |                                                                   |
| `keywords`          | string[]                      |                                                                   |
| `statement`         | string (Markdown + KaTeX)     | **Énoncé**                                                        |
| `hints`             | string[] (0 à 3)              | **Indications** progressives                                      |
| `solution`          | string                        | **Correction élève**                                              |
| `teacherSolution`   | string                        | **Corrigé professeur** (jamais publié en ligne)                   |
| `grading`           | string                        | Barème                                                            |
| `commonMistakes`    | string[]                      | Erreurs fréquentes                                                |
| `answer`            | string                        | Réponse courte (ardoise, QCM de test blanc)                       |
| `errorHunt`         | `{ lines: {n, text, isError, correction?}[] }` | Uniquement « Chasse aux erreurs »                |
| `durationMin`       | number                        | Temps conseillé                                                   |
| `source`            | `{ competition, year, round?, problem?, url? }` | Annales et exercices inspirés d'une épreuve      |
| `status`            | 'draft' \| 'published'        |                                                                   |

Formulaire admin : 4 zones de texte côte à côte (Énoncé · Indications · Correction ·
Corrigé prof) avec **aperçu KaTeX en direct**, comme pour l'aperçu actuel des jeux QCM.
Bouton « Générer les fichiers LaTeX de la série » (export des 4 variantes à partir des
exercices) : évite de saisir deux fois.

### C.5 Test blanc (`olympiadMockTests`)

`title`, `levelId`, `competition`, `number`, `format` (texte : « 4 exercices, 2 h 30, sans
calculatrice »), `durationMin`, `pointsPerExercise`, `exerciseIds[]`, `instructions`,
fichiers (sujet, corrigé élève, corrigé prof en PDF/Word/LaTeX), `status`.

### C.6 Annale — **extension** de `Exam` (catégorie `olympiade`)

Ajouter à `Exam` : `competition`, `round` (« 1er tour », « finale »…), `olympiadLevelId`,
`sourceUrl` (lien officiel, obligatoire pour une annale), `problems[]` → liste d'`exerciseId`
(`seriesType: 'annale'`) avec chacun son thème. `organizer` et `year` existent déjà.

### C.7 Calendrier (`competitionEvents`)

`competition`, `edition` (année scolaire), `stage` (inscription, 1er tour, finale…),
`registrationStart`, `registrationEnd`, `examDate`, `location`, `levels[]`, `officialUrl`,
`notes`, `verifiedAt` (date de vérification), `status`.

### C.8 Glossaire (`olympiadGlossary`)

`term`, `termAr`, `slug`, `definition`, `example`, `relatedThemeIds[]`, `order`.

### C.9 Pages éditoriales

« Enseignants », « Parents », « Par où commencer ? » : collection `olympiadPages`
(`slug`, `title`, `titleAr`, `body` Markdown, `bodyAr`), plus la table de
correspondance du questionnaire en config.

### C.10 Filtres, recherche et statistiques

- **Filtres admin** (comme `AdminFilters`) : niveau · domaine · type · difficulté · compétition ·
  année · statut · mot-clé (titre + mots-clés + énoncé).
- **Événements statistiques** à ajouter à `src/lib/analytics.ts` / `stats.ts` :
  `download` (existant, + `themeId`, `seriesType`, `fileVariant`),
  `hint_open` (`exerciseId`, numéro 1-3), `solution_open` (`exerciseId`, avec ou sans
  indication ouverte avant), `quiz_score` (existant), `mocktest_finish` (durée réelle).
- **Tableaux de bord** : téléchargements par thème / type / document ; pour chaque exercice,
  taux d'ouverture de l'indication et de la correction (un exercice où 90 % ouvrent la
  correction sans indication est trop dur ou mal placé) ; score moyen par jeu QCM.

---

## D. Plan de remplissage

Objectif : une partie **utilisable et crédible** vite, puis élargir sans refaire.

### Étape 0 — Technique (avant tout contenu)
1. Référentiels (niveaux, domaines, types) et page d'accueil avec les 5 cartes.
2. Page Niveau + page Thème + composant Exercice 3 couches + liaison des fichiers.
3. Formulaire admin Thème et Exercice ; extension de Ressource et d'Annale.
4. Déplacer les sujets d'olympiades existants vers `/olympiades/annales` (+ redirections).

### Étape 1 — 3 thèmes complets par niveau (11 thèmes)
« Complet » = fiche méthode + bon départ + ardoise + entraînement + corrigés + 2 QCM.
**Fiches méthode faites** pour les 11 thèmes : sources dans `fiches-methode/` (`node build-fiches.mjs <racine du site>`,
xelatex), fichiers PDF et LaTeX servis par le site depuis `public/olympiades/fiches/`.
« Chasse aux erreurs », « plus loin » et « défi » peuvent suivre en étape 2.

| Niveau      | Thèmes prioritaires (un par domaine, les plus rentables en compétition)               |
|-------------|---------------------------------------------------------------------------------------|
| Gamma       | Parité · Principe des tiroirs (découverte) · Somme des angles                         |
| Bêta        | **Principe des tiroirs (témoin)** · Restes et congruences · Chasse aux angles         |
| Alpha       | IAG · Congruences et calcul modulaire · Invariants et monovariants                    |
| Élite       | Inégalités classiques · Cocyclicité et chasse aux angles (2 thèmes, public restreint) |

Puis : « Par où commencer ? », Glossaire (15 entrées), Calendrier de l'année en cours.
**Glossaire fait** : 22 entrées (FR + AR, définition, exemple, thèmes liés) dans `src/data/olympiadGlossary.ts`,
page `/olympiades/glossaire` avec recherche, pré-rendue côté serveur.

### Étape 2 — Rendre la partie vivante (avant la saison des épreuves)
- 1 test blanc par niveau Gamma / Bêta / Alpha, au format de l'épreuve de l'année. **Fait** : collection
  `olympiadMockTests` (exercices rangés dans le test), pages `/olympiades/tests-blancs[/niveau[/n°]]`,
  admin « Tests blancs » ; sujets dans `import/tests-blancs/`. Format (durée, nombre d'exercices) à vérifier chaque année.
- Annales : liens officiels des 3 à 5 dernières années pour MMC Junior et Ministère, puis
  PAMO et IMO ; mes corrections en commençant par les problèmes 1 et 2 (les plus accessibles).
- Espace Parents et Espace Enseignants (guide club + plan 30 séances Bêta). **Fait** : `/olympiades/parents`
  (FR + AR) et `/olympiades/enseignants` (guide du club, plans de 30 séances Gamma / Bêta / Alpha, déroulé,
  fiches professeur, inscriptions). Contenu fixe dans `src/data/olympiadGuides.ts` (pas de collection
  `olympiadPages` pour l'instant), pages pré-rendues côté serveur.
- Compléter les 11 thèmes : chasse aux erreurs, plus loin, défi. **Fait** : 6 exercices par thème
  (1 chasse aux erreurs, 3 plus loin, 2 défis), fichiers d'import dans `import/etape2/`.

### Étape 3 — Élargir domaine par domaine
- Gamma, Bêta, Alpha jusqu'à 4 thèmes par domaine (48 thèmes), en suivant le plan de séances.
  **Commencé** : le domaine manquant de chaque niveau (Gamma algèbre « Calcul astucieux et priorités opératoires »,
  Bêta algèbre « Identités remarquables et factorisations astucieuses », Alpha géométrie « Chasse aux angles avancée,
  points cocycliques »), complets : 24 exercices, 2 jeux QCM, fiche méthode. 14 thèmes en ligne au total.
- Ajouter les thèmes au rythme du club : un thème produit = une séance donnée.
- Élite : un thème par mois. Université : dernier chantier (public plus restreint).

### Étape 4 — Ajuster avec les statistiques
- Thèmes les plus téléchargés → priorité pour les séries complémentaires.
- Exercices où l'indication ne suffit pas (correction ouverte juste après) → réécrire l'indication.
- QCM avec score moyen < 50 % → revoir la fiche méthode correspondante.

### Rythme conseillé pour produire un thème
1. Fiche méthode (1 page recto-verso) → 2. Exercices dans l'admin (énoncé, indications,
correction, corrigé prof) → 3. Export LaTeX des 4 variantes, compilation PDF, Word →
4. Les 2 jeux QCM (même prompt que pour les leçons) → 5. Publication + lien dans le plan de séances.

---

## E. Étape 0 — ce qui est en place dans le code

| Élément | Où |
|---|---|
| Référentiels (5 niveaux, domaines, 8 types + fiche méthode et guide de séance, compétitions, adresses, « Par où commencer ? ») | `src/data/olympiadConfig.ts` |
| Collections `olympiadThemes` (thèmes) et `olympiadExercises` (exercices en 3 couches) | `src/lib/firestore.ts` (`olympiadService`), `firestore.rules` |
| Documents d'un thème : les **ressources** habituelles, avec `section: 'olympiades'`, `courseId` = identifiant du thème, `seriesType`, `fileVariant` | formulaire Ressource de l'admin (bascule « Olympiades ») |
| Jeux QCM d'un thème : ressource « Jeu QCM » rattachée au thème (même moteur que les leçons) | idem |
| Pages publiques : `/olympiades`, `/olympiades/<niveau>[/<domaine>]`, thème, série en ligne, jeu | `src/pages/olympiades/` |
| Carte Exercice (énoncé → indications une par une → correction, confirmation « Tu as cherché 5 minutes ? », auto-évaluation) | `src/components/olympiades/ExerciseCard.tsx` |
| Annales = anciens sujets « olympiade », déplacés à `/olympiades/annales` | `ExamsPage`, `server/page.ts`, `vercel.json` |
| Admin : Thèmes, Exercices (avec **import JSON** d'une série entière), Annales | menu « Olympiades », « Exercices olympiques », « Annales olympiades » |
| Statistiques : visites, téléchargements et scores QCM comptés comme pour une leçon ; ouvertures d'indication / de correction envoyées à Google Analytics (`olymp_hint_open`, `olymp_solution_open`) | `src/lib/stats.ts` |

Mise en ligne, dans cet ordre :
1. publier les règles Firestore (`firebase deploy --only firestore:rules`) : sans elles, les thèmes ne se chargent pas ;
2. déployer le site ;
3. créer le premier thème dans l'admin, puis ses documents, ses exercices (import JSON) et ses 2 jeux QCM.

Tests blancs : collection `olympiadMockTests` (règle Firestore à publier comme pour les thèmes), pages
`OlympiadMockTestsPage` / `OlympiadMockTestPage` (chrono gardé dans le navigateur, auto-évaluation, thèmes à revoir),
admin `MockTestList` / `MockTestForm` (exercices collés en JSON).

Espaces Enseignants et Parents : `src/data/olympiadGuides.ts` (contenu, plans de séances reliés aux thèmes
publiés par leur titre), `OlympiadTeachersPage`, `OlympiadParentsPage`, rendu serveur dans `server/render.ts`.

Glossaire : `src/data/olympiadGlossary.ts`, `OlympiadGlossaryPage`, rendu serveur `renderOlympiadGlossaryPage`.

Calendrier : collection `competitionEvents` (règle Firestore à publier), `src/lib/olympiadCalendar.ts` (phases,
prochaine échéance), page `OlympiadCalendarPage`, bandeau `NextDeadline` de l'accueil, admin « Calendrier ».

Pré-rendu serveur : pages niveau (l'onglet de domaine renvoie à la page niveau), thème (documents élève, séries,
jeux QCM) et série (énoncés seuls, ni indications ni corrections) — `server/render.ts`, `server/page.ts`, `vercel.json` ;
les séries figurent aussi dans le plan du site.

Pas encore fait (étapes suivantes) : compteurs Firestore des indications et corrections.
