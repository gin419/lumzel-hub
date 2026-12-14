// Localization for Viral Radar Deck (English default + zh-CN).

const STRINGS = {
  en: {
    appTitle: 'Viral Radar',
    modeSample: 'Sample Radar',
    modeT0: 'T0 Initial Scan',
    modeT1: 'T1 Velocity Verified',
    monidConnected: 'Monid Connected',
    monidDisconnected: 'Monid Not Connected',
    connectMonidShort: 'Connect Monid',
    connectMonidBanner: 'Connect Monid (OAuth / Free YouTube·TikTok·Reddit)',
    rescanT1: 'T1 Velocity',
    refreshBoard: 'Refresh',
    nicheLabel: 'My Niche',
    nichePlaceholder: 'AI tools hands-on, Agents, open source',
    benchmarksLabel: 'Benchmarks',
    benchmarksPlaceholder: '@karpathy, @mattshumer_, Fireship',
    quotaLabel: 'Output Quota',
    quotaShort: 'Short',
    quotaLong: 'Article',
    quotaVideo: 'Video',
    runScan: 'Find Topics',
    scanning: 'Scanning…',
    rescanning: 'Computing T1…',
    freeCalls: 'Free {used}/{limit}',
    paidCalls: 'Paid {count}',
    tierFree: 'Free',
    tierPaid: 'Pay-per-call',
    tierOptional: 'Optional',
    itemsCount: '{count} items',
    noticePreview: 'Market Preview — exploring Sample Radar data. Connect Monid in your Bot to scan live YouTube, TikTok & Reddit feeds.',
    noticeDisconnected: 'Sample Radar active — connect Monid (free YouTube, TikTok & Reddit endpoints) to run live T0/T1 velocity scans.',
    noticeConnectedSample: 'Monid is connected! Showing Sample Radar until you run your first live scan.',
    switchToLive: 'Run Live T0 Scan',
    switchToSample: 'View Sample Radar',
    filterAll: 'All',
    filterRising: 'Still Rising',
    filterVideo: 'Video Fit',
    filterSponsor: 'Sponsor Ready',
    filterUndone: 'Not Covered',
    searchPlaceholder: 'Filter topics, tags, platforms…',
    selectTopicPrompt: 'Select a topic from the velocity leaderboard to inspect details.',
    openListBtn: 'Open Topic List',
    emptyFiltered: 'No topics match the current filter.',
    detailKicker: '#{rank} Detail',
    heatScore: 'Heat Score',
    velocityHour: 'Hourly Velocity',
    totalViews: 'Views / Reads',
    totalLikes: 'Likes / Saves',
    creatorsCount: 'Active Creators',
    whyWorthTitle: 'Why It Is Worth Covering',
    velocityBoost: '{mult}x Velocity',
    actionShortPost: 'Write Short Post',
    actionLongArticle: 'Write Long Article',
    actionVideoScript: '3-Min Video Outline',
    actionMarkDone: 'Mark Done',
    actionMarkedDone: 'Done ✓',
    secPosts: 'Representative Posts',
    secPostsSub: 'Top momentum sources within 48h',
    secAngles: 'Recommended Angles',
    secAnglesSub: 'Hands-on · Comparison · Tutorial',
    secComments: 'What Commenters Keep Asking',
    secCommentsSub: 'Distilled from Reddit & YouTube threads',
    secCovers: 'Viral Cover References',
    secCoversSub: 'YouTube & TikTok thumbnails',
    useAngleBtn: 'Send Angle to Bot',
    viewsShort: 'views',
    likesShort: 'likes',
    creatorsUnit: 'creators',
    updatedAt: 'Updated {time}',
    tagDone: 'Covered',
    toastConnected: 'Monid connected — ready for live T0/T1 scans.',
    toastConnectTriggered: 'Opened Lumzel Connector dialog for Monid.',
    toastConnectUnavailable: 'Connect Monid inside a Lumzel Bot session to enable live data.',
    toastScanDone: 'T0 scan complete: {count} topics ranked ({free} free calls, ${cost}).',
    toastT1Done: 'T1 velocity verified: {kept} rising topics kept, {dropped} stagnant filtered out.',
    toastT1Sample: 'Simulated T1 velocity rescan on Sample Radar.',
    toastRateLimit: 'Free-tier hourly guard reached ({used}/{limit}). Wait or reduce sources.',
    toastSentToBot: 'Dispatched brief to Bot session: {label}',
    toastPreviewSend: 'Preview mode — in a Bot session this sends the brief directly to your Bot.',
    toastMarkedDone: 'Marked topic as covered.',
    toastUnmarkedDone: 'Removed covered mark.',
    toastPlatformComing: 'Xiaohongshu connector is optional / coming soon.',
    toastRefreshed: 'Leaderboard refreshed.',
    loadMoreHint: 'Loading more topics…',
  },
  'zh-CN': {
    appTitle: '今日爆款选题',
    modeSample: '演示雷达',
    modeT0: 'T0 初扫榜单',
    modeT1: 'T1 真实增速榜',
    monidConnected: 'Monid 已连接',
    monidDisconnected: 'Monid 未连接',
    connectMonidShort: '连接 Monid',
    connectMonidBanner: '连接 Monid（支持 OAuth / 免费 YouTube·TikTok·Reddit 接口）',
    rescanT1: 'T1 复扫增速',
    refreshBoard: '刷新榜单',
    nicheLabel: '我的定位',
    nichePlaceholder: 'AI 工具实测、Agent、开源项目',
    benchmarksLabel: '对标账号',
    benchmarksPlaceholder: '@karpathy, @mattshumer_, Fireship',
    quotaLabel: '本次产出目标',
    quotaShort: '小号帖',
    quotaLong: '长文',
    quotaVideo: '视频',
    runScan: '出选题',
    scanning: '正在扫描…',
    rescanning: '正在 T1 复扫…',
    freeCalls: '免费 {used}/{limit}',
    paidCalls: '付费 {count}',
    tierFree: '免费',
    tierPaid: '按次扩展',
    tierOptional: '待接/可选',
    itemsCount: '{count} 条',
    noticePreview: '市场预览模式 — 当前展示内置演示雷达数据；安装到 Bot 后一键连接 Monid 即可抓取真实社媒增速。',
    noticeDisconnected: '当前为演示模式（Sample Radar）— 一键连接 Monid（免费 YouTube·TikTok·Reddit 接口）即可跑真实 T0/T1 爆款雷达。',
    noticeConnectedSample: 'Monid 已就绪！点击「出选题」立即执行真实 T0 初扫。',
    switchToLive: '立即跑真实初扫',
    switchToSample: '切回演示数据',
    filterAll: '全部',
    filterRising: '还在涨',
    filterVideo: '适合视频',
    filterSponsor: '商单可借势',
    filterUndone: '没做过的',
    searchPlaceholder: '搜索选题、标签、平台…',
    selectTopicPrompt: '从左侧热度增速榜选择一条选题，查看详情与切入角度。',
    openListBtn: '打开选题榜',
    emptyFiltered: '当前筛选条件下暂无选题。',
    detailKicker: '#{rank} 详情',
    heatScore: '综合热度',
    velocityHour: '每小时增速',
    totalViews: '阅读 / 播放',
    totalLikes: '互动 / 收藏',
    creatorsCount: '在发人数',
    whyWorthTitle: '为什么值得做',
    velocityBoost: '{mult}x 增速',
    actionShortPost: '做成小号帖',
    actionLongArticle: '写大号长文',
    actionVideoScript: '生成 3 分钟口播大纲',
    actionMarkDone: '标记已做',
    actionMarkedDone: '已标记做过 ✓',
    secPosts: '代表帖列表',
    secPostsSub: '48h 内高增速原帖，点击直达',
    secAngles: '切入角度建议',
    secAnglesSub: '实测 · 对比 · 教程 + 开头示例',
    secComments: '评论区在追问什么',
    secCommentsSub: '归纳自 Reddit / YouTube 高赞追问',
    secCovers: '同题爆款封面参考',
    secCoversSub: 'YouTube / TikTok 热门封面缩略图',
    useAngleBtn: '按此角度发给 Bot',
    viewsShort: '播放',
    likesShort: '赞藏',
    creatorsUnit: '人在发',
    updatedAt: '更新于 {time}',
    tagDone: '已做过',
    toastConnected: 'Monid 已连接，可立即运行真实 T0/T1 雷达扫描。',
    toastConnectTriggered: '已唤起 Lumzel 连接器授权弹窗（Monid）。',
    toastConnectUnavailable: '请在 Lumzel Bot 会话中打开本工坊以授权 Monid。',
    toastScanDone: 'T0 初扫完成：聚合 {count} 条高潜选题（免费调用 {free} 次，费用 ${cost}）。',
    toastT1Done: 'T1 复扫完成：保留 {kept} 条真实在涨选题，过滤 {dropped} 条停涨假热点。',
    toastT1Sample: '已在演示雷达上模拟 T1 复扫增速对比。',
    toastRateLimit: '已触发免费接口 50 次/小时防撞限保护（{used}/{limit}），请稍后再扫。',
    toastSentToBot: '已发给当前 Bot 会话开写：{label}',
    toastPreviewSend: '当前为预览模式 — 在 Bot 中点击将直接发给 Bot 会话开写。',
    toastMarkedDone: '已标记为做过。',
    toastUnmarkedDone: '已取消已做标记。',
    toastPlatformComing: '小红书数据源当前为待接/可选扩展。',
    toastRefreshed: '榜单已刷新。',
    loadMoreHint: '正在加载更多选题…',
  },
};

let currentLocale = 'en';

export function resolveLocale(raw) {
  if (!raw || typeof raw !== 'string') return 'en';
  const low = raw.toLowerCase();
  if (low.startsWith('zh')) return 'zh-CN';
  return 'en';
}

export function setLocale(raw) {
  currentLocale = resolveLocale(raw);
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.lang = currentLocale;
  }
  return currentLocale;
}

export function getLocale() {
  return currentLocale;
}

export function t(key, vars) {
  const dict = STRINGS[currentLocale] || STRINGS.en;
  let str = dict[key] ?? STRINGS.en[key] ?? key;
  if (vars && typeof vars === 'object') {
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
  }
  return str;
}

export function applyI18n(root = document) {
  if (!root) return;
  for (const el of root.querySelectorAll('[data-i18n]')) {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  }
  for (const el of root.querySelectorAll('[data-i18n-placeholder]')) {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key) el.setAttribute('placeholder', t(key));
  }
  document.title = t('appTitle');
}

export function buildBotPrompt(action, topic, profile, angle = null) {
  const isZh = currentLocale === 'zh-CN';
  const platforms = (topic.platforms || []).join(' / ');
  const painList = (topic.comments || [])
    .slice(0, 4)
    .map((c, i) => `${i + 1}. ${c.question} (${c.source})`)
    .join('\n');
  const postList = (topic.posts || [])
    .slice(0, 3)
    .map((p) => `- [${p.platform}] ${p.title} (${p.viewsText}, ${p.velocityText}) ${p.url}`)
    .join('\n');

  if (isZh) {
    const actionMap = {
      'short-post': '写成一条高互动小号短帖（适合 X / 小红书 / 即刻，300~500 字，带 3 个备选吸睛标题与互动结尾提问）',
      'long-article': '写成一篇深度大号长文（1800~2500 字，包含实测结论、对比表格、踩坑清单与评论区高频问题解答）',
      'video-script': '生成一份 3 分钟口播视频大纲与逐字开场白（前 5 秒强钩子、3 个节奏段落、画面 B-roll 提示与封面标题建议）',
      angle: `按照「${angle?.type || '实测'}」切入角度展开创作（开头参考：${angle?.hook || ''}）`,
    };
    return [
      `请基于以下「今日爆款选题」直接开始写作，目标形式：${actionMap[action] || actionMap['short-post']}。`,
      '',
      `【选题】#${topic.rank} ${topic.title}`,
      `【我的定位】${profile.niche || 'AI 工具实测、Agent、开源'}`,
      profile.benchmarks ? `【对标账号风格】${profile.benchmarks}` : '',
      `【热度与增速】综合分 ${topic.heatScore}｜每小时增速 ${topic.velocityText}（${topic.velocityMultiplier}x）｜覆盖平台：${platforms}`,
      `【为什么值得做】${topic.whyWorth}`,
      '',
      '【评论区高频追问（务必在文中正面回应）】',
      painList,
      '',
      '【参考代表帖】',
      postList,
    ]
      .filter(Boolean)
      .join('\n');
  }

  const actionMapEn = {
    'short-post': 'Write a high-engagement short post (X / Threads style, 220-350 words, 3 hook variants, and a closing discussion prompt)',
    'long-article': 'Write an in-depth flagship article (1,500-2,000 words with hands-on takeaways, comparison table, pitfalls, and FAQ answering commenter questions)',
    'video-script': 'Generate a 3-minute spoken video outline with a word-for-word 5-second hook, 3 pacing beats, B-roll cues, and 3 thumbnail headline options',
    angle: `Draft using the "${angle?.type || 'Hands-on'}" angle (opening hook reference: "${angle?.hook || ''}")`,
  };
  return [
    `Draft content directly from this Viral Radar topic. Deliverable: ${actionMapEn[action] || actionMapEn['short-post']}.`,
    '',
    `Topic: #${topic.rank} ${topic.title}`,
    `My Niche: ${profile.niche || 'AI tools hands-on, Agents, open source'}`,
    profile.benchmarks ? `Benchmark Creators: ${profile.benchmarks}` : '',
    `Momentum: Score ${topic.heatScore} | Velocity ${topic.velocityText} (${topic.velocityMultiplier}x) | Platforms: ${platforms}`,
    `Why It Works: ${topic.whyWorth}`,
    '',
    'Top Commenter Questions to Answer:',
    painList,
    '',
    'Representative Posts:',
    postList,
  ]
    .filter(Boolean)
    .join('\n');
}
