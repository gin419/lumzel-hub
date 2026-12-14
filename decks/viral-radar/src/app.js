// Viral Radar Content Studio Controller — 1:1 Topic Hub + 10 Interactive Modules + Monid Engine.
import { t, setLocale, getLocale, applyI18n, buildBotPrompt, formatNum } from './i18n.js';
import { PLATFORM_CARDS, getDefaultProfile, getSampleRadar } from './sample.js';
import {
  safeStoreGet,
  safeStorePut,
  getBotAndConnectorStatus,
  authorizeMonid,
  onConnectorChange,
  inspectMonidTools,
  sendBriefToBot,
  createInitialReceipt,
  getFreeCallsLastHour,
  runLiveMonidT0Scan,
  computeT1Velocity,
} from './engine.js';
import {
  NAV_ITEMS,
  formatEditionBadge,
  renderSidebarNav,
  renderSubtabs,
  renderSourcePills,
  renderPlatformStatCards,
  renderFilterRow,
  renderTopicRow,
  renderTopicDetail,
  renderAltSubtab,
  renderStudioModule,
} from './render.js';

const $ = (id) => document.getElementById(id);
const BATCH_SIZE = 24;

const state = {
  preview: false,
  theme: 'light',
  monidConnected: false,
  activeModule: 'topics',
  activeSubtab: 'board', // 'picks' | 'board' | 'evergreen' | 'fresh'
  activeFilter: 'all',
  profile: getDefaultProfile('en'),
  enabledPlatforms: new Set(PLATFORM_CARDS.filter((p) => p.defaultEnabled).map((p) => p.id)),
  receipt: createInitialReceipt(null),
  radar: null,
  t0Snapshot: null,
  selectedId: null,
  doneIds: new Set(),
  shortQueue: [],
  drafts: [],
  sponsors: [],
  assets: [],
  reviews: [],
  schedule: { t0Time: '09:00', t1Time: '11:30' },
  discoveredToolsText: '',
  filteredTopics: [],
  renderedCount: 0,
  scanning: false,
  navOpen: false,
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

async function copyToClipboard(text) {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    return true;
  } catch {
    return false;
  }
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
      safeStorePut('shortQueue', state.shortQueue),
      safeStorePut('drafts', state.drafts),
      safeStorePut('sponsors', state.sponsors),
      safeStorePut('assets', state.assets),
      safeStorePut('reviews', state.reviews),
      safeStorePut('schedule', state.schedule),
      state.t0Snapshot && state.t0Snapshot.mode !== 'sample' ? safeStorePut('t0Snapshot', state.t0Snapshot) : Promise.resolve(),
      state.radar && state.radar.mode !== 'sample' ? safeStorePut('lastRadar', state.radar) : Promise.resolve(),
    ]);
  }, 240);
}

function setNavOpen(open) {
  state.navOpen = Boolean(open);
  $('shell')?.classList.toggle('nav-open', state.navOpen);
  const scrim = $('nav-scrim');
  if (scrim) scrim.hidden = !state.navOpen;
  $('btn-toggle-nav')?.setAttribute('aria-expanded', state.navOpen ? 'true' : 'false');
}

function renderSidebar() {
  const nav = $('sidebar-nav');
  if (nav) {
    nav.innerHTML = renderSidebarNav({
      activeModule: state.activeModule,
      badges: {
        'short-queue': state.shortQueue.length,
        drafts: state.drafts.length,
        sponsors: state.sponsors.length,
        assets: state.assets.length,
      },
    });
  }
  const foot = $('sidebar-status');
  if (foot) {
    foot.innerHTML = `<span class="dot ${state.monidConnected ? 'ok' : 'warn'}"></span><span>${
      state.monidConnected ? t('monidConnectedPill') : 'Monid'
    }</span>`;
  }
}

function renderHeaderAndMeta() {
  const isTopics = state.activeModule === 'topics';
  const subtabs = $('subtabs');
  const crumb = $('module-crumb');
  if (subtabs) {
    subtabs.hidden = !isTopics;
    if (isTopics) subtabs.innerHTML = renderSubtabs(state.activeSubtab);
  }
  if (crumb) {
    crumb.hidden = isTopics;
    if (!isTopics) {
      const def = NAV_ITEMS.find((x) => x.id === state.activeModule);
      crumb.textContent = def ? t(def.key) : '';
    }
  }

  const edition = $('edition-pill');
  if (edition) edition.textContent = formatEditionBadge(state.radar?.scannedAt);

  const pills = $('source-pills');
  if (pills) {
    pills.innerHTML = renderSourcePills({
      monidConnected: state.monidConnected,
      enabledPlatforms: state.enabledPlatforms,
    });
  }

  const receiptEl = $('receipt-line');
  if (receiptEl) {
    const freeUsed = getFreeCallsLastHour(state.receipt);
    receiptEl.textContent = t('receiptLine', {
      free: freeUsed,
      paid: state.receipt.paidCalls,
      cost: state.receipt.costUsd > 0 ? state.receipt.costUsd.toFixed(2) : '0',
    });
  }

  const statCards = $('stat-cards');
  if (statCards) {
    statCards.innerHTML = renderPlatformStatCards({
      platformStats: state.radar?.platformStats || {},
      enabledPlatforms: state.enabledPlatforms,
    });
  }
}

function getFilteredTopics() {
  const topics = state.radar?.topics || [];
  return topics.filter((tp) => {
    if (state.activeFilter === 'rising' && !tp.rising) return false;
    if (state.activeFilter === 'video' && !tp.videoFit) return false;
    if (state.activeFilter === 'sponsor' && !tp.sponsorReady) return false;
    if (state.activeFilter === 'undone' && state.doneIds.has(tp.id)) return false;
    return true;
  });
}

function appendNextTopicBatch() {
  const container = $('topic-list');
  if (!container) return;
  const oldSent = container.querySelector('.list-sentinel');
  if (oldSent) oldSent.remove();

  const shortIds = new Set(state.shortQueue.map((q) => q.topicId));
  const slice = state.filteredTopics.slice(state.renderedCount, state.renderedCount + BATCH_SIZE);
  if (slice.length > 0) {
    const html = slice
      .map((tp) =>
        renderTopicRow(tp, {
          selected: tp.id === state.selectedId,
          done: state.doneIds.has(tp.id),
          inShortQueue: shortIds.has(tp.id),
        }),
      )
      .join('');
    container.insertAdjacentHTML('beforeend', html);
    state.renderedCount += slice.length;
  }

  if (state.renderedCount < state.filteredTopics.length) {
    const sent = document.createElement('div');
    sent.className = 'list-sentinel';
    sent.textContent = '…';
    container.appendChild(sent);
    if (listObserver) listObserver.observe(sent);
  }
}

function renderBoardAndDetail() {
  const filterRow = $('filter-row');
  if (filterRow) filterRow.innerHTML = renderFilterRow(state.activeFilter);

  const filtered = getFilteredTopics();
  state.filteredTopics = filtered;

  if (filtered.length > 0 && !filtered.some((tp) => tp.id === state.selectedId)) {
    state.selectedId = filtered[0].id;
  } else if (filtered.length === 0) {
    state.selectedId = null;
  }

  const list = $('topic-list');
  if (list) {
    if (listObserver) listObserver.disconnect();
    list.innerHTML = '';
    state.renderedCount = 0;

    if (filtered.length === 0) {
      list.innerHTML = `<div class="list-sentinel">${t('emptyFiltered')}</div>`;
    } else {
      if (typeof IntersectionObserver === 'function') {
        listObserver = new IntersectionObserver(
          (entries) => {
            if (entries.some((e) => e.isIntersecting)) appendNextTopicBatch();
          },
          { root: list, rootMargin: '120px' },
        );
      }
      appendNextTopicBatch();
    }
  }

  renderDetail();
}

function renderDetail() {
  const detailEl = $('detail-body');
  if (!detailEl) return;
  const topic = (state.radar?.topics || []).find((tp) => tp.id === state.selectedId) || state.filteredTopics[0] || null;
  detailEl.innerHTML = topic ? renderTopicDetail(topic) : `<p class="list-sentinel">${t('emptyFiltered')}</p>`;
}

function renderActiveView() {
  renderSidebar();
  renderHeaderAndMeta();

  const viewTopics = $('view-topics');
  const viewModule = $('view-module');
  const isTopics = state.activeModule === 'topics';
  if (viewTopics) viewTopics.hidden = !isTopics;
  if (viewModule) viewModule.hidden = isTopics;

  if (isTopics) {
    const isBoard = state.activeSubtab === 'board';
    const boardEl = $('subview-board');
    const altEl = $('subview-alt');
    if (boardEl) boardEl.hidden = !isBoard;
    if (altEl) {
      altEl.hidden = isBoard;
      if (!isBoard) {
        altEl.innerHTML = renderAltSubtab({
          subtab: state.activeSubtab,
          topics: state.radar?.topics || [],
          profile: state.profile,
        });
      }
    }
    if (isBoard) renderBoardAndDetail();
  } else if (viewModule) {
    viewModule.innerHTML = renderStudioModule(state);
  }
}

function syncProfileInputs() {
  if ($('input-niche')) $('input-niche').value = state.profile.niche || '';
  if ($('input-benchmarks')) $('input-benchmarks').value = state.profile.benchmarks || '';
  if ($('quota-short')) $('quota-short').value = String(state.profile.quotaShort ?? 6);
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

function setProgress(text) {
  const el = $('scan-progress');
  if (!el) return;
  if (text) {
    el.textContent = text;
    el.hidden = false;
  } else {
    el.hidden = true;
  }
}

async function handleConnectMonid() {
  if (state.preview) {
    showToast(t('connectUnavailable'));
    return;
  }
  const ok = await authorizeMonid();
  if (ok) {
    showToast(t('connectOpened'));
    const next = await getBotAndConnectorStatus();
    state.monidConnected = next.monidConnected;
    renderHeaderAndMeta();
    renderSidebar();
  } else {
    showToast(t('connectUnavailable'));
  }
}

async function handleRunScan() {
  if (state.scanning) return;
  readProfileInputs();

  if (!state.monidConnected || state.preview) {
    state.radar = getSampleRadar(getLocale());
    state.t0Snapshot = state.radar;
    renderActiveView();
    showToast(t('scanSampleHint'));
    return;
  }

  state.scanning = true;
  const btn = $('btn-scan');
  const lbl = $('btn-scan-label');
  if (btn) btn.disabled = true;
  if (lbl) lbl.textContent = t('scanning');

  try {
    const result = await runLiveMonidT0Scan({
      profile: state.profile,
      enabledPlatforms: state.enabledPlatforms,
      receipt: state.receipt,
      locale: getLocale(),
      onProgress: (msg) => setProgress(msg),
    });

    if (result.topics.length > 0) {
      state.radar = result;
      state.t0Snapshot = result;
      state.selectedId = result.topics[0].id;
      schedulePersist();
      showToast(t('scanDoneLive', { count: result.topics.length, items: result.diagnostics.totalItems }));
    } else {
      showToast(t('scanNoItems', { tools: result.diagnostics.toolsCount }));
    }
  } catch (err) {
    showToast(String(err?.message || 'Scan failed'));
  } finally {
    state.scanning = false;
    setProgress('');
    if (btn) btn.disabled = false;
    if (lbl) lbl.textContent = t('runScan');
    renderActiveView();
  }
}

async function handleRescanT1() {
  if (state.scanning) return;
  readProfileInputs();
  const base = state.radar || getSampleRadar(getLocale());
  const next = computeT1Velocity(state.t0Snapshot || base, base);
  state.radar = next;
  schedulePersist();
  renderActiveView();
  showToast(t('t1Done', { count: next.topics.filter((tp) => tp.rising).length }));
}

async function handleTopicAction(action, topic, extraIdx) {
  if (!topic) return;

  if (action === 'short-post') {
    if (!state.shortQueue.some((q) => q.topicId === topic.id)) {
      state.shortQueue.unshift({
        id: `sq-${Date.now()}`,
        topicId: topic.id,
        title: topic.title,
        hook: topic.openingExample || topic.whyWorth,
        sent: false,
      });
    }
    state.doneIds.add(topic.id);
    schedulePersist();
    renderSidebar();
    renderBoardAndDetail();

    const prompt = buildBotPrompt('short-post', topic, state.profile);
    const sent = !state.preview && (await sendBriefToBot({ text: prompt, title: `${t('btnShortPost')}: ${topic.title}` }));
    showToast(sent ? t('addedShortQueue') : t('addedShortPreview'));
    return;
  }

  if (action === 'long-article') {
    if (!state.drafts.some((d) => d.topicId === topic.id)) {
      state.drafts.unshift({
        id: `dr-${Date.now()}`,
        topicId: topic.id,
        title: topic.title,
        format: getLocale() === 'zh-CN' ? '大号长文' : 'Long Article',
        notes: `${topic.whyWorth}\n\n${topic.openingExample || ''}`,
      });
    }
    state.doneIds.add(topic.id);
    schedulePersist();
    renderSidebar();

    const prompt = buildBotPrompt('long-article', topic, state.profile);
    const sent = !state.preview && (await sendBriefToBot({ text: prompt, title: `${t('btnLongArticle')}: ${topic.title}` }));
    showToast(sent ? t('addedDraftStudio') : t('addedDraftPreview'));
    return;
  }

  if (action === 'sponsor') {
    const pitch = `#${topic.rank} ${topic.title}\n${topic.whyWorth}\n${t('colViews')}: ${formatNum(topic.views)} | +${formatNum(topic.velocityPerHour)}/h`;
    if (!state.sponsors.some((s) => s.topicId === topic.id)) {
      state.sponsors.unshift({ id: `sp-${Date.now()}`, topicId: topic.id, title: topic.title, pitch });
      schedulePersist();
      renderSidebar();
    }
    await copyToClipboard(pitch);
    showToast(t('copiedSponsor'));
    return;
  }

  if (action === 'copy-top10') {
    const text = (state.radar?.topics || [])
      .slice(0, 10)
      .map((tp) => `#${tp.rank} ${tp.title} (${formatNum(tp.views)} / +${formatNum(tp.velocityPerHour)}/h)`)
      .join('\n');
    await copyToClipboard(text);
    showToast(t('copiedTop10'));
    return;
  }

  if (action === 'save-asset') {
    const post = topic.posts?.[Number(extraIdx)];
    if (!post) return;
    state.assets.unshift({
      id: `as-${Date.now()}`,
      topicTitle: topic.title,
      author: post.author,
      excerpt: post.excerpt,
      url: post.url,
    });
    schedulePersist();
    renderSidebar();
    showToast(t('bookmarkSaved'));
    return;
  }

  if (action === 'angle') {
    const angle = topic.angles?.[Number(extraIdx)] || null;
    const prompt = buildBotPrompt('angle', topic, state.profile, angle);
    const sent = !state.preview && (await sendBriefToBot({ text: prompt, title: `${angle?.type || 'Angle'}: ${topic.title}` }));
    showToast(sent ? t('sentToBot', { label: angle?.type || '' }) : t('addedDraftPreview'));
  }
}

function bindEvents() {
  $('btn-toggle-nav')?.addEventListener('click', () => setNavOpen(!state.navOpen));
  $('btn-close-nav')?.addEventListener('click', () => setNavOpen(false));
  $('nav-scrim')?.addEventListener('click', () => setNavOpen(false));
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.navOpen) setNavOpen(false);
  });

  // Sidebar navigation
  $('sidebar-nav')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-nav]');
    if (!btn) return;
    state.activeModule = btn.getAttribute('data-nav') || 'topics';
    setNavOpen(false);
    renderActiveView();
  });

  // Top subtabs
  $('subtabs')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-subtab]');
    if (!btn) return;
    state.activeSubtab = btn.getAttribute('data-subtab') || 'board';
    renderActiveView();
  });

  $('btn-refresh')?.addEventListener('click', handleRunScan);
  $('btn-rescan-t1')?.addEventListener('click', handleRescanT1);
  $('btn-scan')?.addEventListener('click', handleRunScan);

  for (const id of ['input-niche', 'input-benchmarks', 'quota-short', 'quota-long', 'quota-video']) {
    $(id)?.addEventListener('change', readProfileInputs);
  }

  // Source status pills (connect Monid)
  $('source-pills')?.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="connect-monid"]')) handleConnectMonid();
  });

  // Platform stat cards toggle
  $('stat-cards')?.addEventListener('click', (e) => {
    const card = e.target.closest('[data-platform]');
    if (!card) return;
    const id = card.getAttribute('data-platform');
    if (id === 'xhs') return;
    if (state.enabledPlatforms.has(id)) {
      if (state.enabledPlatforms.size > 1) state.enabledPlatforms.delete(id);
    } else {
      state.enabledPlatforms.add(id);
    }
    schedulePersist();
    renderHeaderAndMeta();
  });

  // Filter pills
  $('filter-row')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter]');
    if (!btn) return;
    state.activeFilter = btn.getAttribute('data-filter') || 'all';
    renderBoardAndDetail();
  });

  // Topic row selection (patch in-place for zero flicker)
  $('topic-list')?.addEventListener('click', (e) => {
    const row = e.target.closest('[data-topic-id]');
    if (!row) return;
    const nextId = row.getAttribute('data-topic-id');
    if (!nextId || nextId === state.selectedId) return;
    const prevEl = $('topic-list')?.querySelector(`[data-topic-id="${CSS.escape(state.selectedId || '')}"]`);
    if (prevEl) {
      prevEl.classList.remove('selected');
      prevEl.setAttribute('aria-selected', 'false');
    }
    row.classList.add('selected');
    row.setAttribute('aria-selected', 'true');
    state.selectedId = nextId;
    renderDetail();
  });

  // Detail pane actions
  $('detail-body')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.getAttribute('data-action');
    const idx = btn.getAttribute('data-post-idx') ?? btn.getAttribute('data-angle-idx');
    const topic = (state.radar?.topics || []).find((tp) => tp.id === state.selectedId);
    handleTopicAction(action, topic, idx);
  });

  // Alt subtab actions (picks / evergreen / fresh)
  $('subview-alt')?.addEventListener('click', async (e) => {
    const pickBtn = e.target.closest('[data-pick-action]');
    if (pickBtn) {
      const tp = (state.radar?.topics || []).find((x) => x.id === pickBtn.getAttribute('data-topic-id'));
      handleTopicAction(pickBtn.getAttribute('data-pick-action'), tp);
      return;
    }
    const jumpBtn = e.target.closest('[data-jump-topic]');
    if (jumpBtn) {
      state.selectedId = jumpBtn.getAttribute('data-jump-topic');
      state.activeSubtab = 'board';
      renderActiveView();
      return;
    }
    const egBtn = e.target.closest('[data-evergreen-send]');
    if (egBtn) {
      const title = egBtn.getAttribute('data-evergreen-send');
      const sent = !state.preview && (await sendBriefToBot({ text: `请基于以下常青母题结合我「${state.profile.niche}」定位生成 3 个今日选题与大纲：\n${title}`, title }));
      showToast(sent ? t('sentToBot', { label: title }) : t('addedDraftPreview'));
    }
  });

  // Studio module interactions
  $('view-module')?.addEventListener('click', async (e) => {
    const navBtn = e.target.closest('[data-nav]');
    if (navBtn) {
      state.activeModule = navBtn.getAttribute('data-nav');
      renderActiveView();
      return;
    }
    const jumpBtn = e.target.closest('[data-jump-topic]');
    if (jumpBtn) {
      state.selectedId = jumpBtn.getAttribute('data-jump-topic');
      state.activeModule = 'topics';
      state.activeSubtab = 'board';
      renderActiveView();
      return;
    }
    const delBtn = e.target.closest('[data-mod-del]');
    if (delBtn) {
      const listKey = delBtn.getAttribute('data-mod-del');
      const id = delBtn.getAttribute('data-item-id');
      if (Array.isArray(state[listKey])) {
        state[listKey] = state[listKey].filter((x) => x.id !== id);
        schedulePersist();
        renderActiveView();
      }
      return;
    }
    const toggleSent = e.target.closest('[data-toggle-sent]');
    if (toggleSent) {
      const id = toggleSent.getAttribute('data-toggle-sent');
      const item = state.shortQueue.find((x) => x.id === id);
      if (item) {
        item.sent = !item.sent;
        schedulePersist();
        renderActiveView();
      }
      return;
    }
    const copyBtn = e.target.closest('[data-copy-text]');
    if (copyBtn) {
      await copyToClipboard(copyBtn.getAttribute('data-copy-text') || '');
      showToast(t('copyBtn') + ' ✓');
      return;
    }
    const sendBtn = e.target.closest('[data-mod-send]');
    if (sendBtn) {
      const kind = sendBtn.getAttribute('data-mod-send');
      const id = sendBtn.getAttribute('data-item-id');
      const map = { asset: state.assets, draft: state.drafts, short: state.shortQueue, sponsor: state.sponsors };
      const item = (map[kind] || []).find((x) => x.id === id);
      if (item) {
        const text = `${item.title || item.topicTitle}\n\n${item.notes || item.hook || item.pitch || item.excerpt || ''}`;
        const sent = !state.preview && (await sendBriefToBot({ text, title: item.title || item.topicTitle }));
        showToast(sent ? t('sentToBot', { label: item.title || item.topicTitle }) : t('addedDraftPreview'));
      }
      return;
    }
    const actBtn = e.target.closest('[data-action]');
    if (!actBtn) return;
    const act = actBtn.getAttribute('data-action');
    if (act === 'connect-monid') return handleConnectMonid();
    if (act === 'run-t0-now') {
      state.activeModule = 'topics';
      renderActiveView();
      return handleRunScan();
    }
    if (act === 'run-t1-now') {
      state.activeModule = 'topics';
      renderActiveView();
      return handleRescanT1();
    }
    if (act === 'send-handoff') {
      const text = $('handoff-text')?.value || '';
      const sent = !state.preview && (await sendBriefToBot({ text, title: t('navHandoff') }));
      showToast(sent ? t('sentToBot', { label: t('navHandoff') }) : t('addedDraftPreview'));
      return;
    }
    if (act === 'add-review') {
      const title = $('rev-title')?.value?.trim();
      if (!title) return;
      state.reviews.unshift({
        id: `rv-${Date.now()}`,
        title,
        platform: $('rev-plat')?.value?.trim() || 'YouTube',
        views: Number($('rev-views')?.value || 0),
      });
      schedulePersist();
      renderActiveView();
      return;
    }
    if (act === 'inspect-tools') {
      try {
        const tools = await inspectMonidTools();
        state.discoveredToolsText =
          tools.length > 0
            ? `Tools (${tools.length}): ${tools.map((x) => x.name || x.id).join(', ')}`
            : 'No Monid tools returned (check Monid connector authorization).';
      } catch (err) {
        state.discoveredToolsText = String(err?.message || err);
      }
      renderActiveView();
      return;
    }
    if (act === 'reset-cache') {
      state.shortQueue = [];
      state.drafts = [];
      state.sponsors = [];
      state.assets = [];
      state.reviews = [];
      state.doneIds = new Set();
      state.radar = getSampleRadar(getLocale());
      schedulePersist();
      renderActiveView();
      showToast('OK');
    }
  });

  $('view-module')?.addEventListener('change', (e) => {
    const noteEl = e.target.closest('[data-draft-note]');
    if (noteEl) {
      const item = state.drafts.find((d) => d.id === noteEl.getAttribute('data-draft-note'));
      if (item) {
        item.notes = noteEl.value;
        schedulePersist();
      }
    }
    if (e.target.id === 'sched-t0') {
      state.schedule.t0Time = e.target.value;
      schedulePersist();
    }
    if (e.target.id === 'sched-t1') {
      state.schedule.t1Time = e.target.value;
      schedulePersist();
    }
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

  if (!state.preview) {
    const [
      savedProfile,
      savedPlatforms,
      savedDone,
      savedReceipt,
      savedT0,
      savedRadar,
      savedShort,
      savedDrafts,
      savedSponsors,
      savedAssets,
      savedReviews,
      savedSched,
    ] = await Promise.all([
      safeStoreGet('profile', null),
      safeStoreGet('platforms', null),
      safeStoreGet('doneIds', []),
      safeStoreGet('receipt', null),
      safeStoreGet('t0Snapshot', null),
      safeStoreGet('lastRadar', null),
      safeStoreGet('shortQueue', []),
      safeStoreGet('drafts', []),
      safeStoreGet('sponsors', []),
      safeStoreGet('assets', []),
      safeStoreGet('reviews', []),
      safeStoreGet('schedule', null),
    ]);

    state.profile = savedProfile ? { ...getDefaultProfile(locale), ...savedProfile } : getDefaultProfile(locale);
    if (Array.isArray(savedPlatforms) && savedPlatforms.length > 0) state.enabledPlatforms = new Set(savedPlatforms);
    if (Array.isArray(savedDone)) state.doneIds = new Set(savedDone);
    state.receipt = createInitialReceipt(savedReceipt);
    state.t0Snapshot = savedT0 || null;
    state.radar = savedRadar && Array.isArray(savedRadar.topics) && savedRadar.topics.length > 0 ? savedRadar : getSampleRadar(locale);
    if (Array.isArray(savedShort)) state.shortQueue = savedShort;
    if (Array.isArray(savedDrafts)) state.drafts = savedDrafts;
    if (Array.isArray(savedSponsors)) state.sponsors = savedSponsors;
    if (Array.isArray(savedAssets)) state.assets = savedAssets;
    if (Array.isArray(savedReviews)) state.reviews = savedReviews;
    if (savedSched && typeof savedSched === 'object') state.schedule = { ...state.schedule, ...savedSched };

    const status = await getBotAndConnectorStatus();
    state.monidConnected = status.monidConnected;
    onConnectorChange(async () => {
      const next = await getBotAndConnectorStatus();
      state.monidConnected = next.monidConnected;
      renderHeaderAndMeta();
      renderSidebar();
    });
  } else {
    state.profile = getDefaultProfile(locale);
    state.radar = getSampleRadar(locale);
    state.t0Snapshot = state.radar;
  }

  state.selectedId = state.radar?.topics?.[0]?.id || null;
  syncProfileInputs();
  renderActiveView();
}

boot();
