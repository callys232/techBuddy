import { NextResponse } from "next/server";

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

interface GithubRepoResponse {
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  pushed_at: string;
  license: { spdx_id: string; name: string } | null;
  fork: boolean;
  archived: boolean;
  topics?: string[];
}

/* A README that says the project is deprecated is the classic trap: `request`
 * on npm was deprecated in 2020 but never archived on GitHub. Only the top of
 * the README is read, and the phrasing must be about the project itself. */
const DEPRECATED_RE =
  /\b(?:this|the)\s+(?:project|repo(?:sitory)?|library|package|module|tool)\s+(?:is|has been)\s+(?:now\s+)?(?:fully\s+|officially\s+)?(?:deprecated|unmaintained|no longer (?:maintained|supported|under active development))|\b(?:is|has been)\s+(?:fully|officially)\s+deprecated\b|^\s*(?:#+\s*)?(?:⚠️\s*)?deprecated\b/im;
const DEPRECATED_TEXT_RE = /\b(deprecated|unmaintained|no longer maintained|abandoned)\b/i;

function githubHeaders(accept = "application/vnd.github+json"): Record<string, string> {
  return {
    Accept: accept,
    "User-Agent": "techbuddy-repo-health-scan",
    ...(GITHUB_TOKEN ? { Authorization: `token ${GITHUB_TOKEN}` } : {}),
  };
}

/** GitHub's open_issues_count includes open pull requests. One request with
 *  per_page=1 gives the PR count from the Link header's last page. */
async function openPullCount(path: string): Promise<number> {
  try {
    const res = await fetch(`https://api.github.com/repos/${path}/pulls?state=open&per_page=1`, { headers: githubHeaders(), next: { revalidate: 3600 } });
    if (!res.ok) return 0;
    const last = res.headers.get("link")?.match(/[?&]page=(\d+)>;\s*rel="last"/);
    if (last) return Number(last[1]);
    const arr = (await res.json()) as unknown[];
    return Array.isArray(arr) ? arr.length : 0;
  } catch {
    return 0;
  }
}

async function readmeSaysDeprecated(path: string): Promise<boolean> {
  try {
    const res = await fetch(`https://api.github.com/repos/${path}/readme`, { headers: githubHeaders("application/vnd.github.raw"), next: { revalidate: 3600 } });
    if (!res.ok) return false;
    return DEPRECATED_RE.test((await res.text()).slice(0, 4000));
  } catch {
    return false;
  }
}

function parseRepoPath(input: string): { owner: string; repo: string } | null {
  const trimmed = input.trim();
  const match = trimmed.match(/^(?:https?:\/\/)?(?:www\.)?github\.com\/([^/\s]+)\/([^/\s#?]+)/i);
  if (!match) return null;
  return { owner: match[1], repo: match[2].replace(/\.git$/, "") };
}

function daysSince(iso: string): number {
  return (Date.now() - new Date(iso).getTime()) / (1000 * 60 * 60 * 24);
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const url = body?.url as string | undefined;
  if (!url) return NextResponse.json({ error: "A GitHub repo URL is required." }, { status: 400 });

  const parsed = parseRepoPath(url);
  if (!parsed) return NextResponse.json({ error: "That doesn't look like a github.com/owner/repo URL." }, { status: 400 });

  const path = `${parsed.owner}/${parsed.repo}`;
  const res = await fetch(`https://api.github.com/repos/${path}`, { headers: githubHeaders(), next: { revalidate: 3600 } });

  if (res.status === 404) return NextResponse.json({ error: "Repo not found — check the URL and that it's public." }, { status: 404 });
  if (res.status === 403) return NextResponse.json({ error: "GitHub rate limit reached — try again in a few minutes." }, { status: 429 });
  if (!res.ok) return NextResponse.json({ error: "Couldn't reach GitHub right now." }, { status: 502 });

  const repo: GithubRepoResponse = await res.json();
  const [openPulls, readmeDeprecated] = await Promise.all([openPullCount(path), readmeSaysDeprecated(path)]);
  const openIssues = Math.max(0, repo.open_issues_count - openPulls);
  const deprecated =
    readmeDeprecated ||
    DEPRECATED_TEXT_RE.test(repo.description ?? "") ||
    (repo.topics ?? []).some((t) => /^(deprecated|unmaintained|abandoned)$/i.test(t));

  const pushDays = daysSince(repo.pushed_at);
  const recencyScore = Math.round(Math.max(0, 40 - (pushDays / 730) * 40));

  const hasLicense = !!repo.license;
  const licenseScore = hasLicense ? 20 : 0;

  const issueRatio = openIssues / Math.max(repo.stargazers_count, 1);
  const issueScore = openIssues === 0 ? 25 : Math.round(Math.max(0, 25 - Math.min(issueRatio, 1) * 25));

  const hasDescription = !!repo.description && repo.description.trim().length > 0;
  const descScore = hasDescription ? 15 : 0;

  // An archived or deprecated repo is a poor foundation however tidy it looks,
  // so it can't score above "risky" whatever the other checks say.
  const rawScore = recencyScore + licenseScore + issueScore + descScore;
  const score = repo.archived ? Math.min(rawScore, 20) : deprecated ? Math.min(rawScore, 35) : rawScore;

  const flags = [
    { ok: pushDays < 90, label: pushDays < 90 ? `Active — last push ${Math.round(pushDays)} days ago` : `Stale — last push ${Math.round(pushDays)} days ago` },
    { ok: hasLicense, label: hasLicense ? `Licensed (${repo.license!.spdx_id})` : "No license file — unclear if it's legal to reuse" },
    { ok: openIssues < repo.stargazers_count * 0.3 || openIssues < 10, label: `${openIssues} open issues${openPulls ? ` and ${openPulls} open pull requests` : ""}${repo.stargazers_count > 0 ? ` (${repo.stargazers_count} stars)` : ""}` },
    { ok: hasDescription, label: hasDescription ? "Has a repo description" : "No repo description" },
    { ok: !repo.archived, label: repo.archived ? "Archived — read-only, no longer maintained" : "Not archived" },
    ...(deprecated ? [{ ok: false, label: "Marked deprecated or unmaintained by its authors — check the README for a replacement" }] : []),
  ];

  return NextResponse.json({
    name: repo.name,
    fullName: repo.full_name,
    url: repo.html_url,
    description: repo.description,
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    openIssues,
    openPulls,
    archived: repo.archived,
    deprecated,
    pushedAt: repo.pushed_at,
    license: repo.license?.spdx_id ?? null,
    score,
    flags,
  });
}
