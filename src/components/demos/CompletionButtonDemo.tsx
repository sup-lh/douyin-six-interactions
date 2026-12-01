import React, { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Sparkles, CheckCircle2, Send, ShieldCheck } from 'lucide-react';
import { hapticSound } from '../../utils/hapticSound';

type ButtonPhase = 'idle' | 'shrinking' | 'drawing' | 'done';

interface Particle {
  id: number;
  angle: number;
  distance: number;
  size: number;
  color: string;
  shape: 'dot' | 'pill' | 'diamond';
  delay: number;
}

const PARTICLE_COLORS = ['#10B981', '#34D399', '#F59E0B', '#6366F1', '#38BDF8', '#F472B6'];

const PARTICLES: Particle[] = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2 + (i % 2 === 0 ? 0.08 : -0.06);
  return {
    id: i,
    angle,
    distance: i % 3 === 0 ? 64 : i % 3 === 1 ? 52 : 42,
    size: i % 3 === 0 ? 7 : i % 3 === 1 ? 5.5 : 4.5,
    color: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
    shape: i % 3 === 0 ? 'pill' : i % 3 === 1 ? 'dot' : 'diamond',
    delay: (i % 4) * 0.018,
  };
});

interface Scenario {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  cta: string;
  doneTitle: string;
  icon: React.ReactNode;
}

const SCENARIOS: Scenario[] = [
  {
    id: 'checkin',
    badge: '每日习惯',
    title: '晨间 25 分钟深度专注',
    subtitle: '连续打卡第 14 天 · 完成后点亮今日徽章',
    cta: '完成今日打卡',
    doneTitle: '已点亮第 14 天专注徽章',
    icon: <Sparkles className="w-4 h-4 text-emerald-600" />,
  },
  {
    id: 'approve',
    badge: '审批流程',
    title: '小程序 v2.4 发版确认',
    subtitle: '构建产物与灰度指标均已通过检查',
    cta: '确认通过并发布',
    doneTitle: '审批已通过 · 正在推送上线',
    icon: <ShieldCheck className="w-4 h-4 text-indigo-600" />,
  },
  {
    id: 'send',
    badge: '即时同步',
    title: '发送交互验收报告',
    subtitle: '已附带 6 项动效规范与帧率录屏',
    cta: '立即发送报告',
    doneTitle: '报告已送达设计评审群',
    icon: <Send className="w-4 h-4 text-sky-600" />,
  },
];

export const CompletionButtonDemo: React.FC = () => {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [phase, setPhase] = useState<ButtonPhase>('idle');
  const [burstKey, setBurstKey] = useState(0);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const reset = useCallback(() => {
    clearTimers();
    setPhase('idle');
    hapticSound.tick(520);
  }, []);

  const triggerComplete = useCallback(() => {
    if (phase !== 'idle') {
      reset();
      return;
    }
    clearTimers();
    setPhase('shrinking');
    hapticSound.pop(480);

    const t1 = window.setTimeout(() => {
      setPhase('drawing');
      setBurstKey((k) => k + 1);
      hapticSound.successChime();
    }, 240);

    const t2 = window.setTimeout(() => {
      setPhase('done');
    }, 760);

    timersRef.current = [t1, t2];
  }, [phase, reset]);

  const scenario = SCENARIOS[scenarioIdx];
  const isCompact = phase !== 'idle';

  const phaseIndex =
    phase === 'idle' ? 0 : phase === 'shrinking' ? 1 : phase === 'drawing' ? 2 : 3;

  return (
    <div className="h-full flex flex-col justify-between bg-[#FAFAF8] px-5 pt-4 pb-6 select-none">
      {/* Top header */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-[11px] font-semibold tracking-wider uppercase text-emerald-600">
              DEMO 01 · COMPLETION
            </p>
            <h2 className="text-[19px] font-semibold text-zinc-900 tracking-tight">完成反馈按钮</h2>
          </div>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-900 bg-white border border-zinc-200/80 px-2.5 py-1.5 rounded-full shadow-2xs transition cursor-pointer active:scale-95"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            重置
          </button>
        </div>

        {/* Scenario switcher */}
        <div className="grid grid-cols-3 gap-1.5 bg-zinc-200/60 p-1 rounded-2xl mb-5">
          {SCENARIOS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                clearTimers();
                setScenarioIdx(idx);
                setPhase('idle');
                hapticSound.tick(680);
              }}
              className={`relative py-1.5 text-xs font-medium rounded-xl transition cursor-pointer ${
                idx === scenarioIdx ? 'text-zinc-900' : 'text-zinc-500 hover:text-zinc-700'
              }`}
            >
              {idx === scenarioIdx && (
                <motion.span
                  layoutId="scenario-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 bg-white rounded-xl shadow-xs"
                />
              )}
              <span className="relative z-10">{item.badge}</span>
            </button>
          ))}
        </div>

        {/* Task card */}
        <motion.div
          layout
          className="bg-white rounded-3xl border border-zinc-200/80 p-5 shadow-[0_8px_30px_rgba(0,0,0,0.04)]"
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="w-8 h-8 rounded-2xl bg-zinc-100 flex items-center justify-center">
              {scenario.icon}
            </span>
            <span className="text-xs font-medium text-zinc-500">{scenario.badge}</span>
            <span className="ml-auto text-[11px] font-mono text-zinc-400">
              {phase === 'idle' ? 'READY' : phase === 'done' ? 'DONE' : 'ACTIVE'}
            </span>
          </div>

          <h3 className="text-[17px] font-semibold text-zinc-900 leading-snug mb-1">
            {scenario.title}
          </h3>
          <p className="text-xs text-zinc-500 leading-relaxed mb-7">{scenario.subtitle}</p>

          {/* Interactive Morphing Completion Button Stage */}
          <div className="relative flex flex-col items-center justify-center min-h-[120px]">
            {/* Ambient radial halo */}
            <AnimatePresence>
              {(phase === 'drawing' || phase === 'done') && (
                <motion.div
                  key={`halo-${burstKey}`}
                  initial={{ scale: 0.4, opacity: 0.65 }}
                  animate={{ scale: 2.35, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
                  className="pointer-events-none absolute w-14 h-14 rounded-full border-2 border-emerald-400"
                />
              )}
            </AnimatePresence>

            {/* Radial Particle Burst */}
            <AnimatePresence>
              {(phase === 'drawing' || phase === 'done') && (
                <div
                  key={`burst-${burstKey}`}
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                >
                  {PARTICLES.map((p) => {
                    const tx = Math.cos(p.angle) * p.distance;
                    const ty = Math.sin(p.angle) * p.distance;
                    const deg = (p.angle * 180) / Math.PI;
                    return (
                      <motion.span
                        key={p.id}
                        initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: deg }}
                        animate={{
                          x: tx,
                          y: ty,
                          scale: [0, 1.25, 0.2],
                          opacity: [1, 1, 0],
                          rotate: deg + 35,
                        }}
                        transition={{
                          duration: 0.66,
                          delay: p.delay,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        style={{
                          position: 'absolute',
                          width: p.shape === 'pill' ? p.size * 1.9 : p.size,
                          height: p.shape === 'pill' ? p.size * 0.62 : p.size,
                          backgroundColor: p.color,
                          borderRadius: p.shape === 'diamond' ? 2 : 999,
                        }}
                      />
                    );
                  })}
                </div>
              )}
            </AnimatePresence>

            {/* The Morphing Button */}
            <motion.button
              type="button"
              onClick={triggerComplete}
              whileTap={{ scale: 0.94 }}
              animate={{
                width: isCompact ? 60 : 232,
                height: 60,
                borderRadius: 999,
                backgroundColor: isCompact ? '#10B981' : '#18181B',
                boxShadow: isCompact
                  ? '0 14px 32px -6px rgba(16, 185, 129, 0.5)'
                  : '0 12px 26px -8px rgba(24, 24, 27, 0.38)',
              }}
              transition={{
                type: 'spring',
                stiffness: 430,
                damping: 26,
                mass: 0.85,
              }}
              aria-label={scenario.cta}
              className="relative z-10 flex items-center justify-center text-white font-medium text-[15px] overflow-hidden cursor-pointer"
            >
              <AnimatePresence mode="wait" initial={false}>
                {phase === 'idle' ? (
                  <motion.span
                    key="label"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.72 }}
                    transition={{ duration: 0.16 }}
                    className="whitespace-nowrap flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    {scenario.cta}
                  </motion.span>
                ) : (
                  <motion.svg
                    key="check"
                    viewBox="0 0 28 28"
                    className="w-7 h-7"
                    initial={{ scale: 0.65, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                  >
                    <motion.path
                      d="M6.5 14.5 L11.8 19.6 L21.8 9.2"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0, opacity: 0.2 }}
                      animate={{
                        pathLength: phase === 'drawing' || phase === 'done' ? 1 : 0,
                        opacity: phase === 'drawing' || phase === 'done' ? 1 : 0.2,
                      }}
                      transition={{
                        pathLength: { duration: 0.36, ease: [0.22, 1, 0.36, 1] },
                        opacity: { duration: 0.12 },
                      }}
                    />
                  </motion.svg>
                )}
              </AnimatePresence>
            </motion.button>

            {/* Status toast underneath */}
            <div className="h-6 mt-4 flex items-center justify-center">
              <AnimatePresence mode="wait">
                {phase === 'done' ? (
                  <motion.p
                    key="done-msg"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="text-xs font-medium text-emerald-600"
                  >
                    {scenario.doneTitle} · 再次点击可复原
                  </motion.p>
                ) : (
                  <motion.p
                    key="hint-msg"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-[11px] text-zinc-400"
                  >
                    轻触按钮，观察「收缩 → 画勾 → 粒子」三段反馈
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Live Choreography Stepper */}
      <div className="bg-white rounded-2xl border border-zinc-200/80 p-3.5">
        <p className="text-[11px] font-medium text-zinc-400 mb-2.5">实时反馈阶段</p>
        <div className="grid grid-cols-3 gap-2">
          {[
            { step: 1, label: '收缩成圆' },
            { step: 2, label: '一笔对勾' },
            { step: 3, label: '粒子迸发' },
          ].map((item) => {
            const active = phaseIndex >= item.step;
            return (
              <div
                key={item.step}
                className={`rounded-xl px-2.5 py-2 border text-center transition-all duration-300 ${
                  active
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700 font-semibold'
                    : 'bg-zinc-50 border-zinc-100 text-zinc-400'
                }`}
              >
                <div className="text-[10px] font-mono mb-0.5">0{item.step}</div>
                <div className="text-xs">{item.label}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
