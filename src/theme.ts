export const ACCENTS = [
  "blue", "purple", "green", "cyan", "teal", "red", "pink", "yellow", "indigo", "amber", "sky",
] as const;
export type Accent = (typeof ACCENTS)[number];

export interface Theme {
  name: "dark" | "light";
  githubPageBackground: string;
  cardGradientTop: string;
  cardGradientBottom: string;
  border: string;
  topEdgeSheen: string;
  topEdgeSheenOpacity: number;
  fg: string;
  muted: string;
  hairline: string;
  shadow: string;
  accent: Record<Accent, string>;
}

export const THEMES: Theme[] = [
  {
    name: "dark",
    githubPageBackground: "#0d1117",
    cardGradientTop: "#181e26",
    cardGradientBottom: "#12171e",
    border: "#2a313b",
    topEdgeSheen: "#ffffff",
    topEdgeSheenOpacity: 0.09,
    fg: "#f0f3f6",
    muted: "#9198a1",
    hairline: "#1f262f",
    shadow: "#000000",
    accent: {
      blue: "#5aa2ff", purple: "#bf8bff", green: "#3dd68c", cyan: "#22d3ee", teal: "#2dd4bf",
      red: "#ff6b6b", pink: "#f472b6", yellow: "#facc15", indigo: "#8b93ff", amber: "#fbbf24", sky: "#38bdf8",
    },
  },
  {
    name: "light",
    githubPageBackground: "#ffffff",
    cardGradientTop: "#fbfcfd",
    cardGradientBottom: "#f4f6f8",
    border: "#dde2e8",
    topEdgeSheen: "#ffffff",
    topEdgeSheenOpacity: 1,
    fg: "#1d1d1f",
    muted: "#6e6e73",
    hairline: "#ebeef2",
    shadow: "#1f2328",
    accent: {
      blue: "#0a6cdf", purple: "#8e44d9", green: "#16a34a", cyan: "#0891b2", teal: "#0d9488",
      red: "#dc2626", pink: "#db2777", yellow: "#a16207", indigo: "#4f46e5", amber: "#b45309", sky: "#0284c7",
    },
  },
];

export const SANS = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI Variable', 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
export const MONO = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";

export function blendOver(color: string, base: string, colorAmount: number): string {
  const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const top = channels(color);
  const bottom = channels(base);
  const blended = top.map((value, i) => Math.round(value * colorAmount + bottom[i]! * (1 - colorAmount)));
  return "#" + blended.map((value) => value.toString(16).padStart(2, "0")).join("");
}
