// 1:1 Content Studio & Viral Radar renderers (XSS-safe).
import { t, getLocale, formatNum } from './i18n.js';
import { PLATFORM_CARDS, MATRIX_KEYS, getEvergreenPillars } from './sample.js';

export function esc(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatEditionBadge(iso) {
  const d = iso ? new Date(iso) : new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  const daysZh = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const daysEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  if (getLocale() === 'zh-CN') {
    return `${mm}-${dd} ${daysZh[d.getDay()]} · ${hh}:${mi} 版`;
  }
  return `${mm}-${dd} ${daysEn[d.getDay()]} · ${hh}:${mi}`;
}

export const NAV_ITEMS = [
  { id: 'today', key: 'navToday', icon: '○' },
  { id: 'topics', key: 'navTopics', icon: '◎' },
  { id: 'assets', key: 'navAssets', icon: '▤' },
  { id: 'drafts', key: 'navDrafts', icon: '✎' },
  { id: 'review', key: 'navReview', icon: '↗' },
  { id: 'short-queue', key: 'navShortQueue', icon: '✦' },
  { id: 'sponsors', key: 'navSponsors', icon: '▣' },
  { id: 'handoff', key: 'navHandoff', icon: '⇄' },
  { id: 'schedule', key: 'navSchedule', icon: '◷' },
  { id: 'settings', key: 'navSettings', icon: '⚙' },
];

export function renderSidebarNav({ activeModule, badges }) {
  return NAV_ITEMS.map((item) => {
    const active = item.id === activeModule;
    const count = badges?.[item.id] || 0;
    return `
      <button type="button" class="nav-item${active ? ' active' : ''}" data-nav="${esc(item.id)}">
        <span class="nav-item-left">
          <span class="nav-ico" aria-hidden="true">${item.icon}</span>
          <span>${esc(t(item.key))}</span>
        </span>
        ${count > 0 ? `<span class="nav-badge">${count}</span>` : ''}
      </button>
    `;
  }).join('');
}

export function renderSubtabs(activeSubtab) {
  const tabs = [
    { id: 'picks', label: t('subtabPicks') },
    { id: 'board', label: t('subtabBoard') },
    { id: 'evergreen', label: t('subtabEvergreen') },
    { id: 'fresh', label: t('subtabFresh') },
  ];
  return tabs
    .map(
      (tb) => `
      <button
        type="button"
        class="subtab${tb.id === activeSubtab ? ' active' : ''}"
        role="tab"
        aria-selected="${tb.id === activeSubtab ? 'true' : 'false'}"
        data-subtab="${esc(tb.id)}"
      >${esc(tb.label)}</button>
    `,
    )
    .join('');
}

export function renderSourcePills({ monidConnected, enabledPlatforms }) {
  const isZh = getLocale() === 'zh-CN';
  const monidPill = monidConnected
    ? `<span class="src-pill"><span class="dot ok"></span>${esc(t('monidConnectedPill'))}</span>`
    : `<button type="button" class="src-pill clickable" data-action="connect-monid"><span class="dot warn"></span>${esc(t('monidDisconnectedPill'))}</button>`;

  const items = [
    { id: 'yt', label: isZh ? 'YouTube 免费' : 'YouTube Free', dot: 'ok' },
    { id: 'tt', label: isZh ? 'TikTok 免费' : 'TikTok Free', dot: 'ok' },
    { id: 'rd', label: isZh ? 'Reddit 免费' : 'Reddit Free', dot: 'ok' },
    { id: 'x', label: isZh ? 'X 按次' : 'X Paid', dot: enabledPlatforms.has('x') ? 'ok' : 'warn' },
    { id: 'dy', label: isZh ? '抖音 按次' : 'Douyin Paid', dot: enabledPlatforms.has('dy') ? 'ok' : '' },
    { id: 'xhs', label: isZh ? '小红书 待接' : 'RedNote Pending', dot: '' },
  ];

  return [
    monidPill,
    ...items.map((it) => `<span class="src-pill"><span class="dot ${it.dot}"></span>${esc(it.label)}</span>`),
  ].join('');
}

export function renderPlatformStatCards({ platformStats, enabledPlatforms }) {
  const isZh = getLocale() === 'zh-CN';
  return PLATFORM_CARDS.map((p) => {
    const stat = platformStats?.[p.id] || { big: '—', sub: '' };
    const enabled = enabledPlatforms.has(p.id);
    const badgeClass = p.tier === 'free' ? 'free' : p.id === 'x' && enabled ? 'connected' : 'pending';
    const badgeLabel =
      p.tier === 'free'
        ? t('tierFree')
        : p.id === 'x' && enabled
          ? t('tierConnected')
          : p.tier === 'paid'
            ? t('tierPaid')
            : t('tierPending');
    return `
      <button type="button" class="stat-card${enabled ? ' enabled' : ''}" data-platform="${esc(p.id)}">
        <div class="stat-card-top">
          <span class="stat-plat">${esc(isZh ? p.nameZh : p.nameEn)}</span>
          <span class="stat-badge ${badgeClass}">${esc(badgeLabel)}</span>
        </div>
        <div class="stat-value mono">${esc(stat.big)}</div>
        <div class="stat-sub">${esc(stat.sub)}</div>
      </button>
    `;
  }).join('');
}

export function renderFilterRow(activeFilter) {
  const items = [
    { id: 'all', label: t('filterAll') },
    { id: 'rising', label: t('filterRising') },
    { id: 'video', label: t('filterVideo') },
    { id: 'sponsor', label: t('filterSponsor') },
    { id: 'undone', label: t('filterUndone') },
  ];
  return items
    .map(
      (f) => `
      <button
        type="button"
        class="filter-pill${activeFilter === f.id ? ' active' : ''}"
        role="tab"
        aria-selected="${activeFilter === f.id ? 'true' : 'false'}"
        data-filter="${esc(f.id)}"
      >${esc(f.label)}</button>
    `,
    )
    .join('');
}

export function renderTopicRow(topic, { selected, done, inShortQueue }) {
  const platSet = new Set(topic.platforms || []);
  const matrixHtml = MATRIX_KEYS.map((k) => {
    const def = PLATFORM_CARDS.find((p) => p.id === k);
    const code = def ? def.code : k.toUpperCase();
    return `<span class="pm-cell${platSet.has(k) ? ' on' : ''}">${esc(code)}</span>`;
  }).join('');

  return `
    <button
      type="button"
      class="topic-row${selected ? ' selected' : ''}${done ? ' done' : ''}"
      role="option"
      aria-selected="${selected ? 'true' : 'false'}"
      data-topic-id="${esc(topic.id)}"
    >
      <span class="row-rank${topic.rank <= 3 ? ' top3' : ''}">${topic.rank}</span>

      <div class="row-main">
        <span class="row-title">${esc(topic.title)}</span>
        <div class="row-tags">
          ${topic.badge ? `<span class="pill-tag ${esc(topic.badge.tone || 'blue')}">${esc(topic.badge.label)}</span>` : ''}
          ${topic.dateTag ? `<span class="pill-tag muted">${esc(topic.dateTag)}</span>` : ''}
          ${inShortQueue ? `<span class="pill-tag green">${esc(t('inShortBadge'))}</span>` : ''}
          ${topic.category ? `<span class="row-cat">${esc(topic.category)}</span>` : ''}
        </div>
      </div>

      <div class="row-metrics">
        <div class="m-col">
          <span class="m-val">${esc(formatNum(topic.views))}</span>
          <span class="m-lbl">${esc(t('colViews'))}</span>
        </div>
        <div class="m-col">
          <span class="m-val">${esc(formatNum(topic.likes))}</span>
          <span class="m-lbl">${esc(t('colLikes'))}</span>
        </div>
        <div class="m-col">
          <span class="m-val">${topic.creators}</span>
          <span class="m-lbl">${esc(t('colCreators'))}</span>
        </div>
      </div>

      <div class="plat-matrix" aria-hidden="true">${matrixHtml}</div>

      <span class="row-score">${Math.round(topic.heatScore)}</span>
    </button>
  `;
}

export function renderTopicDetail(topic) {
  if (!topic) return '';
  const formatsHtml = (topic.formats || []).map((f) => `<span class="fmt-pill">${esc(f)}</span>`).join('');

  const postsHtml = (topic.posts || [])
    .map(
      (p, idx) => `
      <div class="rep-post">
        <div class="rep-post-top">
          <div class="rep-post-meta">
            <span class="rep-author">${esc(p.author)}</span>
            <span class="rep-nums mono">${esc(formatNum(p.views))} · ${esc(formatNum(p.likes))} · ${esc(t('perHour', { vph: formatNum(p.vph) }))}</span>
            ${p.sourceBadge ? `<span class="pill-tag amber">${esc(p.sourceBadge)}</span>` : ''}
          </div>
          <div class="rep-post-actions">
            <button type="button" class="mini-link" data-action="save-asset" data-post-idx="${idx}" title="Save to Assets">★</button>
            <a class="mini-link" href="${esc(p.url || '#')}" target="_blank" rel="noopener noreferrer" title="Open original">↗</a>
          </div>
        </div>
        <p class="rep-excerpt">${esc(p.excerpt)}</p>
      </div>
    `,
    )
    .join('');

  const anglesHtml = [
    ...(topic.angles || []).map(
      (a, idx) => `
      <div class="angle-row">
        <div class="angle-row-body">
          <span class="angle-tag">${esc(a.type)}</span>
          <span class="angle-text">${esc(a.text)}</span>
        </div>
        <button type="button" class="angle-send" data-action="angle" data-angle-idx="${idx}">${esc(t('sendToBot'))}</button>
      </div>
    `,
    ),
    topic.openingExample
      ? `
      <div class="angle-row">
        <div class="angle-row-body">
          <span class="angle-tag">${esc(t('openingLabel'))}</span>
          <span class="angle-text">${esc(topic.openingExample)}</span>
        </div>
      </div>
    `
      : '',
  ].join('');

  const commentsHtml = (topic.comments || [])
    .map(
      (c) => `
      <li>
        <span>${esc(c.question)}</span>
        ${c.meta ? `<span class="pain-count">${esc(c.meta)}</span>` : ''}
      </li>
    `,
    )
    .join('');

  const coversHtml = (topic.covers || [])
    .map(
      (c) => `
      <a class="cover-item" href="${esc(c.url || '#')}" target="_blank" rel="noopener noreferrer">
        <div class="cover-thumb"><img src="${esc(c.thumb)}" alt="${esc(c.title)}" loading="lazy" /></div>
        <div class="cover-cap">
          <span class="cover-name">${esc(c.title)}</span>
          <span class="cover-stat mono">${esc(formatNum(c.views))}</span>
          <span class="cover-rate mono">${esc(t('likeRate', { rate: c.likeRate }))} · ${esc(t('commentRate', { rate: c.commentRate }))}</span>
        </div>
      </a>
    `,
    )
    .join('');

  const cs = topic.commentStats || { total: 16, posts: (topic.posts || []).length, sampled: (topic.comments || []).length };

  return `
    <h2 class="detail-title">${esc(t('detailPrefix', { rank: topic.rank }))}${esc(topic.title)}</h2>

    <div class="why-box">
      <strong>${esc(t('whyPrefix'))}</strong>${esc(topic.whyWorth)}
    </div>

    <div class="detail-meta-row">
      <div class="format-tags">${formatsHtml}</div>
      <span class="heat-inline">${esc(t('heatLabel', { score: topic.heatScore }))}</span>
    </div>

    <div class="d-sec-head">
      <h3 class="d-sec-title">${esc(t('repPostsTitle'))}</h3>
    </div>
    <div class="rep-posts">${postsHtml}</div>

    <div class="detail-actions">
      <button type="button" class="btn btn-solid-black" data-action="short-post">${esc(t('btnShortPost'))}</button>
      <button type="button" class="btn btn-outline" data-action="long-article">${esc(t('btnLongArticle'))}</button>
      <button type="button" class="btn btn-outline" data-action="sponsor">${esc(t('btnSponsor'))}</button>
      <button type="button" class="btn btn-outline" data-action="copy-top10">${esc(t('btnCopyTop10'))}</button>
    </div>

    <div class="d-sec-head">
      <h3 class="d-sec-title">${esc(t('anglesTitle'))}</h3>
    </div>
    <div class="angles-list">${anglesHtml}</div>

    <div class="d-sec-head">
      <h3 class="d-sec-title">${esc(t('commentsTitle'))}</h3>
    </div>
    <div class="pain-block">
      <span class="pain-summary">${esc(t('commentsMeta', { total: cs.total, posts: cs.posts, sampled: cs.sampled }))}</span>
      <ul class="pain-ul">${commentsHtml}</ul>
    </div>

    ${
      coversHtml
        ? `
      <div class="d-sec-head">
        <h3 class="d-sec-title">${esc(t('coverWallTitle'))}</h3>
        <span class="d-sec-sub">${esc(t('coverWallMeta'))}</span>
      </div>
      <div class="cover-wall">${coversHtml}</div>
    `
        : ''
    }
  `;
}

export function renderAltSubtab({ subtab, topics, profile }) {
  const isZh = getLocale() === 'zh-CN';
  if (subtab === 'picks') {
    const quotaTotal = Math.max(3, (profile.quotaShort || 0) + (profile.quotaLong || 0) + (profile.quotaVideo || 0));
    const picks = topics.slice(0, Math.min(topics.length, quotaTotal));
    return `
      <div class="module-header">
        <div>
          <h2 class="module-title">${esc(t('subtabPicks'))}</h2>
          <p class="module-sub">${esc(
            isZh
              ? `已按你的配额（小号帖 ${profile.quotaShort} · 长文 ${profile.quotaLong} · 视频 ${profile.quotaVideo}）自动挑出今日最高增速选题`
              : `Curated for your batch quota (Short ${profile.quotaShort} · Article ${profile.quotaLong} · Video ${profile.quotaVideo})`,
          )}</p>
        </div>
      </div>
      <div class="cards-grid">
        ${picks
          .map(
            (tp) => `
          <div class="panel-card">
            <div class="detail-meta-row">
              <span class="pill-tag orange">#${tp.rank} · ${Math.round(tp.heatScore)}</span>
              <span class="d-sec-sub mono">+${esc(formatNum(tp.velocityPerHour))}/h</span>
            </div>
            <h3>${esc(tp.title)}</h3>
            <p>${esc(tp.whyWorth)}</p>
            <div class="detail-actions">
              <button type="button" class="btn btn-solid-black sm" data-pick-action="short-post" data-topic-id="${esc(tp.id)}">${esc(t('btnShortPost'))}</button>
              <button type="button" class="btn btn-outline sm" data-pick-action="long-article" data-topic-id="${esc(tp.id)}">${esc(t('btnLongArticle'))}</button>
            </div>
          </div>
        `,
          )
          .join('')}
      </div>
    `;
  }

  if (subtab === 'evergreen') {
    const pillars = getEvergreenPillars(getLocale());
    return `
      <div class="module-header">
        <div>
          <h2 class="module-title">${esc(t('subtabEvergreen'))}</h2>
          <p class="module-sub">${esc(isZh ? '经过历史验证的高复用母题结构，随时可结合当日热点套用' : 'Proven high-retention content pillars ready to pair with live news')}</p>
        </div>
      </div>
      <div class="cards-grid">
        ${pillars
          .map(
            (eg) => `
          <div class="panel-card">
            <span class="pill-tag green">${esc(eg.hitRate)}</span>
            <h3>${esc(eg.title)}</h3>
            <p>${esc(eg.pattern)}</p>
            <div class="format-tags">${eg.formats.map((f) => `<span class="fmt-pill">${esc(f)}</span>`).join('')}</div>
            <div class="detail-actions">
              <button type="button" class="btn btn-outline sm" data-evergreen-send="${esc(eg.title)}">${esc(t('sendToBot'))}</button>
            </div>
          </div>
        `,
          )
          .join('')}
      </div>
    `;
  }

  // 'fresh' (12h/48h Themes & Hits)
  const fresh12 = topics.filter((tp) => tp.freshWindow === '12h');
  const fresh48 = topics.filter((tp) => tp.freshWindow !== '12h');
  const renderGroup = (title, list) => `
    <div class="d-sec-head"><h3 class="module-title" style="font-size:14.5px;">${esc(title)} (${list.length})</h3></div>
    <div class="cards-grid">
      ${list
        .map(
          (tp) => `
        <div class="panel-card">
          <div class="detail-meta-row">
            <span class="pill-tag blue">${esc(tp.dateTag || tp.freshWindow)}</span>
            <span class="d-sec-sub mono">${esc(formatNum(tp.views))} · +${esc(formatNum(tp.velocityPerHour))}/h</span>
          </div>
          <h3>${esc(tp.title)}</h3>
          <p>${esc(tp.posts?.[0]?.excerpt || tp.whyWorth)}</p>
          <div class="detail-actions">
            <button type="button" class="btn btn-outline sm" data-jump-topic="${esc(tp.id)}">${esc(isZh ? '查看详情' : 'Inspect')}</button>
          </div>
        </div>
      `,
        )
        .join('')}
    </div>
  `;
  return `
    ${renderGroup(isZh ? '12h 极速新热点' : '12h Fresh Breakouts', fresh12)}
    ${renderGroup(isZh ? '48h 持续发酵主题' : '48h Active Themes', fresh48)}
  `;
}

export function renderStudioModule(state) {
  const isZh = getLocale() === 'zh-CN';
  const mod = state.activeModule;
  const topics = state.radar?.topics || [];

  if (mod === 'today') {
    const shortDone = state.shortQueue.filter((x) => x.sent).length;
    const draftCount = state.drafts.length;
    const sponsorCount = state.sponsors.length;
    return `
      <div class="module-header">
        <div>
          <h2 class="module-title">${esc(t('navToday'))}</h2>
          <p class="module-sub">${esc(isZh ? '今日内容生产进度与高增速预警总览' : "Today's production progress & velocity alerts")}</p>
        </div>
        <button type="button" class="btn btn-terracotta sm" style="width:auto;" data-nav="topics">${esc(isZh ? '进入选题中心' : 'Open Topic Hub')}</button>
      </div>
      <div class="kpi-row">
        <div class="panel-card"><span class="stat-plat">${esc(t('quotaShort'))}</span><div class="stat-value mono">${shortDone}/${state.profile.quotaShort}</div></div>
        <div class="panel-card"><span class="stat-plat">${esc(t('navDrafts'))}</span><div class="stat-value mono">${draftCount}/${state.profile.quotaLong}</div></div>
        <div class="panel-card"><span class="stat-plat">${esc(t('navSponsors'))}</span><div class="stat-value mono">${sponsorCount}</div></div>
        <div class="panel-card"><span class="stat-plat">${esc(t('navAssets'))}</span><div class="stat-value mono">${state.assets.length}</div></div>
      </div>
      <div class="d-sec-head"><h3 class="module-title" style="font-size:14.5px;">${esc(isZh ? '今日增速 Top 3 预警' : 'Top 3 Velocity Alerts')}</h3></div>
      <div class="cards-grid">
        ${topics
          .slice(0, 3)
          .map(
            (tp) => `
          <div class="panel-card">
            <div class="detail-meta-row">
              <span class="pill-tag orange">#${tp.rank}</span>
              <span class="d-sec-sub mono">+${esc(formatNum(tp.velocityPerHour))}/h</span>
            </div>
            <h3>${esc(tp.title)}</h3>
            <p>${esc(tp.whyWorth)}</p>
            <button type="button" class="btn btn-outline sm" data-jump-topic="${esc(tp.id)}">${esc(isZh ? '在选题中心打开' : 'Open in Topic Hub')}</button>
          </div>
        `,
          )
          .join('')}
      </div>
    `;
  }

  if (mod === 'assets') {
    return `
      <div class="module-header">
        <div>
          <h2 class="module-title">${esc(t('navAssets'))}</h2>
          <p class="module-sub">${esc(isZh ? '从代表帖与评论区收藏的高价值素材（持久化存储在 Bot 本地库）' : 'Bookmarked representative posts & comment insights')}</p>
        </div>
      </div>
      ${
        state.assets.length === 0
          ? `<div class="panel-card"><p>${esc(t('emptyList'))}</p></div>`
          : `<div class="cards-grid">${state.assets
              .map(
                (a) => `
            <div class="panel-card">
              <div class="detail-meta-row">
                <span class="pill-tag amber">${esc(a.author || 'Asset')}</span>
                <a class="mini-link" href="${esc(a.url || '#')}" target="_blank" rel="noopener noreferrer">↗</a>
              </div>
              <h3>${esc(a.topicTitle)}</h3>
              <p>${esc(a.excerpt)}</p>
              <div class="detail-actions">
                <button type="button" class="btn btn-outline sm" data-mod-send="asset" data-item-id="${esc(a.id)}">${esc(t('sendToBot'))}</button>
                <button type="button" class="btn btn-outline sm" data-mod-del="assets" data-item-id="${esc(a.id)}">${esc(t('deleteBtn'))}</button>
              </div>
            </div>
          `,
              )
              .join('')}</div>`
      }
    `;
  }

  if (mod === 'drafts') {
    return `
      <div class="module-header">
        <div>
          <h2 class="module-title">${esc(t('navDrafts'))}</h2>
          <p class="module-sub">${esc(isZh ? '大号长文与视频口播草稿箱，支持一键发给 Bot 续写' : 'Long-form article & video outline drafts synced with your Bot')}</p>
        </div>
      </div>
      ${
        state.drafts.length === 0
          ? `<div class="panel-card"><p>${esc(t('emptyList'))}</p></div>`
          : `<div class="cards-grid">${state.drafts
              .map(
                (d) => `
            <div class="panel-card">
              <span class="pill-tag blue">${esc(d.format || 'Article')}</span>
              <h3>${esc(d.title)}</h3>
              <textarea class="textarea" data-draft-note="${esc(d.id)}">${esc(d.notes || '')}</textarea>
              <div class="detail-actions">
                <button type="button" class="btn btn-solid-black sm" data-mod-send="draft" data-item-id="${esc(d.id)}">${esc(t('sendToBot'))}</button>
                <button type="button" class="btn btn-outline sm" data-mod-del="drafts" data-item-id="${esc(d.id)}">${esc(t('deleteBtn'))}</button>
              </div>
            </div>
          `,
              )
              .join('')}</div>`
      }
    `;
  }

  if (mod === 'short-queue') {
    return `
      <div class="module-header">
        <div>
          <h2 class="module-title">${esc(t('navShortQueue'))}</h2>
          <p class="module-sub">${esc(isZh ? '小号短帖待发队列：从选题中心一键入队，直接发给 Bot 生成成稿' : 'Short-post queue ready for Bot drafting & publishing')}</p>
        </div>
      </div>
      ${
        state.shortQueue.length === 0
          ? `<div class="panel-card"><p>${esc(t('emptyList'))}</p></div>`
          : `<div class="cards-grid">${state.shortQueue
              .map(
                (q) => `
            <div class="panel-card">
              <div class="detail-meta-row">
                <span class="pill-tag ${q.sent ? 'green' : 'orange'}">${esc(q.sent ? t('published') : isZh ? '待发' : 'Queued')}</span>
              </div>
              <h3>${esc(q.title)}</h3>
              <p>${esc(q.hook || '')}</p>
              <div class="detail-actions">
                <button type="button" class="btn btn-solid-black sm" data-mod-send="short" data-item-id="${esc(q.id)}">${esc(t('sendToBot'))}</button>
                <button type="button" class="btn btn-outline sm" data-toggle-sent="${esc(q.id)}">${esc(q.sent ? t('published') : t('markPublished'))}</button>
                <button type="button" class="btn btn-outline sm" data-mod-del="shortQueue" data-item-id="${esc(q.id)}">${esc(t('deleteBtn'))}</button>
              </div>
            </div>
          `,
              )
              .join('')}</div>`
      }
    `;
  }

  if (mod === 'sponsors') {
    return `
      <div class="module-header">
        <div>
          <h2 class="module-title">${esc(t('navSponsors'))}</h2>
          <p class="module-sub">${esc(isZh ? '商单可借势选题池与客户沟通话术' : 'Sponsor-ready trending topics & pitch scripts')}</p>
        </div>
      </div>
      ${
        state.sponsors.length === 0
          ? `<div class="panel-card"><p>${esc(t('emptyList'))}</p></div>`
          : `<div class="cards-grid">${state.sponsors
              .map(
                (sp) => `
            <div class="panel-card">
              <span class="pill-tag amber">${esc(isZh ? '商单借势' : 'Sponsor Pitch')}</span>
              <h3>${esc(sp.title)}</h3>
              <p>${esc(sp.pitch)}</p>
              <div class="detail-actions">
                <button type="button" class="btn btn-solid-black sm" data-mod-send="sponsor" data-item-id="${esc(sp.id)}">${esc(t('sendToBot'))}</button>
                <button type="button" class="btn btn-outline sm" data-copy-text="${esc(sp.pitch)}">${esc(t('copyBtn'))}</button>
                <button type="button" class="btn btn-outline sm" data-mod-del="sponsors" data-item-id="${esc(sp.id)}">${esc(t('deleteBtn'))}</button>
              </div>
            </div>
          `,
              )
              .join('')}</div>`
      }
    `;
  }

  if (mod === 'review') {
    return `
      <div class="module-header">
        <div>
          <h2 class="module-title">${esc(t('navReview'))}</h2>
          <p class="module-sub">${esc(isZh ? '记录已发布内容真实数据，反哺下次选题判断' : 'Log published post performance to calibrate future scans')}</p>
        </div>
      </div>
      <div class="panel-card">
        <div class="form-inline">
          <input type="text" class="input" id="rev-title" style="flex:2 1 200px;" placeholder="${esc(isZh ? '已发布标题' : 'Published title')}" />
          <input type="text" class="input" id="rev-plat" style="flex:0.8 1 90px;" placeholder="YouTube / X" />
          <input type="number" class="input" id="rev-views" style="flex:0.8 1 90px;" placeholder="${esc(isZh ? '播放/阅读' : 'Views')}" />
          <button type="button" class="btn btn-solid-black sm" data-action="add-review">${esc(t('addLogBtn'))}</button>
        </div>
      </div>
      <div class="cards-grid">
        ${state.reviews
          .map(
            (r) => `
          <div class="panel-card">
            <div class="detail-meta-row">
              <span class="pill-tag muted">${esc(r.platform)}</span>
              <span class="d-sec-sub mono">${esc(formatNum(r.views))}</span>
            </div>
            <h3>${esc(r.title)}</h3>
            <button type="button" class="btn btn-outline sm" data-mod-del="reviews" data-item-id="${esc(r.id)}">${esc(t('deleteBtn'))}</button>
          </div>
        `,
          )
          .join('')}
      </div>
    `;
  }

  if (mod === 'handoff') {
    const summaryText = topics
      .slice(0, 5)
      .map((tp) => `#${tp.rank} ${tp.title} (热度 ${tp.heatScore}, +${formatNum(tp.velocityPerHour)}/h)\n  - ${tp.whyWorth}`)
      .join('\n\n');
    return `
      <div class="module-header">
        <div>
          <h2 class="module-title">${esc(t('navHandoff'))}</h2>
          <p class="module-sub">${esc(isZh ? '将当前高增速 Top 5 选题打包成结构化接力卡，一键交接给 Bot 或其他会话' : 'Package top 5 rising topics into a structured handoff card for your Bot')}</p>
        </div>
        <div class="detail-actions">
          <button type="button" class="btn btn-outline sm" data-copy-text="${esc(summaryText)}">${esc(t('copyBtn'))}</button>
          <button type="button" class="btn btn-solid-black sm" data-action="send-handoff">${esc(t('sendToBot'))}</button>
        </div>
      </div>
      <div class="panel-card">
        <textarea class="textarea mono" id="handoff-text" style="min-height:220px;">${esc(summaryText)}</textarea>
      </div>
    `;
  }

  if (mod === 'schedule') {
    return `
      <div class="module-header">
        <div>
          <h2 class="module-title">${esc(t('navSchedule'))}</h2>
          <p class="module-sub">${esc(isZh ? '配置 T0 早盘初扫与 T1 增速复扫策略（48h 时效红线 + 50 次/h 免费防撞限）' : 'Configure T0 initial scan & T1 velocity rescan cadence (48h freshness + 50/h free cap)')}</p>
        </div>
      </div>
      <div class="cards-grid">
        <div class="panel-card">
          <h3>${esc(isZh ? 'T0 初扫（每日早盘）' : 'T0 Initial Scan')}</h3>
          <p>${esc(isZh ? '优先调用 Monid 免费 YouTube / TikTok / Reddit 接口，自动过滤卖课/广告词与超过 48h 旧帖。' : 'Uses Monid free YouTube / TikTok / Reddit endpoints with 48h freshness and ad filtering.')}</p>
          <div class="form-inline">
            <input type="text" class="input mono" id="sched-t0" style="width:100px;" value="${esc(state.schedule.t0Time)}" />
            <button type="button" class="btn btn-solid-black sm" data-action="run-t0-now">${esc(t('runNowT0'))}</button>
          </div>
        </div>
        <div class="panel-card">
          <h3>${esc(isZh ? 'T1 复扫（增速验真）' : 'T1 Velocity Rescan')}</h3>
          <p>${esc(isZh ? '对比 T0 快照计算每小时真实播放/点赞增速，自动剔除「总量大但已停涨」的假热点。' : 'Diffs against T0 snapshot to compute true hourly velocity and drop stagnant high-volume topics.')}</p>
          <div class="form-inline">
            <input type="text" class="input mono" id="sched-t1" style="width:100px;" value="${esc(state.schedule.t1Time)}" />
            <button type="button" class="btn btn-outline sm" data-action="run-t1-now">${esc(t('runNowT1'))}</button>
          </div>
        </div>
      </div>
    `;
  }

  // 'settings'
  return `
    <div class="module-header">
      <div>
        <h2 class="module-title">${esc(t('navSettings'))}</h2>
        <p class="module-sub">${esc(isZh ? '管理 Monid 连接器授权、工具探测与本地 Bot 持久化缓存' : 'Manage Monid connector auth, tool discovery & local Bot storage')}</p>
      </div>
    </div>
    <div class="cards-grid">
      <div class="panel-card">
        <h3>Monid Data Gateway</h3>
        <p>${esc(state.monidConnected ? t('monidConnectedPill') : t('monidDisconnectedPill'))}</p>
        <div class="detail-actions">
          <button type="button" class="btn btn-solid-black sm" data-action="connect-monid">${esc(isZh ? '打开 Monid 授权弹窗' : 'Configure Monid')}</button>
          <button type="button" class="btn btn-outline sm" data-action="inspect-tools">${esc(t('testToolsBtn'))}</button>
        </div>
        ${state.discoveredToolsText ? `<p class="mono" style="font-size:11px;">${esc(state.discoveredToolsText)}</p>` : ''}
      </div>
      <div class="panel-card">
        <h3>${esc(isZh ? '本地数据与预算' : 'Local Data & Budget')}</h3>
        <p class="mono">${esc(t('receiptLine', { free: state.receipt.freeCallTimestamps.length, paid: state.receipt.paidCalls, cost: state.receipt.costUsd.toFixed(2) }))}</p>
        <div class="detail-actions">
          <button type="button" class="btn btn-outline sm" data-action="reset-cache">${esc(t('resetCacheBtn'))}</button>
        </div>
      </div>
    </div>
  `;
}
