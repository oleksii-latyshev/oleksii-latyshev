import { SHOWCASE } from "../content";
import type { Project } from "../sources/portfolio";
import { PAD, W, cardSurface, cardSurfaceDefs, esc, estimateTextWidth, round, svgDocument, text, wrapText } from "../svg";
import type { Theme } from "../theme";

const WINDOW_WIDTH = 340;
const WINDOW_TITLE_BAR = 26;
const WINDOW_HEIGHT = WINDOW_TITLE_BAR + (WINDOW_WIDTH * 10) / 16;
const FAN_CENTER_X = 615;
const FAN_PIVOT_DISTANCE = 720;
const MAX_FAN_ANGLE_BY_COUNT = [0, 7, 11, 13, 15];
const TEXT_X = PAD + 12;
const TEXT_WIDTH = 290;
const FADE_START_X = 370;
const FADE_END_X = 440;
const MIN_HEIGHT = 420;

function fanAnglesFeaturedFirst(count: number): number[] {
  const maxAngle = MAX_FAN_ANGLE_BY_COUNT[count - 1] ?? MAX_FAN_ANGLE_BY_COUNT.at(-1)!;
  const evenlySpread = Array.from({ length: count }, (_, i) => (count === 1 ? 0 : -maxAngle + (2 * maxAngle * i) / (count - 1)));
  const centreOutRightBeforeLeft = (a: number, b: number) => Math.abs(a) - Math.abs(b) || b - a;
  return evenlySpread.sort(centreOutRightBeforeLeft);
}

function textColumn(projects: Project[], total: number, t: Theme): { body: string[]; height: number } {
  const body: string[] = [];
  let y = PAD + 34;
  body.push(text(TEXT_X, y, esc(SHOWCASE.eyebrow.toUpperCase()), { size: 12, weight: 600, fill: t.accent.blue, letterSpacing: 1.4 }));
  y += 40;
  for (const line of wrapText(SHOWCASE.title, TEXT_WIDTH, 30, 700)) {
    body.push(text(TEXT_X, y, esc(line), { size: 30, weight: 700, fill: t.fg, letterSpacing: -0.6 }));
    y += 36;
  }
  y += 2;
  for (const line of wrapText(SHOWCASE.body, TEXT_WIDTH, 14)) {
    body.push(text(TEXT_X, y, esc(line), { size: 14, fill: t.muted }));
    y += 21;
  }
  y += 18;
  for (const project of projects) {
    body.push(
      `<rect x="${TEXT_X}" y="${y - 14}" width="3" height="34" rx="1.5" fill="${t.hairline}"/>`,
      text(TEXT_X + 14, y, esc(project.name), { size: 14, weight: 600, fill: t.fg }),
      text(TEXT_X + 14, y + 17, esc(project.tagline), { size: 12, fill: t.muted, mono: true }),
    );
    y += 44;
  }
  const hiddenCount = total - projects.length;
  if (hiddenCount > 0) {
    body.push(text(TEXT_X + 14, y - 4, `+${hiddenCount} more on the site`, { size: 13, weight: 500, fill: t.accent.blue }));
    y += 30;
  }
  y += 4;
  const ctaLabel = `${SHOWCASE.cta}  →`;
  const ctaWidth = estimateTextWidth(ctaLabel, 14, 600) + 36;
  body.push(
    `<rect x="${TEXT_X}" y="${y}" width="${round(ctaWidth)}" height="38" rx="19" fill="${t.fg}"/>`,
    text(TEXT_X + ctaWidth / 2, y + 24, esc(ctaLabel), { size: 14, weight: 600, fill: t.githubPageBackground, anchor: "middle" }),
  );
  return { body, height: y + 38 + PAD + 12 };
}

function browserWindow(project: Project, index: number, x: number, y: number, t: Theme): string {
  const titleBarFill = t.name === "dark" ? "#1b2129" : "#f2f4f7";
  const trafficLights = [0, 1, 2]
    .map((i) => `<circle cx="${x + 14 + i * 12}" cy="${y + WINDOW_TITLE_BAR / 2}" r="3.5" fill="${t.border}"/>`)
    .join("");
  const screenshotHeight = WINDOW_HEIGHT - WINDOW_TITLE_BAR;
  return `<g class="window w${index}" filter="url(#lift)">
<clipPath id="window${index}"><rect x="${x}" y="${y}" width="${WINDOW_WIDTH}" height="${WINDOW_HEIGHT}" rx="12"/></clipPath>
<g clip-path="url(#window${index})">
<rect x="${x}" y="${y}" width="${WINDOW_WIDTH}" height="${WINDOW_HEIGHT}" fill="${titleBarFill}"/>
<image x="${x}" y="${y + WINDOW_TITLE_BAR}" width="${WINDOW_WIDTH}" height="${screenshotHeight}" preserveAspectRatio="xMidYMin slice" href="${project.coverDataUri}" xlink:href="${project.coverDataUri}"/>
<line x1="${x}" x2="${x + WINDOW_WIDTH}" y1="${y + WINDOW_TITLE_BAR - 0.5}" y2="${y + WINDOW_TITLE_BAR - 0.5}" stroke="${t.border}"/>
</g>
<rect x="${x + 0.5}" y="${y + 0.5}" width="${WINDOW_WIDTH - 1}" height="${WINDOW_HEIGHT - 1}" rx="11.5" fill="none" stroke="${t.border}"/>
${trafficLights}
${text(x + WINDOW_WIDTH / 2, y + WINDOW_TITLE_BAR / 2 + 4, esc(project.name), { size: 11, fill: t.muted, mono: true, anchor: "middle" })}
</g>`;
}

function fanAnimationCss(anglesByProject: number[], pivotY: number): string {
  const lastIndex = anglesByProject.length - 1;
  const perWindow = anglesByProject.map((angle, i) => {
    const delay = 0.15 + (lastIndex - i) * 0.06;
    return `.w${i}{transform:rotate(${angle}deg);animation:fan${i} 1.1s cubic-bezier(.2,.8,.2,1) ${round(delay)}s both}
@keyframes fan${i}{from{transform:rotate(0deg) translateY(40px);opacity:0}to{transform:rotate(${angle}deg)}}`;
  });
  return `<style>
.window{transform-origin:${FAN_CENTER_X}px ${round(pivotY)}px}
${perWindow.join("\n")}
@media (prefers-reduced-motion: reduce){.window{animation:none}}
</style>`;
}

function showcaseDefs(height: number, t: Theme): string {
  const shadowOpacity = t.name === "dark" ? 0.55 : 0.16;
  const glowOpacity = t.name === "dark" ? 0.16 : 0.08;
  return `<defs>
<filter id="lift" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="${t.shadow}" flood-opacity="${shadowOpacity}"/></filter>
<clipPath id="frame"><rect x="1" y="1" width="${W - 2}" height="${height - 2}" rx="19"/></clipPath>
<linearGradient id="fadeIn" x1="0" x2="1"><stop offset="${round(FADE_START_X / W)}" stop-color="#fff" stop-opacity="0"/><stop offset="${round(FADE_END_X / W)}" stop-color="#fff"/></linearGradient>
<mask id="fade" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${height}"><rect width="${W}" height="${height}" fill="url(#fadeIn)"/></mask>
<radialGradient id="glow" cx="${round(FAN_CENTER_X / W)}" cy=".55" r=".45"><stop offset="0" stop-color="${t.accent.blue}" stop-opacity="${glowOpacity}"/><stop offset="1" stop-color="${t.accent.blue}" stop-opacity="0"/></radialGradient>
</defs>`;
}

export function projectsCard(projects: Project[], total: number, t: Theme): string {
  const column = textColumn(projects, total, t);
  const height = Math.max(column.height, MIN_HEIGHT);
  const windowsTop = height / 2 - WINDOW_HEIGHT / 2 + 40;
  const pivotY = windowsTop + WINDOW_HEIGHT / 2 + FAN_PIVOT_DISTANCE;
  const angles = fanAnglesFeaturedFirst(projects.length);
  const backToFront = projects.map((_, i) => i).reverse();
  const windows = backToFront.map((i) => browserWindow(projects[i]!, i, FAN_CENTER_X - WINDOW_WIDTH / 2, windowsTop, t));

  const head = [cardSurfaceDefs(t), showcaseDefs(height, t), fanAnimationCss(angles, pivotY)].join("\n");
  const body = [
    cardSurface(0, 0, W, height, t),
    `<g clip-path="url(#frame)">`,
    `<rect width="${W}" height="${height}" fill="url(#glow)"/>`,
    `<g mask="url(#fade)">`,
    ...windows,
    `</g>`,
    `</g>`,
    ...column.body,
  ];
  const listed = projects.map((p) => `${p.name} (${p.tagline})`).join(", ");
  const more = total > projects.length ? ` and ${total - projects.length} more` : "";
  return svgDocument(W, height, `${SHOWCASE.title}: ${listed}${more}. ${SHOWCASE.cta}.`, body, head);
}
