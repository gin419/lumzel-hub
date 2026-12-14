// Viral Radar Bot Deck controller.
import { t, setLocale, getLocale, applyI18n, buildBotPrompt } from './i18n.js';
import { PLATFORM_DEFS, getSampleProfile, getSampleRadar } from './sample.js';
import {
  safeStoreGet,
  safeStorePut,
  getBotAndConnectorStatus,
  authorizeMonid,
  onConnectorChange,
  sendBriefToBot,
  createInitialReceipt,
  getFreeCallsLastHour,
  runLiveMonidT0Scan,
  computeT1VelocityDiff,
} from './engine.js';
import {
  renderPlatformStrip,
  renderFilterRow,
  renderTopicCard,
  renderDetailPane,
  formatScanTime,
} from './render.js';

const $ = (id) => document.getElementById(id);
const BATCH_SIZE = 20;

const state = {
  preview: false,
  theme: 'light',
  monidConnected: false,
  botContext: null,
  profile: getSampleProfile('en'),
  enabledPlatforms: new Set(PLATFORM_DEFS.filter((p) => p.defaultEnabled).map((p) => p.id)),
  receipt: createInitialReceipt(null),
  radar: null,
  t0Snapshot: null,
  doneIds: new Set(),
  activeFilter: 'all',
  search: '',
  selectedId: null,
  renderedCount: 0,
  filteredTopics: [],
  scanning: false,
  railOpen: false,
};

let listObserver = null;
let toastTimer = null;
let saveTimer = null;

function showToast(msg) {
  const el = $('toast');
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 2800);
}

function schedulePersist() {
  if (state.preview) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    await Promise.all([
      safeStorePut('profile', state.profile),
      safeStorePut('platforms', Array.from(state.enabledPlatforms)),
      safeStorePut('doneIds', Array.from(state.doneIds)),
      safeStorePut('receipt', state.receipt),
      state.t0Snapshot ? safeStorePut('t0Snapshot', state.t0Snapshot) : Promise.resolve(),
      state.radar && state.radar.mode !== 'sample' ? safeStorePut('lastRadar', state.radar) : Promise.resolve(),
    ]);
  }, 240);
}

function setRailOpen(open) {
  state.railOpen = Boolean(open);
  const ws = $('workspace');
  const toggle = $('rail-toggle');
  if (ws) ws.classList.toggle('rail-open', state.railOpen);
  if (toggle) toggle.setAttribute('aria-expanded', state.railOpen ? 'true' : 'false');
}

function renderTopStatus() {
  const badge = $('mode-badge');
  const mode = state.radar?.mode || 'sample';
  if (badge) {
    badge.className = 'mode-badge' + (mode === 't1' ? ' velocity' : mode === 't0' ? ' live' : '');
    badge.textContent = mode === 't1' ? t('modeT1') : mode === 't0' ? t('modeT0') : t('modeSample');
  }

  const scanTime = $('scan-time');
  if (scanTime) {
    scanTime.textContent = formatScanTime(state.radar?.scannedAt);
  }

  const connPill = $('btn-connector-status');
  const connLabel = $('connector-label');
  const btnConnect = $('btn-connect-monid');
  if (connPill) connPill.classList.toggle('connected', state.monidConnected);
  if (connLabel) connLabel.textContent = state.monidConnected ? t('monidConnected') : t('monidDisconnected');
  if (btnConnect) btnConnect.hidden = state.monidConnected;

  const freeUsed = getFreeCallsLastHour(state.receipt);
  const callsEl = $('receipt-calls');
  const costEl = $('receipt-cost');
  if (callsEl) {
    const freeStr = t('freeCalls', { used: freeUsed, limit: state.receipt.freeLimit });
    callsEl.textContent =
      state.receipt.paidCalls > 0
        ? `${freeStr} · ${t('paidCalls', { count: state.receipt.paidCalls })}`
        : freeStr;
  }
  if (costEl) {
    const cost = Number(state.receipt.costUsd || 0);
    costEl.textContent = `$${cost.toFixed(2)}`;
    costEl.classList.toggle('paid', cost > 0);
  }

  // Notice banner
  const banner = $('notice-banner');
  const bannerBadge = $('notice-badge');
  const bannerText = $('notice-text');
  const bannerConnect = $('btn-banner-connect');
  const toggleSample = $('btn-toggle-sample');
  if (banner && bannerText) {
    if (state.preview) {
      banner.hidden = false;
      if (bannerBadge) bannerBadge.textContent = 'PREVIEW';
      bannerText.textContent = t('noticePreview');
      if (bannerConnect) bannerConnect.hidden = true;
      if (toggleSample) toggleSample.hidden = true;
    } else if (!state.monidConnected) {
      banner.hidden = false;
      if (bannerBadge) bannerBadge.textContent = 'SAMPLE';
      bannerText.textContent = t('noticeDisconnected');
      if (bannerConnect) bannerConnect.hidden = false;
      if (toggleSample) toggleSample.hidden = true;
    } else if (mode === 'sample') {
      banner.hidden = false;
      if (bannerBadge) bannerBadge.textContent = 'READY';
      bannerText.textContent = t('noticeConnectedSample');
      if (bannerConnect) bannerConnect.hidden = true;
      if (toggleSample) {
        toggleSample.hidden = false;
        toggleSample.textContent = t('switchToLive');
      }
    } else {
      banner.hidden = true;
    }
  }
}

function renderPlatforms() {
  const strip = $('platform-strip');
  if (!strip) return;
  strip.innerHTML = renderPlatformStrip({
    enabledPlatforms: state.enabledPlatforms,
    platformCounts: state.radar?.platformCounts || {},
  });
}

function computeFilteredTopics() {
  const topics = state.radar?.topics || [];
  const q = state.search.trim().toLowerCase();
  const counts = {
    all: topics.length,
    rising: topics.filter((tp) => tp.rising).length,
    video: topics.filter((tp) => tp.videoFit).length,
    sponsor: topics.filter((tp) => tp.sponsorReady).length,
    undone: topics.filter((tp) => !state.doneIds.has(tp.id)).length,
  };

  const filtered = topics.filter((tp) => {
    if (state.activeFilter === 'rising' && !tp.rising) return false;
    if (state.activeFilter === 'video' && !tp.videoFit) return false;
    if (state.activeFilter === 'sponsor' && !tp.sponsorReady) return false;
    if (state.activeFilter === 'undone' && state.doneIds.has(tp.id)) return false;
    if (q) {
      const hay = [
        tp.title,
        ...(tp.tags || []).map((x) => x.label),
        ...(tp.platforms || []),
        tp.whyWorth,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return { filtered, counts };
}

function appendNextBatch() {
  const container = $('topic-list');
  if (!container) return;
  const oldSentinel = container.querySelector('.list-sentinel');
  if (oldSentinel) oldSentinel.remove();

  const slice = state.filteredTopics.slice(state.renderedCount, state.renderedCount + BATCH_SIZE);
  if (slice.length > 0) {
    const html = slice
      .map((tp) =>
        renderTopicCard(tp, {
          selected: tp.id === state.selectedId,
          done: state.doneIds.has(tp.id),
        }),
      )
      .join('');
    container.insertAdjacentHTML('beforeend', html);
    state.renderedCount += slice.length;
  }

  if (state.renderedCount < state.filteredTopics.length) {
    const sentinel = document.createElement('div');
    sentinel.className = 'list-sentinel';
    sentinel.textContent = t('loadMoreHint');
    container.appendChild(sentinel);
    if (listObserver) listObserver.observe(sentinel);
  }
}

function renderListAndFilters() {
  const { filtered, counts } = computeFilteredTopics();
  state.filteredTopics = filtered;

  const filterRow = $('filter-row');
  if (filterRow) {
    filterRow.innerHTML = renderFilterRow({ activeFilter: state.activeFilter, counts });
  }

  const countEl = $('list-count');
  if (countEl) countEl.textContent = String(filtered.length);

  if (filtered.length > 0 && !filtered.some((tp) => tp.id === state.selectedId)) {
    state.selectedId = filtered[0].id;
  } else if (filtered.length === 0) {
    state.selectedId = null;
  }

  const container = $('topic-list');
  if (!container) return;
  if (listObserver) listObserver.disconnect();
  container.innerHTML = '';
  state.renderedCount = 0;

  if (filtered.length === 0) {
    container.innerHTML = `<div class="list-sentinel">${t('emptyFiltered')}</div>`;
    renderDetail();
    return;
  }

  if (typeof IntersectionObserver === 'function') {
    listObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          appendNextBatch();
        }
      },
      { root: container, rootMargin: '120px' },
    );
  }
  appendNextBatch();
  renderDetail();
}

function patchListSelection(prevId, nextId) {
  const container = $('topic-list');
  if (!container) return;
  if (prevId) {
    const prevEl = container.querySelector(`[data-topic-id="${CSS.escape(prevId)}"]`);
    if (prevEl) {
      prevEl.classList.remove('selected');
      prevEl.setAttribute('aria-selected', 'false');
    }
  }
  if (nextId) {
    const nextEl = container.querySelector(`[data-topic-id="${CSS.escape(nextId)}"]`);
    if (nextEl) {
      nextEl.classList.add('selected');
      nextEl.setAttribute('aria-selected', 'true');
    }
  }
}

function renderDetail() {
  const emptyEl = $('detail-empty');
  const bodyEl = $('detail-body');
  if (!bodyEl || !emptyEl) return;

  const topic = (state.radar?.topics || []).find((tp) => tp.id === state.selectedId) || null;
  if (!topic) {
    emptyEl.hidden = false;
    bodyEl.hidden = true;
    bodyEl.innerHTML = '';
    return;
  }
  emptyEl.hidden = true;
  bodyEl.hidden = false;
  bodyEl.innerHTML = renderDetailPane(topic, { done: state.doneIds.has(topic.id) });
}

function syncProfileInputs() {
  if ($('input-niche')) $('input-niche').value = state.profile.niche || '';
  if ($('input-benchmarks')) $('input-benchmarks').value = state.profile.benchmarks || '';
  if ($('quota-short')) $('quota-short').value = String(state.profile.quotaShort ?? 3);
  if ($('quota-long')) $('quota-long').value = String(state.profile.quotaLong ?? 1);
  if ($('quota-video')) $('quota-video').value = String(state.profile.quotaVideo ?? 1);
}

function readProfileInputs() {
  state.profile = {
    niche: $('input-niche')?.value?.trim() || '',
    benchmarks: $('input-benchmarks')?.value?.trim() || '',
    quotaShort: Math.max(0, Number($('quota-short')?.value || 0)),
    quotaLong: Math.max(0, Number($('quota-long')?.value || 0)),
    quotaVideo: Math.max(0, Number($('quota-video')?.value || 0)),
  };
  schedulePersist();
}

async function handleConnectMonid() {
  if (state.preview) {
    showToast(t('toastConnectUnavailable'));
    return;
  }
  const ok = await authorizeMonid();
  if (ok) {
    showToast(t('toastConnectTriggered'));
    const status = await getBotAndConnectorStatus();
    state.monidConnected = status.monidConnected;
    renderTopStatus();
  } else {
    showToast(t('toastConnectUnavailable'));
  }
}

async function handleRunScan() {
  if (state.scanning) return;
  readProfileInputs();

  if (!state.monidConnected || state.preview) {
    state.radar = getSampleRadar(getLocale());
    state.t0Snapshot = state.radar;
    renderTopStatus();
    renderPlatforms();
    renderListAndFilters();
    showToast(state.preview ? t('toastRefreshed') : t('noticeDisconnected'));
    return;
  }

  state.scanning = true;
  const btn = $('btn-scan');
  const btnLabel = $('btn-scan-label');
  if (btn) btn.disabled = true;
  if (btnLabel) btnLabel.textContent = t('scanning');

  try {
    const result = await runLiveMonidT0Scan({
      profile: state.profile,
      enabledPlatforms: state.enabledPlatforms,
      receipt: state.receipt,
      locale: getLocale(),
    });
    if (result.topics.length > 0) {
      state.radar = result;
      state.t0Snapshot = result;
      schedulePersist();
      showToast(
        t('toastScanDone', {
          count: result.topics.length,
          free: result.freeCallsUsed,
          cost: state.receipt.costUsd.toFixed(2),
        }),
      );
    } else {
      state.radar = getSampleRadar(getLocale());
      showToast(t('toastRefreshed'));
    }
  } catch (err) {
    if (err && err.code === 'RATE_LIMIT') {
      showToast(
        t('toastRateLimit', {
          used: getFreeCallsLastHour(state.receipt),
          limit: state.receipt.freeLimit,
        }),
      );
    } else {
      showToast(String(err?.message || 'Scan failed'));
    }
  } finally {
    state.scanning = false;
    if (btn) btn.disabled = false;
    if (btnLabel) btnLabel.textContent = t('runScan');
    renderTopStatus();
    renderPlatforms();
    renderListAndFilters();
  }
}

async function handleRescanT1() {
  if (state.scanning) return;
  readProfileInputs();

  if (!state.monidConnected || state.preview || !state.t0Snapshot || state.t0Snapshot.mode === 'sample') {
    const base = state.radar || getSampleRadar(getLocale());
    const simulated = {
      ...base,
      mode: 't1',
      scannedAt: new Date().toISOString(),
      topics: base.topics
        .map((tp, idx) => ({
          ...tp,
          velocityPerHour: Math.round(tp.velocityPerHour * (idx < 3 ? 1.18 : 1.04)),
          velocityMultiplier: Number((tp.velocityMultiplier + (idx < 3 ? 0.4 : 0.1)).toFixed(1)),
          rising: idx < 4 ? true : tp.rising,
        }))
        .sort((a, b) => b.velocityPerHour - a.velocityPerHour)
        .map((tp, idx) => ({ ...tp, rank: idx + 1 })),
    };
    state.radar = simulated;
    renderTopStatus();
    renderListAndFilters();
    showToast(t('toastT1Sample'));
    return;
  }

  state.scanning = true;
  const btn = $('btn-rescan-t1');
  if (btn) {
    btn.disabled = true;
    btn.textContent = t('rescanning');
  }
  try {
    const t1Raw = await runLiveMonidT0Scan({
      profile: state.profile,
      enabledPlatforms: state.enabledPlatforms,
      receipt: state.receipt,
      locale: getLocale(),
    });
    const diffed = computeT1VelocityDiff(state.t0Snapshot, t1Raw);
    state.radar = diffed;
    schedulePersist();
    showToast(
      t('toastT1Done', {
        kept: diffed.topics.length,
        dropped: diffed.droppedStagnant || 0,
      }),
    );
  } catch (err) {
    showToast(String(err?.message || 'T1 rescan failed'));
  } finally {
    state.scanning = false;
    if (btn) {
      btn.disabled = false;
      btn.textContent = t('rescanT1');
    }
    renderTopStatus();
    renderPlatforms();
    renderListAndFilters();
  }
}

async function handleDetailAction(action, angleIdx) {
  const topic = (state.radar?.topics || []).find((tp) => tp.id === state.selectedId);
  if (!topic) return;

  if (action === 'toggle-done') {
    if (state.doneIds.has(topic.id)) {
      state.doneIds.delete(topic.id);
      showToast(t('toastUnmarkedDone'));
    } else {
      state.doneIds.add(topic.id);
      showToast(t('toastMarkedDone'));
    }
    schedulePersist();
    renderListAndFilters();
    return;
  }

  const angle = action === 'angle' ? topic.angles?.[Number(angleIdx)] || null : null;
  const promptText = buildBotPrompt(action, topic, state.profile, angle);
  const labelMap = {
    'short-post': t('actionShortPost'),
    'long-article': t('actionLongArticle'),
    'video-script': t('actionVideoScript'),
    angle: angle?.type || t('useAngleBtn'),
  };
  const label = labelMap[action] || action;

  if (state.preview) {
    showToast(t('toastPreviewSend'));
    return;
  }

  const sent = await sendBriefToBot({
    text: promptText,
    title: `${label}: ${topic.title}`,
  });
  if (sent) {
    showToast(t('toastSentToBot', { label }));
  } else {
    showToast(t('toastPreviewSend'));
  }
}

function bindEvents() {
  $('rail-toggle')?.addEventListener('click', () => setRailOpen(!state.railOpen));
  $('btn-open-list-empty')?.addEventListener('click', () => setRailOpen(true));
  $('rail-scrim')?.addEventListener('click', () => setRailOpen(false));
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.railOpen) setRailOpen(false);
  });

  $('btn-connect-monid')?.addEventListener('click', handleConnectMonid);
  $('btn-connector-status')?.addEventListener('click', handleConnectMonid);
  $('btn-banner-connect')?.addEventListener('click', handleConnectMonid);
  $('btn-toggle-sample')?.addEventListener('click', handleRunScan);
  $('btn-scan')?.addEventListener('click', handleRunScan);
  $('btn-rescan-t1')?.addEventListener('click', handleRescanT1);
  $('btn-refresh')?.addEventListener('click', () => {
    if (state.radar?.mode === 'sample') {
      state.radar = getSampleRadar(getLocale());
      renderTopStatus();
      renderPlatforms();
      renderListAndFilters();
      showToast(t('toastRefreshed'));
    } else {
      handleRunScan();
    }
  });

  for (const id of ['input-niche', 'input-benchmarks', 'quota-short', 'quota-long', 'quota-video']) {
    $(id)?.addEventListener('change', readProfileInputs);
  }

  $('platform-strip')?.addEventListener('click', (e) => {
    const card = e.target.closest('[data-platform]');
    if (!card) return;
    const platId = card.getAttribute('data-platform');
    if (platId === 'xhs') {
      showToast(t('toastPlatformComing'));
      return;
    }
    if (state.enabledPlatforms.has(platId)) {
      if (state.enabledPlatforms.size > 1) state.enabledPlatforms.delete(platId);
    } else {
      state.enabledPlatforms.add(platId);
    }
    schedulePersist();
    renderPlatforms();
  });

  $('filter-row')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter]');
    if (!btn) return;
    state.activeFilter = btn.getAttribute('data-filter') || 'all';
    renderListAndFilters();
  });

  $('search-input')?.addEventListener('input', (e) => {
    state.search = e.target.value || '';
    renderListAndFilters();
  });

  $('topic-list')?.addEventListener('click', (e) => {
    const card = e.target.closest('[data-topic-id]');
    if (!card) return;
    const nextId = card.getAttribute('data-topic-id');
    if (!nextId || nextId === state.selectedId) {
      setRailOpen(false);
      return;
    }
    const prevId = state.selectedId;
    state.selectedId = nextId;
    patchListSelection(prevId, nextId);
    renderDetail();
    setRailOpen(false);
  });

  $('detail-body')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.getAttribute('data-action');
    const angleIdx = btn.getAttribute('data-angle-idx');
    handleDetailAction(action, angleIdx);
  });
}

async function boot() {
  bindEvents();

  let ctx = {};
  try {
    if (window.deck && typeof window.deck.context === 'function') {
      ctx = (await window.deck.context()) || {};
    }
  } catch {
    ctx = {};
  }

  state.preview = Boolean(ctx.preview);
  state.theme = ctx.theme === 'dark' ? 'dark' : 'light';
  const locale = setLocale(ctx.locale || navigator.language || 'en');
  applyI18n(document);

  if (window.deck?.ui && typeof window.deck.ui.onThemeChange === 'function') {
    window.deck.ui.onThemeChange((nextTheme) => {
      state.theme = nextTheme === 'dark' ? 'dark' : 'light';
    });
  }

  // Restore persisted Bot state (graceful fallback when empty or preview)
  if (!state.preview) {
    const [savedProfile, savedPlatforms, savedDone, savedReceipt, savedT0, savedRadar] = await Promise.all([
      safeStoreGet('profile', null),
      safeStoreGet('platforms', null),
      safeStoreGet('doneIds', []),
      safeStoreGet('receipt', null),
      safeStoreGet('t0Snapshot', null),
      safeStoreGet('lastRadar', null),
    ]);
    state.profile = savedProfile && typeof savedProfile === 'object' ? { ...getSampleProfile(locale), ...savedProfile } : getSampleProfile(locale);
    if (Array.isArray(savedPlatforms) && savedPlatforms.length > 0) {
      state.enabledPlatforms = new Set(savedPlatforms);
    }
    if (Array.isArray(savedDone)) {
      state.doneIds = new Set(savedDone);
    }
    state.receipt = createInitialReceipt(savedReceipt);
    state.t0Snapshot = savedT0 || null;
    state.radar = savedRadar && Array.isArray(savedRadar.topics) && savedRadar.topics.length > 0 ? savedRadar : getSampleRadar(locale);

    const status = await getBotAndConnectorStatus();
    state.botContext = status.botContext;
    state.monidConnected = status.monidConnected;

    onConnectorChange(async () => {
      const next = await getBotAndConnectorStatus();
      const wasConnected = state.monidConnected;
      state.monidConnected = next.monidConnected;
      renderTopStatus();
      if (!wasConnected && state.monidConnected) {
        showToast(t('toastConnected'));
      }
    });
  } else {
    state.profile = getSampleProfile(locale);
    state.radar = getSampleRadar(locale);
    state.t0Snapshot = state.radar;
  }

  syncProfileInputs();
  renderTopStatus();
  renderPlatforms();
  renderListAndFilters();
}

boot();
