import { ABOUT, PORTFOLIO_URL, SNAPSHOT, STACK, TOOLBOX } from "./content";

const START_MARKER = "<!-- about-me:start -->";
const END_MARKER = "<!-- about-me:end -->";
const README_PATH = new URL("../README.md", import.meta.url).pathname;

const bulletList = (rows: readonly (readonly [string, string])[]) =>
  rows.map(([label, value]) => `- **${label}:** ${value}`).join("\n");

function aboutMeMarkdown(): string {
  const stackRows = STACK.rows.map(([label, tools]) => [label, tools.map(([name]) => name).join(", ")] as const);
  return `<details>
<summary><sub>More about me · the whole profile as plain text</sub></summary>
<br/>

${ABOUT.intro}

${bulletList(ABOUT.items)}

#### Snapshot

${bulletList(SNAPSHOT.rows)}

#### Production stack

${bulletList(stackRows)}

#### Wider toolbox

${bulletList(TOOLBOX)}

#### Projects

Case studies, live demos and source code: [${PORTFOLIO_URL.replace("https://", "")}/projects](${PORTFOLIO_URL}/projects/)

</details>`;
}

export async function writeAboutMeSection(): Promise<void> {
  const readme = await Bun.file(README_PATH).text();
  const start = readme.indexOf(START_MARKER);
  const end = readme.indexOf(END_MARKER);
  if (start === -1 || end === -1) throw new Error(`README.md needs ${START_MARKER} and ${END_MARKER}`);
  const section = `${START_MARKER}\n${aboutMeMarkdown()}\n${END_MARKER}`;
  await Bun.write(README_PATH, readme.slice(0, start) + section + readme.slice(end + END_MARKER.length));
}
