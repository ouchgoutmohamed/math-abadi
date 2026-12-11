// Petite bibliothèque de figures : géométrie calculée en JS, sortie SVG (site) et TikZ (fiches PDF).
// Coordonnées en cm, axe des y vers le haut.

// ---------- Géométrie ----------
export const P = (x, y) => ({ x, y });
export const add = (a, b) => P(a.x + b.x, a.y + b.y);
export const sub = (a, b) => P(a.x - b.x, a.y - b.y);
export const mul = (a, k) => P(a.x * k, a.y * k);
export const len = (a) => Math.hypot(a.x, a.y);
export const dist = (a, b) => len(sub(a, b));
export const unit = (a) => mul(a, 1 / len(a));
export const rad = (deg) => (deg * Math.PI) / 180;
export const deg = (r) => (r * 180) / Math.PI;
export const polar = (r, d) => P(r * Math.cos(rad(d)), r * Math.sin(rad(d)));
export const onCircle = (O, r, d) => add(O, polar(r, d));
export const mid = (a, b) => P((a.x + b.x) / 2, (a.y + b.y) / 2);
export const lerp = (a, b, t) => add(a, mul(sub(b, a), t));
export const perp = (v) => P(-v.y, v.x);
export const angleOf = (v) => deg(Math.atan2(v.y, v.x));

/** Intersection des droites (AB) et (CD). */
export function inter(A, B, C, D) {
  const d1 = sub(B, A), d2 = sub(D, C);
  const den = d1.x * d2.y - d1.y * d2.x;
  if (Math.abs(den) < 1e-12) throw new Error('droites parallèles');
  const t = ((C.x - A.x) * d2.y - (C.y - A.y) * d2.x) / den;
  return add(A, mul(d1, t));
}
/** Projeté orthogonal de M sur (AB). */
export function foot(M, A, B) {
  const d = sub(B, A);
  const t = ((M.x - A.x) * d.x + (M.y - A.y) * d.y) / (d.x * d.x + d.y * d.y);
  return add(A, mul(d, t));
}
export const reflect = (M, A, B) => sub(mul(foot(M, A, B), 2), M);
export function circum(A, B, C) {
  const d = 2 * (A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y));
  const a2 = A.x * A.x + A.y * A.y, b2 = B.x * B.x + B.y * B.y, c2 = C.x * C.x + C.y * C.y;
  const O = P((a2 * (B.y - C.y) + b2 * (C.y - A.y) + c2 * (A.y - B.y)) / d, (a2 * (C.x - B.x) + b2 * (A.x - C.x) + c2 * (B.x - A.x)) / d);
  return { O, r: dist(O, A) };
}
export function incenter(A, B, C) {
  const a = dist(B, C), b = dist(C, A), c = dist(A, B), s = a + b + c;
  return P((a * A.x + b * B.x + c * C.x) / s, (a * A.y + b * B.y + c * C.y) / s);
}
/** Centre du cercle exinscrit opposé à A. */
export function excenterA(A, B, C) {
  const a = dist(B, C), b = dist(C, A), c = dist(A, B), s = -a + b + c;
  return P((-a * A.x + b * B.x + c * C.x) / s, (-a * A.y + b * B.y + c * C.y) / s);
}
export function orthocenter(A, B, C) {
  return inter(A, foot(A, B, C), B, foot(B, C, A));
}
/** Second point d'intersection de la droite passant par M (point du cercle) de direction u avec le cercle (O, r). */
export function secondOnCircle(M, u, O, r) {
  const d = unit(u), f = sub(M, O);
  const b = 2 * (f.x * d.x + f.y * d.y);
  const c = f.x * f.x + f.y * f.y - r * r;
  const roots = [(-b + Math.sqrt(b * b - 4 * c)) / 2, (-b - Math.sqrt(b * b - 4 * c)) / 2];
  const t = Math.abs(roots[0]) > Math.abs(roots[1]) ? roots[0] : roots[1];
  return add(M, mul(d, t));
}
/** Points d'intersection de deux cercles (le premier « à gauche » de O1O2). */
export function circlesInter(O1, r1, O2, r2) {
  const d = dist(O1, O2), a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(r1 * r1 - a * a);
  const base = add(O1, mul(sub(O2, O1), a / d)), n = mul(perp(unit(sub(O2, O1))), h);
  return [add(base, n), sub(base, n)];
}

// ---------- Scène ----------
const INK = '#1f2937', BLUE = '#2563eb', ORANGE = '#ea580c', GRAY = '#9ca3af';
export const COLORS = { ink: INK, blue: BLUE, orange: ORANGE, gray: GRAY };

export class Scene {
  constructor() { this.items = []; this.extra = []; }
  seg(A, B, o = {}) { this.items.push({ k: 'seg', A, B, ...o }); return this; }
  /** Droite (AB) prolongée de a cm avant A et b cm après B. */
  line(A, B, a = 1, b = 1, o = {}) { const u = unit(sub(B, A)); return this.seg(sub(A, mul(u, a)), add(B, mul(u, b)), o); }
  poly(pts, o = {}) { this.items.push({ k: 'poly', pts, ...o }); return this; }
  circle(O, r, o = {}) { this.items.push({ k: 'circle', O, r, ...o }); return this; }
  dot(A, o = {}) { this.items.push({ k: 'dot', A, ...o }); return this; }
  /** Nom d'un point : direction en degrés, distance en cm. */
  label(A, text, dir = 90, d = 0.32, o = {}) { this.items.push({ k: 'label', A: add(A, polar(d, dir)), text, ...o }); return this; }
  pt(A, text, dir = 90, o = {}) { this.dot(A, o); return this.label(A, text, dir, 0.32, o); }
  /** Arc d'angle en O, de [OA) vers [OB), du côté du plus petit angle. */
  angle(A, O, B, o = {}) {
    const r = o.r ?? 0.5;
    const a1 = angleOf(sub(A, O));
    let delta = angleOf(sub(B, O)) - a1;
    while (delta > 180) delta -= 360;
    while (delta <= -180) delta += 360;
    this.items.push({ k: 'arc', O, r, a1, delta, color: o.color ?? ORANGE, double: o.double });
    if (o.text) {
      const bis = a1 + delta / 2;
      this.items.push({ k: 'label', A: add(O, polar(r + (o.textDist ?? 0.32), bis)), text: o.text, color: o.color ?? ORANGE, small: true, plain: true });
    }
    return this;
  }
  right(A, O, B, s = 0.25, o = {}) {
    const u = mul(unit(sub(A, O)), s), v = mul(unit(sub(B, O)), s);
    this.items.push({ k: 'path', pts: [add(O, u), add(add(O, u), v), add(O, v)], color: o.color ?? INK, width: 0.8 });
    return this;
  }
  /** Case de quadrillage (x, y, côté) remplie. */
  cell(x, y, side, fill, o = {}) { return this.poly([P(x, y), P(x + side, y), P(x + side, y + side), P(x, y + side)], { fill, width: 0.6, color: o.color ?? GRAY, opacity: o.opacity ?? 1, fillName: o.fillName, ...o }); }
  /** n petits traits au milieu de [AB] (longueurs égales). */
  tick(A, B, n = 1) {
    const M = mid(A, B), u = unit(sub(B, A)), v = mul(perp(u), 0.13);
    for (let i = 0; i < n; i++) { const c = add(M, mul(u, (i - (n - 1) / 2) * 0.09)); this.items.push({ k: 'seg', A: sub(c, v), B: add(c, v), width: 1 }); }
    return this;
  }

  bbox() {
    const xs = [], ys = [];
    const pushP = (A, m = 0) => { xs.push(A.x - m, A.x + m); ys.push(A.y - m, A.y + m); };
    for (const it of this.items) {
      if (it.k === 'seg') { pushP(it.A); pushP(it.B); }
      else if (it.k === 'poly' || it.k === 'path') it.pts.forEach((A) => pushP(A));
      else if (it.k === 'circle') pushP(it.O, it.r);
      else if (it.k === 'dot') pushP(it.A);
      else if (it.k === 'label') pushP(it.A, 0.22);
      else if (it.k === 'arc') pushP(it.O, 0);
    }
    const m = 0.15;
    return { x0: Math.min(...xs) - m, x1: Math.max(...xs) + m, y0: Math.min(...ys) - m, y1: Math.max(...ys) + m };
  }

  svg(title) {
    const S = 42, b = this.bbox();
    const X = (A) => ((A.x - b.x0) * S).toFixed(1), Y = (A) => ((b.y1 - A.y) * S).toFixed(1);
    const w = ((b.x1 - b.x0) * S).toFixed(0), h = ((b.y1 - b.y0) * S).toFixed(0);
    const out = [];
    const stroke = (it) => `stroke="${it.color ?? INK}" stroke-width="${it.width ?? 1.6}"${it.dashed ? ' stroke-dasharray="6 4"' : ''} stroke-linecap="round" stroke-linejoin="round" fill="${it.fill ?? 'none'}"${it.fill ? ` fill-opacity="${it.opacity ?? 0.12}"` : ''}`;
    for (const it of this.items) {
      if (it.k === 'seg') out.push(`<line x1="${X(it.A)}" y1="${Y(it.A)}" x2="${X(it.B)}" y2="${Y(it.B)}" ${stroke(it)}/>`);
      else if (it.k === 'poly') out.push(`<polygon points="${it.pts.map((A) => `${X(A)},${Y(A)}`).join(' ')}" ${stroke(it)}/>`);
      else if (it.k === 'path') out.push(`<polyline points="${it.pts.map((A) => `${X(A)},${Y(A)}`).join(' ')}" ${stroke(it)}/>`);
      else if (it.k === 'circle') out.push(`<circle cx="${X(it.O)}" cy="${Y(it.O)}" r="${(it.r * S).toFixed(1)}" ${stroke(it)}/>`);
      else if (it.k === 'dot') out.push(`<circle cx="${X(it.A)}" cy="${Y(it.A)}" r="2.6" fill="${it.color ?? INK}"/>`);
      else if (it.k === 'arc') {
        for (const rr of it.double ? [it.r, it.r + 0.1] : [it.r]) {
          const p1 = add(it.O, polar(rr, it.a1)), p2 = add(it.O, polar(rr, it.a1 + it.delta));
          out.push(`<path d="M ${X(p1)} ${Y(p1)} A ${(rr * S).toFixed(1)} ${(rr * S).toFixed(1)} 0 0 ${it.delta > 0 ? 0 : 1} ${X(p2)} ${Y(p2)}" stroke="${it.color}" stroke-width="1.3" fill="none"/>`);
        }
      } else if (it.k === 'label') {
        const style = it.plain || it.small ? `font-size="${it.small ? 13 : 15}"` : 'font-size="17" font-style="italic"';
        out.push(`<text x="${X(it.A)}" y="${Y(it.A)}" ${style} fill="${it.color ?? INK}" text-anchor="middle" dominant-baseline="central">${escapeXml(it.text)}</text>`);
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${escapeXml(title)}" font-family="'Latin Modern Roman', 'Cambria Math', 'Times New Roman', serif">\n<title>${escapeXml(title)}</title>\n<rect width="100%" height="100%" fill="#ffffff"/>\n${out.join('\n')}\n</svg>\n`;
  }

  tikz(scale = 0.75) {
    const c = (A) => `(${A.x.toFixed(3)},${A.y.toFixed(3)})`;
    const col = (it) => (it.color === BLUE ? 'figblue' : it.color === ORANGE ? 'figorange' : it.color === GRAY ? 'figgray' : 'figink');
    const opt = (it) => `[${col(it)}${it.dashed ? ',dashed' : ''}${it.width && it.width < 1.2 ? ',thin' : ''}]`;
    const out = [`\\begin{tikzpicture}[scale=${scale},line cap=round,line join=round,semithick]`];
    for (const it of this.items) {
      if (it.k === 'seg') out.push(`\\draw${opt(it)} ${c(it.A)} -- ${c(it.B)};`);
      else if (it.k === 'poly') out.push(`\\${it.fill ? 'filldraw' : 'draw'}${it.fill ? `[${col(it)},fill=${it.fillName ?? hexToTikz(it.fill)},fill opacity=${it.opacity ?? 0.12}${it.width && it.width < 1.2 ? ',thin' : ''}]` : opt(it)} ${it.pts.map(c).join(' -- ')} -- cycle;`);
      else if (it.k === 'path') out.push(`\\draw[thin] ${it.pts.map(c).join(' -- ')};`);
      else if (it.k === 'circle') out.push(`\\draw${opt(it)} ${c(it.O)} circle (${it.r.toFixed(3)});`);
      else if (it.k === 'dot') out.push(`\\fill[${col(it)}] ${c(it.A)} circle (1.6pt);`);
      else if (it.k === 'arc') for (const rr of it.double ? [it.r, it.r + 0.1] : [it.r]) out.push(`\\draw[figorange] ${c(add(it.O, polar(rr, it.a1)))} arc[start angle=${it.a1.toFixed(2)}, delta angle=${it.delta.toFixed(2)}, radius=${rr.toFixed(3)}];`);
      else if (it.k === 'label') out.push(`\\node[${col(it)}${it.small ? ',font=\\footnotesize' : ''}] at ${c(it.A)} {${texLabel(it)}};`);
    }
    out.push('\\end{tikzpicture}');
    return out.join('\n');
  }
}

function hexToTikz(hex) {
  const h = hex.replace('#', '');
  return `{rgb,255:red,${parseInt(h.slice(0, 2), 16)};green,${parseInt(h.slice(2, 4), 16)};blue,${parseInt(h.slice(4, 6), 16)}}`;
}
function escapeXml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function texLabel(it) {
  const t = it.text.replace(/[′’]/g, "'").replace(/°/g, '^\\circ').replace(/√(\d+)/g, '\\sqrt{$1}');
  return '$' + t + '$';
}
