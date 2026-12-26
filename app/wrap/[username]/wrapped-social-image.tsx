import { ImageResponse } from 'next/og';
import { MONTH_NAMES, WRAPPED_YEAR } from '@/lib/constants';
import { fetchGitHubData } from '@/lib/github';
import { calculateCodeAge } from '@/lib/code-age';
import { gitMoneyCurrency } from '@/lib/git-money';
import { parseGitHubUsername } from '@/lib/github-request';
import type { ContributionDay, GitHubData } from '@/lib/types';

const DAY_MS = 86_400_000;
const chartWidth = 676;
const activityColors = ['#1f3228', '#285039', '#327b46', '#43a956', '#57c96b'];
const muted = '#aaa9b1';
const label = { color: muted, fontSize: 17, fontWeight: 700 };
const cover = { display: 'flex', position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' } as const;
const grain = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.86' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Cpath fill='white' filter='url(%23g)' d='M0 0h160v160H0z'/%3E%3C/svg%3E\")";

const fontFiles = [
  { url: new URL('./social-fonts/inter-latin-400-normal.woff', import.meta.url), weight: 400 },
  { url: new URL('./social-fonts/inter-latin-700-normal.woff', import.meta.url), weight: 700 },
  { url: new URL('./social-fonts/inter-latin-900-normal.woff', import.meta.url), weight: 900 },
] as const;

async function loadFont(font: (typeof fontFiles)[number]) {
  const response = await fetch(font.url);
  if (!response.ok) throw new Error('Could not load the Wrapped image font');
  return { name: 'Inter', data: await response.arrayBuffer(), weight: font.weight };
}

async function loadLogo() {
  try {
    const response = await fetch(new URL('../../../public/logo.png', import.meta.url));
    if (!response.ok) return;
    const bytes = new Uint8Array(await response.arrayBuffer());
    return 'data:image/png;base64,' + btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''));
  } catch {
    return undefined;
  }
}

let assets: Promise<{ fonts: Awaited<ReturnType<typeof loadFont>>[] | undefined; logo: string | undefined }> | undefined;
function loadAssets() {
  return assets ??= Promise.all([Promise.all(fontFiles.map(loadFont)).catch(() => undefined), loadLogo()])
    .then(([fonts, logo]) => ({ fonts, logo }));
}

const number = (n?: number) => typeof n === 'number' && Number.isFinite(n) ? n.toLocaleString('en-US') : '—';
const clip = (value: string, limit: number) => {
  const letters = Array.from(value);
  return letters.length > limit ? letters.slice(0, limit - 1).join('') + '…' : value;
};

function ContributionGrid({ days }: { days: ContributionDay[] | undefined }) {
  const firstDay = Date.UTC(WRAPPED_YEAR, 0, 1);
  const end = Date.UTC(WRAPPED_YEAR + 1, 0, 1);
  const start = firstDay - new Date(firstDay).getUTCDay() * DAY_MS;
  const weeks = Math.ceil((end - start) / (7 * DAY_MS));
  const byDay = new Map(days?.map(day => [Date.parse(day.date), day.contributionCount]));
  const gap = 3;
  const width = (chartWidth - (weeks - 1) * gap) / weeks;

  return (
    <div style={{ position: 'absolute', left: 342, top: 183, display: 'flex', gap }}>
      {Array.from({ length: weeks }, (_, week) => (
        <div key={week} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {Array.from({ length: 7 }, (_, day) => {
            const date = start + (week * 7 + day) * DAY_MS;
            const count = byDay.get(date) ?? 0;
            const level = count < 1 ? 0 : count < 3 ? 1 : count < 6 ? 2 : count < 12 ? 3 : 4;
            return <div key={day} style={{ width, height: 6.5, borderRadius: 0.7, backgroundColor: activityColors[level], opacity: date < firstDay || date >= end ? 0.35 : 1 }} />;
          })}
        </div>
      ))}
    </div>
  );
}

function Metric({ x, title, value, color }: { x: number; title: string; value: string; color: string }) {
  return (
    <div style={{ position: 'absolute', left: x, top: 267, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <div style={label}>{title}</div>
      <div style={{ color, fontSize: value.length > 8 ? 48 : 63, fontWeight: 900, lineHeight: 1 }}>{value}</div>
    </div>
  );
}

function RankedList({ x, title, items }: { x: number; title: string; items: string[] }) {
  return (
    <div style={{ position: 'absolute', left: x, top: 380, width: 316, overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div style={label}>{title}</div>
      {items.length ? items.map((item, index) => (
        <div key={item} style={{ display: 'flex', gap: 6, fontSize: 21, lineHeight: 1.2, whiteSpace: 'nowrap' }}>
          <span style={{ color: '#84848f' }}>{String(index + 1) + '.'}</span>
          <span style={{ fontWeight: 700 }}>{clip(item, 24)}</span>
        </div>
      )) : <div style={{ color: muted, fontSize: 21 }}>—</div>}
    </div>
  );
}

function Peak({ x, title, value }: { x: number; title: string; value: string }) {
  return (
    <div style={{ position: 'absolute', top: 520, left: x, display: 'flex', flexDirection: 'column', gap: 3 }}>
      <div style={label}>{title}</div>
      <div style={{ fontSize: 33, lineHeight: 1.06, fontWeight: 900 }}>{value}</div>
    </div>
  );
}

export async function renderWrappedSocialImage(profile: string, size: { width: number; height: number }) {
  const login = parseGitHubUsername(profile);
  const imageAssets = loadAssets();
  let data: GitHubData | undefined;
  if (login) {
    try { data = await fetchGitHubData(login); }
    catch (error) { console.warn('Could not load Wrapped social image statistics:', error); }
  }

  const stats = data?.stats;
  const username = data?.user.login ?? login;
  const name = data?.user.name || username || 'GitHub Wrapped';
  const activity = stats?.contributionDays;
  const hasActivity = activity?.some(day => day.contributionCount > 0);
  const month = MONTH_NAMES.find(value => value.startsWith(stats?.seasonalData.peakMonth || '—'));
  const money = data?.gitMoney != null ? gitMoneyCurrency.format(data.gitMoney) : '—';
  const { fonts, logo } = await imageAssets;

  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', background: '#fff' }}>
      <div style={{ width: 1200, height: 630, display: 'flex', position: 'relative', transformOrigin: 'top left', transform: 'scaleY(' + size.height / 630 + ')' }}>
        <div style={{ position: 'absolute', top: 0, left: 15, width: 1161, height: 610, display: 'flex', overflow: 'hidden', borderRadius: '138px 37px 19px 17px', backgroundColor: '#16161d', color: '#f7f7fa' }}>
          <div style={{ ...cover, backgroundImage: 'radial-gradient(ellipse 400px 195px at 90% -4%, #29a9ce 0%, #313eab 45%, transparent 100%)' }} />
          <div style={{ ...cover, backgroundImage: 'radial-gradient(ellipse 230px 155px at 96% 26%, #553a9e 0%, transparent 100%)' }} />
          <div style={{ ...cover, backgroundImage: 'radial-gradient(ellipse 545px 168px at 88% 106%, #2789af 0%, #353692 50%, transparent 100%)' }} />
          <div style={{ ...cover, backgroundImage: 'radial-gradient(ellipse 120px 145px at 2% 102%, #19a8c8 0%, #5841ab 56%, transparent 100%)' }} />
          <div style={{ ...cover, backgroundImage: grain, backgroundSize: '160px 160px', opacity: 0.075 }} />

          <div style={{ position: 'absolute', left: 54, top: 65, display: 'flex', width: 232, height: 232, border: '3px solid #eee', borderRadius: 116, backgroundColor: '#303034' }}>
            <div style={{ position: 'absolute', left: 77, top: 46, display: 'flex', width: 72, height: 72, borderRadius: 36, backgroundColor: '#a7a8ac' }} />
            <div style={{ position: 'absolute', left: 44, top: 121, display: 'flex', width: 138, height: 56, borderTopLeftRadius: 71, borderTopRightRadius: 71, backgroundColor: '#a7a8ac' }} />
          </div>
          <div style={{ position: 'absolute', left: 58, top: 303, display: 'flex', flexDirection: 'column', width: 265 }}>
            <div style={{ fontSize: name.length > 15 ? 30 : name.length > 8 ? 39 : 61, fontWeight: 900, color: '#b7e2f3', lineHeight: 1.08 }}>{clip(name, 21)}</div>
            {username && <div style={{ color: muted, fontSize: 23, marginTop: 3 }}>{'@' + clip(username, 22)}</div>}
          </div>

          <div style={{ position: 'absolute', left: 59, top: 530, display: 'flex', gap: 10, alignItems: 'center' }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain image elements. */}
            {logo ? <img src={logo} alt="" width={37} height={37} /> : <div style={{ display: 'flex', width: 37, height: 37, justifyContent: 'center', alignItems: 'center', backgroundColor: '#dbe64c', color: '#1e488f', fontSize: 28, fontWeight: 900 }}>G</div>}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <div style={{ fontSize: 14, fontWeight: 700 }}>{'GitHub Wrap ' + WRAPPED_YEAR}</div>
              <div style={{ fontSize: 11 }}>githubrapped.vercel.app</div>
            </div>
          </div>

          <div style={{ position: 'absolute', left: 342, top: 41, display: 'flex', flexDirection: 'column', gap: 1 }}>
            <div style={{ ...label, fontSize: 20, letterSpacing: 1.8 }}>GITHUB NET WORTH</div>
            <div style={{ color: '#48d879', fontSize: money.length > 10 ? 75 : 105, fontWeight: 900, lineHeight: 1.02, letterSpacing: -3 }}>{money}</div>
          </div>
          <ContributionGrid days={activity} />
          <Metric x={342} title="COMMITS THIS YEAR" value={number(stats?.totalCommits)} color="#c9ec72" />
          <Metric x={702} title="CODE AGE" value={number(calculateCodeAge(stats?.languageUsage)?.age)} color="#b7a4ef" />
          <div style={{ position: 'absolute', top: 366, left: 342, display: 'flex', width: chartWidth, borderTop: '1px solid #414146' }} />
          <RankedList x={342} title="TOP LANGUAGES" items={stats?.topLanguages.slice(0, 3).map(language => language.name) ?? []} />
          <RankedList x={702} title="TOP REPOSITORIES" items={stats?.topRepos.slice(0, 3).map(repo => repo.name) ?? []} />
          <Peak x={342} title="PEAK DAY" value={(hasActivity && stats?.mostActiveDay) || '—'} />
          <Peak x={702} title="PEAK MONTH" value={(hasActivity && month) || '—'} />

          <div style={{ position: 'absolute', top: 0, right: 0, display: 'flex', width: 87, height: 610, backgroundImage: 'linear-gradient(180deg, #b29beb 0%, #adddeb 38%, #ffe18b 93%)', color: '#19191b' }}>
            <div style={{ position: 'absolute', top: 0, left: 87, display: 'flex', width: 610, height: 87, alignItems: 'center', justifyContent: 'space-between', padding: '0 32px 0 42px', transform: 'rotate(90deg)', transformOrigin: 'top left', fontWeight: 900, fontStyle: 'italic' }}>
              <div style={{ fontSize: 31, letterSpacing: 1, whiteSpace: 'nowrap', transform: 'skewX(-11deg)' }}>GITHUB WRAPPED</div>
              <div style={{ display: 'flex', width: 58, height: 2, backgroundColor: '#19191b' }} />
              <div style={{ fontSize: 41, transform: 'skewX(-11deg)' }}>{String(WRAPPED_YEAR)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>, {
      ...size,
      fonts,
      headers: { 'Cache-Control': data
        ? 'public, max-age=300, s-maxage=900, stale-while-revalidate=3600'
        : 'public, max-age=0, s-maxage=60' },
    }
  );
}
