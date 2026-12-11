// Figures des exercices olympiques. Chaque figure : nom de fichier, texte alternatif, construction,
// et les exercices où elle s'insère (fichier d'import, indice de l'exercice, champ).
import {
  COLORS, P, Scene, add, circlesInter, circum, dist, excenterA, foot, incenter, inter, lerp, mid, mul,
  onCircle, orthocenter, polar, reflect, secondOnCircle, sub, unit,
} from './lib.mjs';

const { blue: BLUE, orange: ORANGE, gray: GRAY } = COLORS;
const at = (file, index, field = 'statement') => ({ file, index, field });
const GA = 'gamma-somme-des-angles', BA = 'beta-chasse-aux-angles', AC = 'alpha-chasse-aux-angles-avancee-points-cocycliques',
  EC = 'elite-cocyclicite-et-chasse-aux-angles', GT = 'gamma-principe-des-tiroirs-decouverte', BT = 'beta-principe-des-tiroirs',
  AI = 'alpha-invariants-et-monovariants';

const tri = (s, A, B, C, o = {}) => s.poly([A, B, C], o);

// Triangle acutangle de référence.
const A0 = P(1.6, 3.3), B0 = P(0, 0), C0 = P(4.8, 0);

export const figures = [
// ============================ Gamma — somme des angles ============================
{ name: 'ga-pourquoi-180', title: 'Triangle ABC et parallèle à (BC) passant par A', attach: [at(GA, 3)], build() {
  const A = P(1.7, 2.6), B = P(0, 0), C = P(4.4, 0), s = new Scene();
  tri(s, A, B, C); s.line(sub(A, P(1, 0)), add(A, P(1, 0)), 1.3, 1.3, { color: BLUE }).label(add(A, P(2.6, 0)), '(d)', 90, 0.3, { color: BLUE, plain: true });
  s.angle(C, B, A, { text: '' }).angle(A, C, B, { double: true }).angle(B, A, C, { r: 0.45, color: BLUE });
  return s.pt(A, 'A', 90).pt(B, 'B', 225).pt(C, 'C', 315);
} },
{ name: 'ga-formule-polygones', title: 'Hexagone découpé en triangles par les diagonales issues d’un sommet', attach: [at(GA, 13, 'solution')], build() {
  const pts = [P(0, 0), P(2.6, -0.4), P(4.2, 1.1), P(3.9, 3), P(1.7, 3.8), P(-0.4, 2.2)], s = new Scene();
  s.poly(pts, { fill: BLUE });
  for (const k of [2, 3, 4]) s.seg(pts[0], pts[k], { color: BLUE, dashed: true });
  pts.forEach((A, i) => s.pt(A, 'ABCDEF'[i], [220, 300, 0, 45, 100, 160][i]));
  return s;
} },
{ name: 'ga-angle-exterieur', title: 'Angle extérieur en C du triangle ABC', attach: [at(GA, 16)], build() {
  const A = P(1.3, 2.6), B = P(0, 0), C = P(3.2, 0), D = P(5.2, 0), s = new Scene();
  tri(s, A, B, C); s.seg(C, D, { dashed: true });
  s.angle(A, C, D, { r: 0.55, color: BLUE, text: '?' }).angle(C, B, A).angle(B, A, C, { double: true });
  return s.pt(A, 'A', 90).pt(B, 'B', 225).pt(C, 'C', 270).pt(D, 'D', 270);
} },
{ name: 'ga-triangle-36', title: 'Triangle ABC isocèle en A avec AD = BD = BC', attach: [at(GA, 17)], build() {
  const B = P(0, 0), C = P(2, 0), A = P(1, Math.tan((72 * Math.PI) / 180)), D = inter(B, polar(1, 36), A, C), s = new Scene();
  tri(s, A, B, C); s.seg(B, D, { color: BLUE });
  s.tick(A, D).tick(B, D).tick(B, C).tick(A, B, 2).tick(A, C, 2);
  return s.pt(A, 'A', 90).pt(B, 'B', 225).pt(C, 'C', 315).pt(D, 'D', 10);
} },
{ name: 'ga-etoile', title: 'Étoile à cinq branches et ses cinq pointes', attach: [at(GA, 19)], build() {
  const V = [0, 1, 2, 3, 4].map((k) => polar(2.2, 90 + 72 * k)), s = new Scene();
  const order = [0, 2, 4, 1, 3];
  for (let i = 0; i < 5; i++) s.seg(V[order[i]], V[order[(i + 1) % 5]]);
  for (let i = 0; i < 5; i++) s.angle(V[(i + 2) % 5], V[i], V[(i + 3) % 5], { r: 0.5 });
  return s;
} },
{ name: 'ga-carre-triangle', title: 'Carré ABCD et triangle équilatéral ABE intérieur', attach: [at(GA, 22)], build() {
  const A = P(0, 0), B = P(3, 0), C = P(3, 3), D = P(0, 3), E = P(1.5, 1.5 * Math.sqrt(3)), s = new Scene();
  s.poly([A, B, C, D]); tri(s, A, B, E, { color: BLUE }); s.seg(D, E, { dashed: true }).seg(C, E, { dashed: true });
  s.tick(A, E).tick(B, E).tick(A, B);
  return s.pt(A, 'A', 225).pt(B, 'B', 315).pt(C, 'C', 45).pt(D, 'D', 135).pt(E, 'E', 270);
} },
// ============================ Bêta — chasse aux angles ============================
{ name: 'ba-paralleles', title: 'Deux droites parallèles coupées par une sécante', attach: [at(BA, 2)], build() {
  const s = new Scene(), I = P(1.5, 0), J = P(1.5 + 2 / Math.tan((65 * Math.PI) / 180), 2);
  s.seg(P(-0.5, 0), P(5, 0)).seg(P(-0.5, 2), P(5, 2)).line(I, J, 0.9, 0.9, { color: BLUE });
  s.label(P(5, 0), '(d)', 0, 0.45, { plain: true }).label(P(5, 2), '(d′)', 0, 0.45, { plain: true });
  s.angle(P(5, 0), I, J, { text: '65°' });
  return s.dot(I).dot(J);
} },
{ name: 'ba-trapeze', title: 'Trapèze ABCD de bases [AB] et [CD]', attach: [at(BA, 12)], build() {
  const A = P(0, 0), B = P(4.2, 0), D = polar(2.2, 70), C = add(D, P(2.4, 0)), s = new Scene();
  s.poly([A, B, C, D]); s.angle(B, A, D, { text: '70°' }).angle(A, D, C, { color: BLUE, text: '?' });
  return s.pt(A, 'A', 225).pt(B, 'B', 315).pt(C, 'C', 45).pt(D, 'D', 135);
} },
{ name: 'ba-triangle-or', title: 'Triangle isocèle ABC d’angle 36° en A et bissectrice [BD]', attach: [at(BA, 13)], build() {
  const B = P(0, 0), C = P(2, 0), A = P(1, Math.tan((72 * Math.PI) / 180)), D = inter(B, polar(1, 36), A, C), s = new Scene();
  tri(s, A, B, C); s.seg(B, D, { color: BLUE }); s.angle(B, A, C, { r: 0.7, text: '36°' }).angle(C, B, D, { r: 0.45 }).angle(D, B, A, { r: 0.55 });
  return s.pt(A, 'A', 90).pt(B, 'B', 225).pt(C, 'C', 315).pt(D, 'D', 10);
} },
{ name: 'ba-demi-cercle', title: 'Diamètre [AB] et point M du cercle', attach: [at(BA, 14)], build() {
  const O = P(0, 0), A = P(-2, 0), B = P(2, 0), M = onCircle(O, 2, 62), s = new Scene();
  s.circle(O, 2, { color: GRAY }); tri(s, A, B, M); s.angle(A, M, B, { r: 0.4, color: BLUE });
  return s.pt(A, 'A', 180).pt(B, 'B', 0).pt(M, 'M', 62).pt(O, 'O', 270);
} },
{ name: 'ba-mediane', title: 'Triangle ABC, M milieu de [BC] et MA = MB', attach: [at(BA, 15)], build() {
  const B = P(0, 0), C = P(4.4, 0), M = mid(B, C), A = onCircle(M, 2.2, 118), s = new Scene();
  tri(s, A, B, C); s.seg(A, M, { color: BLUE }); s.tick(M, A).tick(B, M).tick(M, C);
  return s.pt(A, 'A', 100).pt(B, 'B', 225).pt(C, 'C', 315).pt(M, 'M', 270);
} },
{ name: 'ba-bissectrices', title: 'Bissectrices de B et C qui se coupent en I', attach: [at(BA, 16)], build() {
  const A = P(1.6, 3.1), B = P(0, 0), C = P(5, 0), I = incenter(A, B, C), s = new Scene();
  tri(s, A, B, C); s.seg(B, I, { color: BLUE }).seg(C, I, { color: BLUE });
  s.angle(C, B, I, { r: 0.7 }).angle(I, B, A, { r: 0.8 }).angle(I, C, B, { r: 0.7, double: true }).angle(A, C, I, { r: 0.8, double: true });
  return s.pt(A, 'A', 90).pt(B, 'B', 225).pt(C, 'C', 315).pt(I, 'I', 90);
} },
{ name: 'ba-hauteur-bissectrice', title: 'Hauteur [AH] et bissectrice [AD] issues de A', attach: [at(BA, 17)], build() {
  const B = P(0, 0), C = P(5, 0), A = P(1.2, 3), H = foot(A, B, C), D = lerp(B, C, dist(A, B) / (dist(A, B) + dist(A, C))), s = new Scene();
  tri(s, A, B, C); s.seg(A, H, { dashed: true }).seg(A, D, { color: BLUE }); s.right(A, H, C);
  s.angle(H, A, D, { r: 1.2, color: ORANGE });
  return s.pt(A, 'A', 90).pt(B, 'B', 225).pt(C, 'C', 315).pt(H, 'H', 270).pt(D, 'D', 270);
} },
{ name: 'ba-chasse-hauteur', title: 'Triangle ABC avec B = 50° et C = 60°, hauteur [AH] et bissectrice [AD]', attach: [at(BA, 18)], build() {
  const B = P(0, 0), C = P(7, 0), A = inter(B, polar(1, 50), C, add(C, polar(1, 120))), H = foot(A, B, C);
  const D = lerp(B, C, dist(A, B) / (dist(A, B) + dist(A, C))), s = new Scene();
  tri(s, A, B, C); s.seg(A, H, { dashed: true }).seg(A, D, { color: BLUE }); s.right(A, H, C, 0.22);
  s.angle(C, B, A, { text: '50°' }).angle(A, C, B, { text: '60°' });
  return s.pt(A, 'A', 90).pt(B, 'B', 225).pt(C, 'C', 315).pt(H, 'H', 305).pt(D, 'D', 235);
} },
{ name: 'ba-hauteur-mediane', title: 'Triangle ABC rectangle en A, hauteur [AH] et médiane [AM]', attach: [at(BA, 19)], build() {
  const B = P(0, 0), C = P(5, 0), M = mid(B, C), A = onCircle(M, 2.5, 125), H = foot(A, B, C), s = new Scene();
  tri(s, A, B, C); s.right(B, A, C).seg(A, H, { dashed: true }).right(A, H, C, 0.2).seg(A, M, { color: BLUE });
  return s.pt(A, 'A', 110).pt(B, 'B', 225).pt(C, 'C', 315).pt(H, 'H', 270).pt(M, 'M', 270);
} },
{ name: 'ba-ligne-brisee', title: 'Ligne brisée ABC entre deux droites parallèles', attach: [at(BA, 20)], build() {
  const A = P(0.5, 2.6), C = P(0.8, 0), B = P(3, 1.2), X = P(4.6, 2.6), Y = P(4.6, 0), s = new Scene();
  s.seg(P(-0.5, 2.6), P(5.2, 2.6)).seg(P(-0.5, 0), P(5.2, 0)).seg(A, B, { color: BLUE }).seg(B, C, { color: BLUE });
  s.label(P(5.2, 2.6), '(d)', 0, 0.45, { plain: true }).label(P(5.2, 0), '(d′)', 0, 0.45, { plain: true });
  s.angle(X, A, B).angle(Y, C, B, { double: true }).angle(A, B, C, { r: 0.45, color: BLUE });
  return s.pt(A, 'A', 90).pt(B, 'B', 0).pt(C, 'C', 270).pt(X, 'x', 90).pt(Y, 'y', 270);
} },
{ name: 'ba-bissectrices-ext', title: 'Bissectrices extérieures en B et C qui se coupent en J', attach: [at(BA, 21)], build() {
  const A = P(1.5, 2.6), B = P(0, 0), C = P(4, 0), J = excenterA(A, B, C), s = new Scene();
  tri(s, A, B, C); s.line(A, B, 0, 1.2, { dashed: true }).line(A, C, 0, 1.2, { dashed: true });
  s.seg(B, J, { color: BLUE }).seg(C, J, { color: BLUE }).angle(B, J, C, { r: 0.45 });
  return s.pt(A, 'A', 90).pt(B, 'B', 160).pt(C, 'C', 20).pt(J, 'J', 270);
} },
{ name: 'ba-triangle-100', title: 'Triangle ABC isocèle en A d’angle 100°, bissectrice [BD]', attach: [at(BA, 22)], build() {
  const B = P(0, 0), C = P(4.4, 0), A = P(2.2, 2.2 * Math.tan((40 * Math.PI) / 180)), D = inter(B, polar(1, 20), A, C), s = new Scene();
  tri(s, A, B, C); s.seg(B, D, { color: BLUE }); s.angle(B, A, C, { r: 0.4, text: '100°' }).angle(C, B, D, { r: 0.9 }).angle(D, B, A, { r: 1 });
  return s.pt(A, 'A', 90).pt(B, 'B', 225).pt(C, 'C', 315).pt(D, 'D', 30);
} },
{ name: 'ba-point-15', title: 'Carré ABCD et point P tel que PAB = PBA = 15°', attach: [at(BA, 23)], build() {
  const A = P(0, 0), B = P(3.4, 0), C = P(3.4, 3.4), D = P(0, 3.4), Pp = P(1.7, 1.7 * Math.tan((15 * Math.PI) / 180)), s = new Scene();
  s.poly([A, B, C, D]); s.seg(A, Pp).seg(B, Pp).seg(Pp, C, { color: BLUE }).seg(Pp, D, { color: BLUE });
  s.angle(B, A, Pp, { r: 1.2, text: '15°', textDist: 0.45 }).angle(Pp, B, A, { r: 1.2, text: '15°', textDist: 0.45 });
  return s.pt(A, 'A', 225).pt(B, 'B', 315).pt(C, 'C', 45).pt(D, 'D', 135).pt(Pp, 'P', 90);
} },
// ============================ Alpha — cocyclicité ============================
{ name: 'ac-angle-centre', title: 'Angle au centre AOB et angle inscrit ACB', attach: [at(AC, 0)], build() {
  const O = P(0, 0), A = onCircle(O, 2, 220), B = onCircle(O, 2, 320), C = onCircle(O, 2, 100), s = new Scene();
  s.circle(O, 2, { color: GRAY }).seg(O, A).seg(O, B).seg(C, A, { color: BLUE }).seg(C, B, { color: BLUE });
  s.angle(A, O, B, { r: 0.45, text: '100°' }).angle(A, C, B, { r: 0.6, color: BLUE });
  return s.pt(O, 'O', 90).pt(A, 'A', 220).pt(B, 'B', 320).pt(C, 'C', 100);
} },
{ name: 'ac-quad-inscrit', title: 'Quadrilatère inscrit ABCD', attach: [at(AC, 1)], build() {
  const O = P(0, 0), A = onCircle(O, 2, 210), B = onCircle(O, 2, 270), C = onCircle(O, 2, 350), D = onCircle(O, 2, 60), s = new Scene();
  s.circle(O, 2, { color: GRAY }).poly([A, B, C, D]);
  s.angle(B, A, D, { text: '75°' }).angle(C, B, A, { text: '110°' });
  return s.pt(A, 'A', 210).pt(B, 'B', 270).pt(C, 'C', 350).pt(D, 'D', 60);
} },
{ name: 'ac-demi-cercle', title: 'Diamètre [AB] et point C du cercle', attach: [at(AC, 2)], build() {
  const O = P(0, 0), A = P(-2, 0), B = P(2, 0), C = onCircle(O, 2, 70), s = new Scene();
  s.circle(O, 2, { color: GRAY }); tri(s, A, B, C); s.angle(B, A, C, { r: 0.8, text: '35°' }).angle(A, B, C, { r: 0.45, color: BLUE, text: '?' });
  return s.pt(A, 'A', 180).pt(B, 'B', 0).pt(C, 'C', 70);
} },
{ name: 'ac-trapeze-inscrit', title: 'Trapèze ABCD inscrit dans un cercle', attach: [at(AC, 12)], build() {
  const O = P(0, 0), A = P(-Math.sqrt(3), -1), B = P(Math.sqrt(3), -1), C = P(1.2, 1.6), D = P(-1.2, 1.6), s = new Scene();
  s.circle(O, 2, { color: GRAY }).poly([A, B, C, D]);
  return s.pt(A, 'A', 210).pt(B, 'B', 330).pt(C, 'C', 50).pt(D, 'D', 130);
} },
{ name: 'ac-deux-cordes', title: 'Deux cordes [AB] et [CD] qui se coupent en P', attach: [at(AC, 13), at(AC, 19)], build() {
  const O = P(0, 0), A = onCircle(O, 2, 160), B = onCircle(O, 2, -20), C = onCircle(O, 2, 100), D = onCircle(O, 2, 250), I = inter(A, B, C, D), s = new Scene();
  s.circle(O, 2, { color: GRAY }).seg(A, B).seg(C, D).seg(A, D, { dashed: true });
  return s.pt(A, 'A', 160).pt(B, 'B', -20).pt(C, 'C', 100).pt(D, 'D', 250).pt(I, 'P', 45);
} },
{ name: 'ac-deux-cercles-diam', title: 'Cercles de diamètres [AB] et [AC]', attach: [at(AC, 14)], build() {
  const A = P(1.4, 3), B = P(0, 0), C = P(4.5, 0), H = foot(A, B, C), s = new Scene();
  s.circle(mid(A, B), dist(A, B) / 2, { color: GRAY }).circle(mid(A, C), dist(A, C) / 2, { color: GRAY });
  tri(s, A, B, C); s.seg(A, H, { color: BLUE, dashed: true });
  return s.pt(A, 'A', 90).pt(B, 'B', 200).pt(C, 'C', 340).pt(H, 'H', 290);
} },
{ name: 'ac-orthocentre', title: 'Triangle ABC, hauteurs [BE] et [CF] et orthocentre H', attach: [at(AC, 15)], build() {
  const A = A0, B = B0, C = C0, E = foot(B, A, C), F = foot(C, A, B), H = orthocenter(A, B, C), s = new Scene();
  tri(s, A, B, C); s.seg(B, E, { color: BLUE }).seg(C, F, { color: BLUE }).right(A, E, B, 0.2).right(A, F, C, 0.2);
  s.angle(B, H, C, { r: 0.4 });
  return s.pt(A, 'A', 90).pt(B, 'B', 225).pt(C, 'C', 315).pt(E, 'E', 45).pt(F, 'F', 150).pt(H, 'H', 90);
} },
{ name: 'ac-reim', title: 'Deux cercles sécants en A et B, droites (CD) et (EF)', attach: [at(AC, 16)], build() {
  const O1 = P(0, 0), r1 = 2, O2 = P(2.6, 0), r2 = 1.8, [A, B] = circlesInter(O1, r1, O2, r2);
  const C = secondOnCircle(A, polar(1, 196), O1, r1), D = secondOnCircle(A, polar(1, 16), O2, r2);
  const E = secondOnCircle(B, polar(1, 168), O1, r1), F = secondOnCircle(B, polar(1, -12), O2, r2), s = new Scene();
  s.circle(O1, r1, { color: GRAY }).circle(O2, r2, { color: GRAY }).seg(C, D).seg(E, F).seg(C, E, { color: BLUE }).seg(D, F, { color: BLUE });
  return s.pt(A, 'A', 80).pt(B, 'B', 280).pt(C, 'C', 180).pt(D, 'D', 20).pt(E, 'E', 180).pt(F, 'F', 340);
} },
{ name: 'ac-tangentes', title: 'Tangentes (PA) et (PB) issues d’un point P extérieur', attach: [at(AC, 17)], build() {
  const O = P(0, 0), r = 1.8, Pp = P(4.4, 0), t = Math.acos(r / 4.4) * (180 / Math.PI), A = polar(r, t), B = polar(r, -t), C = polar(r, 180), s = new Scene();
  s.circle(O, r, { color: GRAY }).seg(Pp, A).seg(Pp, B).seg(O, A, { dashed: true }).seg(O, B, { dashed: true }).seg(C, A, { color: BLUE }).seg(C, B, { color: BLUE });
  return s.pt(O, 'O', 200).pt(Pp, 'P', 0).pt(A, 'A', 80).pt(B, 'B', 280).pt(C, 'C', 180);
} },
{ name: 'ac-chasse-cercle', title: 'Points A, B, C, D sur un cercle de centre O', attach: [at(AC, 18)], build() {
  const O = P(0, 0), A = onCircle(O, 2, 230), B = onCircle(O, 2, 310), C = onCircle(O, 2, 0), D = onCircle(O, 2, 130), s = new Scene();
  s.circle(O, 2, { color: GRAY }).poly([A, B, C, D]).seg(A, C).seg(B, D).seg(O, A, { dashed: true }).seg(O, B, { dashed: true });
  s.angle(A, O, B, { r: 0.35, text: '80°' }).angle(B, D, C, { r: 0.6, text: '25°' });
  return s.pt(O, 'O', 120).pt(A, 'A', 230).pt(B, 'B', 310).pt(C, 'C', 0).pt(D, 'D', 130);
} },
{ name: 'ac-orthique', title: 'Triangle ABC, pieds des hauteurs D, E, F et orthocentre H', attach: [at(AC, 20)], build() {
  const A = A0, B = B0, C = C0, D = foot(A, B, C), E = foot(B, A, C), F = foot(C, A, B), H = orthocenter(A, B, C), s = new Scene();
  tri(s, A, B, C); s.seg(A, D, { dashed: true }).seg(B, E, { dashed: true }).seg(C, F, { dashed: true }); tri(s, D, E, F, { color: BLUE });
  return s.pt(A, 'A', 90).pt(B, 'B', 225).pt(C, 'C', 315).pt(D, 'D', 270).pt(E, 'E', 45).pt(F, 'F', 150).pt(H, 'H', 200);
} },
{ name: 'ac-carre-cercle', title: 'Carré ABCD inscrit et point P du petit arc AB', attach: [at(AC, 21)], build() {
  const O = P(0, 0), A = onCircle(O, 2, 225), B = onCircle(O, 2, 315), C = onCircle(O, 2, 45), D = onCircle(O, 2, 135), Q = onCircle(O, 2, 260), s = new Scene();
  s.circle(O, 2, { color: GRAY }).poly([A, B, C, D]).seg(Q, A, { color: BLUE }).seg(Q, B, { color: BLUE }).seg(Q, C, { dashed: true }).seg(Q, D, { dashed: true });
  return s.pt(A, 'A', 225).pt(B, 'B', 315).pt(C, 'C', 45).pt(D, 'D', 135).pt(Q, 'P', 260);
} },
{ name: 'ac-euler', title: 'Pied de hauteur D et milieux M, N, L : quatre points cocycliques', attach: [at(AC, 22)], build() {
  const A = P(1.4, 3.2), B = P(0, 0), C = P(5, 0), D = foot(A, B, C), M = mid(B, C), N = mid(A, B), L = mid(A, C), k = circum(N, L, M), s = new Scene();
  tri(s, A, B, C); s.seg(A, D, { dashed: true }).right(A, D, C, 0.2).circle(k.O, k.r, { color: BLUE, dashed: true });
  return s.pt(A, 'A', 90).pt(B, 'B', 200).pt(C, 'C', 340).pt(D, 'D', 270).pt(M, 'M', 270).pt(N, 'N', 150).pt(L, 'L', 40);
} },
{ name: 'ac-tangente-ef', title: 'Tangente en A au cercle circonscrit et droite (EF)', attach: [at(AC, 23)], build() {
  const A = P(1.5, 3.3), B = P(0, 0), C = P(4.6, 0), k = circum(A, B, C), E = foot(B, A, C), F = foot(C, A, B), t = unit({ x: -(A.y - k.O.y), y: A.x - k.O.x }), s = new Scene();
  s.circle(k.O, k.r, { color: GRAY }); tri(s, A, B, C); s.seg(B, E, { dashed: true }).seg(C, F, { dashed: true }).seg(E, F, { color: BLUE });
  s.seg(sub(A, mul(t, 2.4)), add(A, mul(t, 2.4)), { color: BLUE });
  return s.pt(A, 'A', 90).pt(B, 'B', 225).pt(C, 'C', 315).pt(E, 'E', 30).pt(F, 'F', 160).pt(k.O, 'O', 270);
} },
// ============================ Élite — cocyclicité ============================
{ name: 'ec-quad-inscrit', title: 'Quadrilatère convexe ABCD inscrit dans un cercle', attach: [at(EC, 0)], build() {
  const O = P(0, 0), A = onCircle(O, 2, 200), B = onCircle(O, 2, 285), C = onCircle(O, 2, 15), D = onCircle(O, 2, 110), s = new Scene();
  s.circle(O, 2, { color: GRAY }).poly([A, B, C, D]).angle(B, A, D).angle(D, C, B, { double: true });
  return s.pt(A, 'A', 200).pt(B, 'B', 285).pt(C, 'C', 15).pt(D, 'D', 110);
} },
{ name: 'ec-pieds-hauteurs', title: 'Pieds E et F des hauteurs issues de B et C', attach: [at(EC, 2), at(EC, 12)], build() {
  const A = A0, B = B0, C = C0, E = foot(B, A, C), F = foot(C, A, B), s = new Scene();
  tri(s, A, B, C); s.seg(B, E, { dashed: true }).seg(C, F, { dashed: true }).right(B, E, A, 0.2).right(C, F, A, 0.2).seg(E, F, { color: BLUE });
  return s.pt(A, 'A', 90).pt(B, 'B', 225).pt(C, 'C', 315).pt(E, 'E', 45).pt(F, 'F', 150);
} },
{ name: 'ec-trapeze-isocele', title: 'Trapèze isocèle ABCD', attach: [at(EC, 3)], build() {
  const A = P(0, 0), B = P(4.4, 0), C = P(3.3, 2.2), D = P(1.1, 2.2), s = new Scene();
  s.poly([A, B, C, D]).tick(A, D).tick(B, C).seg(P(2.2, -0.4), P(2.2, 2.6), { color: GRAY, dashed: true });
  return s.pt(A, 'A', 225).pt(B, 'B', 315).pt(C, 'C', 45).pt(D, 'D', 135);
} },
{ name: 'ec-symetrique-orthocentre', title: 'Orthocentre H et son symétrique H′ par rapport à (BC)', attach: [at(EC, 13)], build() {
  const A = A0, B = B0, C = C0, k = circum(A, B, C), H = orthocenter(A, B, C), H2 = reflect(H, B, C), s = new Scene();
  s.circle(k.O, k.r, { color: GRAY }); tri(s, A, B, C); s.seg(A, H2, { dashed: true }).dot(foot(A, B, C));
  return s.pt(A, 'A', 90).pt(B, 'B', 200).pt(C, 'C', 340).pt(H, 'H', 30).pt(H2, 'H′', 270);
} },
{ name: 'ec-tangente-secante', title: 'Tangente en A qui coupe (BC) en T', attach: [at(EC, 14)], build() {
  const A = P(1.2, 2.4), B = P(1.6, -0.6), C = P(4.6, 0.1), k = circum(A, B, C), t = unit({ x: -(A.y - k.O.y), y: A.x - k.O.x }), T = inter(A, add(A, t), B, C), s = new Scene();
  s.circle(k.O, k.r, { color: GRAY }); tri(s, A, B, C); s.seg(T, C, { dashed: true }).seg(T, A, { color: BLUE });
  return s.pt(A, 'A', 110).pt(B, 'B', 270).pt(C, 'C', 0).pt(T, 'T', 200);
} },
{ name: 'ec-deux-cercles', title: 'Deux cercles sécants en A et B, droite (MN) passant par A', attach: [at(EC, 15)], build() {
  const O1 = P(0, 0), r1 = 2, O2 = P(2.7, 0), r2 = 1.7, [A, B] = circlesInter(O1, r1, O2, r2);
  const M = secondOnCircle(A, polar(1, 200), O1, r1), N = secondOnCircle(A, polar(1, 20), O2, r2), s = new Scene();
  s.circle(O1, r1, { color: GRAY }).circle(O2, r2, { color: GRAY }).seg(M, N); tri(s, M, B, N, { color: BLUE });
  return s.pt(A, 'A', 90).pt(B, 'B', 270).pt(M, 'M', 180).pt(N, 'N', 0);
} },
{ name: 'ec-pole-sud', title: 'Centre I du cercle inscrit et point M sur le cercle circonscrit', attach: [at(EC, 16)], build() {
  const A = P(1.3, 3.3), B = P(0, 0), C = P(4.8, 0), k = circum(A, B, C), I = incenter(A, B, C), M = secondOnCircle(A, sub(I, A), k.O, k.r), s = new Scene();
  s.circle(k.O, k.r, { color: GRAY }); tri(s, A, B, C); s.seg(A, M, { color: BLUE }).seg(M, B, { dashed: true }).seg(M, C, { dashed: true }).seg(B, I, { dashed: true });
  return s.pt(A, 'A', 90).pt(B, 'B', 200).pt(C, 'C', 340).pt(I, 'I', 0).pt(M, 'M', 270);
} },
{ name: 'ec-brahmagupta', title: 'Quadrilatère inscrit à diagonales perpendiculaires', attach: [at(EC, 17)], build() {
  const O = P(0, 0), A = P(-Math.sqrt(4 - 0.16), -0.4), C = P(Math.sqrt(4 - 0.16), -0.4), B = P(0.5, -Math.sqrt(4 - 0.25)), D = P(0.5, Math.sqrt(4 - 0.25)), I = P(0.5, -0.4);
  const Hh = foot(I, A, B), M = inter(I, Hh, C, D), s = new Scene();
  s.circle(O, 2, { color: GRAY }).poly([A, B, C, D]).seg(A, C).seg(B, D).right(C, I, D, 0.2).seg(Hh, M, { color: BLUE }).right(B, Hh, I, 0.18);
  return s.pt(A, 'A', 180).pt(B, 'B', 270).pt(C, 'C', 0).pt(D, 'D', 90).pt(I, 'P', 225).pt(M, 'M', 45);
} },
{ name: 'ec-cercle-orthocentre', title: 'Points A, E, H, F sur un même cercle', attach: [at(EC, 18)], build() {
  const A = A0, B = B0, C = C0, E = foot(B, A, C), F = foot(C, A, B), H = orthocenter(A, B, C), s = new Scene();
  tri(s, A, B, C); s.seg(B, E).seg(C, F).circle(mid(A, H), dist(A, H) / 2, { color: BLUE, dashed: true });
  return s.pt(A, 'A', 90).pt(B, 'B', 225).pt(C, 'C', 315).pt(E, 'E', 30).pt(F, 'F', 160).pt(H, 'H', 270);
} },
{ name: 'ec-simson', title: 'Droite de Simson du point P', attach: [at(EC, 19)], build() {
  const A = P(1.2, 3.2), B = P(0, 0), C = P(4.6, 0), k = circum(A, B, C), Pp = onCircle(k.O, k.r, 255), D = foot(Pp, B, C), E = foot(Pp, C, A), F = foot(Pp, A, B), s = new Scene();
  s.circle(k.O, k.r, { color: GRAY }); tri(s, A, B, C); s.line(A, B, 0, 0.9, { dashed: true });
  s.seg(Pp, D, { dashed: true }).seg(Pp, E, { dashed: true }).seg(Pp, F, { dashed: true }).line(F, E, 0.4, 0.4, { color: BLUE });
  return s.pt(A, 'A', 90).pt(B, 'B', 160).pt(C, 'C', 0).pt(Pp, 'P', 270).pt(D, 'D', 60).pt(E, 'E', 30).pt(F, 'F', 180);
} },
{ name: 'ec-miquel', title: 'Cercles AEF, BFD, CDE et leur point commun M', attach: [at(EC, 20)], build() {
  const A = P(1.6, 3.4), B = P(0, 0), C = P(5, 0), D = lerp(B, C, 0.55), E = lerp(C, A, 0.45), F = lerp(A, B, 0.4);
  const k1 = circum(A, E, F), k2 = circum(B, F, D), k3 = circum(C, D, E), [X, Y] = circlesInter(k1.O, k1.r, k2.O, k2.r);
  const M = dist(X, F) > dist(Y, F) ? X : Y, s = new Scene();
  tri(s, A, B, C); s.circle(k1.O, k1.r, { color: GRAY }).circle(k2.O, k2.r, { color: GRAY }).circle(k3.O, k3.r, { color: GRAY });
  return s.pt(A, 'A', 90).pt(B, 'B', 200).pt(C, 'C', 340).pt(D, 'D', 270).pt(E, 'E', 30).pt(F, 'F', 160).pt(M, 'M', 80, { color: BLUE });
} },
{ name: 'ec-symetrique-milieu', title: 'Orthocentre H, milieu M de [BC] et point A′ diamétralement opposé à A', attach: [at(EC, 21)], build() {
  const A = A0, B = B0, C = C0, k = circum(A, B, C), H = orthocenter(A, B, C), A2 = sub(mul(k.O, 2), A), M = mid(B, C), s = new Scene();
  s.circle(k.O, k.r, { color: GRAY }); tri(s, A, B, C); s.seg(A, A2, { dashed: true }).seg(H, A2, { color: BLUE });
  return s.pt(A, 'A', 90).pt(B, 'B', 200).pt(C, 'C', 340).pt(H, 'H', 150).pt(M, 'M', 250).pt(A2, 'A′', 300).pt(k.O, 'O', 20);
} },
{ name: 'ec-ptolemee', title: 'Quadrilatère inscrit ABCD et ses diagonales', attach: [at(EC, 22)], build() {
  const O = P(0, 0), A = onCircle(O, 2, 195), B = onCircle(O, 2, 280), C = onCircle(O, 2, 350), D = onCircle(O, 2, 100), s = new Scene();
  s.circle(O, 2, { color: GRAY }).poly([A, B, C, D]).seg(A, C, { color: BLUE }).seg(B, D, { color: BLUE });
  return s.pt(A, 'A', 195).pt(B, 'B', 280).pt(C, 'C', 350).pt(D, 'D', 100);
} },
{ name: 'ec-tangentes-diam-bc', title: 'Cercle de diamètre [BC] et tangentes en E et F', attach: [at(EC, 23)], build() {
  const A = P(1.8, 3.6), B = P(0, 0), C = P(4.6, 0), M = mid(B, C), r = dist(B, C) / 2, E = foot(B, A, C), F = foot(C, A, B), H = orthocenter(A, B, C);
  const tE = unit({ x: -(E.y - M.y), y: E.x - M.x }), tF = unit({ x: -(F.y - M.y), y: F.x - M.x }), N = inter(E, add(E, tE), F, add(F, tF)), s = new Scene();
  s.circle(M, r, { color: GRAY }); tri(s, A, B, C); s.seg(E, N, { color: BLUE }).seg(F, N, { color: BLUE }).line(A, foot(A, B, C), 0, 0, { dashed: true });
  return s.pt(A, 'A', 90).pt(B, 'B', 200).pt(C, 'C', 340).pt(E, 'E', 20).pt(F, 'F', 160).pt(M, 'M', 270).pt(H, 'H', 0);
} },
{ name: 'fiche-deux-tangentes', title: 'Deux cercles sécants en P et Q, tangentes en A et B qui se coupent en T', attach: [], build() {
  const O1 = P(0, 0), r1 = 1.8, O2 = P(2.8, 0.2), r2 = 1.6, [Q, Pp] = circlesInter(O1, r1, O2, r2);
  const A = secondOnCircle(Pp, polar(1, 195), O1, r1), B = secondOnCircle(Pp, polar(1, 15), O2, r2);
  const tA = { x: -(A.y - O1.y), y: A.x - O1.x }, tB = { x: -(B.y - O2.y), y: B.x - O2.x }, T = inter(A, add(A, tA), B, add(B, tB)), k = circum(A, T, B), s = new Scene();
  s.circle(O1, r1, { color: GRAY }).circle(O2, r2, { color: GRAY }).seg(A, B).seg(A, T, { color: BLUE }).seg(B, T, { color: BLUE }).seg(Q, A, { dashed: true }).seg(Q, B, { dashed: true });
  s.circle(k.O, k.r, { color: ORANGE, dashed: true });
  return s.pt(Pp, 'P', 270).pt(Q, 'Q', 90).pt(A, 'A', 200).pt(B, 'B', 340).pt(T, 'T', 270);
} },
// ============================ Autres thèmes ============================
{ name: 'gt-points-carre', title: 'Carré de côté 2 découpé en 4 carrés de côté 1', attach: [at(GT, 14, 'solution')], build() {
  const s = new Scene();
  s.poly([P(0, 0), P(4, 0), P(4, 4), P(0, 4)]).seg(P(2, 0), P(2, 4), { dashed: true }).seg(P(0, 2), P(4, 2), { dashed: true });
  [P(0.6, 0.7), P(3.1, 0.5), P(3.4, 3.2), P(0.8, 3.4), P(1.5, 1.3)].forEach((A) => s.dot(A, { color: BLUE }));
  s.seg(P(0, 0), P(2, 2), { color: ORANGE }).label(P(1, 1), '√2', 135, 0.35, { color: ORANGE, plain: true });
  return s;
} },
{ name: 'bt-triangle', title: 'Triangle équilatéral de côté 2 découpé en 4 triangles de côté 1', attach: [at(BT, 12)], build() {
  const A = P(0, 0), B = P(4, 0), C = P(2, 2 * Math.sqrt(3)), s = new Scene();
  tri(s, A, B, C); tri(s, mid(A, B), mid(B, C), mid(C, A), { dashed: true });
  return s;
} },
{ name: 'bt-51-points', title: 'Carré de côté 1 découpé en 25 carrés de côté 1/5', attach: [at(BT, 18, 'solution')], build() {
  const s = new Scene(), k = 0.9;
  for (let i = 1; i < 5; i++) s.seg(P(i * k, 0), P(i * k, 5 * k), { color: GRAY, width: 0.8 }).seg(P(0, i * k), P(5 * k, i * k), { color: GRAY, width: 0.8 });
  s.poly([P(0, 0), P(5 * k, 0), P(5 * k, 5 * k), P(0, 5 * k)]);
  const c = P(2.5 * k, 2.5 * k); s.circle(c, (k * Math.SQRT2) / 2, { color: BLUE });
  [P(2.2 * k, 2.3 * k), P(2.75 * k, 2.2 * k), P(2.4 * k, 2.8 * k)].forEach((A) => s.dot(A, { color: ORANGE }));
  return s;
} },
{ name: 'ai-echiquier', title: 'Échiquier 8 × 8 privé de deux coins opposés', attach: [at(AI, 2)], build() {
  const s = new Scene(), k = 0.5;
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    const removed = (i === 0 && j === 0) || (i === 7 && j === 7);
    s.cell(i * k, j * k, k, removed ? '#ffffff' : (i + j) % 2 ? '#ffffff' : '#374151', { color: removed ? '#ffffff' : GRAY });
  }
  s.seg(P(0.08, 0.08), P(k - 0.08, k - 0.08), { color: ORANGE }).seg(P(0.08, k - 0.08), P(k - 0.08, 0.08), { color: ORANGE });
  s.seg(P(7 * k + 0.08, 7 * k + 0.08), P(8 * k - 0.08, 8 * k - 0.08), { color: ORANGE }).seg(P(7 * k + 0.08, 8 * k - 0.08), P(8 * k - 0.08, 7 * k + 0.08), { color: ORANGE });
  return s;
} },
{ name: 'ai-tetrominos', title: 'Quadrillage 10 × 10 colorié selon (i + j) modulo 4, et une pièce 1 × 4', attach: [at(AI, 15, 'solution')], build() {
  const s = new Scene(), k = 0.4, cols = ['#bfdbfe', '#fed7aa', '#bbf7d0', '#e9d5ff'];
  for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) s.cell(i * k, j * k, k, cols[(i + j) % 4], { color: '#ffffff' });
  s.poly([P(2 * k, 6 * k), P(6 * k, 6 * k), P(6 * k, 7 * k), P(2 * k, 7 * k)], { color: '#111827', width: 2.4 });
  return s;
} },
];

// Tests blancs : (niveau, numéro de l'exercice, champ).
export const mockFigures = [
{ name: 'tb-gamma-dix-points', title: 'Carré de côté 3 découpé en 9 carrés de côté 1', test: 'gamma-1', index: 2, field: 'solution', build() {
  const s = new Scene(), k = 1.2;
  s.poly([P(0, 0), P(3 * k, 0), P(3 * k, 3 * k), P(0, 3 * k)]);
  for (let i = 1; i < 3; i++) s.seg(P(i * k, 0), P(i * k, 3 * k), { dashed: true }).seg(P(0, i * k), P(3 * k, i * k), { dashed: true });
  s.seg(P(0, 0), P(k, k), { color: ORANGE }).label(P(k / 2, k / 2), '√2', 135, 0.3, { color: ORANGE, plain: true });
  return s;
} },
{ name: 'tb-beta-bissectrice', title: 'Triangle ABC rectangle en A, hauteur [AH] et bissectrice [AD] de l’angle HAC', test: 'beta-1', index: 1, field: 'statement', build() {
  const B = P(0, 0), C = P(5, 0), M = mid(B, C), A = onCircle(M, 2.5, 120), H = foot(A, B, C);
  const u = unit(sub(H, A)), v = unit(sub(C, A)), D = inter(A, add(A, add(u, v)), B, C), s = new Scene();
  tri(s, A, B, C); s.right(B, A, C).seg(A, H, { dashed: true }).right(A, H, C, 0.2).seg(A, D, { color: BLUE });
  s.angle(H, A, D, { r: 0.9 }).angle(D, A, C, { r: 1 });
  return s.pt(A, 'A', 100).pt(B, 'B', 225).pt(C, 'C', 315).pt(H, 'H', 270).pt(D, 'D', 270);
} },
{ name: 'tb-alpha-incentre', title: 'Parallèle à (BC) passant par le centre I du cercle inscrit', test: 'alpha-1', index: 3, field: 'statement', build() {
  const A = P(1.7, 3.4), B = P(0, 0), C = P(5, 0), I = incenter(A, B, C), D = inter(I, add(I, P(1, 0)), A, B), E = inter(I, add(I, P(1, 0)), A, C), s = new Scene();
  tri(s, A, B, C); s.seg(D, E, { color: BLUE }).seg(B, I, { dashed: true }).seg(C, I, { dashed: true });
  return s.pt(A, 'A', 90).pt(B, 'B', 225).pt(C, 'C', 315).pt(I, 'I', 270).pt(D, 'D', 160).pt(E, 'E', 20);
} },
];

/** Figures des fiches méthode : nom de la figure, slug de la fiche. */
export const ficheFigures = [
  { slug: 'gamma-somme-des-angles', name: 'ga-pourquoi-180', where: 'idea' },
  { slug: 'beta-chasse-aux-angles', name: 'ba-mediane' },
  { slug: 'beta-principe-des-tiroirs', name: 'gt-points-carre' },
  { slug: 'alpha-chasse-aux-angles-avancee-points-cocycliques', name: 'ec-pieds-hauteurs' },
  { slug: 'elite-cocyclicite-et-chasse-aux-angles', name: 'fiche-deux-tangentes' },
];
