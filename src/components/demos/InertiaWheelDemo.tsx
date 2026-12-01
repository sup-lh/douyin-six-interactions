import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Sparkles, ArrowUpDown, Zap } from 'lucide-react';
import { hapticSound } from '../../utils/hapticSound';

type WheelPhysicsState = 'idle' | 'dragging' | 'inertia' | 'rubberband' | 'snapped';

interface WheelColumnProps {
  items: string[];
  value: number;
  unitLabel: string;
  onChange: (idx: number) => void;
  onPhysicsChange: (state: WheelPhysicsState, velocity: number) => void;
  flingTrigger?: { id: number; velocity: number } | null;
}

const ITEM_H = 44;
const VISIBLE_H = 220;

const WheelColumn: React.FC<WheelColumnProps> = ({
  items,
  value,
  unitLabel,
  onChange,
  onPhysicsChange,
  flingTrigger,
}) => {
  const maxOffset = (items.length - 1) * ITEM_H;
  const [offset, setOffset] = useState(value * ITEM_H);

  const offsetRef = useRef(value * ITEM_H);
  const velocityRef = useRef(0); // px / ms
  const rafRef = useRef<number | null>(null);
  const draggingRef = useRef(false);
  const startYRef = useRef(0);
  const startOffsetRef = useRef(0);
  const lastYRef = useRef(0);
  const lastTimeRef = useRef(0);
  const lastTickIdxRef = useRef(value);
  const bouncedRef = useRef(false);

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const syncOffset = useCallback(
    (next: number) => {
      offsetRef.current = next;
      setOffset(next);
      const nearest = Math.max(0, Math.min(items.length - 1, Math.round(next / ITEM_H)));
      if (nearest !== lastTickIdxRef.current) {
        lastTickIdxRef.current = nearest;
        onChange(nearest);
        hapticSound.tick(620 + (nearest % 6) * 28);
      }
    },
    [items.length, onChange]
  );

  const runMomentum = useCallback(() => {
    stopRaf();
    bouncedRef.current = false;
    let prevTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(32, Math.max(4, now - prevTime));
      prevTime = now;

      let pos = offsetRef.current;
      let vel = velocityRef.current;

      const outLow = pos < 0;
      const outHigh = pos > maxOffset;

      if (outLow || outHigh) {
        // Elastic rubber-band spring pull back toward boundary
        const bound = outLow ? 0 : maxOffset;
        const displacement = pos - bound;
        if (!bouncedRef.current && Math.abs(displacement) > 8) {
          bouncedRef.current = true;
          hapticSound.bounce();
        }
        const springAcc = -displacement * 0.018;
        vel = (vel + springAcc * dt) * Math.pow(0.84, dt / 16);
        pos += vel * dt;
        velocityRef.current = vel;
        syncOffset(pos);
        onPhysicsChange('rubberband', vel);

        if (Math.abs(displacement) < 0.45 && Math.abs(vel) < 0.02) {
          velocityRef.current = 0;
          syncOffset(bound);
          onPhysicsChange('snapped', 0);
          rafRef.current = null;
          return;
        }
        rafRef.current = requestAnimationFrame(step);
        return;
      }

      // Free inertia coasting inside bounds
      pos += vel * dt;
      // Exponential friction decay
      vel *= Math.pow(0.942, dt / 16);

      // Soft overscroll entry if flinging past edge
      if (pos < 0 || pos > maxOffset) {
        vel *= 0.62;
      }

      if (Math.abs(vel) < 0.08 && pos >= 0 && pos <= maxOffset) {
        // Transition to magnetic detent snap
        const targetIdx = Math.max(0, Math.min(items.length - 1, Math.round(pos / ITEM_H)));
        const targetPos = targetIdx * ITEM_H;
        const diff = targetPos - pos;
        pos += diff * Math.min(1, 0.24 * (dt / 16));
        velocityRef.current = 0;
        syncOffset(pos);

        if (Math.abs(diff) < 0.4) {
          syncOffset(targetPos);
          onPhysicsChange('snapped', 0);
          hapticSound.snap();
          rafRef.current = null;
          return;
        }
        onPhysicsChange('inertia', vel);
        rafRef.current = requestAnimationFrame(step);
        return;
      }

      velocityRef.current = vel;
      syncOffset(pos);
      onPhysicsChange('inertia', vel);
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  }, [items.length, maxOffset, onPhysicsChange, stopRaf, syncOffset]);

  // Allow external programmatic fling button to demonstrate inertia & rubber-band
  useEffect(() => {
    if (!flingTrigger) return;
    velocityRef.current = flingTrigger.velocity;
    runMomentum();
  }, [flingTrigger, runMomentum]);

  // Sync external value changes when idle
  useEffect(() => {
    if (!draggingRef.current && rafRef.current === null) {
      const target = value * ITEM_H;
      if (Math.abs(offsetRef.current - target) > 1) {
        offsetRef.current = target;
        setOffset(target);
        lastTickIdxRef.current = value;
      }
    }
  }, [value]);

  useEffect(() => () => stopRaf(), [stopRaf]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    stopRaf();
    draggingRef.current = true;
    startYRef.current = e.clientY;
    startOffsetRef.current = offsetRef.current;
    lastYRef.current = e.clientY;
    lastTimeRef.current = performance.now();
    velocityRef.current = 0;
    onPhysicsChange('dragging', 0);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const now = performance.now();
    const dt = Math.max(6, now - lastTimeRef.current);
    const dy = e.clientY - lastYRef.current;
    // Negative dy means moving finger upward -> scrolling down to larger index
    const instVel = -dy / dt;
    velocityRef.current = velocityRef.current * 0.4 + instVel * 0.6;
    lastYRef.current = e.clientY;
    lastTimeRef.current = now;

    const raw = startOffsetRef.current - (e.clientY - startYRef.current);
    let damped = raw;
    if (raw < 0) {
      // Progressive rubber-band stretch past top
      damped = -(Math.abs(raw) * 95) / (Math.abs(raw) + 165);
      onPhysicsChange('rubberband', velocityRef.current);
    } else if (raw > maxOffset) {
      const over = raw - maxOffset;
      damped = maxOffset + (over * 95) / (over + 165);
      onPhysicsChange('rubberband', velocityRef.current);
    } else {
      onPhysicsChange('dragging', velocityRef.current);
    }
    syncOffset(damped);
  };

  const onPointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    runMomentum();
  };

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    stopRaf();
    velocityRef.current = Math.max(-2.6, Math.min(2.6, velocityRef.current + e.deltaY * 0.011));
    runMomentum();
  };

  const centerY = VISIBLE_H / 2 - ITEM_H / 2;
  const activeFloat = offset / ITEM_H;

  return (
    <div
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onWheel={onWheel}
      style={{ height: VISIBLE_H }}
      className="relative flex-1 overflow-hidden cursor-grab active:cursor-grabbing touch-none"
    >
      {/* Side precision tick ruler */}
      <div className="pointer-events-none absolute right-2 inset-y-0 w-4 flex flex-col justify-center">
        {Array.from({ length: 17 }, (_, i) => {
          const dist = Math.abs(i - 8);
          const major = i % 2 === 0;
          return (
            <div
              key={i}
              style={{
                width: i === 8 ? 14 : major ? 9 : 5,
                opacity: Math.max(0.15, 1 - dist * 0.11),
              }}
              className={`ml-auto my-[4.5px] h-[1.5px] rounded-full ${
                i === 8 ? 'bg-pink-500' : 'bg-zinc-400'
              }`}
            />
          );
        })}
      </div>

      {/* Cylindrical 3D-perspective items */}
      <div className="relative w-full h-full">
        {items.map((label, idx) => {
          const delta = idx - activeFloat;
          if (Math.abs(delta) > 3.6) return null;
          const y = centerY + delta * ITEM_H;
          const rotateX = Math.max(-68, Math.min(68, -delta * 21));
          const scale = Math.max(0.76, 1 - Math.abs(delta) * 0.08);
          const opacity = Math.max(0.14, 1 - Math.abs(delta) * 0.3);
          const isCenter = Math.abs(delta) < 0.45;

          return (
            <div
              key={label}
              onClick={() => {
                if (Math.abs(velocityRef.current) < 0.05) {
                  stopRaf();
                  const target = idx * ITEM_H;
                  velocityRef.current = (target - offsetRef.current) * 0.012;
                  runMomentum();
                }
              }}
              style={{
                height: ITEM_H,
                transform: `translateY(${y}px) perspective(460px) rotateX(${rotateX}deg) scale(${scale})`,
                opacity,
              }}
              className={`absolute inset-x-0 top-0 flex items-center justify-center pr-4 tabular-nums-strict transition-colors ${
                isCenter
                  ? 'text-[24px] font-bold text-zinc-900'
                  : 'text-[19px] font-medium text-zinc-500'
              }`}
            >
              <span>{label}</span>
              {isCenter && (
                <span className="ml-1 text-[11px] font-medium text-pink-600">{unitLabel}</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

const STATE_META: Record<WheelPhysicsState, { label: string; color: string }> = {
  idle: { label: '待机 · 轻滑滚轮', color: 'bg-zinc-100 text-zinc-600' },
  dragging: { label: '手指跟手拖动', color: 'bg-sky-50 text-sky-700' },
  inertia: { label: '惯性减速滑行中', color: 'bg-pink-50 text-pink-700' },
  rubberband: { label: '越界橡皮筋回弹！', color: 'bg-amber-50 text-amber-700' },
  snapped: { label: '精准刻度吸附', color: 'bg-emerald-50 text-emerald-700' },
};

export const InertiaWheelDemo: React.FC = () => {
  const [hour, setHour] = useState(8);
  const [minute, setMinute] = useState(30);
  const [physicsState, setPhysicsState] = useState<WheelPhysicsState>('idle');
  const [speedReadout, setSpeedReadout] = useState(0);
  const [hourFling, setHourFling] = useState<{ id: number; velocity: number } | null>(null);
  const [minFling, setMinFling] = useState<{ id: number; velocity: number } | null>(null);

  const handlePhysics = useCallback((state: WheelPhysicsState, vel: number) => {
    setPhysicsState(state);
    setSpeedReadout(Math.round(Math.abs(vel) * 100));
  }, []);

  const badge = STATE_META[physicsState];

  return (
    <div className="h-full flex flex-col justify-between bg-[#FBF9FA] px-5 pt-4 pb-5 select-none">
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-[11px] font-semibold tracking-wider uppercase text-pink-600">
              DEMO 05 · INERTIA WHEEL
            </p>
            <h2 className="text-[19px] font-semibold text-zinc-900 tracking-tight">惯性滚轮</h2>
          </div>
          <span className={`text-[11px] font-medium px-2.5 py-1 rounded-full ${badge.color}`}>
            {badge.label}
          </span>
        </div>

        {/* Selected Time Hero Display */}
        <div className="bg-white rounded-3xl border border-zinc-200/80 px-5 py-4 mb-4 shadow-[0_6px_24px_rgba(0,0,0,0.03)] flex items-center justify-between">
          <div>
            <p className="text-[11px] text-zinc-400 mb-0.5">提醒设定时间</p>
            <div className="text-[34px] font-bold tracking-tight text-zinc-900 tabular-nums-strict leading-none">
              {HOURS[hour]}
              <span className="text-pink-500 mx-0.5">:</span>
              {MINUTES[minute]}
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-mono uppercase text-zinc-400">VELOCITY</p>
            <p className="text-sm font-mono font-semibold text-pink-600 tabular-nums-strict">
              {speedReadout} <span className="text-[10px] text-zinc-400">px/f</span>
            </p>
          </div>
        </div>

        {/* Dual-Column Tactile Wheel Picker */}
        <div className="relative bg-white rounded-3xl border border-zinc-200/90 px-3 py-2 shadow-[0_14px_34px_-12px_rgba(0,0,0,0.08)] overflow-hidden">
          {/* Center selection highlight band */}
          <div
            style={{ top: VISIBLE_H / 2 - ITEM_H / 2 + 8, height: ITEM_H }}
            className="pointer-events-none absolute inset-x-3 rounded-2xl bg-pink-500/[0.07] border border-pink-400/25 z-0"
          />

          {/* Top & Bottom cylindrical fade */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white via-white/85 to-transparent z-10" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white via-white/85 to-transparent z-10" />

          <div className="relative z-0 flex items-center divide-x divide-zinc-100">
            <WheelColumn
              items={HOURS}
              value={hour}
              unitLabel="时"
              onChange={setHour}
              onPhysicsChange={handlePhysics}
              flingTrigger={hourFling}
            />
            <WheelColumn
              items={MINUTES}
              value={minute}
              unitLabel="分"
              onChange={setMinute}
              onPhysicsChange={handlePhysics}
              flingTrigger={minFling}
            />
          </div>
        </div>
      </div>

      {/* One-tap physics trigger buttons so users can also test fling & overscroll bounce effortlessly */}
      <div className="space-y-2.5">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setMinFling({ id: Date.now(), velocity: 1.55 });
            }}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 transition cursor-pointer active:scale-95"
          >
            <Zap className="w-3.5 h-3.5 text-pink-400" />
            模拟惯性抛甩
          </button>
          <button
            type="button"
            onClick={() => {
              setHourFling({ id: Date.now(), velocity: -2.4 });
            }}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-white border border-zinc-200 text-zinc-800 text-xs font-medium hover:bg-zinc-50 transition cursor-pointer active:scale-95"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-amber-500" />
            测试越界回弹
          </button>
        </div>
        <p className="flex items-center justify-center gap-1 text-[11px] text-zinc-400">
          <Sparkles className="w-3 h-3 text-pink-400" />
          上下拖拽、滚轮快滑或拖过 00/23 感受橡皮筋回弹
        </p>
      </div>
    </div>
  );
};
