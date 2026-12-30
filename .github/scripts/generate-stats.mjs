#!/usr/bin/env node

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const TOKEN = process.env.GITHUB_TOKEN;
const USERNAME = process.env.GITHUB_USERNAME || "diipanshuuuu";
const LANGS_COUNT = 6;

if (!TOKEN) {
  console.error("Error: GITHUB_TOKEN environment variable is required.");
  process.exit(1);
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, "../../assets/stats");
const README_PATH = path.resolve(__dirname, "../../README.md");

const FONT_STACK =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Ubuntu, Helvetica, Arial, sans-serif';

const STATS_THEMES = {
  dark: {
    title: "#BA5F17",
    text: "#BEBEBE",
    icon: "#84628F",
    ring: "#BA5F17",
  },
  light: {
    title: "#2f80ed",
    text: "#434d58",
    icon: "#4c71f2",
    ring: "#2f80ed",
  },
};

const STREAK_THEMES = {
  dark: {
    ring: "#BA5F17",
    fire: "#BA5F17",
    currStreakNum: "#C89BD6",
    currStreakLabel: "#A77BB8",
    sideNums: "#BA5F17",
    sideLabels: "#BA5F17",
    dates: "#BEBEBE",
    divider: "#30363d",
  },
  light: {
    ring: "#FB8C00",
    fire: "#FB8C00",
    currStreakNum: "#151515",
    currStreakLabel: "#FB8C00",
    sideNums: "#151515",
    sideLabels: "#151515",
    dates: "#464646",
    divider: "#d0d7de",
  },
};

const ICONS = {
  star: "M8 .25a.75.75 0 01.673.418l1.882 3.815 4.21.612a.75.75 0 01.416 1.279l-3.046 2.97.719 4.192a.75.75 0 01-1.088.791L8 12.347l-3.766 1.98a.75.75 0 01-1.088-.79l.72-4.194L.818 6.374a.75.75 0 01.416-1.28l4.21-.611L7.327.668A.75.75 0 018 .25zm0 2.445L6.615 5.5a.75.75 0 01-.564.41l-3.097.45 2.24 2.184a.75.75 0 01.216.664l-.528 3.084 2.769-1.456a.75.75 0 01.698 0l2.77 1.456-.53-3.084a.75.75 0 01.216-.664l2.24-2.183-3.096-.45a.75.75 0 01-.564-.41L8 2.694v.001z",
  commits:
    "M1.643 3.143L.427 1.927A.25.25 0 000 2.104V5.75c0 .138.112.25.25.25h3.646a.25.25 0 00.177-.427L2.715 4.215a6.5 6.5 0 11-1.18 4.458.75.75 0 10-1.493.154 8.001 8.001 0 101.6-5.684zM7.75 4a.75.75 0 01.75.75v2.992l2.028.812a.75.75 0 01-.557 1.392l-2.5-1A.75.75 0 017 8.25v-3.5A.75.75 0 017.75 4z",
  prs: "M7.177 3.073L9.573.677A.25.25 0 0110 .854v4.792a.25.25 0 01-.427.177L7.177 3.427a.25.25 0 010-.354zM3.75 2.5a.75.75 0 100 1.5.75.75 0 000-1.5zm-2.25.75a2.25 2.25 0 113 2.122v5.256a2.251 2.251 0 11-1.5 0V5.372A2.25 2.25 0 011.5 3.25zM11 2.5h-1V4h1a1 1 0 011 1v5.628a2.251 2.251 0 101.5 0V5A2.5 2.5 0 0011 2.5zm1 10.25a.75.75 0 111.5 0 .75.75 0 01-1.5 0zM3.75 12a.75.75 0 100 1.5.75.75 0 000-1.5z",
  issues:
    "M8 1.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM0 8a8 8 0 1116 0A8 8 0 010 8zm9 3a1 1 0 11-2 0 1 1 0 012 0zm-.25-6.25a.75.75 0 00-1.5 0v3.5a.75.75 0 001.5 0v-3.5z",
  contribs:
    "M2 2.5A2.5 2.5 0 014.5 0h8.75a.75.75 0 01.75.75v12.5a.75.75 0 01-.75.75h-2.5a.75.75 0 110-1.5h1.75v-2h-8a1 1 0 00-.714 1.7.75.75 0 01-1.072 1.05A2.495 2.495 0 012 11.5v-9zm10.5-1V9h-8c-.356 0-.694.074-1 .208V2.5a1 1 0 011-1h8zM5 12.25v3.25a.25.25 0 00.4.2l1.45-1.087a.25.25 0 01.3 0L8.6 15.7a.25.25 0 00.4-.2v-3.25a.25.25 0 00-.25-.25h-3.5a.25.25 0 00-.25.25z",
};

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

// Official GitHub Linguist colors used when falling back to REST /languages
const LANGUAGE_COLORS = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  CSS: "#663399",
  HTML: "#e34c26",
  Shell: "#89e051",
  Rust: "#dea584",
  "C++": "#f34b7d",
  C: "#555555",
  "C#": "#178600",
  Go: "#00ADD8",
  Java: "#b07219",
  Kotlin: "#A97BFF",
  Swift: "#F05138",
  Ruby: "#701516",
  PHP: "#4F5D95",
  Dart: "#00B4AB",
  Vue: "#41b883",
  Svelte: "#ff3e00",
  SCSS: "#c6538c",
  Sass: "#a53b70",
  Less: "#1d365d",
  Astro: "#ff5a03",
  MDX: "#fcb32c",
  Lua: "#000080",
  R: "#198CE7",
  "Jupyter Notebook": "#DA5B0B",
  Dockerfile: "#384d54",
  Makefile: "#427819",
  CMake: "#DA3434",
  Nix: "#7e7eff",
  Zig: "#ec915c",
  Elixir: "#6e4a7e",
  Haskell: "#5e5086",
  Scala: "#c22d40",
  Perl: "#0298c3",
  PowerShell: "#012456",
  Batchfile: "#C1F12E",
  SQL: "#e38c00",
  PLpgSQL: "#336790",
  Solidity: "#AA6746",
  "Objective-C": "#438eff",
  GLSL: "#5686a5",
  WGSL: "#1a5e9a",
  CUDA: "#3A4E3A",
  Assembly: "#6E4C13",
  TeX: "#3D6117",
};

function escapeXml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function kFormat(num) {
  return num > 999 ? `${(num / 1000).toFixed(1)}k` : String(num);
}

function commaFormat(num) {
  return num.toLocaleString("en-US");
}

async function graphql(query, variables, retries = 3) {
  let lastErr;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          "Content-Type": "application/json",
          "Time-Zone": "UTC",
          "User-Agent": "diipanshuuuu-profile-stats",
        },
        body: JSON.stringify({ query, variables }),
      });

      if (res.status >= 500 && attempt < retries) {
        await new Promise((r) => setTimeout(r, attempt * 1000));
        continue;
      }

      if (!res.ok) {
        throw new Error(
          `GitHub GraphQL HTTP ${res.status}: ${await res.text()}`
        );
      }

      const json = await res.json();
      if (json.errors?.length) {
        throw new Error(
          `GitHub GraphQL error: ${json.errors.map((e) => e.message).join("; ")}`
        );
      }
      return json.data;
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, attempt * 1000));
        continue;
      }
    }
  }
  throw lastErr;
}

async function restGet(url, retries = 3) {
  let useAuth = true;
  let lastErr;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const headers = {
        Accept: "application/vnd.github+json",
        "User-Agent": "diipanshuuuu-profile-stats",
      };
      if (useAuth) {
        headers.Authorization = `Bearer ${TOKEN}`;
      }
      const res = await fetch(url, { headers });

      // Repo-scoped Actions GITHUB_TOKEN returns 403 on other public repos;
      // retry once unauthenticated to read public repo metadata/languages.
      if (res.status === 403 && useAuth) {
        useAuth = false;
        attempt -= 1;
        continue;
      }

      if (res.status >= 500 && attempt < retries) {
        await new Promise((r) => setTimeout(r, attempt * 1000));
        continue;
      }

      if (!res.ok) {
        throw new Error(`GitHub REST HTTP ${res.status} for ${url}: ${await res.text()}`);
      }

      return { data: await res.json(), link: res.headers.get("link") || "" };
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, attempt * 1000));
        continue;
      }
    }
  }
  throw lastErr;
}

function parseNextLink(linkHeader) {
  const match = linkHeader.match(/<([^>]+)>;\s*rel="next"/);
  return match ? match[1] : null;
}

async function fetchReposViaRest(login) {
  const rawRepos = [];
  let url = `https://api.github.com/users/${encodeURIComponent(login)}/repos?type=owner&per_page=100`;
  while (url) {
    const { data, link } = await restGet(url);
    rawRepos.push(...data.filter((r) => !r.fork));
    url = parseNextLink(link);
  }

  const repos = [];
  const batchSize = 5;
  for (let i = 0; i < rawRepos.length; i += batchSize) {
    const slice = rawRepos.slice(i, i + batchSize);
    const batch = await Promise.all(
      slice.map(async (r) => {
        const { data: langMap } = await restGet(r.languages_url);
        const edges = Object.entries(langMap).map(([name, size]) => ({
          size,
          node: { name, color: LANGUAGE_COLORS[name] || "#858585" },
        }));
        return {
          stargazers: { totalCount: r.stargazers_count ?? 0 },
          languages: { edges },
        };
      })
    );
    repos.push(...batch);
  }

  return repos;
}

async function fetchProfileAndRepos(login) {
  const profileQuery = `
    query($login: String!) {
      user(login: $login) {
        name
        login
        createdAt
        followers { totalCount }
        contributionsCollection {
          totalCommitContributions
          restrictedContributionsCount
          totalPullRequestReviewContributions
          contributionYears
        }
        repositoriesContributedTo(
          first: 1
          contributionTypes: [COMMIT, ISSUE, PULL_REQUEST, REPOSITORY]
        ) {
          totalCount
        }
        pullRequests(first: 1) { totalCount }
        openIssues: issues(states: OPEN) { totalCount }
        closedIssues: issues(states: CLOSED) { totalCount }
      }
    }
  `;

  const reposQuery = `
    query($login: String!, $cursor: String) {
      user(login: $login) {
        repositories(
          first: 100
          after: $cursor
          ownerAffiliations: OWNER
          isFork: false
          orderBy: { direction: DESC, field: STARGAZERS }
        ) {
          pageInfo {
            hasNextPage
            endCursor
          }
          nodes {
            stargazers { totalCount }
            languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
              edges {
                size
                node {
                  name
                  color
                }
              }
            }
          }
        }
      }
    }
  `;

  const { user } = await graphql(profileQuery, { login });
  if (!user) {
    throw new Error(`GitHub user "${login}" not found.`);
  }

  let repos = [];
  try {
    if (process.env.FORCE_REST_REPOS === "1") {
      throw new Error("Resource not accessible by integration");
    }
    let cursor = null;
    let hasNextPage = true;
    while (hasNextPage) {
      const page = await graphql(reposQuery, { login, cursor });
      const conn = page.user.repositories;
      repos.push(...conn.nodes);
      hasNextPage = conn.pageInfo.hasNextPage;
      cursor = conn.pageInfo.endCursor;
    }
  } catch (err) {
    if (String(err.message).includes("Resource not accessible by integration")) {
      console.log(
        "GraphQL repos query blocked by repo-scoped token; falling back to public REST API."
      );
      repos = await fetchReposViaRest(login);
    } else {
      throw err;
    }
  }

  return { user, repos };
}

async function fetchContributionDays(login, years) {
  const now = new Date();
  const currentYear = now.getUTCFullYear();
  const todayStr = now.toISOString().slice(0, 10);

  const uniqueYears = [...new Set([...years, currentYear])].sort((a, b) => a - b);

  const calendarQuery = `
    query($login: String!, $from: DateTime!, $to: DateTime!) {
      user(login: $login) {
        contributionsCollection(from: $from, to: $to) {
          contributionCalendar {
            weeks {
              contributionDays {
                date
                contributionCount
              }
            }
          }
        }
      }
    }
  `;

  const dayMap = new Map();
  for (const year of uniqueYears) {
    const data = await graphql(calendarQuery, {
      login,
      from: `${year}-01-01T00:00:00Z`,
      to: `${year}-12-31T23:59:59Z`,
    });
    const weeks =
      data.user.contributionsCollection.contributionCalendar.weeks || [];
    for (const week of weeks) {
      for (const day of week.contributionDays) {
        if (day.date <= todayStr) {
          const prev = dayMap.get(day.date) ?? 0;
          dayMap.set(day.date, Math.max(prev, day.contributionCount));
        }
      }
    }
  }

  const days = [...dayMap.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([date, count]) => ({ date, count }));

  return { days, todayStr, currentYear };
}

function addDays(dateStr, delta) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

function calculateStreak(days, todayStr, createdDate = null) {
  const yesterdayStr = addDays(todayStr, -1);

  let totalContributions = 0;
  let firstContributionDate = null;

  let longest = { length: 0, start: null, end: null };
  let run = { length: 0, start: null, end: null };

  for (const { date, count } of days) {
    totalContributions += count;
    if (count > 0) {
      if (!firstContributionDate) firstContributionDate = date;

      if (run.length > 0 && addDays(run.end, 1) === date) {
        run.length += 1;
        run.end = date;
      } else {
        run = { length: 1, start: date, end: date };
      }

      if (run.length >= longest.length) {
        longest = { ...run };
      }
    } else {
      run = { length: 0, start: null, end: null };
    }
  }

  if (firstContributionDate && createdDate && firstContributionDate < createdDate) {
    firstContributionDate = createdDate;
  }

  // Current streak is alive if active today or yesterday
  const byDate = new Map(days.map((d) => [d.date, d.count]));
  let current = { length: 0, start: null, end: null };
  let anchor = null;
  if ((byDate.get(todayStr) ?? 0) > 0) {
    anchor = todayStr;
  } else if ((byDate.get(yesterdayStr) ?? 0) > 0) {
    anchor = yesterdayStr;
  }

  if (anchor) {
    let cursor = anchor;
    let length = 0;
    while ((byDate.get(cursor) ?? 0) > 0) {
      length += 1;
      cursor = addDays(cursor, -1);
    }
    current = {
      length,
      start: addDays(cursor, 1),
      end: anchor,
    };
  }

  return { totalContributions, firstContributionDate, current, longest };
}

function formatDate(dateStr, currentYear, forceYear = false) {
  const [yStr, mStr, dStr] = dateStr.split("-");
  const y = Number(yStr);
  const m = MONTHS[Number(mStr) - 1];
  const d = Number(dStr);
  if (forceYear || y !== currentYear) {
    return `${m} ${d}, ${y}`;
  }
  return `${m} ${d}`;
}

function formatRange(start, end, currentYear) {
  if (!start || !end) return "";
  if (start === end) {
    return formatDate(start, currentYear);
  }
  const startYear = Number(start.slice(0, 4));
  const endYear = Number(end.slice(0, 4));
  const forceYear = startYear !== endYear || endYear !== currentYear;
  return `${formatDate(start, currentYear, forceYear)} - ${formatDate(end, currentYear, forceYear)}`;
}

function calculateRank({ commits, prs, issues, reviews, stars, followers }) {
  const expCdf = (x) => 1 - 2 ** -x;
  const logNormalCdf = (x) => x / (1 + x);

  const weights = {
    commits: { median: 250, weight: 2 },
    prs: { median: 50, weight: 3 },
    issues: { median: 25, weight: 1 },
    reviews: { median: 2, weight: 1 },
    stars: { median: 50, weight: 4 },
    followers: { median: 10, weight: 1 },
  };

  const totalWeight = Object.values(weights).reduce((s, w) => s + w.weight, 0);

  const score =
    (weights.commits.weight * expCdf(commits / weights.commits.median) +
      weights.prs.weight * expCdf(prs / weights.prs.median) +
      weights.issues.weight * expCdf(issues / weights.issues.median) +
      weights.reviews.weight * expCdf(reviews / weights.reviews.median) +
      weights.stars.weight * logNormalCdf(stars / weights.stars.median) +
      weights.followers.weight * logNormalCdf(followers / weights.followers.median)) /
    totalWeight;

  const percentile = Math.min(100, Math.max(0, (1 - score) * 100));
  const thresholds = [1, 12.5, 25, 37.5, 50, 62.5, 75, 87.5, 100];
  const levels = ["S", "A+", "A", "A-", "B+", "B", "B-", "C+", "C"];
  const idx = thresholds.findIndex((t) => percentile <= t);
  const level = levels[idx === -1 ? levels.length - 1 : idx];

  return { level, percentile };
}

function computeTopLanguages(repos, limit = LANGS_COUNT) {
  const totals = new Map();
  for (const repo of repos) {
    for (const edge of repo.languages?.edges || []) {
      const { name, color } = edge.node;
      const prev = totals.get(name) || {
        name,
        color: color || "#858585",
        size: 0,
      };
      prev.size += edge.size;
      totals.set(name, prev);
    }
  }

  const top = [...totals.values()]
    .sort((a, b) => b.size - a.size)
    .slice(0, limit);

  const sum = top.reduce((acc, lang) => acc + lang.size, 0) || 1;
  return top.map((lang) => ({
    ...lang,
    pct: (lang.size / sum) * 100,
  }));
}

function renderStatsSvg(stats, themeName) {
  const t = STATS_THEMES[themeName];
  const displayName = stats.name || stats.login;
  const titleText = displayName.endsWith("s")
    ? `${displayName}' GitHub Stats`
    : `${displayName}'s GitHub Stats`;

  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = ((stats.rank.percentile / 100) * circumference).toFixed(2);

  const rows = [
    { icon: ICONS.star, label: "Total Stars Earned:", value: kFormat(stats.stars) },
    {
      icon: ICONS.commits,
      label: "Total Commits (last year):",
      value: kFormat(stats.commits),
    },
    { icon: ICONS.prs, label: "Total PRs:", value: kFormat(stats.prs) },
    { icon: ICONS.issues, label: "Total Issues:", value: kFormat(stats.issues) },
    {
      icon: ICONS.contribs,
      label: "Contributed to (last year):",
      value: kFormat(stats.contributedTo),
    },
  ];

  const rowsMarkup = rows
    .map(
      (row, i) => `    <g transform="translate(25, ${i * 25})">
      <svg class="icon" viewBox="0 0 16 16" width="16" height="16">
        <path fill-rule="evenodd" d="${row.icon}"/>
      </svg>
      <text class="stat" x="25" y="12.5">${escapeXml(row.label)}</text>
      <text class="stat" x="235" y="12.5">${escapeXml(row.value)}</text>
    </g>`
    )
    .join("\n");

  const desc = `Total Stars Earned: ${stats.stars}, Total Commits (last year): ${stats.commits}, Total PRs: ${stats.prs}, Total Issues: ${stats.issues}, Contributed to (last year): ${stats.contributedTo}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="467" height="195" viewBox="0 0 467 195" fill="none" role="img" aria-labelledby="titleId descId">
  <title id="titleId">${escapeXml(titleText)}, Rank: ${escapeXml(stats.rank.level)}</title>
  <desc id="descId">${escapeXml(desc)}</desc>
  <style>
    .header { font: 600 18px ${FONT_STACK}; fill: ${t.title}; }
    .stat { font: 700 14px ${FONT_STACK}; fill: ${t.text}; }
    .rank-text { font: 800 24px ${FONT_STACK}; fill: ${t.text}; }
    .icon { fill: ${t.icon}; }
    .rank-rim { stroke: ${t.ring}; fill: none; stroke-width: 6; opacity: 0.2; }
    .rank-arc { stroke: ${t.ring}; fill: none; stroke-width: 6; stroke-linecap: round; opacity: 0.85; stroke-dasharray: ${circumference.toFixed(2)}; stroke-dashoffset: ${dashOffset}; }
  </style>
  <g transform="translate(25, 35)">
    <text x="0" y="0" class="header">${escapeXml(titleText)}</text>
  </g>
  <g transform="translate(0, 55)">
    <g transform="translate(380.5, 55.5)">
      <circle class="rank-rim" cx="0" cy="0" r="${radius}"/>
      <circle class="rank-arc" cx="0" cy="0" r="${radius}" transform="rotate(-90)"/>
      <text class="rank-text" x="0" y="1" dominant-baseline="central" text-anchor="middle">${escapeXml(stats.rank.level)}</text>
    </g>
${rowsMarkup}
  </g>
</svg>
`;
}

function renderTopLangsSvg(languages, themeName) {
  const t = STATS_THEMES[themeName];
  const barWidth = 280;

  let offset = 0;
  const barRects =
    languages.length > 0
      ? languages
          .map((lang, i) => {
            const w =
              i === languages.length - 1
                ? Math.max(0, barWidth - offset)
                : (lang.pct / 100) * barWidth;
            const x = offset;
            offset += w;
            return `      <rect mask="url(#lang-bar-mask)" x="${x.toFixed(2)}" y="0" width="${w.toFixed(2)}" height="9" fill="${escapeXml(lang.color)}"/>`;
          })
          .join("\n")
      : `      <rect mask="url(#lang-bar-mask)" x="0" y="0" width="${barWidth}" height="9" fill="#858585"/>`;

  const splitIndex = Math.ceil(languages.length / 2);
  const leftCol = languages.slice(0, splitIndex);
  const rightCol = languages.slice(splitIndex);

  const renderCol = (items, colX) =>
    items
      .map(
        (lang, i) => `      <g transform="translate(${colX}, ${i * 28})">
        <circle cx="5" cy="6" r="5" fill="${escapeXml(lang.color)}"/>
        <text class="lang-name" x="16" y="10.5">${escapeXml(lang.name)} ${lang.pct.toFixed(2)}%</text>
      </g>`
      )
      .join("\n");

  const desc = languages.map((l) => `${l.name} ${l.pct.toFixed(2)}%`).join(", ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="330" height="195" viewBox="0 0 330 195" fill="none" role="img" aria-labelledby="titleId descId">
  <title id="titleId">Most Used Languages</title>
  <desc id="descId">${escapeXml(desc)}</desc>
  <style>
    .header { font: 600 18px ${FONT_STACK}; fill: ${t.title}; }
    .lang-name { font: 500 12.5px ${FONT_STACK}; fill: ${t.text}; }
  </style>
  <g transform="translate(25, 35)">
    <text x="0" y="0" class="header">Most Used Languages</text>
  </g>
  <g transform="translate(25, 58)">
    <mask id="lang-bar-mask">
      <rect x="0" y="0" width="${barWidth}" height="9" rx="4.5" fill="#ffffff"/>
    </mask>
${barRects}
    <g transform="translate(0, 32)">
${renderCol(leftCol, 0)}
${renderCol(rightCol, 150)}
    </g>
  </g>
</svg>
`;
}

function renderStreakSvg(streak, currentYear, themeName) {
  const t = STREAK_THEMES[themeName];

  const totalRange = streak.firstContributionDate
    ? `${formatDate(streak.firstContributionDate, currentYear)} - Present`
    : "Present";
  const currentRange =
    streak.current.length > 0
      ? formatRange(streak.current.start, streak.current.end, currentYear)
      : "";
  const longestRange =
    streak.longest.length > 0
      ? formatRange(streak.longest.start, streak.longest.end, currentYear)
      : "";

  const desc = `Total Contributions: ${streak.totalContributions}, Current Streak: ${streak.current.length}, Longest Streak: ${streak.longest.length}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="495" height="195" viewBox="0 0 495 195" fill="none" role="img" aria-labelledby="titleId descId">
  <title id="titleId">GitHub Contribution Streak</title>
  <desc id="descId">${escapeXml(desc)}</desc>
  <defs>
    <mask id="ring-mask">
      <rect width="495" height="195" fill="#ffffff"/>
      <ellipse cx="247.5" cy="32" rx="13" ry="18" fill="#000000"/>
    </mask>
  </defs>
  <style>
    .side-num { font: 700 28px ${FONT_STACK}; fill: ${t.sideNums}; }
    .side-label { font: 400 14px ${FONT_STACK}; fill: ${t.sideLabels}; }
    .curr-num { font: 700 28px ${FONT_STACK}; fill: ${t.currStreakNum}; }
    .curr-label { font: 700 14px ${FONT_STACK}; fill: ${t.currStreakLabel}; }
    .date-range { font: 400 12px ${FONT_STACK}; fill: ${t.dates}; }
  </style>
  <line x1="165" y1="28" x2="165" y2="170" stroke="${t.divider}" stroke-width="1"/>
  <line x1="330" y1="28" x2="330" y2="170" stroke="${t.divider}" stroke-width="1"/>

  <g transform="translate(82.5, 0)" text-anchor="middle">
    <text class="side-num" x="0" y="80">${escapeXml(commaFormat(streak.totalContributions))}</text>
    <text class="side-label" x="0" y="116">Total Contributions</text>
    <text class="date-range" x="0" y="146">${escapeXml(totalRange)}</text>
  </g>

  <g text-anchor="middle">
    <g mask="url(#ring-mask)">
      <circle cx="247.5" cy="71" r="40" fill="none" stroke="${t.ring}" stroke-width="5"/>
    </g>
    <g transform="translate(247.5, 19.5)">
      <path d="M 1.5 0.67 C 1.5 0.67 2.24 3.32 2.24 5.47 C 2.24 7.53 0.89 9.2 -1.17 9.2 C -3.23 9.2 -4.79 7.53 -4.79 5.47 L -4.76 5.11 C -6.78 7.51 -8 10.62 -8 13.99 C -8 18.41 -4.42 22 0 22 C 4.42 22 8 18.41 8 13.99 C 8 8.6 5.41 3.79 1.5 0.67 Z M -0.29 19 C -2.07 19 -3.51 17.6 -3.51 15.86 C -3.51 14.24 -2.46 13.1 -0.7 12.74 C 1.07 12.38 2.9 11.53 3.92 10.16 C 4.31 11.45 4.51 12.81 4.51 14.2 C 4.51 16.85 2.36 19 -0.29 19 Z" fill="${t.fire}"/>
    </g>
    <text class="curr-num" x="247.5" y="80">${escapeXml(commaFormat(streak.current.length))}</text>
    <text class="curr-label" x="247.5" y="140">Current Streak</text>
    <text class="date-range" x="247.5" y="166">${escapeXml(currentRange)}</text>
  </g>

  <g transform="translate(412.5, 0)" text-anchor="middle">
    <text class="side-num" x="0" y="80">${escapeXml(commaFormat(streak.longest.length))}</text>
    <text class="side-label" x="0" y="116">Longest Streak</text>
    <text class="date-range" x="0" y="146">${escapeXml(longestRange)}</text>
  </g>
</svg>
`;
}

async function main() {
  const { user, repos } = await fetchProfileAndRepos(USERNAME);

  const stars = repos.reduce((sum, r) => sum + (r.stargazers?.totalCount ?? 0), 0);
  const commits =
    (user.contributionsCollection?.totalCommitContributions ?? 0) +
    (user.contributionsCollection?.restrictedContributionsCount ?? 0);
  const reviews =
    user.contributionsCollection?.totalPullRequestReviewContributions ?? 0;
  const prs = user.pullRequests?.totalCount ?? 0;
  const issues =
    (user.openIssues?.totalCount ?? 0) + (user.closedIssues?.totalCount ?? 0);
  const contributedTo = user.repositoriesContributedTo?.totalCount ?? 0;
  const followers = user.followers?.totalCount ?? 0;

  const rank = calculateRank({ commits, prs, issues, reviews, stars, followers });
  const stats = {
    name: user.name,
    login: user.login,
    stars,
    commits,
    prs,
    issues,
    contributedTo,
    rank,
  };

  const languages = computeTopLanguages(repos, LANGS_COUNT);
  const years = user.contributionsCollection?.contributionYears ?? [];
  const { days, todayStr, currentYear } = await fetchContributionDays(
    USERNAME,
    years
  );
  const createdDate = user.createdAt ? user.createdAt.slice(0, 10) : null;
  const streak = calculateStreak(days, todayStr, createdDate);

  await mkdir(OUT_DIR, { recursive: true });

  const outputs = [
    ["github-stats-dark.svg", renderStatsSvg(stats, "dark")],
    ["github-stats-light.svg", renderStatsSvg(stats, "light")],
    ["top-langs-dark.svg", renderTopLangsSvg(languages, "dark")],
    ["top-langs-light.svg", renderTopLangsSvg(languages, "light")],
    ["streak-dark.svg", renderStreakSvg(streak, currentYear, "dark")],
    ["streak-light.svg", renderStreakSvg(streak, currentYear, "light")],
  ];

  await Promise.all(
    outputs.map(([file, content]) =>
      writeFile(path.join(OUT_DIR, file), content, "utf8")
    )
  );

  // Update the hidden daily-sync marker in README.md once per UTC day
  const readme = await readFile(README_PATH, "utf8");
  const syncMarker = `<!-- daily-sync: ${todayStr} -->`;
  const updatedReadme = /<!-- daily-sync: .*? -->/.test(readme)
    ? readme.replace(/<!-- daily-sync: .*? -->/, syncMarker)
    : `${readme.trimEnd()}\n\n${syncMarker}\n`;
  if (updatedReadme !== readme) {
    await writeFile(README_PATH, updatedReadme, "utf8");
  }

  console.log(
    `Generated ${outputs.length} SVGs for ${USERNAME}: stars=${stars}, commits=${commits}, prs=${prs}, issues=${issues}, contributedTo=${contributedTo}, rank=${rank.level}, totalContribs=${streak.totalContributions}, currentStreak=${streak.current.length}, longestStreak=${streak.longest.length}`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
