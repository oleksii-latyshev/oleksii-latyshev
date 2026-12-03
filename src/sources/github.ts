import { GITHUB_LOGIN, STATS } from "../content";

export interface Language {
  name: string;
  color: string;
  shareOfAllCode: number;
}

export interface GitHubStats {
  contributions: number;
  commits: number;
  pullRequests: number;
  reviews: number;
  issues: number;
  reposContributedTo: number;
  stars: number;
  followers: number;
  languages: Language[];
}

const QUERY = `query($login: String!, $after: String) {
  user(login: $login) {
    followers { totalCount }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
      totalIssueContributions
      totalRepositoriesWithContributedCommits
      contributionCalendar { totalContributions }
    }
    repositories(first: 100, after: $after, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC) {
      pageInfo { hasNextPage endCursor }
      nodes {
        stargazerCount
        languages(first: 20, orderBy: { field: SIZE, direction: DESC }) {
          edges { size node { name color } }
        }
      }
    }
  }
}`;

const UNKNOWN_LANGUAGE_COLOR = "#8b949e";

interface Repo {
  stargazerCount: number;
  languages: { edges: { size: number; node: { name: string; color: string | null } }[] };
}

interface User {
  followers: { totalCount: number };
  contributionsCollection: {
    totalCommitContributions: number;
    totalPullRequestContributions: number;
    totalPullRequestReviewContributions: number;
    totalIssueContributions: number;
    totalRepositoriesWithContributedCommits: number;
    contributionCalendar: { totalContributions: number };
  };
  repositories: { pageInfo: { hasNextPage: boolean; endCursor: string | null }; nodes: Repo[] };
}

async function queryUser(token: string, reposAfter: string | null): Promise<User> {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token}`, "User-Agent": "profile-readme-builder" },
    body: JSON.stringify({ query: QUERY, variables: { login: GITHUB_LOGIN, after: reposAfter } }),
  });
  const json = (await res.json()) as { data?: { user: User | null }; errors?: { message: string }[] };
  if (!res.ok || json.errors || !json.data?.user) {
    const reason = json.errors?.map((e) => e.message).join("; ") ?? "user not found";
    throw new Error(`GitHub GraphQL ${res.status}: ${reason}`);
  }
  return json.data.user;
}

async function fetchAllRepos(token: string, first: User): Promise<Repo[]> {
  const repos = [...first.repositories.nodes];
  let page = first.repositories.pageInfo;
  while (page.hasNextPage) {
    const next = await queryUser(token, page.endCursor);
    repos.push(...next.repositories.nodes);
    page = next.repositories.pageInfo;
  }
  return repos;
}

function topLanguages(repos: Repo[]): Language[] {
  const bytesByLanguage = new Map<string, { bytes: number; color: string }>();
  for (const { node, size } of repos.flatMap((repo) => repo.languages.edges)) {
    if (STATS.hiddenLanguages.includes(node.name)) continue;
    const entry = bytesByLanguage.get(node.name) ?? { bytes: 0, color: node.color ?? UNKNOWN_LANGUAGE_COLOR };
    entry.bytes += size;
    bytesByLanguage.set(node.name, entry);
  }
  const totalBytes = [...bytesByLanguage.values()].reduce((sum, l) => sum + l.bytes, 0) || 1;
  return [...bytesByLanguage]
    .map(([name, { bytes, color }]) => ({ name, color, shareOfAllCode: bytes / totalBytes }))
    .sort((a, b) => b.shareOfAllCode - a.shareOfAllCode)
    .slice(0, STATS.languagesShown);
}

export async function fetchStats(token: string): Promise<GitHubStats> {
  const user = await queryUser(token, null);
  const repos = await fetchAllRepos(token, user);
  const year = user.contributionsCollection;
  return {
    contributions: year.contributionCalendar.totalContributions,
    commits: year.totalCommitContributions,
    pullRequests: year.totalPullRequestContributions,
    reviews: year.totalPullRequestReviewContributions,
    issues: year.totalIssueContributions,
    reposContributedTo: year.totalRepositoriesWithContributedCommits,
    stars: repos.reduce((sum, repo) => sum + repo.stargazerCount, 0),
    followers: user.followers.totalCount,
    languages: topLanguages(repos),
  };
}
