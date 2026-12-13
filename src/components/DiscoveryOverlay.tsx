import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Compass,
  Gem,
  Lock,
  Navigation,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { DISCOVERY_SHARDS } from '../data/profile';
import { TOTAL_DEPTH, useSpatial } from '../context/SpatialContext';
import { MagneticButton } from './MagneticButton';

export const DiscoveryOverlay: React.FC = () => {
  const {
    hoveredTarget,
    recentShard,
    clearRecentShard,
    codexOpen,
    setCodexOpen,
    discoveredIds,
    scrollToDepth,
    hyperdrive,
    toggleHyperdrive,
    triggerSonarScan,
  } = useSpatial();

  useEffect(() => {
    if (!codexOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCodexOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [codexOpen, setCodexOpen]);

  if (typeof document === 'undefined') return null;

  const allFound = discoveredIds.length === DISCOVERY_SHARDS.length;

  return createPortal(
    <>
      {/* 1. Real-Time 3D Projected World Reticle (follows raycasted 3D monolith/shard!) */}
      <AnimatePresence>
        {hoveredTarget && (
          <motion.div
            key={hoveredTarget.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.16 }}
            style={{
              left: `${Math.max(110, Math.min(window.innerWidth - 110, hoveredTarget.screenX))}px`,
              top: `${Math.max(96, Math.min(window.innerHeight - 110, hoveredTarget.screenY))}px`,
            }}
            className="fixed z-[65] -translate-x-1/2 -translate-y-1/2 pointer-events-none select-none"
          >
            <div className="glass-panel rounded-2xl px-4 py-2.5 border-white/25 shadow-[0_0_32px_rgba(0,0,0,0.75)] flex items-center gap-3 min-w-[200px]">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0 animate-pulse"
                style={{
                  backgroundColor: hoveredTarget.accent,
                  boxShadow: `0 0 14px ${hoveredTarget.accent}`,
                }}
              />
              <div>
                <div className="font-mono-tech text-[11px] font-semibold tracking-[0.16em] text-white whitespace-nowrap">
                  {hoveredTarget.title}
                </div>
                <div className="text-[11px] text-[#B7BED4] whitespace-nowrap">
                  {hoveredTarget.subtitle}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Shard Discovery Celebration Toast */}
      <AnimatePresence>
        {recentShard && (
          <motion.div
            key={recentShard.id}
            initial={{ opacity: 0, y: -30, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -24, scale: 0.95 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            data-ui-interactive="true"
            className="fixed top-20 left-1/2 -translate-x-1/2 z-[72] w-[calc(100%-2rem)] max-w-md glass-panel rounded-2xl p-4 border-white/25 bg-[#090B15]/92"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                  style={{
                    backgroundColor: `${recentShard.color}22`,
                    border: `1px solid ${recentShard.color}66`,
                  }}
                >
                  <Gem className="w-4 h-4" style={{ color: recentShard.color }} />
                </div>
                <div>
                  <div className="font-mono-tech text-[10px] tracking-[0.22em] text-[#9EB4FF]">
                    ARTIFACT UNLOCKED ({discoveredIds.length}/{DISCOVERY_SHARDS.length}) ·{' '}
                    {recentShard.depthLabel}
                  </div>
                  <div className="mt-0.5 font-display text-sm font-bold text-white">
                    {recentShard.title}
                  </div>
                  <p className="mt-1 text-xs text-[#B8BFD4] leading-relaxed">
                    {recentShard.lore}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={clearRecentShard}
                className="text-white/45 hover:text-white cursor-pointer"
                aria-label="关闭通知"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. Spatial Explorer Codex Modal */}
      <AnimatePresence>
        {codexOpen && (
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label="空间探索档案"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCodexOpen(false)}
              className="absolute inset-0 bg-black/78 backdrop-blur-md"
            />

            <motion.div
              data-lenis-prevent
              data-ui-interactive="true"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.96 }}
              transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-2xl max-h-[84vh] overflow-y-auto glass-panel rounded-3xl p-6 sm:p-8 bg-[#080912]/96"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/10">
                <div>
                  <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.24em] text-[#9EB4FF]">
                    <Compass className="w-3.5 h-3.5" />
                    <span>SPATIAL EXPLORER CODEX // 空间探索档案</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-white">
                    纵深碎片收集 ({discoveredIds.length} / {DISCOVERY_SHARDS.length})
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#989EB5]">
                    在 140m 纵深空间中寻找并点击 5 枚发光晶体碎片，按 Space 可发射声呐波定位它们。
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCodexOpen(false)}
                  aria-label="关闭探索档案"
                  className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-white/70 hover:text-white hover:border-white/40 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Shard Cards */}
              <div className="mt-5 space-y-3">
                {DISCOVERY_SHARDS.map((shard) => {
                  const found = discoveredIds.includes(shard.id);
                  const targetDepth = Math.max(0, Math.min(TOTAL_DEPTH, Math.abs(shard.zPos) - 4));
                  return (
                    <div
                      key={shard.id}
                      className={`rounded-2xl p-4 border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                        found
                          ? 'bg-white/[0.05] border-white/18'
                          : 'bg-white/[0.02] border-white/8'
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: found ? `${shard.color}24` : 'rgba(255,255,255,0.04)',
                            border: `1px solid ${found ? `${shard.color}66` : 'rgba(255,255,255,0.1)'}`,
                          }}
                        >
                          {found ? (
                            <CheckCircle2 className="w-4 h-4" style={{ color: shard.color }} />
                          ) : (
                            <Lock className="w-4 h-4 text-white/35" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 font-mono-tech text-[10px] tracking-[0.2em]">
                            <span style={{ color: shard.color }}>{shard.depthLabel}</span>
                            <span className="text-white/30">•</span>
                            <span className="text-white/55">
                              {found ? shard.subtitle : '未发现信号 // SIGNAL ENCRYPTED'}
                            </span>
                          </div>
                          <div className="mt-0.5 font-display text-sm sm:text-base font-bold text-white">
                            {found ? shard.title : `未知空间晶体碎片 #${shard.index}`}
                          </div>
                          <p className="mt-1 text-xs text-[#9FA6BC] leading-relaxed">
                            {found
                              ? shard.lore
                              : `跃迁至 ${shard.depthLabel} 附近，在 3D 通道中寻找并点击发光晶体即可解锁。`}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setCodexOpen(false);
                          scrollToDepth(targetDepth);
                          setTimeout(() => triggerSonarScan(), 500);
                        }}
                        className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-mono-tech bg-white/[0.06] hover:bg-white/[0.14] border border-white/12 text-white/85 transition-colors cursor-pointer"
                      >
                        <Navigation className="w-3 h-3 text-[#7C9BFF]" />
                        <span>跃迁至 {shard.depthLabel}</span>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Hyperdrive Bonus Toggle */}
              <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2.5 text-xs text-[#A5ABC0]">
                  <Sparkles className="w-4 h-4 text-[#F3D2B3]" />
                  <span>
                    {allFound
                      ? '全碎片已集齐！超空间星轨加速模式已解锁。'
                      : '也可直接体验超空间星轨视觉特效（Hyperdrive）：'}
                  </span>
                </div>
                <MagneticButton
                  variant={hyperdrive ? 'primary' : 'glass'}
                  onClick={toggleHyperdrive}
                  className="h-10 px-5 text-xs"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>{hyperdrive ? 'HYPERDRIVE ON' : '开启超空间加速'}</span>
                </MagneticButton>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>,
    document.body
  );
};
