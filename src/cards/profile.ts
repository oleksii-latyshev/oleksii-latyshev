import { ABOUT, SNAPSHOT, STACK } from "../content";
import {
  GAP, NARROW, PAD, W, WIDE,
  capsule, capsuleWidth, cardHeading, cardSurface, cardSurfaceDefs, esc, estimateTextWidth, svgDocument, text, wrapText,
} from "../svg";
import type { Theme } from "../theme";

type CardContent = (x: number, t: Theme) => { body: string[]; height: number };

const FIRST_LINE_BELOW_HEADING = PAD + 48;

const about: CardContent = (x, t) => {
  const innerWidth = WIDE - 2 * PAD;
  const body = [cardHeading(x, 0, WIDE, ABOUT.title, t.accent.blue, t)];
  const tagWidth = estimateTextWidth(ABOUT.tag, 12, 500) + 20;
  const tagX = x + WIDE - PAD - tagWidth;
  body.push(
    `<rect x="${tagX}" y="${PAD - 2}" width="${tagWidth}" height="22" rx="11" fill="none" stroke="${t.border}"/>`,
    text(tagX + tagWidth / 2, PAD + 13, esc(ABOUT.tag), { size: 12, weight: 500, fill: t.muted, anchor: "middle" }),
  );
  let y = FIRST_LINE_BELOW_HEADING + 6;
  for (const line of wrapText(ABOUT.intro, innerWidth, 19, 600)) {
    body.push(text(x + PAD, y, esc(line), { size: 19, weight: 600, fill: t.fg, letterSpacing: -0.2 }));
    y += 26;
  }
  y += 12;
  for (const [lead, rest] of ABOUT.items) {
    const leadText = `${lead}: `;
    const [firstLine = "", ...moreLines] = wrapText(rest, innerWidth, 14, 400, estimateTextWidth(leadText, 14, 600));
    body.push(text(x + PAD, y, `<tspan font-weight="600" fill="${t.fg}">${esc(leadText)}</tspan>${esc(firstLine)}`, { size: 14, fill: t.muted }));
    for (const line of moreLines) {
      y += 21;
      body.push(text(x + PAD, y, esc(line), { size: 14, fill: t.muted }));
    }
    y += 31;
  }
  return { body, height: y - 31 + PAD + 4 };
};

const snapshot: CardContent = (x, t) => {
  const rowStep = 40;
  const body = [cardHeading(x, 0, NARROW, SNAPSHOT.title, t.accent.purple, t)];
  let y = FIRST_LINE_BELOW_HEADING + 4;
  SNAPSHOT.rows.forEach(([label, value], i) => {
    if (i > 0) {
      const separatorY = y - rowStep / 2 - 3;
      body.push(`<line x1="${x + PAD}" x2="${x + NARROW - PAD}" y1="${separatorY}" y2="${separatorY}" stroke="${t.hairline}"/>`);
    }
    body.push(
      text(x + PAD, y, esc(label), { size: 14, fill: t.muted }),
      text(x + NARROW - PAD, y, esc(value), { size: 14, weight: 500, fill: t.fg, anchor: "end" }),
    );
    y += rowStep;
  });
  return { body, height: y - rowStep + PAD + 4 };
};

function stackCard(y: number, t: Theme): { svg: string; height: number } {
  const labelColumn = 150;
  const chipGap = 8;
  const rowStep = 44;
  const body = [cardHeading(0, 0, W, STACK.title, t.accent.blue, t)];
  let rowTop = FIRST_LINE_BELOW_HEADING - 16;
  STACK.rows.forEach(([label, tools], i) => {
    if (i > 0) {
      const separatorY = rowTop - (rowStep - 24) / 2;
      body.push(`<line x1="${PAD}" x2="${W - PAD}" y1="${separatorY}" y2="${separatorY}" stroke="${t.hairline}"/>`);
    }
    body.push(text(PAD, rowTop + 16.5, esc(label), { size: 14, fill: t.muted }));
    let chipX = PAD + labelColumn;
    for (const [name, color] of tools) {
      body.push(capsule(chipX, rowTop, name, t.accent[color], t));
      chipX += capsuleWidth(name) + chipGap;
    }
    rowTop += rowStep;
  });
  const height = rowTop - rowStep + 24 + PAD;
  const svg = [`<g transform="translate(0 ${y})">`, cardSurface(0, 0, W, height, t), ...body, "</g>"].join("\n");
  return { svg, height };
}

function cardRow(left: CardContent, right: CardContent, y: number, t: Theme) {
  const leftCard = left(0, t);
  const rightCard = right(WIDE + GAP, t);
  const height = Math.max(leftCard.height, rightCard.height);
  const svg = [
    `<g transform="translate(0 ${y})">`,
    cardSurface(0, 0, WIDE, height, t),
    cardSurface(WIDE + GAP, 0, NARROW, height, t),
    ...leftCard.body,
    ...rightCard.body,
    "</g>",
  ].join("\n");
  return { svg, height };
}

const profileAlt = [
  `About: ${ABOUT.intro}`,
  ...ABOUT.items.map(([lead, rest]) => `${lead}: ${rest}`),
  `Snapshot: ${SNAPSHOT.rows.map(([label, value]) => `${label}: ${value}`).join("; ")}.`,
  `Stack: ${STACK.rows.map(([label, tools]) => `${label}: ${tools.map(([name]) => name).join(", ")}`).join("; ")}.`,
].join(" ");

export function profileCard(t: Theme): string {
  const top = cardRow(about, snapshot, 0, t);
  const stack = stackCard(top.height + GAP, t);
  return svgDocument(W, top.height + GAP + stack.height + 1, profileAlt, [top.svg, stack.svg], cardSurfaceDefs(t));
}
