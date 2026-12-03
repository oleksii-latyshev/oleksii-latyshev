import { esc, estimateTextWidth, svgDocument, text } from "../svg";
import { blendOver, type Theme } from "../theme";

export function linkPill(label: string, color: string, t: Theme): string {
  const height = 32;
  const width = Math.round(estimateTextWidth(label, 13.5, 600) + 46);
  const background = t.githubPageBackground;
  return svgDocument(width, height, label, [
    `<rect x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="${height / 2}" fill="${blendOver(color, background, 0.1)}" stroke="${blendOver(color, background, 0.35)}"/>`,
    `<circle cx="18" cy="${height / 2}" r="4" fill="${color}"/>`,
    text(30, height / 2 + 4.8, esc(label), { size: 13.5, weight: 600, fill: t.fg }),
  ]);
}
