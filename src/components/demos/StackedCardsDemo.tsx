import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Layers, ChevronUp, ChevronDown, Clock, MapPin, Bell, CreditCard } from 'lucide-react';
import { hapticSound } from '../../utils/hapticSound';

interface DeckCard {
  id: string;
  category: string;
  time: string;
  title: string;
  detail: string;
  accent: string;
  iconBg: string;
  icon: React.ReactNode;
}

const CARDS: DeckCard[] = [
  {
    id: 'c1',
    category: '设计评审',
    time: '10:30',
    title: '微交互手势规范定稿会',
    detail: '3F 创意空间 · 演示 6 套动效参数与真机帧率',
    accent: 'text-amber-700',
    iconBg: 'bg-amber-100 text-amber-700',
    icon: <Clock className="w-4 h-4" />,
  },
  {
    id: 'c2',
    category: '出行提醒',
    time: '14:15',
    title: '虹桥 T2 航站楼 · MU5109',
    detail: '登机口 B28 已开放 · 预计提前 12 分钟登机',
    accent: 'text-sky-700',
    iconBg: 'bg-sky-100 text-sky-700',
    icon: <MapPin className="w-4 h-4" />,
  },
  {
    id: 'c3',
    category: '版本动态',
    time: '16:40',
    title: '小程序 v2.4 审核已通过',
    detail: '点击即可切换全量发布，当前灰度无异常报错',
    accent: 'text-emerald-700',
    iconBg: 'bg-emerald-100 text-emerald-700',
    icon: <Bell className="w-4 h-4" />,
  },
  {
    id: 'c4',
    category: '账单回执',
    time: '19:00',
    title: '云端渲染额度已自动续费',
    detail: '本月已使用 34% · 发票已归档至个人报销夹',
    accent: 'text-violet-700',
    iconBg: 'bg-violet-100 text-violet-700',
    icon: <CreditCard className="w-4 h-4" />,
  },
];

const CARD_HEIGHT = 104;
const EXPANDED_GAP = 12;
const STACK_PEEK = 15;

export const StackedCardsDemo: React.FC = () => {
  const [expanded, setExpanded] = useState(false);

  const toggle = () => {
    setExpanded((prev) => {
      const next = !prev;
      if (next) {
        CARDS.forEach((_, idx) => {
          window.setTimeout(() => hapticSound.tick(520 + idx * 90), idx * 52);
        });
      } else {
        hapticSound.pop(420);
      }
      return next;
    });
  };

  const containerHeight = expanded
    ? CARDS.length * CARD_HEIGHT + (CARDS.length - 1) * EXPANDED_GAP
    : CARD_HEIGHT + (CARDS.length - 1) * STACK_PEEK + 10;

  return (
    <div className="h-full flex flex-col bg-[#F8F7F3] px-5 pt-4 pb-5 select-none overflow-y-auto no-scrollbar">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-[11px] font-semibold tracking-wider uppercase text-amber-600">
            DEMO 03 · CARD STACK
          </p>
          <h2 className="text-[19px] font-semibold text-zinc-900 tracking-tight">叠卡展开</h2>
        </div>

        <button
          type="button"
          onClick={toggle}
          className="inline-flex items-center gap-1.5 text-xs font-medium bg-zinc-900 text-white px-3 py-1.5 rounded-full shadow-xs hover:bg-zinc-800 transition cursor-pointer active:scale-95"
        >
          {expanded ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              收起叠卡
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              展开全部 ({CARDS.length})
            </>
          )}
        </button>
      </div>

      {/* Space efficiency banner */}
      <div className="flex items-center justify-between bg-white border border-zinc-200/80 rounded-2xl px-3.5 py-2.5 mb-5">
        <div className="flex items-center gap-2 text-xs text-zinc-600">
          <Layers className="w-3.5 h-3.5 text-amber-600" />
          <span>{expanded ? '已按层级依次展开' : '4 张提醒叠放收纳中'}</span>
        </div>
        <span className="text-[11px] font-mono font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
          {expanded ? '452px' : '159px · 省 65%'}
        </span>
      </div>

      {/* Animated Card Deck Stage */}
      <motion.div
        animate={{ height: containerHeight }}
        transition={{ type: 'spring', stiffness: 280, damping: 28 }}
        className="relative w-full shrink-0"
      >
        {CARDS.map((card, index) => {
          const zIndex = CARDS.length - index;
          const stackedY = index * STACK_PEEK;
          const expandedY = index * (CARD_HEIGHT + EXPANDED_GAP);
          const stackedScale = 1 - index * 0.045;
          const stackedOpacity = 1 - index * 0.14;
          const staggerDelay = expanded
            ? index * 0.055
            : (CARDS.length - 1 - index) * 0.038;

          return (
            <motion.div
              key={card.id}
              onClick={toggle}
              initial={false}
              animate={{
                y: expanded ? expandedY : stackedY,
                scale: expanded ? 1 : stackedScale,
                opacity: expanded ? 1 : stackedOpacity,
              }}
              transition={{
                type: 'spring',
                stiffness: 340,
                damping: 26,
                mass: 0.88,
                delay: staggerDelay,
              }}
              style={{
                zIndex,
                height: CARD_HEIGHT,
                originX: 0.5,
                originY: 0,
              }}
              className="absolute inset-x-0 top-0 bg-white rounded-3xl border border-zinc-200/90 p-4 shadow-[0_10px_28px_-10px_rgba(0,0,0,0.12)] cursor-pointer flex flex-col justify-between hover:border-zinc-300"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-8 h-8 rounded-2xl flex items-center justify-center ${card.iconBg}`}
                  >
                    {card.icon}
                  </span>
                  <div>
                    <span className={`text-[11px] font-semibold ${card.accent}`}>
                      {card.category}
                    </span>
                    <h3 className="text-[14px] font-semibold text-zinc-900 leading-tight">
                      {card.title}
                    </h3>
                  </div>
                </div>
                <span className="text-[11px] font-mono text-zinc-400 bg-zinc-100 px-2 py-0.5 rounded-full">
                  {card.time}
                </span>
              </div>

              <motion.p
                animate={{ opacity: expanded || index === 0 ? 1 : 0.25 }}
                transition={{ duration: 0.2 }}
                className="text-xs text-zinc-500 truncate pl-10"
              >
                {card.detail}
              </motion.p>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Subtle below-deck placeholder content showing how stacking saves real estate */}
      <motion.div
        layout
        transition={{ type: 'spring', stiffness: 280, damping: 28 }}
        className="mt-5 rounded-3xl border border-dashed border-zinc-300/90 bg-white/70 p-4"
      >
        <p className="text-xs font-medium text-zinc-700 mb-1">下方模块自动让位</p>
        <p className="text-[11.5px] text-zinc-500 leading-relaxed">
          点击任意卡片即可在「层叠收纳」与「逐张展开」间切换，页面空间自然伸缩，层次清晰。
        </p>
      </motion.div>
    </div>
  );
};
