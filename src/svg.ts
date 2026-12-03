import { MONO, SANS, type Theme } from "./theme";

export const W = 880;
export const GAP = 16;
export const PAD = 24;
export const CARD_RADIUS = 20;
export const WIDE = Math.floor(((W - GAP) * 7) / 12);
export const NARROW = W - GAP - WIDE;

export const esc = (value: string | number) =>
  String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const round = (n: number) => Math.round(n * 10) / 10;

interface TextStyle {
  size?: number;
  weight?: number;
  fill: string;
  mono?: boolean;
  anchor?: "start" | "middle" | "end";
  letterSpacing?: number;
}

export function text(x: number, y: number, content: string, style: TextStyle): string {
  const attrs = [
    `x="${round(x)}"`, `y="${round(y)}"`,
    `font-family="${style.mono ? MONO : SANS}"`, `font-size="${style.size ?? 14}"`,
    style.weight && style.weight !== 400 ? `font-weight="${style.weight}"` : "",
    style.anchor && style.anchor !== "start" ? `text-anchor="${style.anchor}"` : "",
    style.letterSpacing ? `letter-spacing="${style.letterSpacing}"` : "",
    `fill="${style.fill}"`,
  ].filter(Boolean);
  return `<text ${attrs.join(" ")}>${content}</text>`;
}

const NARROW_GLYPHS = "ijlI.,:;'|!·()";
const SEMI_NARROW_GLYPHS = "frt -/";
const WIDE_GLYPHS = "mwMW@";
const SAFETY_MARGIN_FOR_SEGOE_AND_NOTO = 1.03;

export function estimateTextWidth(value: string, size: number, weight = 400): number {
  let em = 0;
  for (const ch of value) {
    if (NARROW_GLYPHS.includes(ch)) em += 0.27;
    else if (SEMI_NARROW_GLYPHS.includes(ch)) em += 0.36;
    else if (WIDE_GLYPHS.includes(ch)) em += 0.86;
    else if (/[0-9]/.test(ch)) em += 0.6;
    else if (ch !== ch.toLowerCase()) em += 0.68;
    else em += 0.56;
  }
  const boldFactor = weight >= 600 ? 1.06 : 1;
  return em * size * boldFactor * SAFETY_MARGIN_FOR_SEGOE_AND_NOTO;
}

export function wrapText(value: string, maxWidth: number, size: number, weight = 400, firstLineIndent = 0): string[] {
  const lines: string[] = [];
  let line = "";
  let indent = firstLineIndent;
  for (const word of value.split(/\s+/)) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && indent + estimateTextWidth(candidate, size, weight) > maxWidth) {
      lines.push(line);
      line = word;
      indent = 0;
    } else line = candidate;
  }
  if (line) lines.push(line);
  return lines;
}

export function cardSurfaceDefs(t: Theme): string {
  return `<defs>
<linearGradient id="card" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.cardGradientTop}"/><stop offset="1" stop-color="${t.cardGradientBottom}"/></linearGradient>
<linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.topEdgeSheen}" stop-opacity="${t.topEdgeSheenOpacity}"/><stop offset=".22" stop-color="${t.topEdgeSheen}" stop-opacity="0"/></linearGradient>
</defs>`;
}

export function cardSurface(x: number, y: number, w: number, h: number, t: Theme): string {
  return `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="${CARD_RADIUS}" fill="url(#card)" stroke="${t.border}"/>
<rect x="${x + 1.5}" y="${y + 1.5}" width="${w - 3}" height="${h - 3}" rx="${CARD_RADIUS - 1}" fill="none" stroke="url(#sheen)"/>`;
}

export function cardHeading(x: number, y: number, cardWidth: number, label: string, color: string, t: Theme, rightNote?: string): string {
  const parts = [
    `<circle cx="${x + PAD + 4}" cy="${y + PAD + 9}" r="4" fill="${color}"/>`,
    text(x + PAD + 16, y + PAD + 14, esc(label), { size: 14, weight: 600, fill: color }),
  ];
  if (rightNote) parts.push(text(x + cardWidth - PAD, y + PAD + 14, esc(rightNote), { size: 12, fill: t.muted, anchor: "end" }));
  return parts.join("\n");
}

const CAPSULE_TEXT_SIZE = 12;
const CAPSULE_HEIGHT = 24;

export function capsuleWidth(label: string): number {
  return Math.round(estimateTextWidth(label, CAPSULE_TEXT_SIZE, 500) + 28);
}

export function capsule(x: number, y: number, label: string, color: string, t: Theme): string {
  const tintOpacity = t.name === "dark" ? 0.12 : 0.09;
  const middle = y + CAPSULE_HEIGHT / 2;
  return `<rect x="${round(x)}" y="${y}" width="${capsuleWidth(label)}" height="${CAPSULE_HEIGHT}" rx="${CAPSULE_HEIGHT / 2}" fill="${color}" fill-opacity="${tintOpacity}"/>
<circle cx="${round(x + 11)}" cy="${middle}" r="3" fill="${color}"/>
${text(x + 19, middle + 4.2, esc(label), { size: CAPSULE_TEXT_SIZE, weight: 500, fill: t.fg })}`;
}

export function svgDocument(w: number, h: number, alt: string, body: string[], head = ""): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(alt)}">
<title>${esc(alt)}</title>
${head}
${body.join("\n")}
</svg>
`;
}
