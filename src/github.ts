// GitHub GraphQL 응답을 장면이 쓰는 Profile 로 정규화한다.
export type Day = { date: string; count: number };
export type Repo = { name: string; stars: number; pushedAt: string; language: string | null; color: string };
export type Profile = {
  id: number; // 계정 고유 번호. 아이디를 바꿔도 그대로다
  login: string;
  days: Day[]; // 과거 → 오늘, 약 1년
  total: number;
  privateTotal: number; // 개수만 알 수 있는 비공개 활동
  week: { prs: number; reviews: number; issues: number }; // 최근 7일, 공개 활동만
  repos: Repo[];
  languages: { name: string; color: string; size: number }[];
  history: Day[]; // 가입 연도 → 오늘
  followers: number;
  mergedPrs: number; // 여기부터 모두 공개 레포 기준
  outsidePrs: number; // 남의 레포에 병합된 PR
  reviewed: number; // 리뷰한 남의 PR
  closedIssues: number;
  stars: number;
  forks: number;
  createdAt: string;
};

export class NotFoundError extends Error {}

const QUERY = `query($login:String!,$from:DateTime!,$merged:String!,$outside:String!,$reviewed:String!,$closed:String!){
  outside:search(query:$outside,type:ISSUE){ issueCount }
  reviewed:search(query:$reviewed,type:ISSUE){ issueCount }
  closed:search(query:$closed,type:ISSUE){ issueCount }
  merged:search(query:$merged,type:ISSUE){ issueCount }
  user(login:$login){
    databaseId login createdAt followers{ totalCount }
    year:contributionsCollection{
      contributionYears
      restrictedContributionsCount
      contributionCalendar{ totalContributions weeks{ contributionDays{ date contributionCount } } }
    }
    week:contributionsCollection(from:$from){
      totalPullRequestContributions totalPullRequestReviewContributions totalIssueContributions
    }
    repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC,orderBy:{field:PUSHED_AT,direction:DESC}){
      nodes{ name stargazerCount forkCount pushedAt primaryLanguage{ name color }
        languages(first:10,orderBy:{field:SIZE,direction:DESC}){ edges{ size node{ name color } } } }
    }
  }
}`;

// SVG 에 그대로 들어가는 값이므로 형식을 검증한다.
// 연도마다 별칭을 붙여 한 번에 조회한다. years 는 GitHub 이 준 정수만 들어온다.
const historyQuery = (years: number[]) => `query($login:String!){user(login:$login){${years
  .map((y) => `y${y}:contributionsCollection(from:"${y}-01-01T00:00:00Z",to:"${y}-12-31T23:59:59Z"){contributionCalendar{weeks{contributionDays{date contributionCount}}}}`)
  .join(' ')}}}`;
const toDays = (cal: any): Day[] =>
  cal.weeks.flatMap((w: any) => w.contributionDays.map((d: any) => ({ date: d.date, count: d.contributionCount })));

const safeColor = (c: unknown) => (typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c) ? c : '#8b949e');

export function normalize(user: any, historyByYear: any, counts: Pick<Profile, 'mergedPrs' | 'outsidePrs' | 'reviewed' | 'closedIssues'>): Profile {
  const cal = user.year.contributionCalendar;
  const days = toDays(cal);
  const today = days.at(-1)?.date ?? '';
  const langs = new Map<string, { name: string; color: string; size: number }>();
  // 레포마다 비율을 구해 더한다. 용량을 그냥 더하면 큰 레포 하나가 결과를 정해버린다.
  for (const r of user.repositories.nodes) {
    const bytes = r.languages.edges.reduce((sum: number, e: any) => sum + e.size, 0);
    for (const e of r.languages.edges) {
      const l = langs.get(e.node.name) ?? { name: e.node.name, color: safeColor(e.node.color), size: 0 };
      l.size += e.size / Math.max(1, bytes);
      langs.set(e.node.name, l);
    }
  }
  return {
    id: user.databaseId,
    login: user.login,
    days,
    history: Object.keys(historyByYear).sort().flatMap((k) => toDays(historyByYear[k].contributionCalendar)).filter((d) => d.date <= today),
    followers: user.followers.totalCount,
    ...counts,
    stars: user.repositories.nodes.reduce((n: number, r: any) => n + r.stargazerCount, 0),
    forks: user.repositories.nodes.reduce((n: number, r: any) => n + r.forkCount, 0),
    createdAt: user.createdAt,
    total: cal.totalContributions,
    privateTotal: user.year.restrictedContributionsCount,
    week: {
      prs: user.week.totalPullRequestContributions,
      reviews: user.week.totalPullRequestReviewContributions,
      issues: user.week.totalIssueContributions,
    },
    repos: user.repositories.nodes.map((r: any) => ({
      name: r.name,
      stars: r.stargazerCount,
      pushedAt: r.pushedAt,
      language: r.primaryLanguage?.name ?? null,
      color: safeColor(r.primaryLanguage?.color),
    })),
    languages: [...langs.values()].sort((a, b) => b.size - a.size),
  };
}

async function graphql(query: string, variables: object, token: string) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'commitreef' },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status}`);
  const body: any = await res.json();
  if (body.errors?.some((e: any) => e.type === 'NOT_FOUND')) throw new NotFoundError();
  if (!body.data?.user) throw new Error(body.errors?.[0]?.message ?? 'empty response');
  return body.data;
}

export async function fetchProfile(login: string, token: string, now = new Date()): Promise<Profile> {
  const from = new Date(now.getTime() - 6 * 864e5);
  from.setUTCHours(0, 0, 0, 0);
  const merged = `author:${login} type:pr is:merged is:public`;
  const main = await graphql(QUERY, { login, from: from.toISOString(), merged, outside: `${merged} -user:${login}`, reviewed: `reviewed-by:${login} -author:${login} type:pr is:public`, closed: `author:${login} type:issue is:closed is:public` }, token);
  const years = main.user.year.contributionYears.map(Number).slice(0, 12);
  const history = years.length ? (await graphql(historyQuery(years), { login }, token)).user : {};
  return normalize(main.user, history, { mergedPrs: main.merged.issueCount, outsidePrs: main.outside.issueCount, reviewed: main.reviewed.issueCount, closedIssues: main.closed.issueCount });
}
