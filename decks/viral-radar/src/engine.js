// Viral Radar Scan & Velocity Engine: Monid MCP orchestration, 48h freshness & spam filter,
// 50 calls/hour free-tier guard, T0 -> T1 hourly velocity computation, and Bot SQLite persistence.

const STORE_COLLECTION = 'viral_radar';
const FREE_HOURLY_LIMIT = 50;
const MAX_AGE_HOURS = 48;
const PAID_CALL_UNIT_USD = 0.015;

const SPAM_PATTERNS = [
  /卖课/i,
  /训练营/i,
  /加微/i,
  /扫码领/i,
  /私信领/i,
  /限时免费领/i,
  /buy my course/i,
  /promo code/i,
  /use code\s+[a-z0-9]+/i,
  /sponsored\s+by/i,
  /#ad\b/i,
  /crypto\s+pump/i,
  /100x\s+gem/i,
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
  const ageHours = (Date.now() - ts) / (3600 * 1000);
  return ageHours <= MAX_AGE_HOURS;
}

function parseKeywords(niche) {
  return String(niche || '')
    .split(/[,，、/|+]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4);
}

function extractItemsFromMcpPayload(payload) {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.items)) return payload.items;
  if (Array.isArray(payload.results)) return payload.results;
  if (Array.isArray(payload.data)) return payload.data;
  if (Array.isArray(payload.posts)) return payload.posts;
  if (Array.isArray(payload.videos)) return payload.videos;
  if (Array.isArray(payload.content)) {
    const out = [];
    for (const block of payload.content) {
      if (block && typeof block.text === 'string') {
        try {
          const parsed = JSON.parse(block.text);
          out.push(...extractItemsFromMcpPayload(parsed));
        } catch {
          // Non-JSON text block ignored
        }
      }
    }
    return out;
  }
  return [];
}

function normalizeRawItem(raw, platform) {
  if (!raw || typeof raw !== 'object') return null;
  const title = String(raw.title || raw.text || raw.caption || raw.headline || '').trim();
  if (!title || isSpamOrAd(title)) return null;
  const publishedAt = raw.publishedAt || raw.published_at || raw.created_utc || raw.createdAt || raw.date || null;
  if (!isWithin48Hours(publishedAt)) return null;

  const views = Number(raw.views ?? raw.viewCount ?? raw.playCount ?? raw.impressions ?? raw.score * 45 ?? 0) || 0;
  const likes = Number(raw.likes ?? raw.likeCount ?? raw.diggCount ?? raw.ups ?? raw.score ?? 0) || 0;
  const commentsCount = Number(raw.commentsCount ?? raw.commentCount ?? raw.num_comments ?? 0) || 0;
  const ageHours = Math.max(
    1,
    publishedAt ? Math.min(MAX_AGE_HOURS, (Date.now() - Date.parse(String(publishedAt))) / (3600 * 1000) || 6) : 6,
  );
  const url = String(raw.url || raw.link || raw.permalink || '#');
  const author = String(raw.author || raw.channelTitle || raw.creator || raw.username || 'Creator');
  const thumb = String(raw.thumbnail || raw.thumbnailUrl || raw.cover || '');
  const duration = String(raw.duration || '');
  const topComments = Array.isArray(raw.comments)
    ? raw.comments.map((c) => (typeof c === 'string' ? c : c?.text || c?.body || '')).filter(Boolean)
    : [];

  return {
    id: String(raw.id || `${platform}-${title.slice(0, 24)}`),
    platform,
    title,
    author,
    views,
    likes,
    commentsCount,
    ageHours,
    viewsPerHour: Math.round(views / ageHours),
    likesPerHour: Math.round(likes / ageHours),
    url,
    thumb,
    duration,
    topComments,
  };
}

function formatCompact(n) {
  const num = Number(n) || 0;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(Math.round(num));
}

function clusterItemsToTopics(items, locale) {
  const isZh = locale === 'zh-CN';
  const buckets = new Map();

  for (const item of items) {
    const keyTokens = item.title
      .toLowerCase()
      .replace(/[^a-z0-9\u4e00-\u9fa5\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 2)
      .slice(0, 3);
    const clusterKey = keyTokens.join('-') || item.id;
    const bucket = buckets.get(clusterKey) || { key: clusterKey, items: [] };
    bucket.items.push(item);
    buckets.set(clusterKey, bucket);
  }

  const topics = [];
  for (const bucket of buckets.values()) {
    const sorted = bucket.items.sort((a, b) => b.viewsPerHour - a.viewsPerHour);
    const lead = sorted[0];
    const platforms = Array.from(new Set(sorted.map((x) => x.platform)));
    const totalViews = sorted.reduce((s, x) => s + x.views, 0);
    const totalLikes = sorted.reduce((s, x) => s + x.likes, 0);
    const totalVph = sorted.reduce((s, x) => s + x.viewsPerHour, 0);
    const avgAge = sorted.reduce((s, x) => s + x.ageHours, 0) / sorted.length;
    const heatScore = Math.min(99, Math.max(45, Math.round(50 + Math.log10(totalVph + 10) * 11 + platforms.length * 4)));
    const mult = Number(Math.max(1.2, Math.min(6.5, (totalVph / 3500) * (platforms.length > 1 ? 1.25 : 1))).toFixed(1));

    const tags = [];
    if (totalVph >= 8000) tags.push({ label: isZh ? '增速暴涨' : 'Velocity Surge', tone: 'hot' });
    if (platforms.length >= 2) tags.push({ label: isZh ? '多平台双命中' : 'Cross-Platform Hit', tone: 'cross' });
    if (avgAge <= 14) tags.push({ label: isZh ? '12h 新片' : '12h Fresh', tone: 'fresh' });

    const comments = [];
    for (const it of sorted) {
      for (const c of it.topComments.slice(0, 2)) {
        comments.push({ question: c, source: it.platform.toUpperCase() });
      }
    }
    if (comments.length === 0) {
      comments.push({
        question: isZh ? '实际复现成本与适用边界是什么？' : 'What is the real-world setup cost and reliability boundary?',
        source: lead.platform.toUpperCase(),
      });
    }

    topics.push({
      id: `live-${bucket.key}`,
      rank: 0,
      title: lead.title,
      tags,
      views: totalViews,
      likes: totalLikes,
      creators: sorted.length,
      platforms,
      heatScore,
      velocityPerHour: totalVph,
      velocityMultiplier: mult,
      rising: totalVph >= 3500,
      videoFit: platforms.includes('yt') || platforms.includes('tt') || platforms.includes('dy'),
      sponsorReady: totalViews >= 50000 || platforms.length >= 2,
      whyWorth: isZh
        ? `48h 内跨 ${platforms.length} 个平台聚合 ${sorted.length} 条高热内容，当前估算增速 +${formatCompact(totalVph)}/h（${mult}x），互动量 ${formatCompact(totalLikes)}。`
        : `${sorted.length} high-momentum posts across ${platforms.length} platform(s) within 48h, tracking +${formatCompact(totalVph)}/h (${mult}x) with ${formatCompact(totalLikes)} engagements.`,
      whyBullets: isZh
        ? [`+${formatCompact(totalVph)}/h 估算增速`, `${platforms.length} 平台同步覆盖`, `48h 时效内过滤广告`]
        : [`+${formatCompact(totalVph)}/h velocity`, `${platforms.length} platform(s) active`, '48h fresh & ad-filtered'],
      posts: sorted.slice(0, 5).map((p) => ({
        platform: p.platform,
        title: p.title,
        author: p.author,
        viewsText: formatCompact(p.views),
        likesText: formatCompact(p.likes),
        velocityText: `+${formatCompact(p.viewsPerHour)}/h`,
        url: p.url,
      })),
      angles: isZh
        ? [
            { type: '实测', title: '上手实测与真实耗时/费用拆解', hook: `「刷爆全网的 ${lead.title.slice(0, 18)}，我实测了一遍发现 3 个关键细节…」` },
            { type: '对比', title: '与主流替代方案横向对比', hook: '「别急着跟风，把它和大家常用的旧方案放一起跑分对比。」' },
            { type: '教程', title: '10 分钟保姆级复现步骤', hook: '「把评论区问最多的坑一次性绕开，跟着这 3 步直接跑通。」' },
          ]
        : [
            { type: 'Hands-on', title: 'Real-World Benchmark & Cost Breakdown', hook: `"I tested ${lead.title.slice(0, 32)} hands-on—here are the 3 details demos skip..."` },
            { type: 'Comparison', title: 'Side-by-Side vs Existing Alternatives', hook: '"Before switching your workflow, compare it against the incumbents."' },
            { type: 'Tutorial', title: '10-Minute Step-by-Step Walkthrough', hook: '"Skip every pitfall commenters are hitting with this clean 3-step setup."' },
          ],
      comments: comments.slice(0, 4),
      covers: sorted
        .filter((p) => p.thumb)
        .slice(0, 3)
        .map((p) => ({
          platform: p.platform,
          title: p.title,
          viewsText: formatCompact(p.views),
          duration: p.duration || '05:00',
          url: p.url,
          thumb: p.thumb,
        })),
    });
  }

  topics.sort((a, b) => b.heatScore - a.heatScore || b.velocityPerHour - a.velocityPerHour);
  topics.forEach((tp, idx) => {
    tp.rank = idx + 1;
  });
  return topics;
}

function findToolByKeywords(tools, keywords) {
  for (const kw of keywords) {
    const found = tools.find((tool) => {
      const name = String(tool?.name || tool?.id || '').toLowerCase();
      const desc = String(tool?.description || '').toLowerCase();
      return name.includes(kw) || desc.includes(kw);
    });
    if (found) return found.name || found.id;
  }
  return null;
}

export async function runLiveMonidT0Scan({ profile, enabledPlatforms, receipt, locale }) {
  if (!hasSdk() || !window.deck.connectors || typeof window.deck.connectors.listTools !== 'function') {
    throw new Error('Monid connector bridge unavailable');
  }

  const usedBefore = getFreeCallsLastHour(receipt);
  if (usedBefore >= receipt.freeLimit) {
    const err = new Error('RATE_LIMIT');
    err.code = 'RATE_LIMIT';
    throw err;
  }

  const toolsRes = await window.deck.connectors.listTools('monid');
  const tools = Array.isArray(toolsRes?.tools) ? toolsRes.tools : Array.isArray(toolsRes) ? toolsRes : [];
  const runTool = findToolByKeywords(tools, ['run', 'execute', 'call']);
  const discoverTool = findToolByKeywords(tools, ['discover', 'search', 'list']);

  const keywords = parseKeywords(profile.niche);
  const query = keywords.join(' ') || 'AI agent open source';
  const platformCounts = { yt: 0, tt: 0, rd: 0, x: 0, dy: 0, xhs: 0 };
  const collected = [];

  const targetPlatforms = [
    { id: 'yt', isPaid: false, toolHints: ['youtube', 'yt_search'], endpoint: 'youtube/search' },
    { id: 'tt', isPaid: false, toolHints: ['tiktok', 'tt_search'], endpoint: 'tiktok/search' },
    { id: 'rd', isPaid: false, toolHints: ['reddit', 'rd_search'], endpoint: 'reddit/search' },
    { id: 'x', isPaid: true, toolHints: ['twitter', 'x_search'], endpoint: 'x/search' },
    { id: 'dy', isPaid: true, toolHints: ['douyin', 'dy_search'], endpoint: 'douyin/search' },
  ].filter((p) => enabledPlatforms.has(p.id));

  for (const plat of targetPlatforms) {
    if (!plat.isPaid && getFreeCallsLastHour(receipt) >= receipt.freeLimit) {
      break;
    }
    const directTool = findToolByKeywords(tools, plat.toolHints);
    let rawPayload = null;
    try {
      if (directTool) {
        rawPayload = await window.deck.connectors.call('monid', directTool, { query, limit: 12, window: '48h' });
        recordCall(receipt, plat.isPaid);
      } else if (runTool) {
        rawPayload = await window.deck.connectors.call('monid', runTool, {
          endpoint: plat.endpoint,
          params: { q: query, query, limit: 12, sort: 'new' },
        });
        recordCall(receipt, plat.isPaid);
      } else if (discoverTool) {
        rawPayload = await window.deck.connectors.call('monid', discoverTool, { query: `${plat.id} ${query}` });
        recordCall(receipt, plat.isPaid);
      }
    } catch {
      continue;
    }

    const items = extractItemsFromMcpPayload(rawPayload)
      .map((raw) => normalizeRawItem(raw, plat.id))
      .filter(Boolean);
    platformCounts[plat.id] = items.length;
    collected.push(...items);
  }

  const topics = clusterItemsToTopics(collected, locale);
  return {
    mode: 't0',
    scannedAt: new Date().toISOString(),
    platformCounts,
    topics,
    freeCallsUsed: getFreeCallsLastHour(receipt) - usedBefore,
  };
}

export function computeT1VelocityDiff(t0Snapshot, t1Snapshot) {
  const t0Map = new Map((t0Snapshot?.topics || []).map((tp) => [tp.id, tp]));
  const elapsedHours = Math.max(
    0.25,
    t0Snapshot?.scannedAt ? (Date.now() - Date.parse(t0Snapshot.scannedAt)) / (3600 * 1000) : 1,
  );

  const kept = [];
  let dropped = 0;

  for (const tp of t1Snapshot.topics || []) {
    const prev = t0Map.get(tp.id);
    if (!prev) {
      kept.push({ ...tp, rising: true });
      continue;
    }
    const deltaViews = Math.max(0, tp.views - prev.views);
    const deltaLikes = Math.max(0, tp.likes - prev.likes);
    const realVph = Math.round(deltaViews / elapsedHours);
    const stagnantHighVolume = tp.views > 80000 && realVph < 1200 && deltaLikes < 40;
    if (stagnantHighVolume) {
      dropped += 1;
      continue;
    }
    const velocityPerHour = realVph > 0 ? realVph : tp.velocityPerHour;
    const velocityMultiplier = Number(Math.max(1.1, Math.min(7.5, velocityPerHour / Math.max(1500, prev.velocityPerHour * 0.45))).toFixed(1));
    kept.push({
      ...tp,
      velocityPerHour,
      velocityMultiplier,
      rising: velocityPerHour >= 2500,
      heatScore: Math.min(99, Math.round(tp.heatScore * 0.65 + Math.min(35, Math.log10(velocityPerHour + 10) * 8))),
    });
  }

  kept.sort((a, b) => b.velocityPerHour - a.velocityPerHour || b.heatScore - a.heatScore);
  kept.forEach((tp, idx) => {
    tp.rank = idx + 1;
  });

  return {
    ...t1Snapshot,
    mode: 't1',
    scannedAt: new Date().toISOString(),
    topics: kept,
    droppedStagnant: dropped,
  };
}
