import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Compass, Sparkles, User, Flame, ArrowUpRight, Calendar, Award } from 'lucide-react';
import { hapticSound } from '../../utils/hapticSound';

interface TabPage {
  id: string;
  label: string;
  icon: React.ReactNode;
  bg: string;
  text: string;
  muted: string;
  cardBg: string;
  accent: string;
  ringColor: string;
  headline: string;
  subtitle: string;
  metrics: { label: string; value: string }[];
  chips: string[];
}

const TAB_PAGES: TabPage[] = [
  {
    id: 'home',
    label: '首页',
    icon: <Home className="w-4 h-4" />,
    bg: 'bg-[#F8F7F4]',
    text: 'text-zinc-900',
    muted: 'text-zinc-500',
    cardBg: 'bg-white border-zinc-200/80',
    accent: '#4F46E5',
    ringColor: 'rgba(79, 70, 229, 0.35)',
    headline: '早安，开启今日创作',
    subtitle: '点击底部任意页签，观察新页面从指尖落点向外圆形扩散。',
    metrics: [
      { label: '本周打磨控件', value: '06' },
      { label: '平均交互帧率', value: '60fps' },
    ],
    chips: ['完成反馈', '勾选联动', '叠卡展开'],
  },
  {
    id: 'explore',
    label: '探索',
    icon: <Compass className="w-4 h-4" />,
    bg: 'bg-[#0F172A]',
    text: 'text-white',
    muted: 'text-slate-400',
    cardBg: 'bg-slate-800/80 border-slate-700/80',
    accent: '#38BDF8',
    ringColor: 'rgba(56, 189, 248, 0.45)',
    headline: '灵感星图 · 深色舞台',
    subtitle: '从亮色页切换到深色页时，圆形扩散边缘的视觉衔接尤为震撼。',
    metrics: [
      { label: '精选交互案例', value: '128' },
      { label: '实测设备覆盖', value: 'iOS / 小程序' },
    ],
    chips: ['吸附画线', '惯性物理', '圆形转场'],
  },
  {
    id: 'studio',
    label: '工坊',
    icon: <Sparkles className="w-4 h-4" />,
    bg: 'bg-[#ECFDF5]',
    text: 'text-emerald-950',
    muted: 'text-emerald-700/80',
    cardBg: 'bg-white/90 border-emerald-200/90',
    accent: '#059669',
    ringColor: 'rgba(5, 150, 105, 0.38)',
    headline: '动效工坊 · 实时调参',
    subtitle: '用 clip-path: circle() 驱动全屏合成层转场，零重排且无比丝滑。',
    metrics: [
      { label: '扩散时长', value: '620ms' },
      { label: '缓动曲线', value: 'Expo Out' },
    ],
    chips: ['Zero Reflow', 'GPU Layer', 'Origin Aware'],
  },
  {
    id: 'profile',
    label: '我的',
    icon: <User className="w-4 h-4" />,
    bg: 'bg-[#FFF7ED]',
    text: 'text-orange-950',
    muted: 'text-orange-800/70',
    cardBg: 'bg-white/90 border-orange-200/80',
    accent: '#EA580C',
    ringColor: 'rgba(234, 88, 12, 0.38)',
    headline: '产品质感档案',
    subtitle: '连续动画把前后两个页面自然地连在一起，切换不再冷冰冰。',
    metrics: [
      { label: '交互体验评分', value: '9.8' },
      { label: '已解锁徽章', value: '14 枚' },
    ],
    chips: ['微交互大师', '细节控', '触感反馈'],
  },
];

interface RevealTransition {
  id: number;
  targetIdx: number;
  x: number;
  y: number;
  maxRadius: number;
}

const PageSurface: React.FC<{
  page: TabPage;
  originInfo: string;
}> = ({ page, originInfo }) => {
  return (
    <div className={`w-full h-full ${page.bg} ${page.text} px-5 pt-4 pb-24 flex flex-col justify-between`}>
      <div>
        <div className="flex items-center justify-between mb-5">
          <div>
            <p
              style={{ color: page.accent }}
              className="text-[11px] font-semibold tracking-wider uppercase"
            >
              DEMO 06 · CIRCULAR REVEAL
            </p>
            <h2 className="text-[19px] font-semibold tracking-tight">{page.label}页</h2>
          </div>
          <span
            className={`text-[10px] font-mono px-2.5 py-1 rounded-full border ${page.cardBg} ${page.muted}`}
          >
            {originInfo}
          </span>
        </div>

        {/* Hero Card */}
        <div className={`rounded-3xl border p-5 mb-4 shadow-[0_10px_30px_-14px_rgba(0,0,0,0.12)] ${page.cardBg}`}>
          <div className="flex items-center justify-between mb-3">
            <span
              style={{ backgroundColor: `${page.accent}20`, color: page.accent }}
              className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full"
            >
              <Flame className="w-3 h-3" />
              {page.label}视口
            </span>
            <ArrowUpRight className={`w-4 h-4 ${page.muted}`} />
          </div>
          <h3 className="text-[20px] font-bold tracking-tight mb-1.5">{page.headline}</h3>
          <p className={`text-xs leading-relaxed ${page.muted}`}>{page.subtitle}</p>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          {page.metrics.map((m, i) => (
            <div key={m.label} className={`rounded-2xl border p-3.5 ${page.cardBg}`}>
              <div className="flex items-center gap-1.5 mb-1">
                {i === 0 ? (
                  <Calendar className="w-3.5 h-3.5" style={{ color: page.accent }} />
                ) : (
                  <Award className="w-3.5 h-3.5" style={{ color: page.accent }} />
                )}
                <span className={`text-[11px] ${page.muted}`}>{m.label}</span>
              </div>
              <div className="text-[20px] font-bold tracking-tight tabular-nums-strict">
                {m.value}
              </div>
            </div>
          ))}
        </div>

        {/* Chips */}
        <div className="flex flex-wrap gap-2">
          {page.chips.map((chip) => (
            <span
              key={chip}
              className={`text-[11px] font-medium px-3 py-1 rounded-full border ${page.cardBg}`}
            >
              # {chip}
            </span>
          ))}
        </div>
      </div>

      <p className={`text-center text-[11px] ${page.muted}`}>
        点击底部任意位置，新页面会以该点击坐标为圆心扩散
      </p>
    </div>
  );
};

export const CircularRevealDemo: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [baseIdx, setBaseIdx] = useState(0);
  const [reveal, setReveal] = useState<RevealTransition | null>(null);
  const [lastOrigin, setLastOrigin] = useState('准备就绪');

  const activeVisualIdx = reveal ? reveal.targetIdx : baseIdx;

  const handleSelectTab = (idx: number, e: React.MouseEvent<HTMLButtonElement>) => {
    if (idx === activeVisualIdx) {
      hapticSound.tick(520);
      return;
    }

    const container = containerRef.current;
    if (!container) {
      setBaseIdx(idx);
      return;
    }

    const rect = container.getBoundingClientRect();
    const x = Math.round(e.clientX - rect.left);
    const y = Math.round(e.clientY - rect.top);
    const maxRadius = Math.ceil(
      Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y)) + 16
    );

    // If a transition is mid-flight, commit its target as the new base before starting next wave
    if (reveal) {
      setBaseIdx(reveal.targetIdx);
    }

    hapticSound.pop(520 + idx * 65);
    setLastOrigin(`(${x}, ${y}) R=${maxRadius}`);
    setReveal({
      id: Date.now(),
      targetIdx: idx,
      x,
      y,
      maxRadius,
    });
  };

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden select-none">
      {/* Outgoing / Settled Base Page */}
      <div className="absolute inset-0">
        <PageSurface page={TAB_PAGES[baseIdx]} originInfo={lastOrigin} />
      </div>

      {/* Incoming Circularly Expanding Page */}
      <AnimatePresence>
        {reveal && (
          <motion.div
            key={reveal.id}
            initial={{ clipPath: `circle(0px at ${reveal.x}px ${reveal.y}px)` }}
            animate={{ clipPath: `circle(${reveal.maxRadius}px at ${reveal.x}px ${reveal.y}px)` }}
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            onAnimationComplete={() => {
              setBaseIdx(reveal.targetIdx);
              setReveal(null);
            }}
            className="absolute inset-0 z-10 will-change-[clip-path]"
          >
            <PageSurface page={TAB_PAGES[reveal.targetIdx]} originInfo={lastOrigin} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Luminous Expanding Wavefront Ring */}
      <AnimatePresence>
        {reveal && (
          <motion.div
            key={`ring-${reveal.id}`}
            initial={{
              width: 16,
              height: 16,
              x: reveal.x - 8,
              y: reveal.y - 8,
              opacity: 0.9,
              scale: 1,
            }}
            animate={{
              scale: (reveal.maxRadius * 2) / 16,
              opacity: 0,
            }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            style={{ borderColor: TAB_PAGES[reveal.targetIdx].accent }}
            className="pointer-events-none absolute top-0 left-0 z-20 rounded-full border-2"
          />
        )}
      </AnimatePresence>

      {/* Floating Mini-App Bottom Tab Bar */}
      <div className="absolute inset-x-4 bottom-4 z-30">
        <div className="bg-white/90 backdrop-blur-xl border border-zinc-200/80 rounded-full p-1.5 shadow-[0_14px_34px_-10px_rgba(0,0,0,0.22)] grid grid-cols-4 gap-1">
          {TAB_PAGES.map((tab, idx) => {
            const selected = idx === activeVisualIdx;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={(e) => handleSelectTab(idx, e)}
                className={`relative flex flex-col items-center justify-center py-2 rounded-full transition-colors cursor-pointer ${
                  selected ? 'text-white' : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="circular-tab-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    style={{ backgroundColor: tab.accent }}
                    className="absolute inset-0 rounded-full shadow-xs"
                  />
                )}
                <span className="relative z-10">{tab.icon}</span>
                <span className="relative z-10 text-[10px] font-semibold mt-0.5">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
