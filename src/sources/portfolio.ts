import sharp from "sharp";
import { PORTFOLIO_URL } from "../content";

export interface Project {
  slug: string;
  name: string;
  tagline: string;
  coverDataUri: string;
}

interface ProjectListing {
  slug: string;
  name: string;
  tagline: string;
  coverUrl: string;
}

const COVER_SOURCE_MIN_WIDTH = 680;
const COVER_EMBED_SIZE = { width: 640, height: 400 };

const decodeEntities = (value: string) =>
  value.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");

function smallestSrcsetCandidateAtLeast(minWidth: number, srcset: string | null, fallback: string): string {
  const candidates = (srcset ?? "")
    .split(",")
    .map((entry) => entry.trim().split(/\s+/))
    .map(([url = "", width = "0"]) => ({ url, width: parseInt(width) }))
    .filter((c) => c.url && c.width >= minWidth)
    .sort((a, b) => a.width - b.width);
  return candidates[0]?.url ?? fallback;
}

async function readProjectListings(): Promise<ProjectListing[]> {
  const res = await fetch(`${PORTFOLIO_URL}/projects/`);
  if (!res.ok) throw new Error(`Portfolio /projects/ answered ${res.status}`);

  const listings: ProjectListing[] = [];
  const current = () => listings[listings.length - 1]!;
  await new HTMLRewriter()
    .on('article[aria-labelledby^="project-"]', {
      element(article) {
        const slug = article.getAttribute("aria-labelledby")!.slice("project-".length);
        listings.push({ slug, name: "", tagline: "", coverUrl: "" });
      },
    })
    .on("article img", {
      element(img) {
        if (current().coverUrl) return;
        current().coverUrl = smallestSrcsetCandidateAtLeast(COVER_SOURCE_MIN_WIDTH, img.getAttribute("srcset"), img.getAttribute("src") ?? "");
      },
    })
    .on("article h2 a", { text: (chunk) => void (current().name += chunk.text) })
    .on("article > div > div > p", { text: (chunk) => void (current().tagline += chunk.text) })
    .transform(res)
    .arrayBuffer();

  const complete = listings
    .map((p) => ({ ...p, name: decodeEntities(p.name.replace("→", "").trim()), tagline: decodeEntities(p.tagline.trim()) }))
    .filter((p) => p.name && p.coverUrl);
  if (complete.length === 0) throw new Error("Portfolio: no projects found, the /projects/ markup may have changed");
  return complete;
}

async function coverAsJpegDataUri(coverUrl: string): Promise<string> {
  const res = await fetch(new URL(coverUrl, PORTFOLIO_URL));
  if (!res.ok) throw new Error(`Cover ${coverUrl} answered ${res.status}`);
  const jpeg = await sharp(Buffer.from(await res.arrayBuffer()))
    .resize({ ...COVER_EMBED_SIZE, fit: "cover", position: "top" })
    .jpeg({ quality: 78, mozjpeg: true })
    .toBuffer();
  return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
}

export async function fetchProjects(limit: number): Promise<{ projects: Project[]; total: number }> {
  const listings = await readProjectListings();
  const projects = await Promise.all(
    listings.slice(0, limit).map(async ({ slug, name, tagline, coverUrl }) => ({
      slug, name, tagline, coverDataUri: await coverAsJpegDataUri(coverUrl),
    })),
  );
  return { projects, total: listings.length };
}
