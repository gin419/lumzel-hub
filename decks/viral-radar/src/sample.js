// Built-in Sample Radar dataset (bilingual en & zh-CN) with offline-safe SVG cover thumbnails.

function makeCoverDataUri({ label, badge, accent, bg1, bg2, metric }) {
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
    <circle cx="275" cy="36" r="68" fill="${accent}" opacity="0.22"/>
    <circle cx="44" cy="160" r="54" fill="${accent}" opacity="0.14"/>
    <rect x="16" y="16" width="84" height="22" rx="6" fill="${accent}"/>
    <text x="58" y="31" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="11" font-weight="700" fill="#fbf8f3">${escXml(badge)}</text>
    <text x="16" y="88" font-family="system-ui,-apple-system,sans-serif" font-size="20" font-weight="800" fill="#f7f2ea">${escXml(label)}</text>
    <rect x="16" y="138" width="126" height="24" rx="6" fill="rgba(255,255,255,0.12)"/>
    <text x="26" y="154" font-family="ui-monospace,monospace" font-size="11.5" font-weight="700" fill="#f7f2ea">${escXml(metric)}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const PLATFORM_DEFS = [
  { id: 'yt', code: 'Y', nameEn: 'YouTube', nameZh: 'YouTube', tier: 'free', defaultEnabled: true },
  { id: 'tt', code: 'T', nameEn: 'TikTok', nameZh: 'TikTok', tier: 'free', defaultEnabled: true },
  { id: 'rd', code: 'R', nameEn: 'Reddit', nameZh: 'Reddit', tier: 'free', defaultEnabled: true },
  { id: 'x', code: 'X', nameEn: 'X / Twitter', nameZh: 'X (按次)', tier: 'paid', defaultEnabled: false },
  { id: 'dy', code: 'D', nameEn: 'Douyin', nameZh: '抖音 (按次)', tier: 'paid', defaultEnabled: false },
  { id: 'xhs', code: 'S', nameEn: 'Xiaohongshu', nameZh: '小红书', tier: 'optional', defaultEnabled: false },
];

export function getSampleProfile(locale) {
  if (locale === 'zh-CN') {
    return {
      niche: 'AI 工具实测、Agent、开源项目',
      benchmarks: '@karpathy, @mattshumer_, Fireship',
      quotaShort: 3,
      quotaLong: 1,
      quotaVideo: 1,
    };
  }
  return {
    niche: 'AI tools hands-on, Agents, open source',
    benchmarks: '@karpathy, @mattshumer_, Fireship',
    quotaShort: 3,
    quotaLong: 1,
    quotaVideo: 1,
  };
}

export function getSampleRadar(locale) {
  const isZh = locale === 'zh-CN';

  const topics = [
    {
      id: 'topic-local-mcp-agent',
      rank: 1,
      title: isZh
        ? '本地 MCP 工作流取代 Zapier：零月费跑通 5 个日常自动化'
        : 'Local MCP Workflows Replacing Zapier: 5 Zero-Cost Daily Automations',
      tags: isZh
        ? [
            { label: '增速暴涨', tone: 'hot' },
            { label: '多平台双命中', tone: 'cross' },
            { label: '12h 新片', tone: 'fresh' },
          ]
        : [
            { label: 'Velocity Surge', tone: 'hot' },
            { label: 'Cross-Platform Hit', tone: 'cross' },
            { label: '12h Fresh', tone: 'fresh' },
          ],
      views: 428000,
      likes: 31400,
      creators: 19,
      platforms: ['yt', 'rd', 'tt', 'x'],
      heatScore: 96,
      velocityPerHour: 18400,
      velocityMultiplier: 4.2,
      rising: true,
      videoFit: true,
      sponsorReady: true,
      whyWorth: isZh
        ? 'T0 → T1 两小时复扫播放增速达 4.2x（+18.4k/h），YouTube 实测视频与 Reddit r/LocalLLaMA 热帖同步引爆。评论区普遍痛点是「Zapier / Make 账单越来越贵、配置复杂」，用开源 MCP + 本地 Agent 10 分钟复现极具传播力与商单延展性。'
        : 'T0 -> T1 rescan shows 4.2x acceleration (+18.4k views/hr) with simultaneous spikes on YouTube hands-on demos and r/LocalLLaMA. Commenters repeatedly complain about rising Zapier/Make bills—showing a 10-minute local MCP replacement hits an immediate nerve.',
      whyBullets: isZh
        ? ['+18.4k/h 真实增速', 'YouTube + Reddit + TikTok 三端共振', '低门槛可复现 Demo']
        : ['+18.4k/h real velocity', 'YouTube + Reddit + TikTok resonance', 'Reproducible 10-min demo'],
      posts: [
        {
          platform: 'yt',
          title: isZh ? '我把 $79/月 Zapier 全换成开源本地 MCP，实测一周账单归零' : 'I Replaced My $79/mo Zapier Stack with Local MCP Servers (7-Day Test)',
          author: 'Alex Builds AI',
          viewsText: '214K',
          likesText: '16.2K',
          velocityText: '+11.2k/h',
          url: 'https://www.youtube.com/results?search_query=local+mcp+workflow+replace+zapier',
        },
        {
          platform: 'rd',
          title: isZh ? 'r/LocalLLaMA：整理了 5 个最稳的本地 MCP 自动化模板（附 YAML）' : 'r/LocalLLaMA: 5 rock-solid local MCP automations I actually use every day',
          author: 'u/agentic_ops',
          viewsText: '89K',
          likesText: '4.8K',
          velocityText: '+4.1k/h',
          url: 'https://www.reddit.com/r/LocalLLaMA/',
        },
        {
          platform: 'tt',
          title: isZh ? '60 秒看懂为什么 2026 年开发者都在退订自动化 SaaS' : 'Why devs are canceling automation SaaS in 60 seconds',
          author: '@devshortlab',
          viewsText: '125K',
          likesText: '10.4K',
          velocityText: '+3.1k/h',
          url: 'https://www.tiktok.com/search?q=mcp+workflow+automation',
        },
      ],
      angles: isZh
        ? [
            {
              type: '实测',
              title: '拆解 3 条真实工作流：耗时与费用前后对比表',
              hook: '「上个月我的自动化账单又扣了 580 块，今天我用开源 MCP 在本地重写了全部流程……」',
            },
            {
              type: '对比',
              title: 'MCP vs Zapier vs n8n：普通创作者到底该选哪个？',
              hook: '「别盲目跟风迁 MCP！跑完这 3 组稳定性压测，我把适用边界画成一张表。」',
            },
            {
              type: '教程',
              title: '10 分钟保姆级配置：给 Bot 接上社媒+飞书自动日报',
              hook: '「不写一行胶水代码，只复制这 2 段配置，每天早上 9 点自动收到爆款简报。」',
            },
          ]
        : [
            {
              type: 'Hands-on',
              title: '3 Real Workflows Rebuilt: Time & Cost Before/After',
              hook: '"My automation SaaS bill hit $79 again—so I rebuilt all 3 workflows locally with MCP..."',
            },
            {
              type: 'Comparison',
              title: 'Local MCP vs Zapier vs n8n: Honest Stability Matrix',
              hook: '"Don\'t blindly migrate everything to MCP. After 7 days of stress testing, here is the real cutoff."',
            },
            {
              type: 'Tutorial',
              title: '10-Minute Setup: Daily Automated Research Digest',
              hook: '"Zero glue code—paste two config blocks and your local Bot sends a morning radar brief."',
            },
          ],
      comments: isZh
        ? [
            { question: '电脑合盖休眠后本地 MCP 定时任务会不会断？怎么保活？', source: 'YouTube 高赞 #1' },
            { question: 'API Key 和 OAuth 凭证放本地配置文件安不安全？会不会泄露给模型？', source: 'Reddit r/LocalLLaMA' },
            { question: '非程序员不会配 Node / Docker，有没有一键安装包？', source: 'TikTok 评论区' },
          ]
        : [
            { question: 'Do local MCP cron jobs break when my laptop sleeps?', source: 'YouTube Top #1' },
            { question: 'How do you keep OAuth tokens and API keys out of LLM prompts?', source: 'r/LocalLLaMA' },
            { question: 'Is there a zero-Docker setup for non-developers?', source: 'TikTok Comments' },
          ],
      covers: [
        {
          platform: 'yt',
          title: isZh ? '$79/月 → $0：本地 MCP 实测' : '$79/mo -> $0 Local MCP',
          viewsText: '214K',
          duration: '11:42',
          url: 'https://www.youtube.com/results?search_query=local+mcp+workflow',
          thumb: makeCoverDataUri({
            label: isZh ? '账单归零实测' : '$79 -> $0 MCP',
            badge: 'YOUTUBE',
            accent: '#c74e24',
            bg1: '#231914',
            bg2: '#3f271d',
            metric: '214K · +11.2k/h',
          }),
        },
        {
          platform: 'tt',
          title: isZh ? '别再交 SaaS 智商税了' : 'Cancel Your SaaS Stack',
          viewsText: '125K',
          duration: '01:08',
          url: 'https://www.tiktok.com/search?q=mcp+automation',
          thumb: makeCoverDataUri({
            label: isZh ? '60秒退订指南' : '60s SaaS Exit',
            badge: 'TIKTOK',
            accent: '#2563eb',
            bg1: '#151923',
            bg2: '#232e42',
            metric: '125K · +3.1k/h',
          }),
        },
        {
          platform: 'yt',
          title: isZh ? 'n8n vs MCP 终极横评' : 'n8n vs MCP Showdown',
          viewsText: '96K',
          duration: '08:25',
          url: 'https://www.youtube.com/results?search_query=n8n+vs+mcp',
          thumb: makeCoverDataUri({
            label: 'MCP vs n8n',
            badge: 'BENCHMARK',
            accent: '#15803d',
            bg1: '#13211a',
            bg2: '#1f362b',
            metric: '96K · +2.9k/h',
          }),
        },
      ],
    },
    {
      id: 'topic-coding-agent-eval',
      rank: 2,
      title: isZh
        ? '多 Agent 并行写代码真的更快吗？实测 10 个真实 PR 的 Token 账单'
        : 'Are Parallel Coding Agents Actually Faster? 10 Real PRs & Token Receipts',
      tags: isZh
        ? [
            { label: '增速暴涨', tone: 'hot' },
            { label: '争议拉满', tone: 'cross' },
            { label: '18h 新片', tone: 'fresh' },
          ]
        : [
            { label: 'Velocity Surge', tone: 'hot' },
            { label: 'High Debate', tone: 'cross' },
            { label: '18h Fresh', tone: 'fresh' },
          ],
      views: 312000,
      likes: 22900,
      creators: 14,
      platforms: ['yt', 'rd', 'x'],
      heatScore: 91,
      velocityPerHour: 13600,
      velocityMultiplier: 3.5,
      rising: true,
      videoFit: true,
      sponsorReady: true,
      whyWorth: isZh
        ? '过去 18 小时内 Reddit r/programming 与 YouTube 技术频道集中讨论「多 Agent 并行冲突率与返工成本」。大家看腻了演示 Demo，真正晒出 Git 合并冲突和真实账单的内容互动率高出均值 2.8 倍。'
        : 'Over the last 18h, r/programming and YouTube dev channels exploded around parallel agent merge conflicts and rework cost. Audiences are fatigued by toy demos—real PR diffs and receipts drive 2.8x higher engagement.',
      whyBullets: isZh
        ? ['+13.6k/h 持续爬坡', '自带正反方高互动争议', '适合云端/IDE 商单植入']
        : ['+13.6k/h climbing fast', 'Built-in comment debate', 'Ideal for dev-tool sponsorships'],
      posts: [
        {
          platform: 'yt',
          title: isZh ? '我同时开 4 个 Agent 写功能，结果修冲突花了 3 小时' : 'I Ran 4 Coding Agents in Parallel — Here Is the Merge Conflict Tax',
          author: 'Theo / Dev Bench',
          viewsText: '188K',
          likesText: '14.1K',
          velocityText: '+8.9k/h',
          url: 'https://www.youtube.com/results?search_query=parallel+coding+agents+benchmark',
        },
        {
          platform: 'rd',
          title: isZh ? 'r/ExperiencedDevs：Worktree 隔离到底能不能解决多 Agent 互相踩文件？' : 'r/ExperiencedDevs: Does git worktree isolation actually solve multi-agent collisions?',
          author: 'u/staff_eng_2026',
          viewsText: '74K',
          likesText: '5.3K',
          velocityText: '+3.2k/h',
          url: 'https://www.reddit.com/r/ExperiencedDevs/',
        },
      ],
      angles: isZh
        ? [
            {
              type: '实测',
              title: '单 Agent vs 3 Worktree 并行：同一需求耗时与费用对决',
              hook: '「都说多开 Agent 效率翻 5 倍，我拿真实项目跑完 10 个 PR，结果第 4 个就翻车了。」',
            },
            {
              type: '对比',
              title: '什么时候该单跑、什么时候该开并行 Worktree？',
              hook: '「并行提速的核心不是开多少窗口，而是任务拆分的 3 条铁律。」',
            },
            {
              type: '教程',
              title: '防止 Agent 互相覆盖代码的 4 步隔离配置',
              hook: '「只要加上这一步测试门禁，并行 Agent 的返工率直接从 40% 掉到 8%。」',
            },
          ]
        : [
            {
              type: 'Hands-on',
              title: 'Single Agent vs 3 Parallel Worktrees: Same Spec, Real Bill',
              hook: '"Everyone claims 5x speed with parallel agents—by PR #4, my token receipt told a different story."',
            },
            {
              type: 'Comparison',
              title: 'When Parallel Agents Win vs When They Slow You Down',
              hook: '"Parallelism only pays off when your ticket boundaries follow 3 strict rules."',
            },
            {
              type: 'Tutorial',
              title: '4-Step Git Worktree Guardrail for Zero-Collision Runs',
              hook: '"Add this one deterministic test gate and rework drops from 40% to 8%."',
            },
          ],
      comments: isZh
        ? [
            { question: '多 Agent 并行时怎么避免同时改 package.json 或数据库迁移文件？', source: 'Reddit r/ExperiencedDevs' },
            { question: '10 个 PR 总共烧了多少钱？比单 Agent 贵多少？', source: 'YouTube 评论区' },
            { question: '小项目只有 1 个人写，有必要上 Worktree 吗？', source: 'YouTube 评论区' },
          ]
        : [
            { question: 'How do you stop parallel agents from colliding on lockfiles or migrations?', source: 'r/ExperiencedDevs' },
            { question: 'What was the exact API cost across all 10 PRs?', source: 'YouTube Comments' },
            { question: 'Is worktree isolation overkill for solo side projects?', source: 'YouTube Comments' },
          ],
      covers: [
        {
          platform: 'yt',
          title: isZh ? '4 个 Agent 并行翻车实录' : '4 Agents vs 1 Repo',
          viewsText: '188K',
          duration: '14:15',
          url: 'https://www.youtube.com/results?search_query=parallel+coding+agents',
          thumb: makeCoverDataUri({
            label: isZh ? '4x 并行真实账单' : '4x Agents Tax',
            badge: 'YOUTUBE',
            accent: '#b45309',
            bg1: '#1e1915',
            bg2: '#35291d',
            metric: '188K · +8.9k/h',
          }),
        },
        {
          platform: 'yt',
          title: isZh ? 'Worktree 隔离提速 3 倍？' : 'Git Worktree + AI',
          viewsText: '82K',
          duration: '09:04',
          url: 'https://www.youtube.com/results?search_query=git+worktree+ai+agents',
          thumb: makeCoverDataUri({
            label: 'Worktree 3x?',
            badge: 'DEEP DIVE',
            accent: '#c74e24',
            bg1: '#1b1613',
            bg2: '#2e221c',
            metric: '82K · +2.6k/h',
          }),
        },
      ],
    },
    {
      id: 'topic-open-voice-clone',
      rank: 3,
      title: isZh
        ? '开源实时语音模型跑在 MacBook M3：延迟跌破 180ms 实测'
        : 'Open-Source Realtime Voice Model on MacBook M3: Sub-180ms Latency Test',
      tags: isZh
        ? [
            { label: '多平台双命中', tone: 'cross' },
            { label: '6h 极速新片', tone: 'fresh' },
          ]
        : [
            { label: 'Cross-Platform Hit', tone: 'cross' },
            { label: '6h Fresh', tone: 'fresh' },
          ],
      views: 256000,
      likes: 28100,
      creators: 11,
      platforms: ['tt', 'yt', 'rd'],
      heatScore: 88,
      velocityPerHour: 15200,
      velocityMultiplier: 3.9,
      rising: true,
      videoFit: true,
      sponsorReady: false,
      whyWorth: isZh
        ? 'TikTok 端「本地离线秒回对话」短视频完播率极高，6 小时内增速飙到 +15.2k/h。演示效果直观（拔掉网线照样流式语音对话），非常适合 60~180 秒短视频口播+现场录屏。'
        : 'Short offline-voice demos on TikTok are hitting massive completion rates (+15.2k/h in 6h). Unplugging Wi-Fi while talking naturally to a local model is instant visual proof for short-form video.',
      whyBullets: isZh
        ? ['断网演示视觉冲击强', 'TikTok 完播率极高', '口播+录屏 1 小时可出片']
        : ['Airplane-mode demo hook', 'High TikTok completion rate', 'Fast 1-hour production'],
      posts: [
        {
          platform: 'tt',
          title: isZh ? '开飞行模式和本地 AI 吵架，响应比 Siri 快一倍' : 'Arguing with a local voice AI in airplane mode (180ms latency)',
          author: '@mac_ai_daily',
          viewsText: '164K',
          likesText: '19.8K',
          velocityText: '+10.4k/h',
          url: 'https://www.tiktok.com/search?q=local+voice+ai+macbook',
        },
        {
          platform: 'rd',
          title: isZh ? 'r/LocalLLaMA：16GB 统一内存跑实时语音的量化参数实测' : 'r/LocalLLaMA: Exact quantization settings for sub-200ms voice on 16GB RAM',
          author: 'u/mlx_audio',
          viewsText: '52K',
          likesText: '4.1K',
          velocityText: '+2.8k/h',
          url: 'https://www.reddit.com/r/LocalLLaMA/',
        },
      ],
      angles: isZh
        ? [
            {
              type: '实测',
              title: '拔掉网线实测 16GB MacBook：中文打断对话有多丝滑？',
              hook: '「把 Wi-Fi 关掉，看看 16GB 内存的笔记本能不能跑出真人级语音打断。」',
            },
            {
              type: '对比',
              title: '本地开源语音 vs 付费实时 API：延迟、情绪与电费对比',
              hook: '「同样聊 10 分钟，一个要花 20 块，一个断网免费跑，盲听你能分出来吗？」',
            },
            {
              type: '教程',
              title: '3 条命令在 Mac 上装好私有语音助手',
              hook: '「不用配 CUDA，Mac 用户复制这 3 行命令就能拥有离线语音助手。」',
            },
          ]
        : [
            {
              type: 'Hands-on',
              title: 'Airplane-Mode Stress Test on 16GB MacBook',
              hook: '"Turn off Wi-Fi and test whether a 16GB laptop handles natural voice interruptions."',
            },
            {
              type: 'Comparison',
              title: 'Local Open Voice vs Paid Realtime API: Blind Listening Test',
              hook: '"Can you tell the $3/10min API apart from the offline local model in a blind test?"',
            },
            {
              type: 'Tutorial',
              title: '3-Command Private Voice Assistant on Apple Silicon',
              hook: '"No CUDA required—three terminal commands and your offline voice bot is live."',
            },
          ],
      comments: isZh
        ? [
            { question: '8GB 或 16GB 内存的 MacBook Air 会不会爆内存卡死？', source: 'TikTok 评论区' },
            { question: '支持中文方言或中英混杂口音吗？', source: 'YouTube 评论区' },
          ]
        : [
            { question: 'Will this OOM on a 16GB MacBook Air?', source: 'TikTok Comments' },
            { question: 'How well does it handle accents and bilingual switching?', source: 'YouTube Comments' },
          ],
      covers: [
        {
          platform: 'tt',
          title: isZh ? '断网 180ms 实时语音' : 'Offline 180ms Voice AI',
          viewsText: '164K',
          duration: '00:54',
          url: 'https://www.tiktok.com/search?q=local+voice+ai',
          thumb: makeCoverDataUri({
            label: isZh ? '断网 180ms 实测' : 'Offline 180ms',
            badge: 'TIKTOK',
            accent: '#15803d',
            bg1: '#142019',
            bg2: '#20382b',
            metric: '164K · +10.4k/h',
          }),
        },
      ],
    },
    {
      id: 'topic-browser-agent-captcha',
      rank: 4,
      title: isZh
        ? '浏览器 Agent 接管日常填表与比价：真实成功率只有 62%？'
        : 'Browser Agents for Daily Forms & Price Tracking: Only 62% Success Rate?',
      tags: isZh
        ? [
            { label: '还在涨', tone: 'hot' },
            { label: '商单可借势', tone: 'cross' },
          ]
        : [
            { label: 'Still Rising', tone: 'hot' },
            { label: 'Sponsor Ready', tone: 'cross' },
          ],
      views: 194000,
      likes: 13800,
      creators: 9,
      platforms: ['yt', 'rd'],
      heatScore: 84,
      velocityPerHour: 7900,
      velocityMultiplier: 2.7,
      rising: true,
      videoFit: true,
      sponsorReady: true,
      whyWorth: isZh
        ? '用户对「AI 帮我点外卖/订机票/填报销单」预期很高，但实测在登录态与反爬边界经常中断。用 20 个真实生活任务做打分榜，既能做爆款测评又能自然承接效率工具商单。'
        : 'Users want browser agents to handle travel, forms, and price checks, yet real runs fail on auth walls and dynamic DOMs. A 20-task real-world scorecard makes an instantly shareable review.',
      whyBullets: isZh
        ? ['20 项生活任务打分极具可读性', '反差结论利于收藏转发', '适合效率/云浏览器商单']
        : ['20-task scorecard format', 'Counter-intuitive findings drive saves', 'Great fit for productivity sponsors'],
      posts: [
        {
          platform: 'yt',
          title: isZh ? '让 3 款浏览器 Agent 帮我订机票+报销，实测成功率大公开' : 'I Tested 3 Browser Agents on 20 Real Errands — Honest Scorecard',
          author: 'AI Workflow Lab',
          viewsText: '132K',
          likesText: '9.4K',
          velocityText: '+5.3k/h',
          url: 'https://www.youtube.com/results?search_query=browser+agent+real+world+test',
        },
        {
          platform: 'rd',
          title: isZh ? 'r/artificial：为什么浏览器 Agent 在真实网站上总卡在最后一步？' : 'r/artificial: Why browser agents still stall on the last click',
          author: 'u/qa_automator',
          viewsText: '62K',
          likesText: '4.4K',
          velocityText: '+2.6k/h',
          url: 'https://www.reddit.com/r/artificial/',
        },
      ],
      angles: isZh
        ? [
            {
              type: '实测',
              title: '20 个高频办公网页任务跑分：哪些能放手、哪些必须人工接管',
              hook: '「吹上天的浏览器 Agent，真让它帮我做周报和比价，20 件事里翻车了 8 件。」',
            },
            {
              type: '对比',
              title: 'DOM 操控派 vs 纯视觉点击派：速度和费用差 4 倍',
              hook: '「同样查 10 家酒店价格，一个 18 秒花 2 毛，一个 2 分钟花 1 块 5。」',
            },
            {
              type: '教程',
              title: '用人机接管断点（Human-in-the-loop）把成功率拉到 95%',
              hook: '「别指望全自动！只在登录和支付留一个确认点，效率反而最高。」',
            },
          ]
        : [
            {
              type: 'Hands-on',
              title: '20 Everyday Web Tasks Graded: Reliable vs Fragile',
              hook: '"I gave browser agents 20 real office errands—8 failed on the final click."',
            },
            {
              type: 'Comparison',
              title: 'DOM-First vs Vision-Click Agents: 4x Cost & Speed Gap',
              hook: '"Same 10-site price check: one took 18s for $0.03, the other 2 minutes for $0.20."',
            },
            {
              type: 'Tutorial',
              title: 'Adding One Human Checkpoint to Reach 95% Reliability',
              hook: '"Stop chasing 100% autonomy—one clean auth handoff doubles real throughput."',
            },
          ],
      comments: isZh
        ? [
            { question: '把账号密码交给浏览器 Agent 安全吗？怎么隔离 Cookie？', source: 'Reddit r/artificial' },
            { question: '遇到验证码或二次验证时怎么处理？', source: 'YouTube 评论区' },
          ]
        : [
            { question: 'How do you isolate cookies and credentials safely?', source: 'r/artificial' },
            { question: 'What happens when a site triggers 2FA or human verification?', source: 'YouTube Comments' },
          ],
      covers: [
        {
          platform: 'yt',
          title: isZh ? '浏览器 Agent 20 项实测' : '20 Real Tasks Tested',
          viewsText: '132K',
          duration: '12:08',
          url: 'https://www.youtube.com/results?search_query=browser+agent+test',
          thumb: makeCoverDataUri({
            label: isZh ? '成功率仅 62%?' : 'Only 62% Works?',
            badge: 'SCORECARD',
            accent: '#b91c1c',
            bg1: '#231616',
            bg2: '#3b2121',
            metric: '132K · +5.3k/h',
          }),
        },
      ],
    },
    {
      id: 'topic-markdown-memory',
      rank: 5,
      title: isZh
        ? '为什么顶级 Agent 都在放弃向量库，回归纯 Markdown 记忆文件？'
        : 'Why Top Agents Are Dropping Vector DBs for Plain Markdown Memory Files',
      tags: isZh
        ? [
            { label: '深度长文爆点', tone: 'cross' },
            { label: '24h 新片', tone: 'fresh' },
          ]
        : [
            { label: 'Long-Form Hit', tone: 'cross' },
            { label: '24h Fresh', tone: 'fresh' },
          ],
      views: 168000,
      likes: 18900,
      creators: 12,
      platforms: ['rd', 'x', 'yt'],
      heatScore: 81,
      velocityPerHour: 6400,
      velocityMultiplier: 2.4,
      rising: true,
      videoFit: false,
      sponsorReady: true,
      whyWorth: isZh
        ? '极高的收藏/点赞比（11.2%），开发者和知识管理人群对「可读、可 Git 追踪、可人工编辑的 MEMORY.md / SOUL.md」共鸣极强，非常适合大号深度长文与小号观点金句。'
        : 'Exceptionally high save-to-view ratio (11.2%). Builders resonate strongly with human-readable, git-diffable Markdown memory (`MEMORY.md` / `SOUL.md`) over opaque vector stores—ideal for flagship articles.',
      whyBullets: isZh
        ? ['收藏率 11.2% 远超均值', '架构反直觉、易引发转发', '适合知识库/笔记类商单']
        : ['11.2% save rate', 'Counter-intuitive architecture thesis', 'Fits PKM & dev-tool sponsors'],
      posts: [
        {
          platform: 'rd',
          title: isZh ? 'r/LocalLLaMA：删掉 RAG 向量库改用 3 个 Markdown 文件后，Agent 准确率反升' : 'r/LocalLLaMA: Deleting our vector DB for 3 Markdown files improved agent accuracy',
          author: 'u/plain_text_ftw',
          viewsText: '94K',
          likesText: '11.2K',
          velocityText: '+3.9k/h',
          url: 'https://www.reddit.com/r/LocalLLaMA/',
        },
        {
          platform: 'x',
          title: isZh ? '长推：SOUL.md + USER.md + 每日日志，一套极简 Bot 记忆架构' : 'Thread: SOUL.md + USER.md + daily notes — the simplest Bot memory stack',
          author: '@agent_patterns',
          viewsText: '74K',
          likesText: '7.7K',
          velocityText: '+2.5k/h',
          url: 'https://x.com/search?q=markdown+agent+memory',
        },
      ],
      angles: isZh
        ? [
            {
              type: '实测',
              title: '拆解我的 4 文件记忆架构：为什么比向量检索更好调教',
              hook: '「折腾了半年 RAG 切片，最后发现让 Agent 变聪明的方法竟然是 4 个 Markdown 文件。」',
            },
            {
              type: '对比',
              title: 'Markdown 记忆 vs 向量库：10 万字以内的个人 Bot 怎么选？',
              hook: '「不到 10 万字的个人知识库，上向量数据库纯属过度设计。」',
            },
            {
              type: '教程',
              title: '可直接抄作业的 MEMORY.md 与每日复盘模板',
              hook: '「把这份 60 行模板放进你的 Bot，它再也不会反复犯同一个低级错误。」',
            },
          ]
        : [
            {
              type: 'Hands-on',
              title: 'Inside My 4-File Markdown Memory Stack',
              hook: '"After 6 months tuning RAG chunks, 4 plain Markdown files beat my vector pipeline."',
            },
            {
              type: 'Comparison',
              title: 'Markdown Files vs Vector DB: The 100k-Word Threshold',
              hook: '"Below 100k words, a vector DB adds opacity without beating BM25 + curated notes."',
            },
            {
              type: 'Tutorial',
              title: 'Copy-Paste MEMORY.md & Daily Consolidation Template',
              hook: '"Drop this 60-line template into your Bot so it stops repeating the same mistake."',
            },
          ],
      comments: isZh
        ? [
            { question: 'Markdown 文件越写越长超过上下文窗口怎么办？怎么定期压缩？', source: 'Reddit r/LocalLLaMA' },
            { question: '多台设备之间怎么同步 Bot 的记忆文件？', source: 'X 评论区' },
          ]
        : [
            { question: 'How do you compact Markdown memory before it blows the context window?', source: 'r/LocalLLaMA' },
            { question: 'How do you sync Bot memory cleanly across devices?', source: 'X Replies' },
          ],
      covers: [
        {
          platform: 'yt',
          title: isZh ? '别再瞎折腾向量库了' : 'Stop Over-Engineering RAG',
          viewsText: '68K',
          duration: '10:12',
          url: 'https://www.youtube.com/results?search_query=markdown+memory+ai+agent',
          thumb: makeCoverDataUri({
            label: 'MEMORY.md > RAG',
            badge: 'ARCHITECTURE',
            accent: '#2563eb',
            bg1: '#151926',
            bg2: '#232c45',
            metric: '68K · +2.4k/h',
          }),
        },
      ],
    },
    {
      id: 'topic-solo-micro-saas',
      rank: 6,
      title: isZh
        ? '独立开发者用 AI 周末上线微工具：前 48 小时冷启动获客复盘'
        : 'Weekend AI Micro-Tool Launch: First 48h Zero-Ad Distribution Breakdown',
      tags: isZh
        ? [
            { label: '商单可借势', tone: 'cross' },
            { label: '36h 新片', tone: 'fresh' },
          ]
        : [
            { label: 'Sponsor Ready', tone: 'cross' },
            { label: '36h Fresh', tone: 'fresh' },
          ],
      views: 138000,
      likes: 11200,
      creators: 8,
      platforms: ['yt', 'tt', 'rd'],
      heatScore: 76,
      velocityPerHour: 4100,
      velocityMultiplier: 1.9,
      rising: false,
      videoFit: true,
      sponsorReady: true,
      whyWorth: isZh
        ? '「写出来容易、卖出去难」是 2026 年独立开发者最大痛点。拆解前 48 小时 Reddit + TikTok 自然流量获客步骤，适合周末复盘长文与短视频。'
        : '"Building is easy, distribution is hard" is the #1 indie pain point. Breaking down the exact first 48h Reddit + TikTok organic launch playbook resonates with builders.',
      whyBullets: isZh
        ? ['精准命中独立开发者获客痛点', '步骤清晰可抄作业', '适合云托管/域名商单']
        : ['Hits indie distribution pain point', 'Actionable 48h checklist', 'Fits hosting/domain sponsors'],
      posts: [
        {
          platform: 'rd',
          title: isZh ? 'r/SideProject：周末写的工具 48 小时拿到前 300 付费意向的完整复盘' : 'r/SideProject: How my weekend tool got 300 waitlist signups in 48h with $0 ads',
          author: 'u/ship_fast_solo',
          viewsText: '79K',
          likesText: '6.1K',
          velocityText: '+2.3k/h',
          url: 'https://www.reddit.com/r/SideProject/',
        },
      ],
      angles: isZh
        ? [
            {
              type: '实测',
              title: '拆解 3 条零广告爆帖的标题公式与发布时间表',
              hook: '「同样发 Reddit，为什么你的帖子 0 回复，别人的 48 小时导流 3000 人？」',
            },
            {
              type: '对比',
              title: 'Product Hunt vs Reddit vs TikTok：冷启动转化率实测',
              hook: '「别再死磕 Product Hunt 打榜了，这组真实转化数据让人清醒。」',
            },
            {
              type: '教程',
              title: '独立开发者发帖防删号 5 条红线清单',
              hook: '「发推广帖秒被版主封禁？按这 5 条改写，互动率翻倍还不违规。」',
            },
          ]
        : [
            {
              type: 'Hands-on',
              title: 'Anatomy of 3 Zero-Ad Launch Posts That Actually Converted',
              hook: '"Why most launch posts get 2 upvotes while a 3-paragraph story brings 3,000 visitors."',
            },
            {
              type: 'Comparison',
              title: 'Product Hunt vs Reddit vs TikTok: Real Conversion Rates',
              hook: '"Stop spending a week prepping a launch badge before seeing these numbers."',
            },
            {
              type: 'Tutorial',
              title: '5 Anti-Ban Rules for Sharing Your Tool on Reddit',
              hook: '"Follow these 5 framing rules so mods keep your post up and users actually try it."',
            },
          ],
      comments: isZh
        ? [
            { question: '新注册的 Reddit 账号 Karma 不够根本发不了帖怎么办？', source: 'Reddit r/SideProject' },
            { question: '没有演示视频只发截图转化率差多少？', source: 'TikTok 评论区' },
          ]
        : [
            { question: 'How do you post on subreddits when your account has low karma?', source: 'r/SideProject' },
            { question: 'How much does a 30s demo GIF beat static screenshots?', source: 'TikTok Comments' },
          ],
      covers: [
        {
          platform: 'yt',
          title: isZh ? '48 小时零广告冷启动' : '48h $0 Launch Playbook',
          viewsText: '59K',
          duration: '07:45',
          url: 'https://www.youtube.com/results?search_query=indie+hacker+launch+reddit',
          thumb: makeCoverDataUri({
            label: isZh ? '48h 零广告冷启动' : '48h $0 Launch',
            badge: 'GROWTH',
            accent: '#b45309',
            bg1: '#211c16',
            bg2: '#352b1f',
            metric: '59K · +1.8k/h',
          }),
        },
      ],
    },
  ];

  return {
    mode: 'sample',
    scannedAt: new Date().toISOString(),
    platformCounts: {
      yt: 18,
      tt: 14,
      rd: 22,
      x: 6,
      dy: 0,
      xhs: 0,
    },
    topics,
  };
}
