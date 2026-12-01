import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, Headphones, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { INTERACTIONS, type InteractionId } from './data/interactions';
import { hapticSound } from './utils/hapticSound';
import { CompletionButtonDemo } from './components/demos/CompletionButtonDemo';
import { LinkedChecklistDemo } from './components/demos/LinkedChecklistDemo';
import { StackedCardsDemo } from './components/demos/StackedCardsDemo';
import { SnapCardsTimelineDemo } from './components/demos/SnapCardsTimelineDemo';
import { InertiaWheelDemo } from './components/demos/InertiaWheelDemo';
import { CircularRevealDemo } from './components/demos/CircularRevealDemo';

const renderDemo = (id: InteractionId) => {
  switch (id) {
    case 'completion-button':
      return <CompletionButtonDemo />;
    case 'linked-checklist':
      return <LinkedChecklistDemo />;
    case 'stacked-cards':
      return <StackedCardsDemo />;
    case 'snap-timeline':
      return <SnapCardsTimelineDemo />;
    case 'inertia-wheel':
      return <InertiaWheelDemo />;
    case 'circular-reveal':
      return <CircularRevealDemo />;
  }
};

export const App: React.FC = () => {
  const [activeId, setActiveId] = useState<InteractionId>('completion-button');
  const [soundOn, setSoundOn] = useState(true);

  const activeIdx = INTERACTIONS.findIndex((i) => i.id === activeId);
  const activeSpec = INTERACTIONS[activeIdx];

  const selectByIndex = (idx: number) => {
    const safeIdx = (idx + INTERACTIONS.length) % INTERACTIONS.length;
    setActiveId(INTERACTIONS[safeIdx].id);
    hapticSound.tick(640 + safeIdx * 35);
  };

  useEffect(() => {
    hapticSound.enabled = soundOn;
  }, [soundOn]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '6') {
        selectByIndex(Number(e.key) - 1);
      } else if (e.key === 'ArrowRight') {
        selectByIndex(activeIdx + 1);
      } else if (e.key === 'ArrowLeft') {
        selectByIndex(activeIdx - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIdx]);

  return (
    <div className="min-h-screen bg-[#F3F2EE] text-[#17171B]">
      {/* Subtle architectural dot background */}
      <div
        className="pointer-events-none fixed inset-0 opacity-[0.35]"
        style={{
          backgroundImage: 'radial-gradient(#C8C6BE 1px, transparent 1px)',
          backgroundSize: '22px 22px',
        }}
      />

      <div className="relative z-10 max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-10">
        {/* Top bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 mb-7">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-zinc-900 text-white flex items-center justify-center shadow-sm">
              <Sparkles className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-semibold tracking-tight text-zinc-900">MicroCraft</h1>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-white border border-zinc-200/90 text-zinc-600">
                  6 种精致交互实验室
                </span>
              </div>
              <p className="text-xs text-zinc-500">
                让 AI 生成的 App 与小程序告别「能点但普通」，补齐连贯动画与微反馈
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:inline-flex items-center gap-1.5 text-xs text-zinc-500 bg-white/90 border border-zinc-200/80 px-3 py-1.5 rounded-full">
              <Headphones className="w-3.5 h-3.5 text-indigo-500" />
              <span>抖音音频解析落地 · 键盘 1–6 快速切换</span>
            </div>
            <button
              type="button"
              onClick={() => setSoundOn((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-medium bg-white border border-zinc-200/90 hover:border-zinc-300 px-3 py-1.5 rounded-full shadow-2xs transition cursor-pointer active:scale-95"
            >
              {soundOn ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                  触感音效：开
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-zinc-400" />
                  触感音效：关
                </>
              )}
            </button>
          </div>
        </header>

        {/* Main Studio Grid */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left Panel: Selector + Audio Transcript Quote & Choreography Breakdown */}
          <section className="lg:col-span-7 space-y-5">
            {/* 6 Interaction Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {INTERACTIONS.map((item) => {
                const isSelected = item.id === activeId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveId(item.id);
                      hapticSound.tick(680);
                    }}
                    className={`relative text-left rounded-2xl p-3.5 border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-white border-zinc-900 shadow-[0_12px_28px_-14px_rgba(0,0,0,0.22)]'
                        : 'bg-white/75 border-zinc-200/80 hover:bg-white hover:border-zinc-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span
                        style={{
                          backgroundColor: isSelected ? item.accent : '#F4F4F5',
                          color: isSelected ? '#FFFFFF' : '#71717A',
                        }}
                        className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full transition-colors"
                      >
                        {item.index}
                      </span>
                      {isSelected && (
                        <span
                          style={{ backgroundColor: item.accent }}
                          className="w-2 h-2 rounded-full"
                        />
                      )}
                    </div>
                    <h2 className="text-[14px] font-semibold text-zinc-900 leading-tight mb-0.5">
                      {item.title}
                    </h2>
                    <p className="text-[11px] text-zinc-500 line-clamp-2 leading-relaxed">
                      {item.summary}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Active Interaction Detail & Choreography Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSpec.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="bg-white rounded-3xl border border-zinc-200/90 p-6 shadow-[0_14px_40px_-18px_rgba(0,0,0,0.08)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`text-xs font-mono font-semibold px-2.5 py-1 rounded-full border ${activeSpec.accentBg}`}
                    >
                      交互 {activeSpec.index}
                    </span>
                    <h3 className="text-xl font-bold tracking-tight text-zinc-900">
                      {activeSpec.title}
                    </h3>
                    <span className="text-xs font-mono text-zinc-400 hidden sm:inline">
                      {activeSpec.english}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => selectByIndex(activeIdx - 1)}
                      aria-label="上一个交互"
                      className="w-8 h-8 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-600 hover:bg-zinc-50 cursor-pointer active:scale-95"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => selectByIndex(activeIdx + 1)}
                      aria-label="下一个交互"
                      className="w-8 h-8 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-600 hover:bg-zinc-50 cursor-pointer active:scale-95"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Verbatim Audio Quote */}
                <blockquote className="relative pl-4 py-1 mb-5 border-l-[3px] border-zinc-900 bg-zinc-50/90 rounded-r-2xl pr-4">
                  <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                    原视频语音要点
                  </p>
                  <p className="text-[13.5px] text-zinc-700 leading-relaxed">
                    「{activeSpec.audioQuote}」
                  </p>
                </blockquote>

                {/* Motion Stages */}
                <div className="mb-5">
                  <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-2.5">
                    动效编排拆解
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {activeSpec.stages.map((stage, idx) => (
                      <div
                        key={stage}
                        className="rounded-2xl bg-[#F8F7F4] border border-zinc-200/70 px-3 py-2.5"
                      >
                        <div
                          style={{ color: activeSpec.accent }}
                          className="text-[10px] font-mono font-bold mb-0.5"
                        >
                          STAGE 0{idx + 1}
                        </div>
                        <div className="text-xs font-medium text-zinc-800">{stage}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Engineering Implementation Notes */}
                <div className="rounded-2xl bg-zinc-900 text-zinc-100 px-4 py-3 flex items-start gap-3">
                  <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-md bg-white/12 text-emerald-300 shrink-0 mt-0.5">
                    IMPL
                  </span>
                  <p className="text-xs text-zinc-300 leading-relaxed">{activeSpec.techNotes}</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </section>

          {/* Right Panel: Realistic Interactive Mobile Device Showcase */}
          <section className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-[388px] rounded-[50px] bg-[#141417] p-[11px] shadow-[0_32px_70px_-24px_rgba(0,0,0,0.45),0_0_0_1px_rgba(255,255,255,0.08)_inset]">
              {/* Side hardware accents */}
              <span className="pointer-events-none hidden sm:block absolute -left-[3px] top-28 w-[3px] h-10 bg-zinc-700 rounded-l-sm" />
              <span className="pointer-events-none hidden sm:block absolute -left-[3px] top-44 w-[3px] h-14 bg-zinc-700 rounded-l-sm" />
              <span className="pointer-events-none hidden sm:block absolute -right-[3px] top-36 w-[3px] h-16 bg-zinc-700 rounded-r-sm" />

              {/* Inner Screen */}
              <div className="relative w-full h-[690px] rounded-[40px] bg-white overflow-hidden flex flex-col">
                {/* Mobile Status Bar + Dynamic Island */}
                <div className="relative z-40 h-11 px-6 flex items-center justify-between bg-transparent shrink-0 select-none pointer-events-none">
                  <span className="text-[12px] font-semibold tracking-tight text-zinc-800 tabular-nums-strict">
                    09:41
                  </span>
                  <div className="w-[96px] h-[25px] rounded-full bg-[#111114] flex items-center justify-end pr-2.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400/75" />
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-800">
                    <span>5G</span>
                    <span className="w-5 h-2.5 rounded-[3px] border border-zinc-800 p-[1.5px] flex items-center">
                      <span className="w-full h-full bg-zinc-800 rounded-[1px]" />
                    </span>
                  </div>
                </div>

                {/* Live Interactive Demo Viewport */}
                <div className="relative flex-1 min-h-0 overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeId}
                      initial={{ opacity: 0, scale: 0.985 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.985 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full w-full"
                    >
                      {renderDemo(activeId)}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Home indicator */}
                <div className="pointer-events-none absolute bottom-1.5 inset-x-0 z-40 flex justify-center">
                  <span className="w-28 h-1 rounded-full bg-zinc-900/20" />
                </div>
              </div>
            </div>

            <p className="text-xs text-zinc-400 mt-3.5 text-center">
              可直接在右侧真机视口内点击、拖拽、滚轮抛甩体验全部 6 种交互
            </p>
          </section>
        </main>
      </div>
    </div>
  );
};

export default App;
