import { mkdir, rm } from "node:fs/promises";
import { linkPill } from "./cards/links";
import { profileCard } from "./cards/profile";
import { projectsCard } from "./cards/projects";
import { statsCard } from "./cards/stats";
import { LINKS, SHOWCASE } from "./content";
import { fetchStats } from "./sources/github";
import { fetchProjects } from "./sources/portfolio";
import { writeAboutMeSection } from "./readme";
import { THEMES } from "./theme";

const OUT_DIR = new URL("../dist/", import.meta.url).pathname;

const token = process.env.GH_STATS_TOKEN || process.env.GITHUB_TOKEN;
if (!token) throw new Error("Set GH_STATS_TOKEN, locally: GH_STATS_TOKEN=$(gh auth token) bun run build");

const [stats, { projects, total }] = await Promise.all([fetchStats(token), fetchProjects(SHOWCASE.maxCoversInFan)]);

const files = new Map<string, string>();
for (const t of THEMES) {
  files.set(`profile-${t.name}.svg`, profileCard(t));
  files.set(`stats-${t.name}.svg`, statsCard(stats, t));
  files.set(`projects-${t.name}.svg`, projectsCard(projects, total, t));
  for (const link of LINKS) {
    const color = t.name === "dark" ? link.darkColor : link.lightColor;
    files.set(`link-${link.slug}-${t.name}.svg`, linkPill(link.label, color, t));
  }
}

await rm(OUT_DIR, { recursive: true, force: true });
await mkdir(OUT_DIR, { recursive: true });
await Promise.all([...files].map(([name, svg]) => Bun.write(OUT_DIR + name, svg)));
await writeAboutMeSection();

const sizeKb = (name: string) => `${Math.round(Buffer.byteLength(files.get(name)!) / 1024)} KB`;
console.log(`wrote ${files.size} files to dist/ (projects ${sizeKb("projects-dark.svg")})`);
console.log(`languages: ${stats.languages.map((l) => l.name).join(", ")}`);
console.log(`projects: ${projects.map((p) => p.name).join(", ")} of ${total}`);
