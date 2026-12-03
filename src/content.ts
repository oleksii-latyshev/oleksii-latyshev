import type { Accent } from "./theme";

export const GITHUB_LOGIN = "oleksii-latyshev";
export const PORTFOLIO_URL = "https://oleksii-latyshev.pages.dev";

export const ABOUT = {
  title: "About",
  tag: "TypeScript ecosystem",
  intro: "Full-stack developer owning products end to end within the modern TypeScript ecosystem.",
  items: [
    ["End-to-end delivery", "taking features from design mockup to production — UI, API, database and infrastructure."],
    ["Web & mobile", "building web apps and cross-platform mobile apps backed by reusable design systems."],
    ["Backend & integrations", "designing modular services, webhook integrations and solid relational data models."],
  ],
} as const;

export const SNAPSHOT = {
  title: "Snapshot",
  rows: [
    ["Experience", "Since 2023"],
    ["Education", "M.S. in CS · NURE (2025)"],
    ["Location", "Kharkiv, UA · Remote"],
    ["Languages", "UA native · EN B1"],
    ["Focus", "Full-stack & mobile"],
  ],
} as const;

export const STACK: { title: string; rows: [string, [string, Accent][]][] } = {
  title: "Production stack",
  rows: [
    ["Core", [["TypeScript", "blue"], ["JavaScript", "yellow"]]],
    ["Web & mobile", [["Next.js", "blue"], ["React", "cyan"], ["React Native", "cyan"], ["Expo", "purple"], ["Tailwind", "teal"]]],
    ["Backend", [["Nest.js", "red"], ["Elysia.js", "pink"], ["Node.js", "green"], ["Express.js", "yellow"]]],
    ["API & messaging", [["GraphQL", "pink"], ["Apollo", "purple"], ["REST", "sky"], ["RabbitMQ", "amber"]]],
    ["Data", [["PostgreSQL", "indigo"], ["MySQL", "indigo"], ["MongoDB", "green"], ["Prisma", "cyan"], ["Drizzle", "amber"]]],
    ["Cloud & infra", [["AWS", "amber"], ["Docker", "sky"], ["Terraform", "purple"], ["Ansible", "red"], ["Grafana", "amber"], ["CI/CD", "sky"]]],
  ],
};

export const LINKS = [
  { slug: "portfolio", label: "Portfolio", darkColor: "#f0f3f6", lightColor: "#1d1d1f" },
  { slug: "resume", label: "Resume", darkColor: "#3dd68c", lightColor: "#16a34a" },
  { slug: "linkedin", label: "LinkedIn", darkColor: "#5aa2ff", lightColor: "#0a66c2" },
  { slug: "telegram", label: "Telegram", darkColor: "#3db5f0", lightColor: "#0b84c6" },
  { slug: "email", label: "Email", darkColor: "#ff6b6b", lightColor: "#d1242f" },
] as const;

export const STATS = {
  hiddenLanguages: ["CSS", "SCSS", "HTML"],
  languagesShown: 5,
};

export const SHOWCASE = {
  eyebrow: "Portfolio",
  title: "Projects & experiments",
  summary: "Designed, built and shipped end to end.",
  cta: "Explore the portfolio",
  maxCoversInFan: 5,
};

export const TOOLBOX: [string, string][] = [
  ["Languages", "TypeScript, JavaScript (ESNext), SQL, HTML, CSS, SCSS, Python (basics), Rust (basics)"],
  ["Frameworks & libraries", "Svelte, Redux Toolkit, Zustand, TanStack Query, Axios, shadcn/ui, Radix UI"],
  ["Databases & ORMs", "PostgreSQL, MySQL, MongoDB, Prisma, Drizzle"],
  ["Architecture & design", "Feature-Sliced Design, Turborepo monorepos, Clean Architecture, Figma"],
  ["Testing & quality", "Vitest, Jest, React Testing Library, Storybook, Biome, ESLint, Prettier"],
  ["DevOps & cloud", "AWS (S3, CloudFront, Route 53), Docker, GitHub Actions, Git"],
];
