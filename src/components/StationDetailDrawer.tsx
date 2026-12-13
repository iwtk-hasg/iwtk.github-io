import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Sparkles, Terminal, X } from 'lucide-react';
import { SPATIAL_STATIONS, SpatialStationMeta } from '../data/profile';
import { useSpatial } from '../context/SpatialContext';
import { MagneticButton } from './MagneticButton';

interface StationDetailDrawerProps {
  station: SpatialStationMeta | null;
  onClose: () => void;
}

export const StationDetailDrawer: React.FC<StationDetailDrawerProps> = ({
  station,
  onClose,
}) => {
  const { setHoveredAccent, scrollToStation, openStationDetail } = useSpatial();

  useEffect(() => {
    if (!station) return;
    setHoveredAccent(station.accent, station.secondaryAccent);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      setHoveredAccent(null, null);
    };
  }, [station, onClose, setHoveredAccent]);

  if (typeof document === 'undefined') return null;

  const handleFlyNext = () => {
    if (!station) return;
    const idx = SPATIAL_STATIONS.findIndex((s) => s.id === station.id);
    const next = SPATIAL_STATIONS[(idx + 1) % SPATIAL_STATIONS.length];
    onClose();
    scrollToStation(next.id);
    window.setTimeout(() => openStationDetail(next.id), 950);
  };

  return createPortal(
    <AnimatePresence>
      {station && (
        <div
          className="fixed inset-0 z-[80] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={station.label}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/72 backdrop-blur-md"
          />

          <motion.div
            key={station.id}
            data-lenis-prevent
            data-ui-interactive="true"
            initial={{ x: '100%' }}
            animate={{ x: '0%' }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-2xl h-full overflow-y-auto bg-[#0A090E]/96 backdrop-blur-2xl border-l border-[#FAF7F2]/12 shadow-[-24px_0_80px_rgba(0,0,0,0.82)] flex flex-col"
          >
            {/* Sticky Header */}
            <div className="sticky top-0 z-20 px-6 sm:px-8 py-4 bg-[#0A090E]/90 backdrop-blur-xl border-b border-[#FAF7F2]/10 flex items-center justify-between">
              <div className="flex items-center gap-3 text-xs">
                <span className="font-serif-editorial italic text-sm text-[#F5D8B8]">
                  No. {station.index}
                </span>
                <span className="uppercase tracking-[0.2em] text-[10px] text-[#EFE6D8]/70">
                  {station.en} · {station.depthTag}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="关闭站点详情"
                className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-white/75 hover:text-white hover:border-white/40 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 sm:p-8 space-y-6 flex-1">
              {/* Uploaded Concept Art / Real lujian.work Product Screenshot */}
              {station.conceptImage && (
                <div className="relative rounded-2xl overflow-hidden border border-white/12 bg-[#050810]">
                  <img
                    src={station.conceptImage}
                    alt={station.label}
                    className="w-full max-h-[340px] object-contain bg-[#060A13]"
                  />
                  <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/12 font-mono-tech text-[10px] tracking-[0.18em] text-white/85">
                    {station.id === 'lujian'
                      ? 'LIVE PRODUCT SCREENSHOT · LUJIAN.WORK'
                      : `SPATIAL MODULE VISUAL // ${station.en}`}
                  </div>
                </div>
              )}

              <div>
                <h3 className="font-display text-3xl sm:text-4xl font-bold text-[#FAF7F2] tracking-[-0.03em]">
                  {station.label}
                  <span className="font-serif-editorial italic font-normal text-[#F5D8B8]/70 ml-3 text-[0.76em]">
                    {station.en}
                  </span>
                </h3>
                <p className="mt-2 text-sm sm:text-base text-[#EFE6D8]/72">
                  {station.subtitle}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {station.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-full text-xs font-mono-tech bg-white/[0.05] border border-white/10 text-white/85"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Optional Code Telemetry Strip */}
              {station.codeSnippet && (
                <div className="rounded-2xl p-4 bg-[#050811] border border-white/10 font-mono-tech text-xs space-y-1">
                  <div className="flex items-center gap-2 text-[10px] tracking-[0.2em] text-white/40 mb-2">
                    <Terminal className="w-3.5 h-3.5" style={{ color: station.accent }} />
                    <span>SPATIAL TELEMETRY CODE</span>
                  </div>
                  {station.codeSnippet.map((line, idx) => (
                    <div key={idx} className="text-white/80">
                      {line}
                    </div>
                  ))}
                </div>
              )}

              {/* Highlights */}
              <div className="space-y-3.5">
                {station.highlights.map((h) => (
                  <div
                    key={h.title}
                    className="rounded-2xl p-5 bg-white/[0.03] border border-white/8"
                  >
                    <div className="flex items-center gap-2 font-display text-sm sm:text-base font-bold text-white mb-2">
                      <Sparkles className="w-4 h-4 shrink-0" style={{ color: station.accent }} />
                      <span>{h.title}</span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#BCC6DC]">{h.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Sticky Bottom Bar */}
            <div className="sticky bottom-0 px-6 sm:px-8 py-4 bg-[#0A090E]/92 backdrop-blur-xl border-t border-[#FAF7F2]/10 flex flex-wrap items-center justify-between gap-3">
              {station.externalLink ? (
                <a
                  href={station.externalLink.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex"
                >
                  <MagneticButton variant="primary" className="h-10 px-5 text-xs">
                    <span>{station.externalLink.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </MagneticButton>
                </a>
              ) : (
                <MagneticButton
                  variant="glass"
                  onClick={onClose}
                  className="h-10 px-5 text-xs"
                >
                  返回 3D 空间视角
                </MagneticButton>
              )}

              <button
                type="button"
                onClick={handleFlyNext}
                className="inline-flex items-center gap-2 font-mono-tech text-xs tracking-[0.16em] text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                <span>飞往下一站</span>
                <ArrowRight className="w-4 h-4 text-white/75" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};
