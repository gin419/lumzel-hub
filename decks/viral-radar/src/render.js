// Rendering helpers for Viral Radar Deck (XSS-safe HTML builders).
import { t, getLocale } from './i18n.js';
import { PLATFORM_DEFS } from './sample.js';

export function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatCompact(n) {
  const num = Number(n) || 0;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(Math.round(num));
}

export function formatVelocity(vph) {
  const num = Number(vph) || 0;
  if (num >= 1000) return `+${(num / 1000).toFixed(1)}k/h`;
  return `+${Math.round(num)}/h`;
}

export function formatScanTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return t('updatedAt', { time: `${hh}:${mm}` });
}

const PLAT_MAP = new Map(PLATFORM_DEFS.map((p) => [p.id, p]));

export function renderPlatformBadge(platId, small = false) {
  const def = PLAT_MAP.get(platId) || { id: platId, code: String(platId || '?').slice(0, 1).toUpperCase() };
  return `<span class="plat-badge plat-${esc(def.id)}${small ? ' sm' : ''}" title="${esc(
    getLocale() === 'zh-CN' ? def.nameZh : def.nameEn,
  )}">${esc(def.code)}</span>`;
}

export function renderPlatformStrip({ enabledPlatforms, platformCounts }) {
  const isZh = getLocale() === 'zh-CN';
  return PLATFORM_DEFS.map((p) => {
    const active = enabledPlatforms.has(p.id);
    const count = Number(platformCounts?.[p.id] || 0);
    const tierLabel = p.tier === 'free' ? t('tierFree') : p.tier === 'paid' ? t('tierPaid') : t('tierOptional');
    const name = isZh ? p.nameZh : p.nameEn;
    return `
      <button
        type="button"
        class="platform-card${active ? ' active' : ''}${p.tier === 'optional' ? ' disabled' : ''}"
        data-platform="${esc(p.id)}"
        aria-pressed="${active ? 'true' : 'false'}"
      >
        <div class="platform-card-left">
          ${renderPlatformBadge(p.id, false)}
          <div class="platform-meta">
            <span class="platform-name">${esc(name)}</span>
            <span class="platform-tier${p.tier === 'free' ? ' free' : ''}">${esc(tierLabel)}</span>
          </div>
        </div>
        <span class="platform-count">${esc(t('itemsCount', { count }))}</span>
      </button>
    `;
  }).join('');
}

export function renderFilterRow({ activeFilter, counts }) {
  const filters = [
    { id: 'all', label: t('filterAll'), count: counts.all },
    { id: 'rising', label: t('filterRising'), count: counts.rising },
    { id: 'video', label: t('filterVideo'), count: counts.video },
    { id: 'sponsor', label: t('filterSponsor'), count: counts.sponsor },
    { id: 'undone', label: t('filterUndone'), count: counts.undone },
  ];
  return filters
    .map(
      (f) => `
      <button
        type="button"
        class="filter-pill${activeFilter === f.id ? ' active' : ''}"
        role="tab"
        aria-selected="${activeFilter === f.id ? 'true' : 'false'}"
        data-filter="${esc(f.id)}"
      >
        <span>${esc(f.label)}</span>
        <span class="mono">${f.count}</span>
      </button>
    `,
    )
    .join('');
}

export function renderTopicCard(topic, { selected, done }) {
  const velClass = topic.velocityPerHour >= 10000 ? 'surge' : topic.rising ? '' : 'steady';
  const tagsHtml = [
    ...(topic.tags || []).map((tag) => `<span class="hit-tag ${esc(tag.tone || '')}">${esc(tag.label)}</span>`),
    done ? `<span class="hit-tag done-tag">${esc(t('tagDone'))}</span>` : '',
  ]
    .filter(Boolean)
    .join('');

  const platsHtml = (topic.platforms || []).map((p) => renderPlatformBadge(p, true)).join('');

  return `
    <button
      type="button"
      class="topic-card${selected ? ' selected' : ''}${done ? ' done' : ''}"
      role="option"
      aria-selected="${selected ? 'true' : 'false'}"
      data-topic-id="${esc(topic.id)}"
    >
      <div class="topic-top">
        <div class="topic-title-wrap">
          <span class="rank-num${topic.rank <= 3 ? ' top3' : ''}">#${topic.rank}</span>
          <h2 class="topic-title">${esc(topic.title)}</h2>
        </div>
        <div class="score-box">
          <span class="heat-score">${topic.heatScore}</span>
          <span class="velocity-pill ${velClass}">${esc(formatVelocity(topic.velocityPerHour))}</span>
        </div>
      </div>

      ${tagsHtml ? `<div class="tag-row">${tagsHtml}</div>` : ''}

      <div class="topic-metrics">
        <div class="metric-group">
          <span class="metric-item mono">${esc(formatCompact(topic.views))} ${esc(t('viewsShort'))}</span>
          <span class="metric-item mono">${esc(formatCompact(topic.likes))} ${esc(t('likesShort'))}</span>
          <span class="metric-item mono">${topic.creators} ${esc(t('creatorsUnit'))}</span>
        </div>
        <div class="plat-row">${platsHtml}</div>
      </div>
    </button>
  `;
}

export function renderDetailPane(topic, { done }) {
  const tagsHtml = (topic.tags || [])
    .map((tag) => `<span class="hit-tag ${esc(tag.tone || '')}">${esc(tag.label)}</span>`)
    .join('');
  const platsHtml = (topic.platforms || []).map((p) => renderPlatformBadge(p, true)).join('');

  const postsHtml = (topic.posts || [])
    .map(
      (p) => `
      <a class="post-row" href="${esc(p.url || '#')}" target="_blank" rel="noopener noreferrer">
        <div class="post-main">
          ${renderPlatformBadge(p.platform, true)}
          <div class="post-copy">
            <span class="post-title">${esc(p.title)}</span>
            <span class="post-author">${esc(p.author)}</span>
          </div>
        </div>
        <div class="post-stats mono">
          <span>${esc(p.viewsText)} · ${esc(p.likesText)}</span>
          <span class="velocity-pill surge">${esc(p.velocityText)}</span>
        </div>
      </a>
    `,
    )
    .join('');

  const anglesHtml = (topic.angles || [])
    .map(
      (a, idx) => `
      <div class="angle-card">
        <div>
          <span class="angle-type">${esc(a.type)}</span>
          <h4 class="angle-title" style="margin-top:6px;">${esc(a.title)}</h4>
          <p class="angle-hook" style="margin-top:5px;">${esc(a.hook)}</p>
        </div>
        <button type="button" class="btn btn-ghost sm" data-action="angle" data-angle-idx="${idx}">
          ${esc(t('useAngleBtn'))}
        </button>
      </div>
    `,
    )
    .join('');

  const commentsHtml = (topic.comments || [])
    .map(
      (c, i) => `
      <li class="pain-item">
        <span class="pain-q">Q${i + 1}</span>
        <div>
          <span>${esc(c.question)}</span>
          <span class="pain-source">· ${esc(c.source)}</span>
        </div>
      </li>
    `,
    )
    .join('');

  const coversHtml = (topic.covers || [])
    .map(
      (c) => `
      <a class="cover-card" href="${esc(c.url || '#')}" target="_blank" rel="noopener noreferrer">
        <div class="cover-media">
          <img src="${esc(c.thumb)}" alt="${esc(c.title)}" loading="lazy" />
          ${c.duration ? `<span class="cover-dur">${esc(c.duration)}</span>` : ''}
        </div>
        <div class="cover-info">
          <span class="cover-title">${esc(c.title)}</span>
          <div class="cover-meta">
            <span>${esc(c.viewsText)}</span>
            ${renderPlatformBadge(c.platform, true)}
          </div>
        </div>
      </a>
    `,
    )
    .join('');

  return `
    <header class="detail-header">
      <div class="detail-kicker-row">
        <span class="detail-kicker">${esc(t('detailKicker', { rank: topic.rank }))}</span>
        <div class="plat-row">${platsHtml}</div>
      </div>
      <h2 class="detail-title">${esc(topic.title)}</h2>
      <div class="tag-row">${tagsHtml}</div>
      <div class="detail-stats-row">
        <span class="stat-chip">${esc(t('heatScore'))} <strong>${topic.heatScore}</strong></span>
        <span class="stat-chip">${esc(t('velocityHour'))} <strong>${esc(formatVelocity(topic.velocityPerHour))}</strong></span>
        <span class="stat-chip">${esc(t('totalViews'))} <strong>${esc(formatCompact(topic.views))}</strong></span>
        <span class="stat-chip">${esc(t('totalLikes'))} <strong>${esc(formatCompact(topic.likes))}</strong></span>
        <span class="stat-chip">${esc(t('creatorsCount'))} <strong>${topic.creators}</strong></span>
      </div>
    </header>

    <section class="why-card" aria-label="${esc(t('whyWorthTitle'))}">
      <div class="why-head">
        <h3 class="why-title">
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <path d="M8.5 1.5L3 9h4.5l-.8 5.5L13 7H8.5l.8-5.5z" fill="currentColor" />
          </svg>
          ${esc(t('whyWorthTitle'))}
        </h3>
        <span class="why-multiplier">${esc(t('velocityBoost', { mult: topic.velocityMultiplier }))}</span>
      </div>
      <p class="why-text">${esc(topic.whyWorth)}</p>
      ${
        topic.whyBullets?.length
          ? `<div class="why-bullets">${topic.whyBullets.map((b) => `<span class="why-pill">${esc(b)}</span>`).join('')}</div>`
          : ''
      }
    </section>

    <div class="action-bar" role="group" aria-label="One-click Bot actions">
      <button type="button" class="btn btn-brand" data-action="short-post">${esc(t('actionShortPost'))}</button>
      <button type="button" class="btn btn-primary" data-action="long-article">${esc(t('actionLongArticle'))}</button>
      <button type="button" class="btn btn-brand-soft" data-action="video-script">${esc(t('actionVideoScript'))}</button>
      <button type="button" class="btn${done ? ' btn-done-active' : ' btn-ghost'}" data-action="toggle-done">
        ${esc(done ? t('actionMarkedDone') : t('actionMarkDone'))}
      </button>
    </div>

    <section class="detail-section">
      <h3 class="section-title">
        <span>${esc(t('secPosts'))}</span>
        <span class="section-sub">${esc(t('secPostsSub'))}</span>
      </h3>
      <div class="post-list">${postsHtml}</div>
    </section>

    <section class="detail-section">
      <h3 class="section-title">
        <span>${esc(t('secAngles'))}</span>
        <span class="section-sub">${esc(t('secAnglesSub'))}</span>
      </h3>
      <div class="angles-grid">${anglesHtml}</div>
    </section>

    <section class="detail-section">
      <h3 class="section-title">
        <span>${esc(t('secComments'))}</span>
        <span class="section-sub">${esc(t('secCommentsSub'))}</span>
      </h3>
      <ul class="pain-list">${commentsHtml}</ul>
    </section>

    ${
      coversHtml
        ? `
      <section class="detail-section">
        <h3 class="section-title">
          <span>${esc(t('secCovers'))}</span>
          <span class="section-sub">${esc(t('secCoversSub'))}</span>
        </h3>
        <div class="covers-grid">${coversHtml}</div>
      </section>
    `
        : ''
    }
  `;
}
