export type InteractionId =
  | 'completion-button'
  | 'linked-checklist'
  | 'stacked-cards'
  | 'snap-timeline'
  | 'inertia-wheel'
  | 'circular-reveal';

export interface InteractionSpec {
  id: InteractionId;
  index: string;
  title: string;
  english: string;
  summary: string;
  audioQuote: string;
  stages: string[];
  techNotes: string;
  accent: string;
  accentBg: string;
}

export const INTERACTIONS: InteractionSpec[] = [
  {
    id: 'completion-button',
    index: '01',
    title: '完成反馈按钮',
    english: 'Completion Morph & Burst',
    summary: '点击收缩成圆、对勾一笔画出、周围迸发粒子，每一步都有完整反馈。',
    audioQuote:
      '点击完成，按钮瞬间收缩成圆形，对勾一笔画出，周围迸发一圈小粒子。从点击到完成，每一步都有反馈。',
    stages: ['按压回弹', '胶囊收缩成圆', 'SVG 一笔对勾', '径向粒子迸发'],
    techNotes: 'Framer Motion spring width morph + SVG pathLength stroke + 18 枚极坐标粒子物理扩散。',
    accent: '#10B981',
    accentBg: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  },
  {
    id: 'linked-checklist',
    index: '02',
    title: '勾选联动',
    english: 'Page-Wide Checklist Cascade',
    summary: '勾掉一项待办，进度环增长、数字滚动更新、顶部背景同步变色回应。',
    audioQuote:
      '勾掉一项待办，进度环同步增长，数字滚动更新，顶部背景也跟着变化。一个简单的操作，就能带动整个页面一起回应。',
    stages: ['勾选微弹', 'SVG 进度环同步', '里程表数字滚动', '顶部氛围渐变联动'],
    techNotes: '单源状态驱动 SVG strokeDashoffset、竖向滚轮数字位与顶部动态渐变氛围层。',
    accent: '#6366F1',
    accentBg: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
  },
  {
    id: 'stacked-cards',
    index: '03',
    title: '叠卡展开',
    english: 'Staggered Card Deck',
    summary: '多卡层叠省空间，点击后错落依次展开，再点整齐收拢回叠放态。',
    audioQuote:
      '几张卡层层叠放，点击后依次展开，再点一下，又能整齐地叠回去。既节省页面空间，又让展开和收起的过程更有层次感。',
    stages: ['景深层叠态', '交错弹簧展开', '详情内容渐显', '逆序整齐叠回'],
    techNotes: '按层级计算 scale / translateY / shadow 景深，配合正逆向 stagger delay 形成手风琴节奏。',
    accent: '#F59E0B',
    accentBg: 'bg-amber-50 text-amber-700 border-amber-200/80',
  },
  {
    id: 'snap-timeline',
    index: '04',
    title: '吸附卡加画线',
    english: 'Center-Snap & Timeline Draw',
    summary: '上下滑动卡片松手居中吸附，停稳瞬间侧边时间线逐段绘制。',
    audioQuote:
      '上下滑动一组卡，松手后自动吸附到中间。卡一停稳，旁边的时间线随之逐段绘制。从滑动到停靠再到画线，交互就有了节奏感。',
    stages: ['自由拖拽滑动', '居中弹簧吸附', '停稳触发信号', '时间线逐段绘制'],
    techNotes: '手势拖拽 + 速度预测居中吸附，利用 settle 阶段触发 SVG 路径逐段绘制与节点点亮。',
    accent: '#0EA5E9',
    accentBg: 'bg-sky-50 text-sky-700 border-sky-200/80',
  },
  {
    id: 'inertia-wheel',
    index: '05',
    title: '惯性滚轮',
    english: 'Momentum & Rubber-Band Wheel',
    summary: '轻滑带惯性减速吸附刻度，滑过边界如橡皮筋般弹性回弹。',
    audioQuote:
      '手指轻轻一滑，滚轮就会带着惯性旋转，逐渐减速后吸附到对应的刻度。滑过头时，还会像橡皮筋一样弹回来，选时间也能有更自然的手感。',
    stages: ['速度采样抛甩', '指数阻尼滑行', '越界橡皮筋回弹', '刻度精准吸附'],
    techNotes: '原生 rAF 惯性物理引擎 + 越界非线性阻尼拉伸 + 3D 圆柱透视与刻度微震音反馈。',
    accent: '#EC4899',
    accentBg: 'bg-pink-50 text-pink-700 border-pink-200/80',
  },
  {
    id: 'circular-reveal',
    index: '06',
    title: '圆形扩散转场',
    english: 'Origin-Aware Circular Reveal',
    summary: '点击底部页签，新页面从手指按下的准确坐标向外圆形扩散铺满全屏。',
    audioQuote:
      '点击底部页签，新页面就从手指按下的位置向外扩散，直到铺满整个屏幕。一个连贯的动画把前后两个页面自然地连在一起。',
    stages: ['捕获按压坐标', '计算对角最大半径', 'clip-path 圆形扩散', '前后页无缝衔接'],
    techNotes: '实时计算按压点到视口最远角的欧氏距离，用 CSS clip-path: circle() 零重排 60fps 扩散切换。',
    accent: '#8B5CF6',
    accentBg: 'bg-violet-50 text-violet-700 border-violet-200/80',
  },
];
