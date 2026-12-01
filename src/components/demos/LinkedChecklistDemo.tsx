import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, RotateCcw, Sparkles } from 'lucide-react';
import { hapticSound } from '../../utils/hapticSound';

interface TodoItem {
  id: string;
  title: string;
  tag: string;
  minutes: string;
}

const TODOS: TodoItem[] = [
  { id: 't1', title: '为提交按钮补全微弹与粒子反馈', tag: '动效', minutes: '10m' },
  { id: 't2', title: '对齐待办进度环与头部渐变氛围', tag: '联动', minutes: '15m' },
  { id: 't3', title: '调整叠卡景深缩放与交错延时', tag: '层次', minutes: '12m' },
  { id: 't4', title: '加入滚动吸附停稳后的画线节奏', tag: '节奏', minutes: '20m' },
  { id: 't5', title: '打磨滚轮惯性阻尼与越界回弹', tag: '手感', minutes: '18m' },
];

const THEMES = [
  {
    bg: 'linear-gradient(135deg, #1E293B 0%, #334155 100%)',
    ring: '#94A3B8',
    label: '待启动 · 勾选第一项唤醒页面',
    badgeBg: 'bg-white/12 text-slate-200',
  },
  {
    bg: 'linear-gradient(135deg, #1E3A8A 0%, #2563EB 100%)',
    ring: '#93C5FD',
    label: '刚刚起步 · 保持交互节奏',
    badgeBg: 'bg-white/15 text-blue-100',
  },
  {
    bg: 'linear-gradient(135deg, #3730A3 0%, #6366F1 100%)',
    ring: '#C7D2FE',
    label: '稳步推进 · 视觉氛围已同步升温',
    badgeBg: 'bg-white/15 text-indigo-100',
  },
  {
    bg: 'linear-gradient(135deg, #6D28D9 0%, #A855F7 100%)',
    ring: '#E9D5FF',
    label: '过半达成 · 精致感正在显现',
    badgeBg: 'bg-white/15 text-purple-100',
  },
  {
    bg: 'linear-gradient(135deg, #0F766E 0%, #14B8A6 100%)',
    ring: '#99F6E4',
    label: '临近收官 · 只差最后一步',
    badgeBg: 'bg-white/15 text-teal-100',
  },
  {
    bg: 'linear-gradient(135deg, #047857 0%, #10B981 55%, #34D399 100%)',
    ring: '#FFFFFF',
    label: '全部完成 · 整页进入高光态',
    badgeBg: 'bg-white/22 text-white',
  },
];

const RollingDigit: React.FC<{ digit: string }> = ({ digit }) => {
  const num = Number(digit);
  if (Number.isNaN(num)) {
    return <span>{digit}</span>;
  }
  return (
    <span className="inline-block relative h-[1.15em] w-[0.64em] overflow-hidden align-top">
      <motion.span
        animate={{ y: `-${num * 10}%` }}
        transition={{ type: 'spring', stiffness: 320, damping: 28, mass: 0.7 }}
        className="flex flex-col leading-[1.15em]"
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <span key={n} className="h-[1.15em] flex items-center justify-center">
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  );
};

const RollingNumber: React.FC<{ value: number; suffix?: string }> = ({ value, suffix = '' }) => {
  const str = String(value);
  return (
    <span className="inline-flex items-baseline tabular-nums-strict">
      {str.split('').map((ch, idx) => (
        <RollingDigit key={`${str.length}-${idx}`} digit={ch} />
      ))}
      {suffix && <span className="ml-0.5 text-[0.55em] opacity-80">{suffix}</span>}
    </span>
  );
};

export const LinkedChecklistDemo: React.FC = () => {
  const [checkedIds, setCheckedIds] = useState<string[]>(['t1']);

  const completed = checkedIds.length;
  const total = TODOS.length;
  const percent = Math.round((completed / total) * 100);
  const theme = THEMES[completed];

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - completed / total);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      if (!exists && next.length === total) {
        hapticSound.successChime();
      } else {
        hapticSound.pop(exists ? 390 : 580 + next.length * 45);
      }
      return next;
    });
  };

  return (
    <div className="h-full flex flex-col bg-[#F7F7F5] select-none overflow-hidden">
      {/* Dynamic linked top hero background */}
      <motion.div
        animate={{ background: theme.bg }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative px-5 pt-4 pb-6 text-white overflow-hidden"
      >
        {/* Subtle floating aura */}
        <motion.div
          animate={{
            scale: 0.9 + (completed / total) * 0.45,
            opacity: 0.16 + (completed / total) * 0.22,
          }}
          transition={{ duration: 0.7 }}
          className="pointer-events-none absolute -right-10 -top-10 w-44 h-44 rounded-full bg-white blur-2xl"
        />

        <div className="relative z-10 flex items-center justify-between mb-4">
          <div>
            <p className="text-[10px] font-semibold tracking-wider uppercase text-white/70">
              DEMO 02 · LINKED CASCADE
            </p>
            <h2 className="text-[18px] font-semibold tracking-tight">今日精致打磨清单</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setCheckedIds([]);
              hapticSound.tick(480);
            }}
            className="inline-flex items-center gap-1 text-[11px] font-medium bg-white/14 hover:bg-white/22 px-2.5 py-1.5 rounded-full backdrop-blur-xs transition cursor-pointer active:scale-95"
          >
            <RotateCcw className="w-3 h-3" />
            清空
          </button>
        </div>

        <div className="relative z-10 flex items-center gap-4">
          {/* Synchronized SVG Progress Ring */}
          <div className="relative w-[84px] h-[84px] shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 84 84" className="w-full h-full -rotate-90">
              <circle
                cx="42"
                cy="42"
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.18)"
                strokeWidth="7"
              />
              <motion.circle
                cx="42"
                cy="42"
                r={radius}
                fill="none"
                stroke={theme.ring}
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                animate={{ strokeDashoffset: dashOffset }}
                transition={{ type: 'spring', stiffness: 180, damping: 24 }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-[20px] font-bold tracking-tight">
                <RollingNumber value={percent} suffix="%" />
              </div>
            </div>
          </div>

          {/* Rolling counter & reactive mood */}
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-1.5 mb-1.5">
              <span className="text-[26px] font-bold leading-none">
                <RollingNumber value={completed} />
              </span>
              <span className="text-sm text-white/65 font-medium">/ {total} 项已完成</span>
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={completed}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.2 }}
                className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full ${theme.badgeBg}`}
              >
                {completed === total && <Sparkles className="w-3 h-3" />}
                <span>{theme.label}</span>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* Checklist items */}
      <div className="flex-1 px-4 py-4 space-y-2.5 overflow-y-auto no-scrollbar">
        {TODOS.map((item) => {
          const checked = checkedIds.includes(item.id);
          return (
            <motion.button
              key={item.id}
              type="button"
              layout
              whileTap={{ scale: 0.98 }}
              onClick={() => toggleItem(item.id)}
              className={`w-full text-left flex items-center gap-3 p-3.5 rounded-2xl border transition-colors cursor-pointer ${
                checked
                  ? 'bg-emerald-50/70 border-emerald-200/80'
                  : 'bg-white border-zinc-200/80 hover:border-zinc-300 shadow-[0_2px_10px_rgba(0,0,0,0.02)]'
              }`}
            >
              {/* Spring checkbox */}
              <motion.span
                animate={{
                  scale: checked ? [1, 1.18, 1] : 1,
                  backgroundColor: checked ? '#10B981' : '#FFFFFF',
                  borderColor: checked ? '#10B981' : '#D4D4D8',
                }}
                transition={{ duration: 0.25 }}
                className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0"
              >
                <AnimatePresence>
                  {checked && (
                    <motion.span
                      initial={{ scale: 0, rotate: -20 }}
                      animate={{ scale: 1, rotate: 0 }}
                      exit={{ scale: 0 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 24 }}
                    >
                      <Check className="w-3 h-3 text-white stroke-[3]" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.span>

              <div className="flex-1 min-w-0">
                <div className="relative inline-block max-w-full">
                  <span
                    className={`text-[13.5px] font-medium block truncate transition-colors duration-200 ${
                      checked ? 'text-zinc-400' : 'text-zinc-800'
                    }`}
                  >
                    {item.title}
                  </span>
                  <motion.span
                    initial={false}
                    animate={{ scaleX: checked ? 1 : 0 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    style={{ originX: 0 }}
                    className="pointer-events-none absolute left-0 right-0 top-1/2 h-[1.5px] bg-zinc-400/80"
                  />
                </div>
              </div>

              <span
                className={`text-[10.5px] font-medium px-2 py-0.5 rounded-full shrink-0 ${
                  checked
                    ? 'bg-emerald-100/80 text-emerald-700'
                    : 'bg-zinc-100 text-zinc-500'
                }`}
              >
                {item.tag}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Footer quick action */}
      <div className="px-4 pb-4 pt-1 flex items-center justify-between text-[11px] text-zinc-400">
        <span>勾选任意一项，观察 4 处同步响应</span>
        <button
          type="button"
          onClick={() => {
            if (completed === total) {
              setCheckedIds([]);
              hapticSound.tick(480);
            } else {
              setCheckedIds(TODOS.map((t) => t.id));
              hapticSound.successChime();
            }
          }}
          className="text-indigo-600 font-medium hover:underline cursor-pointer"
        >
          {completed === total ? '全部重置' : '一键全选'}
        </button>
      </div>
    </div>
  );
};
