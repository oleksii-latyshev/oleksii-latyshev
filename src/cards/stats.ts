import type { GitHubStats } from "../sources/github";
import {
  GAP, NARROW, PAD, W, WIDE,
  cardHeading, cardSurface, cardSurfaceDefs, esc, round, svgDocument, text,
} from "../svg";
import type { Theme } from "../theme";

const formatNumber = (n: number) => n.toLocaleString("en-US");
const percent = (share: number) => `${(share * 100).toFixed(1)}%`;

function metricsWorthShowing(s: GitHubStats): { label: string; value: number }[] {
  const candidatesByPriority = [
    { label: "Contributions", value: s.contributions, minToShow: 1 },
    { label: "Commits", value: s.commits, minToShow: 1 },
    { label: "Pull requests", value: s.pullRequests, minToShow: 3 },
    { label: "Repositories", value: s.reposContributedTo, minToShow: 2 },
    { label: "Code reviews", value: s.reviews, minToShow: 5 },
    { label: "Stars earned", value: s.stars, minToShow: 20 },
    { label: "Followers", value: s.followers, minToShow: 20 },
    { label: "Issues", value: s.issues, minToShow: 5 },
  ];
  return candidatesByPriority.filter((m) => m.value >= m.minToShow).slice(0, 4);
}

function overview(s: GitHubStats, cardHeight: number, t: Theme): string[] {
  const body = [cardHeading(0, 0, WIDE, "Last 12 months", t.accent.blue, t)];
  const metrics = metricsWorthShowing(s);
  const headingSpace = 64;
  const columnWidth = (WIDE - 2 * PAD) / 2;
  const rowHeight = (cardHeight - PAD - headingSpace) / Math.max(Math.ceil(metrics.length / 2), 1);
  metrics.forEach(({ label, value }, i) => {
    const x = PAD + (i % 2) * columnWidth;
    const rowMiddle = headingSpace + Math.floor(i / 2) * rowHeight + rowHeight / 2;
    body.push(
      text(x, rowMiddle + 6, formatNumber(value), { size: 38, weight: 600, fill: t.fg, letterSpacing: -1 }),
      text(x + 1, rowMiddle + 30, esc(label), { size: 13, fill: t.muted }),
    );
  });
  return body;
}

function languages(s: GitHubStats, x: number, t: Theme): { body: string[]; height: number } {
  const body = [cardHeading(x, 0, NARROW, "Languages", t.accent.purple, t, "by code size")];
  const barWidth = NARROW - 2 * PAD;
  const barY = 66;
  const segmentGap = 2;
  body.push(
    `<rect x="${x + PAD}" y="${barY}" width="${barWidth}" height="8" rx="4" fill="${t.hairline}"/>`,
    `<clipPath id="bar"><rect x="${x + PAD}" y="${barY}" width="${barWidth}" height="8" rx="4"/></clipPath>`,
    `<g clip-path="url(#bar)">`,
  );
  let segmentX = x + PAD;
  for (const language of s.languages) {
    const segmentWidth = language.shareOfAllCode * barWidth;
    body.push(`<rect x="${round(segmentX)}" y="${barY}" width="${round(Math.max(segmentWidth - segmentGap, 1))}" height="8" fill="${language.color}"/>`);
    segmentX += segmentWidth;
  }
  body.push("</g>");

  const rowStep = 30;
  let y = barY + 42;
  for (const language of s.languages) {
    body.push(
      `<circle cx="${x + PAD + 5}" cy="${y - 5}" r="5" fill="${language.color}"/>`,
      text(x + PAD + 18, y, esc(language.name), { size: 14, weight: 500, fill: t.fg }),
      text(x + NARROW - PAD, y, percent(language.shareOfAllCode), { size: 13, fill: t.muted, mono: true, anchor: "end" }),
    );
    y += rowStep;
  }
  return { body, height: y - rowStep + PAD + 4 };
}

export function statsCard(s: GitHubStats, t: Theme): string {
  const minHeight = 250;
  const languageCard = languages(s, WIDE + GAP, t);
  const height = Math.max(languageCard.height, minHeight);
  const body = [
    cardSurface(0, 0, WIDE, height, t),
    cardSurface(WIDE + GAP, 0, NARROW, height, t),
    ...overview(s, height, t),
    ...languageCard.body,
  ];
  const metricsAlt = metricsWorthShowing(s).map((m) => `${formatNumber(m.value)} ${m.label.toLowerCase()}`).join(", ");
  const languagesAlt = s.languages.map((l) => `${l.name} ${percent(l.shareOfAllCode)}`).join(", ");
  const alt = `GitHub activity over the last 12 months: ${metricsAlt}. Top languages: ${languagesAlt}.`;
  return svgDocument(W, height + 1, alt, body, cardSurfaceDefs(t));
}
