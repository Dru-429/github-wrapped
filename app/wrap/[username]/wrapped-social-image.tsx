import { ImageResponse } from 'next/og';
import { WRAPPED_YEAR } from '@/lib/constants';
import { fetchGitHubData } from '@/lib/github';
import { calculateCodeAge } from '@/lib/code-age';
import { gitMoneyCurrency } from '@/lib/git-money';
import { parseGitHubUsername } from '@/lib/github-request';
import type { GitHubData } from '@/lib/types';

const colors = { green: '#48d879', lime: '#c9ec72', purple: '#b7a4ef', blue: '#afe0ef', muted: '#aaa9ad' };
const number = (n?: number) => typeof n === 'number' && Number.isFinite(n) ? n.toLocaleString('en-US', { maximumFractionDigits: 0 }) : '—';
const clip = (s: string, max: number) => s.length > max ? `${s.slice(0, max - 1)}…` : s;

function Metric({ label, value, color }: { label: string; value: string; color: string }) {
  return <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
    <div style={{ fontSize: 19, color: colors.muted, letterSpacing: 1 }}>{label}</div>
    <div style={{ fontSize: value.length > 9 ? 38 : 58, fontWeight: 900, color }}>{value}</div>
  </div>;
}

async function loadAvatar(source: string | undefined) {
  if (!source) return;
  try {
    const avatar = new URL(source);
    if (avatar.origin !== 'https://avatars.githubusercontent.com') return;
    avatar.searchParams.set('s', '256');
    const response = await fetch(avatar, { redirect: 'error', signal: AbortSignal.timeout(3_000) });
    const type = response.headers.get('content-type');
    if (!response.ok || (type !== 'image/png' && type !== 'image/jpeg')) return;
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes.length > 512 * 1024) return;
    let binary = '';
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return `data:${type};base64,${btoa(binary)}`;
  } catch {
    return undefined;
  }
}

export async function renderWrappedSocialImage(profile: string, size: { width: number; height: number }) {
  const login = parseGitHubUsername(profile);
  let data: GitHubData | undefined;
  if (login) {
    try { data = await fetchGitHubData(login); }
    catch (error) { console.warn('Could not load Wrapped social image statistics:', error); }
  }

  const stats = data?.stats;
  const username = data?.user.login ?? login;
  const name = data?.user.name || username || 'GitHub Wrapped';
  const avatarSrc = await loadAvatar(data?.user.avatarUrl);
  const languages = stats?.topLanguages?.slice(0, 3).map(l => l.name) ?? [];
  const repos = stats?.topRepos.slice(0, 3).map(r => r.name) ?? [];
  const money = data?.gitMoney != null ? gitMoneyCurrency.format(data.gitMoney) : '—';
  const codeAge = calculateCodeAge(stats?.languageUsage)?.age;
  const hasActivity = stats?.contributionDays?.some(day => day.contributionCount > 0);
  const compact = size.height < 630;
  const avatarSize = compact ? 208 : 230;

  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', background: '#f2f2eb', padding: 12 }}>
      <div style={{ display: 'flex', position: 'relative', width: '100%', height: '100%', background: '#191919', borderTopLeftRadius: 112, borderTopRightRadius: 38, borderBottomLeftRadius: 18, borderBottomRightRadius: 18, overflow: 'hidden', color: '#f5f5f5' }}>
        <div style={{ width: 330, padding: compact ? '35px 28px 25px 38px' : '42px 28px 30px 38px', display: 'flex', flexDirection: 'column', borderRight: '1px solid #414141' }}>
          <div style={{ display: 'flex', width: avatarSize, height: avatarSize, borderRadius: avatarSize, border: '4px solid #eee', overflow: 'hidden', alignItems: 'center', justifyContent: 'center', background: '#303030' }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain image elements. */}
            {avatarSrc ? <img src={avatarSrc} alt="" width={avatarSize - 8} height={avatarSize - 8} style={{ objectFit: 'cover' }} /> : <span style={{ fontSize: 90, color: colors.blue }}>{(username || 'GH').slice(0, 2).toUpperCase()}</span>}
          </div>
          <div style={{ fontSize: name.length > 15 ? 34 : name.length > 9 ? 43 : 58, fontWeight: 900, color: colors.blue, marginTop: 22 }}>{clip(name, 22)}</div>
          {username && <div style={{ fontSize: 23, color: colors.muted }}>{`@${clip(username, 23)}`}</div>}
          <div style={{ display: 'flex', flexDirection: 'column', marginTop: 'auto' }}>
            <div style={{ fontSize: 88, fontWeight: 900, color: colors.blue, lineHeight: 1 }}>{String(WRAPPED_YEAR)}</div>
            <div style={{ fontSize: 18, color: colors.muted }}>YOUR YEAR IN CODE</div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, padding: compact ? '26px 34px 23px' : '32px 34px 24px', gap: compact ? 15 : 20 }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 20, color: colors.muted, letterSpacing: 2 }}>GITHUB NET WORTH</div>
            <div style={{ fontSize: money.length > 10 ? 64 : compact ? 84 : 94, lineHeight: 1.1, fontWeight: 900, color: colors.green }}>{money}</div>
          </div>
          <div style={{ display: 'flex', borderTop: '1px solid #414141', paddingTop: 15 }}>
            <Metric label="COMMITS THIS YEAR" value={number(stats?.totalCommits)} color={colors.lime} />
            <Metric label="CODE AGE" value={number(codeAge)} color={colors.purple} />
          </div>
          <div style={{ display: 'flex', borderTop: '1px solid #414141', paddingTop: 15 }}>
            {[{ title: 'TOP LANGUAGES', values: languages }, { title: 'TOP REPOSITORIES', values: repos }].map(group => <div key={group.title} style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: 5 }}>
              <div style={{ fontSize: 19, color: colors.muted }}>{group.title}</div>
              {(group.values.length ? group.values : ['—']).map((v, i) => <div key={i} style={{ fontSize: 23, fontWeight: 600 }}>{group.values.length ? `${i + 1}. ${clip(v, 22)}` : v}</div>)}
            </div>)}
          </div>
          <div style={{ display: 'flex', borderTop: '1px solid #414141', paddingTop: 12 }}>
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}><span style={{ color: colors.muted, fontSize: 17 }}>PEAK DAY</span><span style={{ fontSize: 28, fontWeight: 800 }}>{(hasActivity && stats?.mostActiveDay) || '—'}</span></div>
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}><span style={{ color: colors.muted, fontSize: 17 }}>PEAK MONTH</span><span style={{ fontSize: 28, fontWeight: 800 }}>{(hasActivity && stats?.seasonalData.peakMonth) || '—'}</span></div>
          </div>
          <div style={{ display: 'flex', marginTop: 'auto', fontSize: 17, color: colors.muted }}>githubrapped.vercel.app</div>
        </div>
        <div style={{ width: 78, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(180deg, #b7a4ef, #afe0ef, #ffe17d)', position: 'relative' }}>
          <div style={{ display: 'flex', position: 'absolute', width: 540, justifyContent: 'center', transform: 'rotate(90deg)', fontSize: 30, fontWeight: 900, color: '#191919', letterSpacing: 3 }}>{`GITHUB WRAPPED — ${WRAPPED_YEAR}`}</div>
        </div>
      </div>
    </div>, {
      ...size,
      headers: { 'Cache-Control': data
        ? 'public, max-age=300, s-maxage=900, stale-while-revalidate=3600'
        : 'public, max-age=0, s-maxage=60' },
    }
  );
}
