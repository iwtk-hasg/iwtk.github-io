/**
 * ============================================================================
 *  tianxu — 3D 空间探索式个人网站集中配置中心
 * ============================================================================
 */

export type StationId =
  | 'origin'
  | 'lab'
  | 'python'
  | 'cpp'
  | 'lujian'
  | 'math'
  | 'keyboard';

export interface CinemaBeat {
  index: string;
  kicker: string;
  statement: string;
  subtext: string;
  side: 'left' | 'right';
  visual?: 'image' | 'code' | 'math' | 'piano' | 'presets';
  tag?: string;
}

export interface SpatialStationMeta {
  id: StationId;
  index: string;
  label: string;
  en: string;
  headline: string;
  lead: string;
  subtitle: string;
  depthCenter: number;
  focusStart: number;
  focusEnd: number;
  depthTag: string;
  accent: string;
  secondaryAccent: string;
  modelZ: number;
  wingDir: 1 | -1;
  conceptImage?: string;
  codeSnippet?: string[];
  tags: string[];
  highlights: { title: string; detail: string }[];
  cinemaBeats: CinemaBeat[];
  externalLink?: { label: string; url: string };
}

export interface DiscoveryShard {
  id: string;
  index: string;
  depthLabel: string;
  zPos: number;
  xPos: number;
  yPos: number;
  color: string;
  title: string;
  subtitle: string;
  lore: string;
}

const assetUrl = (path: string) => `${import.meta.env.BASE_URL}${path}`;

export const SPATIAL_STATIONS: SpatialStationMeta[] = [
  {
    id: 'origin',
    index: '00',
    label: '起源',
    en: 'ORIGIN',
    headline: 'tianxu',
    lead: '用数学直觉与 AI 工具，把想法变成上线产品。',
    subtitle: 'Math Undergrad & AI Builder · 中国海洋大学数学系',
    depthCenter: 0,
    focusStart: 0,
    focusEnd: 13,
    depthTag: 'Z -000m',
    accent: '#7C9BFF',
    secondaryAccent: '#F3D2B3',
    modelZ: -0.4,
    wingDir: -1,
    conceptImage: assetUrl('assets/orbit-overview.webp'),
    tags: ['中国海洋大学 (985)', 'Math Undergrad', 'AI Builder', '青岛 · 18岁'],
    highlights: [
      {
        title: '核心定位 · Math × AI Product',
        detail:
          '18 岁，现居青岛，就读于中国海洋大学数学专业大一。希望将数学抽象思维、机器学习工程与 AI 产品力深度结合，持续打造真正可访问、解决问题的上线产品。',
      },
      {
        title: '成长路线 · 面向一线实战',
        detail:
          '不走传统考研路线，计划本科阶段通过真实项目、独立上线产品与前沿 AI 工具链完成高强度自我迭代，毕业即具备一线创造者实战能力。',
      },
    ],
    cinemaBeats: [
      {
        index: '01',
        kicker: 'IDENTITY · QINGDAO',
        statement: '18 岁，数学系大一，正在把想法亲手推上线。',
        subtext: '现居青岛，就读于中国海洋大学数学专业；习惯用抽象推演看透问题，再用代码让它落地生长。',
        side: 'left',
        tag: 'OUC (985) · Math Undergrad',
      },
      {
        index: '02',
        kicker: 'SPATIAL MAP',
        statement: '数学直觉、工程算法与 AI 产品力，在同一轨道交汇。',
        subtext: '从底层模型到真实部署，把每一次好奇心都打磨成可触碰的线上体验。',
        side: 'right',
        visual: 'image',
        tag: 'Math × AI Product',
      },
      {
        index: '03',
        kicker: 'TRAJECTORY',
        statement: '不走传统路线，用真实产品完成高强度自我迭代。',
        subtext: '在本科阶段持续构建可访问、能解决真实问题的产品，毕业即具备一线创造者实战力。',
        side: 'left',
        tag: 'Ship Real Products',
      },
      {
        index: '04',
        kicker: 'LIVE CREATION',
        statement: '第一个独立上线作品，已经在 lujian.work 运行。',
        subtext: '向下体验完整空间，或直接访问线上产品，也可以随时向右飞回主通道继续穿梭。',
        side: 'right',
        tag: 'https://lujian.work',
      },
    ],
    externalLink: { label: '访问我的上线产品 lujian.work', url: 'https://lujian.work' },
  },
  {
    id: 'lab',
    index: '01',
    label: '3D 形态',
    en: 'SCULPTURE LAB',
    headline: '重塑空间核心',
    lead: '自由切换实时几何形态与 GLSL 着色参数，你选中的雕塑将一路随你穿梭整片深空。',
    subtitle: '实时 3D 几何变换 · 液态噪声置换 · 拖拽 360° 交互',
    depthCenter: 50,
    focusStart: 42,
    focusEnd: 58,
    depthTag: 'Z -050m',
    accent: '#7C9BFF',
    secondaryAccent: '#F3D2B3',
    modelZ: -53.5,
    wingDir: -1,
    tags: ['Three.js', 'GLSL Shaders', 'Spring Physics', 'Realtime Morph'],
    highlights: [
      {
        title: '四种实时程序化几何',
        detail:
          '可在液态黑曜石二十面体、棱镜超环结、量子多面体晶格与日冕奇点球面间无缝切换，所有形变与光照完全由自定义 GLSL 顶点与片元着色器实时运算。',
      },
      {
        title: '全程伴随穿梭',
        detail:
          '在这里定格下的雕塑形态与质感参数不会消失，它会带着弹簧惯性陪你滑过后续的 AI、算法、路见产品、数理与电子琴全部空间。',
      },
    ],
    cinemaBeats: [
      {
        index: '01',
        kicker: 'SHADER ENGINE',
        statement: '每一帧曲面波动，都由实时 GLSL 噪声场现场演算。',
        subtext: '没有预烘焙视频，从顶点置换、法线扰动到菲涅尔高光全部在 GPU 中实时生成。',
        side: 'left',
        tag: 'Custom GLSL Vertex & Fragment',
      },
      {
        index: '02',
        kicker: 'LIVE MORPHING',
        statement: '切换你偏爱的几何形态，让它立刻在眼前弹性重塑。',
        subtext: '配合 GSAP 弹性动力学脉冲与二阶弹簧物理，球体会随你左右穿梭整片宇宙。',
        side: 'right',
        visual: 'presets',
        tag: 'Four Procedural Forms',
      },
      {
        index: '03',
        kicker: 'CONTINUOUS COMPANION',
        statement: '你选中的雕塑不会离开，它会陪你走完余下 300m。',
        subtext: '无论在主通道纵深下潜，还是飞入任意巨幕侧翼，它始终在你身旁同步律动。',
        side: 'left',
        tag: 'Spring-Driven Flight',
      },
    ],
  },
  {
    id: 'python',
    index: '02',
    label: 'Python & AI',
    en: 'AI FOUNDATION',
    headline: 'Python & AI',
    lead: '深入 Transformer 与 RAG 底层直觉，以 AI 原生工作流放大独立创造力。',
    subtitle: '深度学习理论 · Transformer & RAG · AI 原生工作流',
    depthCenter: 100,
    focusStart: 92,
    focusEnd: 108,
    depthTag: 'Z -100m',
    accent: '#7C9BFF',
    secondaryAccent: '#F3D2B3',
    modelZ: -103.5,
    wingDir: -1,
    conceptImage: assetUrl('assets/python-concept.webp'),
    codeSnippet: [
      'import torch',
      'class SpatialAttention(nn.Module):',
      '    loss.backward()',
      '    optimizer.step()',
    ],
    tags: ['Python', 'Deep Learning', 'Transformer', 'RAG', 'AI-Native Workflow'],
    highlights: [
      {
        title: '深度学习底层脉络',
        detail:
          '系统学习吴恩达深度学习课程前 40 讲，深入研读 Transformer 注意力机制与 RAG 架构原理，重视数学公式与工程直觉的统一。',
      },
      {
        title: 'AI 原生高效工作流',
        detail:
          '深度驾驭 Gemini Pro、Claude、Antigravity 等前沿 AI 协作工具链，用 AI 协同编程与推导验证，成倍放大个人独立交付速度。',
      },
      {
        title: '快速原型与工程化',
        detail:
          '以 Python 作为机器学习建模、数据处理与 AI 应用快速验证的主力语言，打通从实验验证到产品上线的完整链路。',
      },
    ],
    cinemaBeats: [
      {
        index: '01',
        kicker: 'DEEP LEARNING',
        statement: '系统钻研深度学习底层脉络，把公式变成直觉。',
        subtext: '跟进吴恩达深度学习前 40 讲，深入理解反向传播、注意力权重与高维梯度流。',
        side: 'left',
        tag: 'Transformer · Attention',
      },
      {
        index: '02',
        kicker: 'ARCHITECTURE VISUAL',
        statement: '以 Python 为主力，打通从实验建模到应用落地的链路。',
        subtext: '结合 RAG 检索增强与结构化提示工程，快速把前沿论文灵感转化为可运行的原型。',
        side: 'right',
        visual: 'image',
        tag: 'Python · PyTorch · RAG',
      },
      {
        index: '03',
        kicker: 'AI-NATIVE WORKFLOW',
        statement: '深度驾驭前沿 AI 工具链，成倍放大独立创造速度。',
        subtext: '熟练协同 Gemini Pro、Claude 与 Antigravity，把个人构想在极短周期内推向生产级质感。',
        side: 'left',
        visual: 'code',
        tag: 'Gemini · Claude · Antigravity',
      },
    ],
  },
  {
    id: 'cpp',
    index: '03',
    label: 'C++ & 算法',
    en: 'ALGORITHMS',
    headline: 'C++ & 算法',
    lead: '用 DFS、贪心与递归训练严密的状态空间推演与底层性能思维。',
    subtitle: '洛谷算法实战 · 搜索 / 贪心 / 递归 · 底层性能思维',
    depthCenter: 150,
    focusStart: 142,
    focusEnd: 158,
    depthTag: 'Z -150m',
    accent: '#8CA8FF',
    secondaryAccent: '#E2E8F0',
    modelZ: -153.5,
    wingDir: -1,
    conceptImage: assetUrl('assets/cpp-concept.webp'),
    codeSnippet: [
      '#include <vector>',
      'int dfs(int u, int depth) {',
      '    std::sort(edges.begin(), edges.end());',
      '}',
    ],
    tags: ['C++', 'DFS', 'Greedy', 'Sorting', 'Recursion', 'Luogu'],
    highlights: [
      {
        title: '洛谷（Luogu）持续算法实战',
        detail:
          '自学 C++ 并在洛谷长期刷题打磨手感，熟练运用深度优先搜索（DFS）、排序、贪心策略与递归分治等经典算法范式。',
      },
      {
        title: '双语言互补视角',
        detail:
          '兼顾 Python 的高敏捷 AI 原型开发效率与 C++ 的底层复杂度与逻辑严谨推演，在写代码前习惯先建立清晰的状态转移模型。',
      },
    ],
    cinemaBeats: [
      {
        index: '01',
        kicker: 'LUOGU PRACTICE',
        statement: '在洛谷持续刷题打磨手感，训练严密的状态空间推演。',
        subtext: '自学 C++ 并深入拆解深度优先搜索（DFS）、贪心策略、排序优化与递归分治。',
        side: 'left',
        tag: 'C++ · DFS · Greedy',
      },
      {
        index: '02',
        kicker: 'COMPUTATIONAL CORE',
        statement: '动手写代码前，先在脑中建立清晰的状态转移图。',
        subtext: '把复杂度约束、边界条件与剪枝逻辑拆解透彻，让每一行实现都经得起推敲。',
        side: 'right',
        visual: 'image',
        tag: 'Low-Level Rigor',
      },
      {
        index: '03',
        kicker: 'DUAL LANGUAGE MINDSET',
        statement: 'Python 的敏捷创造力，叠加 C++ 的底层秩序感。',
        subtext: '双语言互补，既能高速验证 AI 产品，也保有对时间与空间复杂度的清醒敬畏。',
        side: 'left',
        visual: 'code',
        tag: 'Python × C++',
      },
    ],
  },
  {
    id: 'lujian',
    index: '04',
    label: '路见',
    en: 'LUJIAN.WORK',
    headline: '路见 · lujian.work',
    lead: '大一从 0 到 1 独立部署上线的 AI 决策助手——“今天也要做出更好的选择”。',
    subtitle: 'Ubuntu Linux · Java 后端 · AI 协同前端 · 线上运行中',
    depthCenter: 200,
    focusStart: 192,
    focusEnd: 208,
    depthTag: 'Z -200m',
    accent: '#9EB4FF',
    secondaryAccent: '#F3D2B3',
    modelZ: -203.5,
    wingDir: -1,
    conceptImage: assetUrl('assets/lujian-work.jpg'),
    codeSnippet: [
      'https://lujian.work',
      'Ubuntu Linux · Production Live',
      'Java Backend × AI-Crafted Frontend',
    ],
    tags: ['0→1 独立上线', 'Ubuntu Linux', 'Java', 'AI Frontend', 'AI 大模型营销大赛'],
    highlights: [
      {
        title: '「路见 · 今天这一件」产品理念',
        detail:
          '围绕日常与创作中的关键抉择，结合个人偏好权重、决策完成率追踪与 AI 决策洞察，帮用户思考、权衡并坚定执行。',
      },
      {
        title: '完整走通全栈部署闭环',
        detail:
          '从需求定义、界面打磨、Java 后端接口优化到 Ubuntu Linux 生产环境部署与域名上线，完整经历真实产品的每一环节，并提交「AI 大模型传播营销大赛」初审。',
      },
    ],
    cinemaBeats: [
      {
        index: '01',
        kicker: 'LUJIAN.WORK · PHILOSOPHY',
        statement: '“你好，今天也要做出更好的选择。”',
        subtext: '大一独立构思并落地的 AI 决策助手——帮你聚焦今天最重要的一件事，权衡之后坚定行动。',
        side: 'left',
        tag: '0 → 1 Independent Product',
      },
      {
        index: '02',
        kicker: 'LIVE INTERFACE',
        statement: '把个人偏好权重、执行追踪与 AI 洞察，揉进克制温润的界面。',
        subtext: '这是正在线上运行的真实界面：不制造焦虑，只提供清晰可执行的当日最优解。',
        side: 'right',
        visual: 'image',
        tag: 'Live at lujian.work',
      },
      {
        index: '03',
        kicker: 'FULL-STACK DELIVERY',
        statement: '从需求定义、Java 接口到 Ubuntu Linux 生产部署，全程闭环。',
        subtext: '独立配置服务器、域名与前后端联调，完整跑通真实上线产品的每一个工程细节。',
        side: 'left',
        visual: 'code',
        tag: 'Ubuntu Linux · Java · AI Frontend',
      },
      {
        index: '04',
        kicker: 'COMPETITION & LIVE ACCESS',
        statement: '已提交「AI 大模型传播营销大赛」初审，且持续线上迭代。',
        subtext: '欢迎直接点击访问 lujian.work 亲自体验，也随时期待你的交流与反馈。',
        side: 'right',
        tag: 'Production Live',
      },
    ],
    externalLink: { label: '访问线上产品 lujian.work', url: 'https://lujian.work' },
  },
  {
    id: 'math',
    index: '05',
    label: '数理根基',
    en: 'MATH THEORY',
    headline: '数理与高维几何',
    lead: '以数学分析、高等代数与解析几何的抽象视角，理解神经网络背后的高维世界。',
    subtitle: '中国海洋大学数学专业 · 逻辑推演与高维几何直觉',
    depthCenter: 250,
    focusStart: 242,
    focusEnd: 258,
    depthTag: 'Z -250m',
    accent: '#8FA8FF',
    secondaryAccent: '#F3D2B3',
    modelZ: -253.5,
    wingDir: -1,
    codeSnippet: [
      '∇L(θ) = ∂L / ∂θ',
      'Attention(Q,K,V) = softmax(QKᵀ/√d)V',
      'R⁴ → R³ Perspective Projection',
    ],
    tags: ['中国海洋大学 (985)', '数学分析', '高等代数', '解析几何', '高维建模'],
    highlights: [
      {
        title: '数学科班思维训练',
        detail:
          '就读于中国海洋大学数学专业，通过数学分析、高等代数与解析几何训练严密的逻辑推演与抽象建模能力。',
      },
      {
        title: '通往 AI 底层的核心语言',
        detail:
          '线性空间、矩阵分解、二次型与多维微积分，正是理解梯度流、注意力机制与高维嵌入空间的底层钥匙。',
      },
    ],
    cinemaBeats: [
      {
        index: '01',
        kicker: 'MATHEMATICAL THINKING',
        statement: '数学不是孤立的符号，而是看清高维世界的望远镜。',
        subtext: '在数学分析、高等代数与解析几何的训练中，习惯从结构与不变性出发拆解复杂问题。',
        side: 'left',
        tag: 'Analysis · Linear Algebra · Geometry',
      },
      {
        index: '02',
        kicker: 'CORE EQUATIONS',
        statement: '线性空间与多维微积分，正是神经网络的母语。',
        subtext: '梯度流、矩阵分解与高维嵌入空间，在数学直觉下变得清晰可感。',
        side: 'right',
        visual: 'math',
        tag: 'R⁴ → R³ Projection',
      },
      {
        index: '03',
        kicker: 'FROM PROOF TO PRODUCT',
        statement: '严密的推演赋予工程底气，抽象的直觉点亮产品想象。',
        subtext: '把科班数学训练带进 AI 创造，让技术理解不止停留在调包表层。',
        side: 'left',
        tag: 'Math × Engineering',
      },
    ],
  },
  {
    id: 'keyboard',
    index: '06',
    label: '电子琴 & 联系',
    en: 'MUSIC & CONTACT',
    headline: '琴键与连接',
    lead: '代码之外的浪漫：自学 61 键电子琴，练习《La La Land》与《诀别书》。',
    subtitle: '点击右侧 3D 琴键弹奏 · 欢迎交流与共创',
    depthCenter: 300,
    focusStart: 291,
    focusEnd: 310,
    depthTag: 'Z -300m',
    accent: '#8FA8FF',
    secondaryAccent: '#F3D2B3',
    modelZ: -303.5,
    wingDir: -1,
    tags: ['61-Key Keyboard', 'La La Land', '诀别书', 'Stylus 排版美学', '长期主义'],
    highlights: [
      {
        title: '61 键电子琴 · 零基础自学中',
        detail:
          '正在零基础自学 61 键电子琴，日常练习《La La Land》与《诀别书》。可以直接点击右侧 3D 琴键、按 A–L 键或一键触发自动演奏！',
      },
      {
        title: '克制而细腻的审美与长期主义',
        detail:
          '曾手写 Stylus CSS 为常用工具定制暖纸背景与衬线阅读排版；坚持长期主义与健康节奏，欢迎同样热爱 AI 与产品的同路人随时联系。',
      },
    ],
    cinemaBeats: [
      {
        index: '01',
        kicker: 'OFF-DUTY ROMANCE',
        statement: '代码与公式之外，正在零基础自学 61 键电子琴。',
        subtext: '日常反复练习《La La Land》与《诀别书》，享受从生疏到流畅敲出旋律的专注感。',
        side: 'left',
        tag: '61-Key Keyboard',
      },
      {
        index: '02',
        kicker: 'LIVE SOUNDSTAGE',
        statement: '在这里听一曲《La La Land》或《诀别书》。',
        subtext: '点击下方按钮直接以 Web Audio 电钢音色实时演奏，让空间随音符轻震。',
        side: 'right',
        visual: 'piano',
        tag: 'Web Audio Rhodes',
      },
      {
        index: '03',
        kicker: 'AESTHETICS & LONG-TERMISM',
        statement: '偏爱克制而细腻的审美，也相信长期主义的复利。',
        subtext: '曾手写 Stylus CSS 为常用工具定制暖纸与衬线阅读体验；保持健康节奏，耐心打磨好作品。',
        side: 'left',
        tag: 'Craft & Taste',
      },
      {
        index: '04',
        kicker: 'SAY HELLO',
        statement: '如果你也热爱 AI、数学与产品，随时来聊。',
        subtext: 'hello@lujian.work · 期待与同样在创造路上的同路人相遇。',
        side: 'right',
        tag: 'hello@lujian.work',
      },
    ],
    externalLink: { label: '体验线上产品 lujian.work', url: 'https://lujian.work' },
  },
];

export const DISCOVERY_SHARDS: DiscoveryShard[] = [];

export const PROFILE = {
  brandMark: 'tianxu',
  name: 'tianxu',
  englishName: 'tianxu',
  role: 'Math Undergrad & AI Builder',
  roleCn: '中国海洋大学数学系 · AI 创造者',
  slogan: '用数学直觉与 AI 工具，把想法变成上线产品。',
  location: 'Qingdao, CN',
  timezone: 'Asia/Shanghai',
  availability: 'OPEN FOR AI BUILDING & COLLABORATION',
  availabilityCn: '18 岁 · 青岛 · 中国海洋大学数学系大一',
  email: 'hello@lujian.work',
  website: 'https://lujian.work',
  github: 'https://github.com/iwtk-hasg',
  rotatingKeywords: [
    'Math Undergrad @ OUC (985)',
    'Creator of lujian.work',
    'Deep Learning · Transformer · RAG',
    'C++ Algorithms × AI-Native Builder',
  ],
  socials: [
    { label: 'lujian.work', href: 'https://lujian.work' },
    { label: 'GitHub', href: 'https://github.com/iwtk-hasg' },
    { label: 'Email', href: 'mailto:hello@lujian.work' },
  ],
};
