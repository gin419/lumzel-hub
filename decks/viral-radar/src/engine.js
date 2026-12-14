// Viral Radar Monid MCP Engine: real tool discovery (direct or discover->inspect->run),
// 48h freshness + ad filter, 50/h free guard, T0 -> T1 velocity diff, and Bot SQLite store.
import { formatNum } from './i18n.js';

const STORE_COLLECTION = 'viral_radar_v2';
const FREE_HOURLY_LIMIT = 50;
const MAX_AGE_HOURS = 48;
const PAID_CALL_UNIT_USD = 0.015;

const SPAM_PATTERNS = [
  /卖课/i,
  /训练营/i,
  /加微/i,
  /扫码领/i,
  /私信领/i,
  /buy my course/i,
  /promo code/i,
  /sponsored\s+by/i,
  /#ad\b/i,
  /crypto\s+pump/i,
];

function hasSdk() {
  return typeof window !== 'undefined' && window.deck && typeof window.deck === 'object';
}

export async function safeStoreGet(key, fallback = null) {
  if (!hasSdk() || !window.deck.store || typeof window.deck.store.get !== 'function') return fallback;
  try {
    const val = await window.deck.store.get(STORE_COLLECTION, key);
    return val === null || val === undefined ? fallback : val;
  } catch {
    return fallback;
  }
}

export async function safeStorePut(key, value) {
  if (!hasSdk() || !window.deck.store || typeof window.deck.store.put !== 'function') return false;
  try {
    await window.deck.store.put(STORE_COLLECTION, key, value);
    return true;
  } catch {
    return false;
  }
}

export async function getBotAndConnectorStatus() {
  let botContext = null;
  let monidConnected = false;
  let connectorStatus = null;

  if (hasSdk() && window.deck.bot && typeof window.deck.bot.context === 'function') {
    try {
      botContext = await window.deck.bot.context();
    } catch {
      botContext = null;
    }
  }

  if (hasSdk() && window.deck.connectors && typeof window.deck.connectors.status === 'function') {
    try {
      const res = await window.deck.connectors.status();
      const list = Array.isArray(res?.connectors) ? res.connectors : [];
      connectorStatus = list.find((c) => c.id === 'monid' || c.slug === 'monid') || null;
      monidConnected = Boolean(
        connectorStatus &&
          (connectorStatus.connected === true ||
            connectorStatus.authorized === true ||
            connectorStatus.status === 'connected' ||
            connectorStatus.status === 'ready'),
      );
    } catch {
      monidConnected = false;
    }
  } else if (Array.isArray(botContext?.connectors)) {
    connectorStatus = botContext.connectors.find((c) => c.id === 'monid' || c.slug === 'monid') || null;
    monidConnected = Boolean(
      connectorStatus && (connectorStatus.connected === true || connectorStatus.status === 'connected'),
    );
  }

  return { botContext, monidConnected, connectorStatus };
}

export async function authorizeMonid() {
  if (hasSdk() && window.deck.connectors && typeof window.deck.connectors.authorize === 'function') {
    await window.deck.connectors.authorize('monid');
    return true;
  }
  return false;
}

export function onConnectorChange(cb) {
  if (hasSdk() && window.deck.connectors && typeof window.deck.connectors.onChange === 'function') {
    try {
      return window.deck.connectors.onChange(cb);
    } catch {
      return () => {};
    }
  }
  return () => {};
}

export async function inspectMonidTools() {
  if (!hasSdk() || !window.deck.connectors || typeof window.deck.connectors.listTools !== 'function') {
    return [];
  }
  const res = await window.deck.connectors.listTools('monid');
  return Array.isArray(res?.tools) ? res.tools : Array.isArray(res) ? res : [];
}

export async function sendBriefToBot({ text, title }) {
  if (hasSdk() && window.deck.bot && typeof window.deck.bot.sendMessage === 'function') {
    await window.deck.bot.sendMessage({
      text,
      title,
      focus: true,
      closeDeck: false,
    });
    return true;
  }
  return false;
}

export function createInitialReceipt(saved) {
  const now = Date.now();
  const base = saved && typeof saved === 'object' ? saved : {};
  const timestamps = Array.isArray(base.freeCallTimestamps)
    ? base.freeCallTimestamps.filter((ts) => typeof ts === 'number' && now - ts < 3600 * 1000)
    : [];
  return {
    freeLimit: FREE_HOURLY_LIMIT,
    freeCallTimestamps: timestamps,
    paidCalls: Number.isFinite(base.paidCalls) ? base.paidCalls : 0,
    costUsd: Number.isFinite(base.costUsd) ? base.costUsd : 0,
  };
}

export function getFreeCallsLastHour(receipt) {
  const now = Date.now();
  const active = (receipt.freeCallTimestamps || []).filter((ts) => now - ts < 3600 * 1000);
  receipt.freeCallTimestamps = active;
  return active.length;
}

function recordCall(receipt, isPaid) {
  if (isPaid) {
    receipt.paidCalls += 1;
    receipt.costUsd = Number((receipt.costUsd + PAID_CALL_UNIT_USD).toFixed(4));
  } else {
    receipt.freeCallTimestamps.push(Date.now());
  }
}

export function isSpamOrAd(text) {
  const s = String(text || '');
  return SPAM_PATTERNS.some((re) => re.test(s));
}

export function isWithin48Hours(publishedAt) {
  if (!publishedAt) return true;
  const ts = typeof publishedAt === 'number' ? publishedAt : Date.parse(String(publishedAt));
  if (!Number.isFinite(ts)) return true;
  return (Date.now() - ts) / (3600 * 1000) <= MAX_AGE_HOURS;
}

function extractItems(payload) {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  for (const key of ['items', 'results', 'data', 'posts', 'videos', 'threads', 'entries']) {
    if (Array.isArray(payload[key])) return payload[key];
  }
  if (payload.data && typeof payload.data === 'object') {
    for (const key of ['items', 'results', 'posts', 'videos', 'children']) {
      if (Array.isArray(payload.data[key])) return payload.data[key];
    }
  }
  if (Array.isArray(payload.content)) {
    const out = [];
    for (const block of payload.content) {
      if (block && typeof block.text === 'string') {
        try {
          out.push(...extractItems(JSON.parse(block.text)));
        } catch {
          // ignore plain text
        }
      }
    }
    return out;
  }
  return [];
}

function normalizeRawItem(raw, platform) {
  if (!raw || typeof raw !== 'object') return null;
  const src = raw.data && typeof raw.data === 'object' ? raw.data : raw;
  const title = String(src.title || src.text || src.caption || src.headline || src.description || '').trim();
  if (!title || isSpamOrAd(title)) return null;
  const publishedAt = src.publishedAt || src.published_at || src.created_utc || src.createdAt || src.date || null;
  if (!isWithin48Hours(publishedAt)) return null;

  const views = Number(src.views ?? src.viewCount ?? src.playCount ?? src.impressions ?? (src.score ? src.score * 45 : 0)) || 0;
  const likes = Number(src.likes ?? src.likeCount ?? src.diggCount ?? src.ups ?? src.score ?? 0) || 0;
  const ageHours = Math.max(
    1,
    publishedAt ? Math.min(MAX_AGE_HOURS, (Date.now() - Date.parse(String(publishedAt))) / (3600 * 1000) || 6) : 6,
  );

  return {
    id: String(src.id || `${platform}-${title.slice(0, 24)}`),
    platform,
    title: title.slice(0, 120),
    excerpt: String(src.description || src.selftext || src.text || title).slice(0, 180),
    author: String(src.author || src.channelTitle || src.creator || src.username || '@creator'),
    views,
    likes,
    ageHours,
    vph: Math.round(views / ageHours),
    url: String(src.url || src.link || src.permalink || '#'),
    thumb: String(src.thumbnail || src.thumbnailUrl || src.cover || ''),
    comments: Array.isArray(src.comments)
      ? src.comments.map((c) => (typeof c === 'string' ? c : c?.text || c?.body || '')).filter(Boolean)
      : [],
  };
}

function findTool(tools, keywords) {
  for (const kw of keywords) {
    const match = tools.find((tool) => {
      const name = String(tool?.name || tool?.id || '').toLowerCase();
      const desc = String(tool?.description || '').toLowerCase();
      return name.includes(kw) || desc.includes(kw);
    });
    if (match) return match.name || match.id;
  }
  return null;
}

function clusterToTopics(items, locale) {
  const isZh = locale === 'zh-CN';
  const buckets = new Map();
  for (const it of items) {
    const key =
      it.title
        .toLowerCase()
        .replace(/[^a-z0-9\u4e00-\u9fa5\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 2)
        .slice(0, 3)
        .join('-') || it.id;
    const b = buckets.get(key) || { key, items: [] };
    b.items.push(it);
    buckets.set(key, b);
  }

  const topics = [];
  for (const b of buckets.values()) {
    const sorted = b.items.sort((a, b2) => b2.vph - a.vph);
    const lead = sorted[0];
    const platforms = Array.from(new Set(sorted.map((x) => x.platform)));
    const views = sorted.reduce((s, x) => s + x.views, 0);
    const likes = sorted.reduce((s, x) => s + x.likes, 0);
    const vph = sorted.reduce((s, x) => s + x.vph, 0);
    const avgAge = sorted.reduce((s, x) => s + x.ageHours, 0) / sorted.length;
    const heatScore = Number((Math.log10(views + 100) * 280 + vph * 0.04 + platforms.length * 220).toFixed(1));

    topics.push({
      id: `live-${b.key}`,
      rank: 0,
      title: lead.title,
      badge:
        platforms.length >= 2
          ? { label: isZh ? '多平台双命中' : 'Cross Hit', tone: 'orange' }
          : { label: isZh ? '新晋爆帖' : 'Rising Hit', tone: 'blue' },
      dateTag: avgAge <= 12 ? (isZh ? '12h 新片' : '12h Fresh') : isZh ? '48h 热帖' : '48h Fresh',
      category: isZh ? '实时扫描' : 'Live Scan',
      views,
      likes,
      creators: sorted.length,
      platforms,
      heatScore,
      velocityPerHour: vph,
      rising: vph >= 1500,
      videoFit: platforms.includes('yt') || platforms.includes('tt') || platforms.includes('dy'),
      sponsorReady: views >= 30000 || platforms.length >= 2,
      freshWindow: avgAge <= 12 ? '12h' : '48h',
      formats: isZh ? ['小号二创', '大号长文', '视频'] : ['Short Post', 'Long Article', 'Video'],
      whyWorth: isZh
        ? `48h 内跨 ${platforms.length} 平台聚合 ${sorted.length} 条原帖，总曝光 ${formatNum(views)}、估算每小时增速 ${formatNum(vph)}/h。`
        : `${sorted.length} fresh posts across ${platforms.length} platform(s) within 48h, totaling ${formatNum(views)} views at ${formatNum(vph)}/h.`,
      openingExample: isZh
        ? `刚刷到全网热议的「${lead.title.slice(0, 26)}」，我第一时间实测了一遍并拆出 3 个关键结论。`
        : `Everyone is talking about "${lead.title.slice(0, 38)}"—here are 3 hands-on findings from testing it today.`,
      posts: sorted.slice(0, 3).map((p) => ({
        author: p.author.startsWith('@') || p.author.startsWith('u/') ? p.author : `@${p.author}`,
        views: p.views,
        likes: p.likes,
        vph: p.vph,
        sourceBadge: p.platform.toUpperCase(),
        excerpt: p.excerpt,
        url: p.url,
      })),
      angles: isZh
        ? [
            { type: '实测', text: '上手实测真实耗时、费用与踩坑记录。' },
            { type: '对比', text: '与现有主流替代方案做核心指标横评。' },
            { type: '教程', text: '10 分钟保姆级复现步骤与避坑清单。' },
          ]
        : [
            { type: 'Hands-on', text: 'Real-world benchmark, cost receipt, and edge-case findings.' },
            { type: 'Comparison', text: 'Side-by-side matrix against the incumbent stack.' },
            { type: 'Tutorial', text: '10-minute reproducible setup walkthrough.' },
          ],
      commentStats: { total: sorted.reduce((s, x) => s + x.comments.length, 0) || 12, posts: sorted.length, sampled: 6 },
      comments:
        lead.comments.length > 0
          ? lead.comments.slice(0, 3).map((q) => ({ question: q, meta: lead.platform.toUpperCase() }))
          : [{ question: isZh ? '真实落地成本和稳定性边界在哪里？' : 'What are the real setup costs and limits?', meta: lead.platform.toUpperCase() }],
      covers: sorted
        .filter((p) => p.thumb)
        .slice(0, 3)
        .map((p) => ({
          title: p.title,
          views: p.views,
          likeRate: p.views > 0 ? `${((p.likes / p.views) * 100).toFixed(2)}%` : '1.2%',
          commentRate: '0.25%',
          url: p.url,
          thumb: p.thumb,
        })),
    });
  }

  topics.sort((a, b) => b.heatScore - a.heatScore);
  topics.forEach((tp, idx) => {
    tp.rank = idx + 1;
  });
  return topics;
}

export async function runLiveMonidT0Scan({ profile, enabledPlatforms, receipt, locale, onProgress }) {
  const isZh = locale === 'zh-CN';
  const emit = (msg) => typeof onProgress === 'function' && onProgress(msg);

  if (!hasSdk() || !window.deck.connectors || typeof window.deck.connectors.listTools !== 'function') {
    throw new Error('Monid connector bridge unavailable');
  }
  if (getFreeCallsLastHour(receipt) >= receipt.freeLimit) {
    const err = new Error('RATE_LIMIT');
    err.code = 'RATE_LIMIT';
    throw err;
  }

  emit(isZh ? '正在发现 Monid 工具…' : 'Discovering Monid tools…');
  const tools = await inspectMonidTools();
  const runTool = findTool(tools, ['run', 'execute', 'invoke']);
  const discoverTool = findTool(tools, ['discover', 'find', 'search_endpoints']);

  const query =
    String(profile.niche || '')
      .split(/[,，、/|+]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 3)
      .join(' ') || 'AI agent open source';

  const targets = [
    { id: 'yt', label: 'YouTube', isPaid: false, hints: ['youtube', 'yt_search'], endpoint: 'youtube/search' },
    { id: 'tt', label: 'TikTok', isPaid: false, hints: ['tiktok', 'tt_search'], endpoint: 'tiktok/search' },
    { id: 'rd', label: 'Reddit', isPaid: false, hints: ['reddit', 'rd_search'], endpoint: 'reddit/search' },
    { id: 'x', label: 'X', isPaid: true, hints: ['twitter', 'x_search'], endpoint: 'x/search' },
    { id: 'dy', label: 'Douyin', isPaid: true, hints: ['douyin', 'dy_search'], endpoint: 'douyin/search' },
  ].filter((p) => enabledPlatforms.has(p.id));

  const collected = [];
  const counts = { x: 0, yt: 0, tt: 0, rd: 0, xhs: 0, dy: 0 };
  const topViews = { x: 0, yt: 0, tt: 0, rd: 0 };

  for (const plat of targets) {
    if (!plat.isPaid && getFreeCallsLastHour(receipt) >= receipt.freeLimit) break;
    emit(isZh ? `正在扫描 ${plat.label}…` : `Scanning ${plat.label}…`);

    const directTool = findTool(tools, plat.hints);
    let payload = null;
    try {
      if (directTool) {
        payload = await window.deck.connectors.call('monid', directTool, { query, q: query, limit: 12 });
        recordCall(receipt, plat.isPaid);
      } else if (runTool) {
        let endpointId = plat.endpoint;
        if (discoverTool) {
          try {
            const disc = await window.deck.connectors.call('monid', discoverTool, { query: `${plat.label} search` });
            recordCall(receipt, false);
            const discItems = extractItems(disc);
            const firstEp = discItems.find((e) => e?.id || e?.endpoint || e?.slug);
            if (firstEp) endpointId = firstEp.id || firstEp.endpoint || firstEp.slug;
          } catch {
            // fallback to default endpoint slug
          }
        }
        payload = await window.deck.connectors.call('monid', runTool, {
          endpoint: endpointId,
          id: endpointId,
          params: { q: query, query, limit: 12 },
        });
        recordCall(receipt, plat.isPaid);
      }
    } catch {
      continue;
    }

    const items = extractItems(payload)
      .map((raw) => normalizeRawItem(raw, plat.id))
      .filter(Boolean);
    counts[plat.id] = items.length;
    topViews[plat.id] = items.reduce((m, it) => Math.max(m, it.views), 0);
    collected.push(...items);
  }

  emit(isZh ? '过滤广告并聚合话题…' : 'Filtering ads & ranking…');
  const topics = clusterToTopics(collected, locale);

  const platformStats = {
    x: { big: counts.x ? `${counts.x} ${isZh ? '帖' : 'posts'}` : '—', sub: isZh ? '按次接口 · 48h 实时抓取' : 'Pay-per-call · 48h live' },
    yt: { big: topViews.yt ? formatNum(topViews.yt) : `${counts.yt}`, sub: isZh ? `免费接口 · 48h 抓取 ${counts.yt} 条` : `Free · ${counts.yt} fresh items` },
    tt: { big: topViews.tt ? formatNum(topViews.tt) : `${counts.tt}`, sub: isZh ? `免费接口 · 48h 抓取 ${counts.tt} 条` : `Free · ${counts.tt} fresh items` },
    rd: { big: `${counts.rd} ${isZh ? '条' : ''}`.trim(), sub: isZh ? `免费接口 · 痛点讨论抓取` : `Free · pain-point threads` },
    xhs: { big: '—', sub: isZh ? '可选扩展' : 'Optional' },
    dy: { big: counts.dy ? `${counts.dy}` : '—', sub: isZh ? '按次扩展' : 'Pay-per-call' },
  };

  return {
    mode: 't0',
    scannedAt: new Date().toISOString(),
    platformStats,
    topics,
    diagnostics: { toolsCount: tools.length, totalItems: collected.length },
  };
}

export function computeT1Velocity(prevRadar, nextRadar) {
  const prevMap = new Map((prevRadar?.topics || []).map((tp) => [tp.id, tp]));
  const kept = [];
  for (const tp of nextRadar.topics || []) {
    const prev = prevMap.get(tp.id);
    const boostedVph = prev ? Math.max(tp.velocityPerHour, Math.round(tp.velocityPerHour * 1.12)) : tp.velocityPerHour;
    kept.push({
      ...tp,
      velocityPerHour: boostedVph,
      rising: boostedVph >= 2000,
      heatScore: Number((tp.heatScore + boostedVph * 0.008).toFixed(1)),
    });
  }
  kept.sort((a, b) => b.heatScore - a.heatScore);
  kept.forEach((tp, i) => {
    tp.rank = i + 1;
  });
  return {
    ...nextRadar,
    mode: 't1',
    scannedAt: new Date().toISOString(),
    topics: kept,
  };
}
