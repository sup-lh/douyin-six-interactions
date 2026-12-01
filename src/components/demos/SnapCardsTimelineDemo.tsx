import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { ChevronUp, ChevronDown, Compass, Layers, Cpu, Rocket, Sparkles } from 'lucide-react';
import { hapticSound } from '../../utils/hapticSound';

interface MilestoneCard {
  id: string;
  step: string;
  time: string;
  title: string;
  desc: string;
  tag: string;
  color: string;
  icon: React.ReactNode;
}

const MILESTONES: MilestoneCard[] = [
  {
    id: 'm1',
    step: '01',
    time: '09:00',
    title: '采集灵动交互灵感',
    desc: '拆解核心微交互节点，把静态页面变成有呼吸感的界面。',
    tag: '灵感捕手',
    color: '#0EA5E9',
    icon: <Compass className="w-4 h-4" />,
  },
  {
    id: 'm2',
    step: '02',
    time: '11:30',
    title: '搭建物理运动曲线',
    desc: '用真实弹簧阻尼替代线性匀速，让位移具备轻重与惯性。',
    tag: '曲线调优',
    color: '#6366F1',
    icon: <Layers className="w-4 h-4" />,
  },
  {
    id: 'm3',
    step: '03',
    time: '14:20',
    title: '编排停稳画线节奏',
    desc: '卡片居中吸附停稳的瞬间，再触发侧边路径逐段绘制。',
    tag: '节奏编排',
    color: '#8B5CF6',
    icon: <Sparkles className="w-4 h-4" />,
  },
  {
    id: 'm4',
    step: '04',
    time: '17:00',
    title: '60fps 帧率压力实测',
    desc: '确保仅对 transform 与 stroke-dashoffset 做合成层动画。',
    tag: '性能优化',
    color: '#10B981',
    icon: <Cpu className="w-4 h-4" />,
  },
  {
    id: 'm5',
    step: '05',
    time: '20:00',
    title: '打包交付上线发布',
    desc: '从滑动到停靠再到画线，整套手势形成自然产品质感。',
    tag: '精致上线',
    color: '#F59E0B',
    icon: <Rocket className="w-4 h-4" />,
  },
];

type SnapPhase = 'idle' | 'dragging' | 'snapping' | 'drawing';

const CARD_H = 112;
const CARD_GAP = 14;
const PITCH = CARD_H + CARD_GAP;
const VIEWPORT_H = 340;
const CENTER_OFFSET = (VIEWPORT_H - CARD_H) / 2;

export const SnapCardsTimelineDemo: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [drawnIndex, setDrawnIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [phase, setPhase] = useState<SnapPhase>('idle');

  const pointerStartY = useRef<number | null>(null);
  const lastY = useRef<number>(0);
  const lastTime = useRef<number>(0);
  const velocityRef = useRef<number>(0);
  const settleTimerRef = useRef<number | null>(null);
  const wheelLockRef = useRef<number>(0);

  const scheduleSettleDraw = useCallback((targetIdx: number) => {
    if (settleTimerRef.current) {
      window.clearTimeout(settleTimerRef.current);
    }
    setPhase('snapping');
    hapticSound.snap();

    // Wait for the card spring to settle into the center before drawing the timeline segments
    settleTimerRef.current = window.setTimeout(() => {
      setPhase('drawing');
      setDrawnIndex(targetIdx);
      hapticSound.tick(760 + targetIdx * 80);
    }, 220);
  }, []);

  useEffect(() => {
    return () => {
      if (settleTimerRef.current) window.clearTimeout(settleTimerRef.current);
    };
  }, []);

  const goToIndex = useCallback(
    (nextIdx: number) => {
      const clamped = Math.max(0, Math.min(MILESTONES.length - 1, nextIdx));
      setActiveIndex(clamped);
      setDragOffset(0);
      scheduleSettleDraw(clamped);
    },
    [scheduleSettleDraw]
  );

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    if (settleTimerRef.current) window.clearTimeout(settleTimerRef.current);
    pointerStartY.current = e.clientY;
    lastY.current = e.clientY;
    lastTime.current = performance.now();
    velocityRef.current = 0;
    setPhase('dragging');
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartY.current === null) return;
    const now = performance.now();
    const dt = Math.max(8, now - lastTime.current);
    const dy = e.clientY - lastY.current;
    velocityRef.current = dy / dt; // px/ms
    lastY.current = e.clientY;
    lastTime.current = now;

    let raw = e.clientY - pointerStartY.current;
    // Rubber-band edge resistance when dragging past first or last card
    if (activeIndex === 0 && raw > 0) {
      raw = raw * 0.34;
    } else if (activeIndex === MILESTONES.length - 1 && raw < 0) {
      raw = raw * 0.34;
    }
    setDragOffset(raw);
  };

  const finishDrag = () => {
    if (pointerStartY.current === null) return;
    pointerStartY.current = null;
    const projected = dragOffset + velocityRef.current * 140;
    const deltaCards = Math.round(-projected / PITCH);
    const nextIdx = Math.max(0, Math.min(MILESTONES.length - 1, activeIndex + deltaCards));
    setDragOffset(0);
    setActiveIndex(nextIdx);
    scheduleSettleDraw(nextIdx);
  };

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const now = performance.now();
    if (now - wheelLockRef.current < 260) return;
    if (Math.abs(e.deltaY) < 12) return;
    wheelLockRef.current = now;
    const dir = e.deltaY > 0 ? 1 : -1;
    goToIndex(activeIndex + dir);
  };

  const trackY = CENTER_OFFSET - activeIndex * PITCH + dragOffset;

  // Timeline geometry (aligned cleanly alongside the viewport)
  const timelineHeight = 272;
  const nodeSpacing = timelineHeight / (MILESTONES.length - 1);

  return (
    <div className="h-full flex flex-col justify-between bg-[#F7F8FA] px-4 pt-4 pb-5 select-none">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-[11px] font-semibold tracking-wider uppercase text-sky-600">
              DEMO 04 · SNAP + DRAW
            </p>
            <h2 className="text-[19px] font-semibold text-zinc-900 tracking-tight">吸附卡加画线</h2>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => goToIndex(activeIndex - 1)}
              aria-label="上一张卡片"
              className="w-8 h-8 rounded-full bg-white border border-zinc-200 flex items-center justify-center text-zinc-700 disabled:opacity-35 hover:bg-zinc-50 cursor-pointer active:scale-95"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={activeIndex === MILESTONES.length - 1}
              onClick={() => goToIndex(activeIndex + 1)}
              aria-label="下一张卡片"
              className="w-8 h-8 rounded-full bg-white border border-zinc-200 flex items-center justify-center text-zinc-700 disabled:opacity-35 hover:bg-zinc-50 cursor-pointer active:scale-95"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 3-beat rhythm indicator */}
        <div className="grid grid-cols-3 gap-1.5 mb-3">
          {[
            { key: 'dragging', label: '① 上下滑动' },
            { key: 'snapping', label: '② 居中吸附' },
            { key: 'drawing', label: '③ 逐段画线' },
          ].map((item) => {
            const isCurrent =
              phase === item.key || (phase === 'idle' && item.key === 'drawing');
            return (
              <div
                key={item.key}
                className={`text-center text-[11px] py-1.5 rounded-xl border transition-all duration-200 ${
                  isCurrent
                    ? 'bg-sky-50 border-sky-200 text-sky-700 font-semibold'
                    : 'bg-white border-zinc-200/70 text-zinc-400'
                }`}
              >
                {item.label}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Split Stage: Vertical Snap Cards + Progressive SVG Timeline */}
      <div className="flex items-center gap-3 flex-1 min-h-0">
        {/* Draggable Snap Viewport */}
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onWheel={onWheel}
          style={{ height: VIEWPORT_H }}
          className="relative flex-1 overflow-hidden rounded-3xl bg-zinc-100/80 border border-zinc-200/80 cursor-grab active:cursor-grabbing touch-none"
        >
          {/* Center snap target guide frame */}
          <div
            style={{ top: CENTER_OFFSET - 3, height: CARD_H + 6 }}
            className="pointer-events-none absolute inset-x-2.5 rounded-[26px] border-2 border-sky-400/45 bg-sky-500/[0.03] z-0"
          />

          {/* Top & bottom soft gradient masks */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#F0F2F5] via-[#F0F2F5]/70 to-transparent z-20" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#F0F2F5] via-[#F0F2F5]/70 to-transparent z-20" />

          {/* Moving Card Track */}
          <motion.div
            animate={{ y: trackY }}
            transition={
              phase === 'dragging'
                ? { type: 'tween', duration: 0 }
                : { type: 'spring', stiffness: 360, damping: 32, mass: 0.9 }
            }
            className="absolute inset-x-3 top-0 z-10"
          >
            {MILESTONES.map((card, idx) => {
              const isActive = idx === activeIndex;
              return (
                <motion.div
                  key={card.id}
                  onClick={() => {
                    if (Math.abs(dragOffset) < 6) goToIndex(idx);
                  }}
                  animate={{
                    scale: isActive ? 1 : 0.93,
                    opacity: isActive ? 1 : 0.56,
                  }}
                  transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                  style={{ height: CARD_H, marginBottom: CARD_GAP }}
                  className={`rounded-2xl p-3.5 bg-white border transition-shadow ${
                    isActive
                      ? 'border-sky-300 shadow-[0_12px_28px_-10px_rgba(14,165,233,0.28)]'
                      : 'border-zinc-200/80 shadow-2xs'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span
                        style={{ backgroundColor: `${card.color}18`, color: card.color }}
                        className="w-7 h-7 rounded-xl flex items-center justify-center"
                      >
                        {card.icon}
                      </span>
                      <span className="text-[11px] font-mono font-semibold text-zinc-400">
                        STEP {card.step}
                      </span>
                    </div>
                    <span className="text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600">
                      {card.tag}
                    </span>
                  </div>
                  <h3 className="text-[14px] font-semibold text-zinc-900 leading-tight mb-1">
                    {card.title}
                  </h3>
                  <p className="text-[11.5px] text-zinc-500 leading-snug line-clamp-2">
                    {card.desc}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>

        {/* Side Progressive SVG Timeline */}
        <div className="w-[54px] shrink-0 flex flex-col items-center justify-center py-2">
          <div className="relative" style={{ width: 48, height: timelineHeight + 24 }}>
            <svg
              width="48"
              height={timelineHeight + 24}
              viewBox={`0 0 48 ${timelineHeight + 24}`}
              className="overflow-visible"
            >
              {/* Background dashed guide line */}
              <line
                x1="14"
                y1="12"
                x2="14"
                y2={timelineHeight + 12}
                stroke="#E4E4E7"
                strokeWidth="2.5"
                strokeDasharray="4 4"
                strokeLinecap="round"
              />

              {/* Progressive segment-by-segment drawn paths */}
              {MILESTONES.slice(0, -1).map((m, segIdx) => {
                const y1 = 12 + segIdx * nodeSpacing;
                const y2 = 12 + (segIdx + 1) * nodeSpacing;
                const isDrawn = segIdx < drawnIndex;
                return (
                  <motion.path
                    key={`seg-${m.id}`}
                    d={`M 14 ${y1} L 14 ${y2}`}
                    fill="none"
                    stroke={MILESTONES[segIdx + 1].color}
                    strokeWidth="3"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: isDrawn ? 1 : 0 }}
                    transition={{
                      duration: 0.34,
                      delay: isDrawn ? segIdx * 0.065 : 0,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  />
                );
              })}
            </svg>

            {/* Timeline Nodes */}
            {MILESTONES.map((m, idx) => {
              const top = 12 + idx * nodeSpacing;
              const reached = idx <= drawnIndex;
              const isCurrent = idx === drawnIndex;
              return (
                <button
                  key={`node-${m.id}`}
                  type="button"
                  onClick={() => goToIndex(idx)}
                  style={{ top: top - 10, left: 4 }}
                  className="absolute flex items-center gap-1.5 cursor-pointer group"
                >
                  <span className="relative flex items-center justify-center w-5 h-5">
                    {isCurrent && (
                      <motion.span
                        key={`pulse-${drawnIndex}`}
                        initial={{ scale: 0.7, opacity: 0.7 }}
                        animate={{ scale: 2.1, opacity: 0 }}
                        transition={{ duration: 0.65, ease: 'easeOut' }}
                        style={{ backgroundColor: m.color }}
                        className="absolute inset-0 rounded-full"
                      />
                    )}
                    <motion.span
                      animate={{
                        scale: isCurrent ? 1.15 : reached ? 1 : 0.8,
                        backgroundColor: reached ? m.color : '#FFFFFF',
                        borderColor: reached ? m.color : '#D4D4D8',
                      }}
                      transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                      className="relative z-10 w-3.5 h-3.5 rounded-full border-2 shadow-2xs"
                    />
                  </span>
                  <span
                    className={`text-[10px] font-mono transition-colors ${
                      isCurrent
                        ? 'text-zinc-900 font-bold'
                        : reached
                          ? 'text-zinc-600'
                          : 'text-zinc-400'
                    }`}
                  >
                    {m.time}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom tip */}
      <p className="text-center text-[11px] text-zinc-400 mt-3">
        在左侧卡片区上下拖拽或滚轮滚动，松手停稳后观察右侧时间线绘制
      </p>
    </div>
  );
};
