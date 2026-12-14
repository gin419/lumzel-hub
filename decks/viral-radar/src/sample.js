// Built-in 1:1 Sample Radar & Evergreen Pillars dataset (bilingual en & zh-CN, offline-safe SVG covers).

function makeCoverSvg({ title, tag, accent, bg1, bg2, badgeText }) {
  const escXml = (s) =>
    String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#g)"/>
    <circle cx="272" cy="40" r="64" fill="${accent}" opacity="0.26"/>
    <circle cx="48" cy="156" r="52" fill="${accent}" opacity="0.16"/>
    <rect x="14" y="14" width="82" height="22" rx="5" fill="${accent}"/>
    <text x="55" y="29" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="11" font-weight="800" fill="#fbf8f3">${escXml(tag)}</text>
    <text x="16" y="96" font-family="system-ui,-apple-system,sans-serif" font-size="23" font-weight="800" fill="#fbf8f3">${escXml(title)}</text>
    <rect x="16" y="134" width="128" height="26" rx="6" fill="rgba(0,0,0,0.42)"/>
    <text x="26" y="151" font-family="ui-monospace,monospace" font-size="12" font-weight="700" fill="#fbbf24">${escXml(badgeText)}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const PLATFORM_CARDS = [
  { id: 'x', code: 'X', nameEn: 'X', nameZh: 'X', tier: 'paid', defaultEnabled: true },
  { id: 'yt', code: 'Y', nameEn: 'YouTube', nameZh: 'YouTube', tier: 'free', defaultEnabled: true },
  { id: 'tt', code: 'T', nameEn: 'TikTok', nameZh: 'TikTok', tier: 'free', defaultEnabled: true },
  { id: 'rd', code: 'R', nameEn: 'Reddit', nameZh: 'Reddit', tier: 'free', defaultEnabled: true },
  { id: 'xhs', code: '小', nameEn: 'RedNote', nameZh: '小红书', tier: 'pending', defaultEnabled: false },
  { id: 'dy', code: '抖', nameEn: 'Douyin', nameZh: '抖音', tier: 'paid', defaultEnabled: false },
];

export const MATRIX_KEYS = ['x', 'yt', 'tt', 'rd', 'xhs'];

export function getDefaultProfile(locale) {
  if (locale === 'zh-CN') {
    return {
      niche: 'AI 工具实测、Agent、开源',
      benchmarks: '@karpathy, @mattshumer_, Fireship',
      quotaShort: 6,
      quotaLong: 1,
      quotaVideo: 1,
    };
  }
  return {
    niche: 'AI tools hands-on, Agents, open source',
    benchmarks: '@karpathy, @mattshumer_, Fireship',
    quotaShort: 6,
    quotaLong: 1,
    quotaVideo: 1,
  };
}

export function getEvergreenPillars(locale) {
  const isZh = locale === 'zh-CN';
  return isZh
    ? [
        {
          id: 'eg-1',
          title: '「$79/月 SaaS → $0 开源本地替代」账单对比实测',
          hitRate: '完播率 68% · 收藏率 9.4%',
          pattern: '晒出真实月账单 → 演示 10 分钟开源替代 → 给出不适合迁移的边界条件',
          formats: ['小号二创', '大号长文', '视频'],
        },
        {
          id: 'eg-2',
          title: '「16GB 笔记本离线跑新开源模型」实测极限',
          hitRate: '转发率 5.2% · 评论率 2.1%',
          pattern: '拔掉网线录屏 → 展示内存占用与首字延迟 → 附一键复现命令',
          formats: ['视频', '小号二创'],
        },
        {
          id: 'eg-3',
          title: '「多 Agent 真实项目压测：翻车点与 Token 账单」',
          hitRate: '评论争议极高 · 商单适配度 95%',
          pattern: '拒绝玩具 Demo → 跑 10 个真实 PR → 拆解冲突率与省钱配置',
          formats: ['大号长文', '视频'],
        },
        {
          id: 'eg-4',
          title: '「删繁就简：纯 Markdown 文件取代复杂架构」反直觉复盘',
          hitRate: '收藏率 11.8% · 长尾搜索高',
          pattern: '对比前后架构图 → 展示 60 行可抄模板 → 回答上下文膨胀质疑',
          formats: ['大号长文', '小号二创'],
        },
      ]
    : [
        {
          id: 'eg-1',
          title: '"Replacing $79/mo SaaS with $0 Local Open Source" Receipt Test',
          hitRate: '68% completion · 9.4% save rate',
          pattern: 'Show real invoice -> 10-min local replacement demo -> honest edge-case limits',
          formats: ['Short Post', 'Long Article', 'Video'],
        },
        {
          id: 'eg-2',
          title: '"16GB Laptop Offline Benchmark" for Newly Dropped Open Weights',
          hitRate: '5.2% share rate · 2.1% comment rate',
          pattern: 'Airplane mode screen recording -> RAM + TTFT telemetry -> 1-line install command',
          formats: ['Video', 'Short Post'],
        },
        {
          id: 'eg-3',
          title: '"Parallel Coding Agents on 10 Real PRs: Conflict Tax & Token Bill"',
          hitRate: 'High debate · 95% sponsor fit',
          pattern: 'Skip toy demos -> real repo stress test -> cost & guardrail breakdown',
          formats: ['Long Article', 'Video'],
        },
        {
          id: 'eg-4',
          title: '"Plain Markdown Memory Over Vector DBs" Architecture Deep-Dive',
          hitRate: '11.8% save rate · High evergreen search',
          pattern: 'Before/after diagram -> 60-line copyable template -> compaction FAQ',
          formats: ['Long Article', 'Short Post'],
        },
      ];
}

export function getSampleRadar(locale) {
  const isZh = locale === 'zh-CN';

  const platformStats = isZh
    ? {
        x: { big: '1085 帖', sub: '筛掉广告/无关 327 · 聚成 490 个话题' },
        yt: { big: '189.4万', sub: 'Qwen4 35B 最高播放 · 48h 新片 3 条' },
        tt: { big: '29.8万', sub: '本地语音 180ms 最高播放 · 7 天新片 7 条' },
        rd: { big: '527 条', sub: 'r/LocalLLaMA 最高评论 · 痛点采样 48 条' },
        xhs: { big: '—', sub: '封面墙 · 约 $0.01/条（可选扩展）' },
        dy: { big: '—', sub: '按次扩展 · 勾选后纳入扫描' },
      }
    : {
        x: { big: '1,085', sub: 'Filtered 327 ads/noise · 490 topic clusters' },
        yt: { big: '1.89M', sub: 'Qwen4 35B top views · 3 fresh 48h videos' },
        tt: { big: '298K', sub: 'Offline 180ms voice top · 7 fresh clips' },
        rd: { big: '527', sub: 'r/LocalLLaMA top thread · 48 pain points' },
        xhs: { big: '—', sub: 'Cover wall · ~$0.01/call (optional)' },
        dy: { big: '—', sub: 'Pay-per-call · enable to scan' },
      };

  const topics = [
    {
      id: 'qwen4-35b-moe',
      rank: 1,
      title: isZh ? 'Qwen4开源35B模型：每次激活3B' : 'Qwen4 Open-Weight 35B MoE: Only 3B Active Params',
      badge: { label: isZh ? '收藏+热点双命中' : 'Dual Hit', tone: 'orange' },
      dateTag: isZh ? '12h 新片' : '12h Fresh',
      category: isZh ? 'AI模型与开源' : 'Open Models',
      views: 3461000,
      likes: 20000,
      creators: 25,
      platforms: ['x', 'yt', 'tt', 'rd'],
      heatScore: 3732.3,
      velocityPerHour: 41000,
      rising: true,
      videoFit: true,
      sponsorReady: true,
      freshWindow: '12h',
      formats: isZh ? ['小号二创', '大号长文', '视频'] : ['Short Post', 'Long Article', 'Video'],
      whyWorth: isZh
        ? '多平台双命中，25 人 65 帖跟进，346.1万阅 / 1.97万藏。最快那帖每小时涨 4.1万阅读，16GB MacBook 即可跑满速，实测与对比天然自带高转发。'
        : 'Cross-platform breakout with 25 creators (65 posts), 3.46M views and 19.7K saves. Fastest post adds +41K/h; runs locally on 16GB laptops—ideal for hands-on benchmarks.',
      openingExample: isZh
        ? '开源的 Qwen4-35B-A3B 仅用约 1/3 体量，就追平甚至反超上一代旗舰模型，而且 16GB 笔记本直接能跑。'
        : 'Qwen4-35B-A3B activates just 3B params yet matches flagship coding scores—and runs locally on a 16GB laptop.',
      posts: [
        {
          author: '@jasontitus',
          views: 322000,
          likes: 2485,
          vph: 2948,
          sourceBadge: isZh ? '精选收藏' : 'Curated',
          excerpt:
            'Qwen 4 is looped! 22.8 MB adapter over frozen Qwen4-35B-A3B (T=3): LiveCodeBench v6: 48.3% -> 66.7% (+18.3 pp) · AIME 2024: 86.7% -> 93.3%',
          url: 'https://www.youtube.com/results?search_query=Qwen4+35B+A3B',
        },
        {
          author: '@Alibaba_Qwen',
          views: 1809000,
          likes: 5355,
          vph: 41000,
          sourceBadge: 'Official',
          excerpt: isZh
            ? 'Qwen4-35B-A3B 开源：35B 总参数、每次大约激活 3B，官方给了权重，当天就能在 llama.cpp、vLLM、SGLang 上跑。'
            : 'Qwen4-35B-A3B open-sourced: 35B total, 3B active per token, day-0 support in llama.cpp, vLLM, and SGLang.',
          url: 'https://www.reddit.com/r/LocalLLaMA/',
        },
        {
          author: '@Lonely_MH',
          views: 249000,
          likes: 2489,
          vph: 5966,
          sourceBadge: isZh ? '高赞实测' : 'Hands-on',
          excerpt: isZh
            ? '现在只要是 Mac 用户基本都能跑本地 35B！16G 内存就能发挥 Qwen4 35B 的性能，实测吐字速度超过阅读速度。'
            : '16GB MacBooks can run Qwen4 35B quantized faster than reading speed using llama.cpp lazy loading.',
          url: 'https://www.tiktok.com/search?q=qwen+35b+macbook',
        },
      ],
      angles: isZh
        ? [
            { type: '实测', text: '测试 16GB 内存电脑跑 IQ2/Q4 量化版，记录 llama.cpp 开启懒加载后的生成速度。' },
            { type: '对比', text: '对比挂载 22.8 MB 循环适配器前后的单字延迟、吞吐量与代码准确率。' },
            { type: '教程', text: '演示用 Ollama 或 LM Studio 导入 GGUF 权重，完成本地多模态识图部署。' },
          ]
        : [
            { type: 'Hands-on', text: 'Benchmark IQ2/Q4 quants on 16GB RAM with llama.cpp lazy loading enabled.' },
            { type: 'Comparison', text: 'Compare TTFT, tok/s, and LiveCodeBench accuracy before/after the 22.8MB looped adapter.' },
            { type: 'Tutorial', text: 'Import GGUF weights into Ollama / LM Studio for private local coding.' },
          ],
      commentStats: { total: 84, posts: 3, sampled: 24 },
      comments: isZh
        ? [
            { question: '挂载循环适配器后，单字延迟、吞吐量和运行负载会增加多少？', meta: '4 人问 · 4 条回复' },
            { question: '16GB MacBook Air 跑 Q4 量化会不会触发 Swap 掉速？', meta: '7 人问 · 11 条回复' },
            { question: '和 Claude / Gemini 写复杂多文件重构时差距到底在哪？', meta: '5 人问 · 8 条回复' },
          ]
        : [
            { question: 'How much latency and memory overhead does the looped adapter add?', meta: '4 asked · 4 replies' },
            { question: 'Does Q4 quant swap on a 16GB MacBook Air during long contexts?', meta: '7 asked · 11 replies' },
            { question: 'Where does it still trail frontier models on multi-file refactors?', meta: '5 asked · 8 replies' },
          ],
      covers: [
        {
          title: 'Qwen4 35B Is INSANE - Local Benchmark',
          views: 170000,
          likeRate: '1.69%',
          commentRate: '0.30%',
          url: 'https://www.youtube.com/results?search_query=Qwen4+35B',
          thumb: makeCoverSvg({
            title: 'Qwen4-35B',
            tag: 'LOCAL 3B',
            accent: '#c74e24',
            bg1: '#1d1917',
            bg2: '#35261e',
            badgeText: '17万 播放 · 12:18',
          }),
        },
        {
          title: 'Qwen 4 35B vs Frontier: Free Local AI',
          views: 138000,
          likeRate: '0.97%',
          commentRate: '0.17%',
          url: 'https://www.youtube.com/results?search_query=Qwen4+35B+vs+Claude',
          thumb: makeCoverSvg({
            title: 'FREE vs $20',
            tag: 'VERSUS',
            accent: '#15803d',
            bg1: '#13211a',
            bg2: '#22382b',
            badgeText: '13.8万 播放 · 09:40',
          }),
        },
        {
          title: 'Qwen4-35B Explained in 12 Minutes',
          views: 50000,
          likeRate: '1.20%',
          commentRate: '0.16%',
          url: 'https://www.youtube.com/results?search_query=Qwen4+35B+explained',
          thumb: makeCoverSvg({
            title: 'MoE 35B->3B',
            tag: 'DEEP DIVE',
            accent: '#2563eb',
            bg1: '#151a27',
            bg2: '#242f47',
            badgeText: '5万 播放 · 12:04',
          }),
        },
      ],
    },
    {
      id: 'local-mcp-zapier',
      rank: 2,
      title: isZh ? '本地 MCP 工作流取代 Zapier：零月费跑通 5 个自动化' : 'Local MCP Workflows Replacing Zapier: 5 Zero-Cost Automations',
      badge: { label: isZh ? '收藏+热点双命中' : 'Dual Hit', tone: 'orange' },
      dateTag: isZh ? '18h 新片' : '18h Fresh',
      category: isZh ? 'AI编程与Agent' : 'Agents & MCP',
      views: 857800,
      likes: 52000,
      creators: 19,
      platforms: ['x', 'yt', 'tt', 'rd'],
      heatScore: 1987.4,
      velocityPerHour: 18400,
      rising: true,
      videoFit: true,
      sponsorReady: true,
      freshWindow: '12h',
      formats: isZh ? ['小号二创', '大号长文', '视频'] : ['Short Post', 'Long Article', 'Video'],
      whyWorth: isZh
        ? 'YouTube 实测视频与 Reddit r/LocalLLaMA 同步爆发，每小时净增 1.84万播放。观众对 SaaS 订阅通胀极度敏感，晒出账单前后对比即可直接拉爆互动。'
        : 'Simultaneous breakout on YouTube demos and r/LocalLLaMA (+18.4K/h). Audience fatigue over SaaS subscription bills makes before/after cost comparisons an instant share magnet.',
      openingExample: isZh
        ? '上个月我的自动化 SaaS 账单又扣了 580 块，今天我用开源 MCP 在本地重写了全部 5 条工作流。'
        : 'My automation SaaS bill hit $79 again—so I rebuilt all 5 daily workflows locally with MCP for $0.',
      posts: [
        {
          author: '@alex_builds_ai',
          views: 214000,
          likes: 16200,
          vph: 11200,
          sourceBadge: 'YouTube',
          excerpt: isZh
            ? '把 $79/月 Zapier 全换成开源本地 MCP，实测一周账单归零，附带定时保活与 OAuth 凭证隔离方案。'
            : 'Replaced $79/mo Zapier with local MCP servers for 7 days—zero bill, plus sleep-safe cron and OAuth isolation.',
          url: 'https://www.youtube.com/results?search_query=local+mcp+replace+zapier',
        },
        {
          author: 'u/agentic_ops',
          views: 89000,
          likes: 4800,
          vph: 4100,
          sourceBadge: 'Reddit',
          excerpt: isZh
            ? '整理了 5 个最稳的本地 MCP 自动化模板：社媒早报、PR 汇总、发票归档、会议纪要与竞品监控。'
            : '5 battle-tested local MCP automations: morning social brief, PR digest, invoice filing, notes, and competitor watch.',
          url: 'https://www.reddit.com/r/LocalLLaMA/',
        },
      ],
      angles: isZh
        ? [
            { type: '实测', text: '3 条真实日常工作流迁到 MCP 后的耗时与月费前后对比表。' },
            { type: '对比', text: 'MCP vs Zapier vs n8n：普通创作者到底该选哪个？' },
            { type: '教程', text: '10 分钟保姆级配置：给 Bot 接上免费社媒数据源自动发早报。' },
          ]
        : [
            { type: 'Hands-on', text: 'Before/after time & cost table for 3 daily workflows migrated to MCP.' },
            { type: 'Comparison', text: 'Local MCP vs Zapier vs n8n: honest stability matrix.' },
            { type: 'Tutorial', text: '10-minute setup for an automated morning radar brief in your Bot.' },
          ],
      commentStats: { total: 62, posts: 2, sampled: 18 },
      comments: isZh
        ? [
            { question: '电脑合盖休眠后本地 MCP 定时任务会不会断？', meta: '9 人问 · 6 条回复' },
            { question: 'API Key 和 OAuth 凭证放本地会不会泄露给模型？', meta: '6 人问 · 5 条回复' },
          ]
        : [
            { question: 'Do local MCP schedules break when the laptop sleeps?', meta: '9 asked · 6 replies' },
            { question: 'How are OAuth tokens kept out of LLM context?', meta: '6 asked · 5 replies' },
          ],
      covers: [
        {
          title: '$79/mo -> $0 Local MCP Stack',
          views: 214000,
          likeRate: '2.10%',
          commentRate: '0.41%',
          url: 'https://www.youtube.com/results?search_query=local+mcp+workflow',
          thumb: makeCoverSvg({
            title: '$79 -> $0 MCP',
            tag: 'YOUTUBE',
            accent: '#b55427',
            bg1: '#231a15',
            bg2: '#3f281d',
            badgeText: '21.4万 播放 · 11:42',
          }),
        },
        {
          title: 'MCP vs n8n Honest Stability Test',
          views: 96000,
          likeRate: '1.52%',
          commentRate: '0.28%',
          url: 'https://www.youtube.com/results?search_query=mcp+vs+n8n',
          thumb: makeCoverSvg({
            title: 'MCP vs n8n',
            tag: 'BENCHMARK',
            accent: '#15803d',
            bg1: '#14221b',
            bg2: '#20382b',
            badgeText: '9.6万 播放 · 08:25',
          }),
        },
      ],
    },
    {
      id: 'parallel-agents-tax',
      rank: 3,
      title: isZh ? '多 Agent 并行写代码真的更快吗？实测 10 个 PR 账单' : 'Are Parallel Coding Agents Faster? 10 Real PRs & Token Bill',
      badge: { label: isZh ? '争议爆帖' : 'Hot Debate', tone: 'blue' },
      dateTag: isZh ? '20h 新片' : '20h Fresh',
      category: isZh ? 'AI编程与Agent' : 'Coding Agents',
      views: 359900,
      likes: 14000,
      creators: 14,
      platforms: ['x', 'yt', 'rd'],
      heatScore: 1763.2,
      velocityPerHour: 13600,
      rising: true,
      videoFit: true,
      sponsorReady: true,
      freshWindow: '48h',
      formats: isZh ? ['大号长文', '视频'] : ['Long Article', 'Video'],
      whyWorth: isZh
        ? '大家看腻了多 Agent 玩具 Demo，晒出 Git 合并冲突和真实 Token 账单的内容互动率高出均值 2.8 倍，正反方评论极易发酵。'
        : 'Builders are tired of toy demos—real git merge conflict logs and token bills drive 2.8x higher comment engagement.',
      openingExample: isZh
        ? '都说同时开 4 个 Agent 效率翻 5 倍，我拿真实仓库跑完 10 个 PR，结果第 4 个就因为改同一个文件翻车了。'
        : 'Everyone claims 5x speed with parallel agents—by PR #4, my merge conflict log told a very different story.',
      posts: [
        {
          author: '@dev_bench',
          views: 188000,
          likes: 14100,
          vph: 8900,
          sourceBadge: 'YouTube',
          excerpt: isZh
            ? '对比单 Agent 顺序执行 vs 3 Worktree 并行执行：加了测试门禁后返工率从 40% 降到 8%。'
            : 'Single agent vs 3 parallel git worktrees: adding a deterministic test gate cut rework from 40% to 8%.',
          url: 'https://www.youtube.com/results?search_query=parallel+coding+agents',
        },
      ],
      angles: isZh
        ? [
            { type: '实测', text: '单 Agent vs 3 Worktree 并行：同一需求耗时与费用对决。' },
            { type: '对比', text: '什么时候该单跑、什么时候该开并行 Worktree？' },
            { type: '教程', text: '防止 Agent 互相覆盖代码的 4 步隔离配置。' },
          ]
        : [
            { type: 'Hands-on', text: 'Single agent vs 3 parallel worktrees on the same spec.' },
            { type: 'Comparison', text: 'When parallelism wins vs when it slows you down.' },
            { type: 'Tutorial', text: '4-step git worktree guardrail for zero-collision runs.' },
          ],
      commentStats: { total: 51, posts: 2, sampled: 15 },
      comments: isZh
        ? [
            { question: '多 Agent 并行时怎么避免同时改 lockfile 和数据库迁移？', meta: '8 人问 · 9 条回复' },
            { question: '10 个 PR 总共烧了多少美金？', meta: '12 人问 · 5 条回复' },
          ]
        : [
            { question: 'How do you stop agents from colliding on lockfiles?', meta: '8 asked · 9 replies' },
            { question: 'What was the exact API cost for all 10 PRs?', meta: '12 asked · 5 replies' },
          ],
      covers: [
        {
          title: '4 Agents vs 1 Repo: Real Bill',
          views: 188000,
          likeRate: '1.88%',
          commentRate: '0.35%',
          url: 'https://www.youtube.com/results?search_query=parallel+coding+agents',
          thumb: makeCoverSvg({
            title: '4x Agent Tax',
            tag: 'YOUTUBE',
            accent: '#b45309',
            bg1: '#1e1915',
            bg2: '#35291d',
            badgeText: '18.8万 播放 · 14:15',
          }),
        },
      ],
    },
    {
      id: 'offline-voice-180ms',
      rank: 4,
      title: isZh ? '开源实时语音跑在 MacBook：断网延迟跌破 180ms' : 'Open Realtime Voice on MacBook: Sub-180ms Offline Latency',
      badge: { label: isZh ? '短视频爆点' : 'Short Hit', tone: 'blue' },
      dateTag: isZh ? '6h 极速新片' : '6h Fresh',
      category: isZh ? 'AI语音与多模态' : 'Voice & Audio',
      views: 953000,
      likes: 31200,
      creators: 15,
      platforms: ['yt', 'tt', 'rd'],
      heatScore: 1747.0,
      velocityPerHour: 15200,
      rising: true,
      videoFit: true,
      sponsorReady: false,
      freshWindow: '12h',
      formats: isZh ? ['视频', '小号二创'] : ['Video', 'Short Post'],
      whyWorth: isZh
        ? 'TikTok 端「开飞行模式和本地 AI 吵架」演示完播率极高，6 小时增速飙至 +15.2k/h，现场录屏 1 小时即可出片。'
        : 'Airplane-mode local voice demos are surging on TikTok (+15.2K/h in 6h) with high completion rates.',
      openingExample: isZh
        ? '把 Wi-Fi 直接关掉，看看 16GB 笔记本能不能跑出 180ms 真人级打断对话。'
        : 'Turn Wi-Fi off and test if a 16GB laptop can handle sub-180ms natural voice interruptions.',
      posts: [
        {
          author: '@mac_ai_daily',
          views: 298000,
          likes: 19800,
          vph: 10400,
          sourceBadge: 'TikTok',
          excerpt: isZh
            ? '开飞行模式和本地语音模型实时打断对话，响应比 Siri 快一倍，全程不花一分钱 API 费。'
            : 'Arguing with a local voice model in airplane mode—faster than Siri with $0 API cost.',
          url: 'https://www.tiktok.com/search?q=local+voice+ai+macbook',
        },
      ],
      angles: isZh
        ? [
            { type: '实测', text: '拔掉网线实测 16GB MacBook 中文打断对话流畅度。' },
            { type: '对比', text: '本地开源语音 vs 付费实时 API 盲听对比。' },
            { type: '教程', text: '3 条命令在 Mac 上装好私有离线语音助手。' },
          ]
        : [
            { type: 'Hands-on', text: 'Airplane-mode stress test on a 16GB MacBook Air.' },
            { type: 'Comparison', text: 'Blind listening test: local open voice vs paid realtime API.' },
            { type: 'Tutorial', text: '3-command private voice assistant setup on Apple Silicon.' },
          ],
      commentStats: { total: 44, posts: 2, sampled: 12 },
      comments: isZh
        ? [
            { question: '8GB 或 16GB 内存的 MacBook Air 会不会爆内存？', meta: '11 人问 · 7 条回复' },
            { question: '支持中英混杂口音和实时打断吗？', meta: '6 人问 · 4 条回复' },
          ]
        : [
            { question: 'Will this OOM on 16GB Apple Silicon?', meta: '11 asked · 7 replies' },
            { question: 'How well does barge-in interruption work?', meta: '6 asked · 4 replies' },
          ],
      covers: [
        {
          title: 'Offline 180ms Voice AI Demo',
          views: 298000,
          likeRate: '3.10%',
          commentRate: '0.52%',
          url: 'https://www.tiktok.com/search?q=local+voice+ai',
          thumb: makeCoverSvg({
            title: 'Offline 180ms',
            tag: 'TIKTOK',
            accent: '#15803d',
            bg1: '#142019',
            bg2: '#20382b',
            badgeText: '29.8万 播放 · 00:54',
          }),
        },
      ],
    },
    {
      id: 'markdown-memory-rag',
      rank: 5,
      title: isZh ? '顶级 Agent 都在放弃向量库，回归纯 Markdown 记忆？' : 'Why Top Agents Are Dropping Vector DBs for Plain Markdown Memory',
      badge: { label: isZh ? '收藏加权' : 'High Saves', tone: 'amber' },
      dateTag: isZh ? '24h 新片' : '24h Fresh',
      category: isZh ? 'AI工作流与实操' : 'Workflow & Memory',
      views: 1065000,
      likes: 16040,
      creators: 20,
      platforms: ['x', 'yt', 'rd'],
      heatScore: 1021.5,
      velocityPerHour: 6400,
      rising: true,
      videoFit: false,
      sponsorReady: true,
      freshWindow: '48h',
      formats: isZh ? ['大号长文', '小号二创'] : ['Long Article', 'Short Post'],
      whyWorth: isZh
        ? '极高的收藏/点赞比，开发者与知识管理人群对「可读、可 Git 追踪的 SOUL.md / MEMORY.md」共鸣极强，适合大号深度长文。'
        : 'Massive save ratio among builders who prefer git-diffable `SOUL.md` / `MEMORY.md` over opaque vector pipelines.',
      openingExample: isZh
        ? '折腾了半年 RAG 切片和向量检索，最后让 Agent 变聪明的方法竟然是 3 个纯 Markdown 文件。'
        : 'After 6 months tuning RAG chunks, 3 plain Markdown files beat our entire vector pipeline.',
      posts: [
        {
          author: 'u/plain_text_ftw',
          views: 94000,
          likes: 11200,
          vph: 3900,
          sourceBadge: 'Reddit',
          excerpt: isZh
            ? '删掉向量库改用 SOUL.md + USER.md + 每日日志后，Agent 记忆准确率反升且完全可人工纠偏。'
            : 'Deleting our vector DB for SOUL.md + USER.md + daily notes improved recall and made debugging trivial.',
          url: 'https://www.reddit.com/r/LocalLLaMA/',
        },
      ],
      angles: isZh
        ? [
            { type: '实测', text: '拆解 4 文件记忆架构：为什么比向量检索更好调教。' },
            { type: '对比', text: 'Markdown 记忆 vs 向量库：10 万字以内的个人 Bot 怎么选？' },
            { type: '教程', text: '可直接抄作业的 60 行 MEMORY.md 模板。' },
          ]
        : [
            { type: 'Hands-on', text: 'Inside a 4-file Markdown memory architecture.' },
            { type: 'Comparison', text: 'Plain Markdown vs Vector DB: the 100k-word threshold.' },
            { type: 'Tutorial', text: 'Copy-paste 60-line MEMORY.md template.' },
          ],
      commentStats: { total: 39, posts: 1, sampled: 12 },
      comments: isZh
        ? [
            { question: 'Markdown 越写越长超过上下文窗口怎么定期压缩？', meta: '7 人问 · 8 条回复' },
            { question: '多台设备之间怎么同步 Bot 的记忆文件？', meta: '4 人问 · 3 条回复' },
          ]
        : [
            { question: 'How do you compact Markdown memory over time?', meta: '7 asked · 8 replies' },
            { question: 'How do you sync Bot memory across machines?', meta: '4 asked · 3 replies' },
          ],
      covers: [
        {
          title: 'MEMORY.md > Vector DB',
          views: 68000,
          likeRate: '2.45%',
          commentRate: '0.29%',
          url: 'https://www.youtube.com/results?search_query=markdown+memory+ai+agent',
          thumb: makeCoverSvg({
            title: 'MEMORY.md > RAG',
            tag: 'ARCHITECTURE',
            accent: '#2563eb',
            bg1: '#151926',
            bg2: '#232c45',
            badgeText: '6.8万 播放 · 10:12',
          }),
        },
      ],
    },
    {
      id: 'browser-agent-scorecard',
      rank: 6,
      title: isZh ? '浏览器 Agent 接管日常填表比价：真实成功率仅 62%？' : 'Browser Agents on 20 Real Errands: Only 62% Success Rate?',
      badge: { label: isZh ? '商单借势' : 'Sponsor Fit', tone: 'blue' },
      dateTag: isZh ? '30h 新片' : '30h Fresh',
      category: isZh ? 'AI产品与评测' : 'Product Review',
      views: 723000,
      likes: 27770,
      creators: 9,
      platforms: ['x', 'yt', 'rd'],
      heatScore: 831.0,
      velocityPerHour: 7900,
      rising: true,
      videoFit: true,
      sponsorReady: true,
      freshWindow: '48h',
      formats: isZh ? ['视频', '大号长文'] : ['Video', 'Long Article'],
      whyWorth: isZh
        ? '20 个真实生活办公任务跑分极具可读性与收藏价值，反差结论易引发讨论，且天然适合效率工具与云浏览器商单植入。'
        : 'A 20-task real-world scorecard delivers counter-intuitive takeaways and natural sponsor placement.',
      openingExample: isZh
        ? '吹上天的浏览器 Agent，真让它帮我做周报和比价，20 件事里翻车了 8 件。'
        : 'I gave browser agents 20 real office errands—8 failed on the final click.',
      posts: [
        {
          author: '@ai_workflow_lab',
          views: 132000,
          likes: 9400,
          vph: 5300,
          sourceBadge: 'YouTube',
          excerpt: isZh
            ? '实测 3 款主流浏览器 Agent 跑 20 个真实办公任务：在登录态和动态弹窗上最容易卡死。'
            : 'Tested 3 browser agents on 20 real web errands—auth walls and dynamic modals remain the main bottleneck.',
          url: 'https://www.youtube.com/results?search_query=browser+agent+test',
        },
      ],
      angles: isZh
        ? [
            { type: '实测', text: '20 个高频办公网页任务跑分榜：哪些能放手、哪些必须人工接管。' },
            { type: '对比', text: 'DOM 操控派 vs 纯视觉点击派：速度和费用差 4 倍。' },
            { type: '教程', text: '只留一个人工确认断点，把成功率拉到 95%。' },
          ]
        : [
            { type: 'Hands-on', text: '20 real web tasks graded: reliable vs fragile.' },
            { type: 'Comparison', text: 'DOM-first vs vision-click agents: 4x speed & cost gap.' },
            { type: 'Tutorial', text: 'One human auth checkpoint raises completion to 95%.' },
          ],
      commentStats: { total: 33, posts: 1, sampled: 10 },
      comments: isZh
        ? [{ question: '把账号 Cookie 交给浏览器 Agent 怎么隔离安全？', meta: '6 人问 · 5 条回复' }]
        : [{ question: 'How do you isolate cookies and credentials safely?', meta: '6 asked · 5 replies' }],
      covers: [
        {
          title: '20 Real Browser Agent Tasks',
          views: 132000,
          likeRate: '1.74%',
          commentRate: '0.26%',
          url: 'https://www.youtube.com/results?search_query=browser+agent+test',
          thumb: makeCoverSvg({
            title: 'Only 62% Works?',
            tag: 'SCORECARD',
            accent: '#b91c1c',
            bg1: '#231616',
            bg2: '#3b2121',
            badgeText: '13.2万 播放 · 12:08',
          }),
        },
      ],
    },
    {
      id: 'ssd-kv-cache',
      rank: 7,
      title: isZh ? 'MFlashKV 开源：用 SSD 做大模型 KV 缓存提速 3 倍' : 'MFlashKV Open-Sourced: 3x Faster Long-Context with SSD KV Cache',
      badge: { label: isZh ? '收藏+热点双命中' : 'Dual Hit', tone: 'orange' },
      dateTag: isZh ? '36h 新片' : '36h Fresh',
      category: isZh ? 'AI模型与开源' : 'Systems & Infra',
      views: 923000,
      likes: 4289,
      creators: 7,
      platforms: ['x', 'rd'],
      heatScore: 698.0,
      velocityPerHour: 4200,
      rising: false,
      videoFit: false,
      sponsorReady: false,
      freshWindow: '48h',
      formats: isZh ? ['小号二创', '大号长文'] : ['Short Post', 'Long Article'],
      whyWorth: isZh
        ? '硬件党与本地推理玩家非常关注显存省钱方案，SSD 卸载 KV Cache 击中「想跑 128K 长上下文但买不起大显存」的痛点。'
        : 'Local LLM builders love VRAM-saving tricks—offloading KV cache to NVMe hits a core hardware pain point.',
      openingExample: isZh
        ? '显存不够跑长上下文？这个新开源项目直接把 KV 缓存卸到 NVMe SSD 上，吞吐还涨了 3 倍。'
        : 'Out of VRAM on 128K contexts? This new open-source engine offloads KV cache to NVMe SSDs cleanly.',
      posts: [
        {
          author: 'u/kv_cache_lab',
          views: 92000,
          likes: 4289,
          vph: 4200,
          sourceBadge: 'Reddit',
          excerpt: isZh
            ? '在单张 24GB 显卡上跑 128K 上下文并发，SSD KV 缓存方案延迟仅增加 9%。'
            : 'Running 128K concurrent contexts on a single 24GB GPU with only 9% latency overhead via NVMe KV cache.',
          url: 'https://www.reddit.com/r/LocalLLaMA/',
        },
      ],
      angles: isZh
        ? [
            { type: '实测', text: '单卡 24GB 跑 128K 上下文实测对比：开不开 SSD 缓存差多少？' },
            { type: '教程', text: '5 分钟接入 vLLM / llama.cpp 测试 SSD 缓存。' },
          ]
        : [
            { type: 'Hands-on', text: '128K context benchmark on a single 24GB GPU.' },
            { type: 'Tutorial', text: '5-minute setup with vLLM / llama.cpp.' },
          ],
      commentStats: { total: 27, posts: 1, sampled: 8 },
      comments: isZh
        ? [{ question: '频繁读写 KV 缓存会不会把消费级 SSD 写废？', meta: '9 人问 · 6 条回复' }]
        : [{ question: 'Will frequent KV writes wear out consumer NVMe drives?', meta: '9 asked · 6 replies' }],
      covers: [],
    },
    {
      id: 'indie-48h-launch',
      rank: 8,
      title: isZh ? '独立开发者 AI 微工具冷启动：前 48 小时零广告获客复盘' : 'Weekend AI Micro-Tool: First 48h Zero-Ad Launch Breakdown',
      badge: { label: isZh ? '商单可借势' : 'Sponsor Fit', tone: 'amber' },
      dateTag: isZh ? '40h 新片' : '40h Fresh',
      category: isZh ? '出海与增长' : 'Indie Growth',
      views: 194300,
      likes: 2900,
      creators: 8,
      platforms: ['x', 'yt', 'tt', 'rd'],
      heatScore: 615.0,
      velocityPerHour: 3100,
      rising: false,
      videoFit: true,
      sponsorReady: true,
      freshWindow: '48h',
      formats: isZh ? ['小号二创', '大号长文', '视频'] : ['Short Post', 'Long Article', 'Video'],
      whyWorth: isZh
        ? '「写出来容易、卖出去难」是独立开发者最大痛点，前 48 小时 Reddit + TikTok 零广告获客复盘极易引发转发。'
        : 'Indie builders struggle with distribution more than code—a concrete 48h organic playbook gets heavy saves.',
      openingExample: isZh
        ? '同样发 Reddit，为什么你的推广帖秒被删，别人的 48 小时导流 3000 人？'
        : 'Why most Reddit launch posts get removed while a 3-paragraph story brings 3,000 visitors in 48h.',
      posts: [
        {
          author: 'u/ship_fast_solo',
          views: 79000,
          likes: 2900,
          vph: 2300,
          sourceBadge: 'Reddit',
          excerpt: isZh
            ? '周末写的 AI 微工具 48 小时拿到 300 付费意向：全靠 3 条真实问题贴 + 30 秒动图演示。'
            : '300 waitlist signups in 48h with $0 ads using 3 problem-first Reddit posts and a 30s GIF demo.',
          url: 'https://www.reddit.com/r/SideProject/',
        },
      ],
      angles: isZh
        ? [
            { type: '实测', text: '拆解 3 条零广告爆帖的标题公式与发布时间表。' },
            { type: '教程', text: '独立开发者发 Reddit 防删号 5 条红线清单。' },
          ]
        : [
            { type: 'Hands-on', text: 'Anatomy of 3 organic launch posts that converted.' },
            { type: 'Tutorial', text: '5 anti-ban framing rules for sharing on Reddit.' },
          ],
      commentStats: { total: 22, posts: 1, sampled: 7 },
      comments: isZh
        ? [{ question: '新注册账号 Karma 不够发不了帖怎么破？', meta: '5 人问 · 4 条回复' }]
        : [{ question: 'How do you post when your Reddit account has low karma?', meta: '5 asked · 4 replies' }],
      covers: [],
    },
  ];

  return {
    mode: 'sample',
    scannedAt: new Date().toISOString(),
    platformStats,
    topics,
  };
}
