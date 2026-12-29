import { motion } from 'framer-motion';
import type { VoiceStatus } from '../types';

interface SoundWaveProps {
  status: VoiceStatus;
  audioLevel?: number;
  bars?: number;
  compact?: boolean;
}

const BAR_HEIGHT_SEED = [0.42, 0.72, 0.56, 0.92, 0.68, 1.0, 0.74, 0.88, 0.52, 0.78, 0.44];

export function SoundWave({ status, audioLevel = 0, bars = 11, compact = false }: SoundWaveProps) {
  const isActive = status === 'listening' || status === 'speaking';
  const isProcessing = status === 'processing' || status === 'requesting-permission';
  const maxHeight = compact ? 34 : 56;
  const barWidth = compact ? 4 : 5;

  const activeBars = Array.from({ length: bars }, (_, idx) => {
    const seed = BAR_HEIGHT_SEED[idx % BAR_HEIGHT_SEED.length];
    return seed;
  });

  return (
    <div
      className={`flex items-center justify-center ${compact ? 'gap-1.5 h-10' : 'gap-2 h-16'}`}
      role="presentation"
      aria-hidden="true"
    >
      {activeBars.map((seed, index) => {
        const dynamicHeight =
          status === 'listening'
            ? Math.max(10, Math.round(maxHeight * (0.28 + seed * 0.72 * Math.max(0.35, audioLevel))))
            : status === 'speaking'
            ? Math.max(12, Math.round(maxHeight * seed))
            : isProcessing
            ? Math.round(maxHeight * 0.36)
            : Math.round(maxHeight * 0.22);

        return (
          <motion.span
            key={index}
            style={{ width: `${barWidth}px` }}
            className={`rounded-full transition-colors duration-300 ${
              status === 'listening'
                ? 'bg-forest'
                : status === 'speaking'
                ? 'bg-pine'
                : isProcessing
                ? 'bg-forest/60'
                : 'bg-forest/30'
            }`}
            animate={{
              height: isActive
                ? [dynamicHeight * 0.45, dynamicHeight, dynamicHeight * 0.55]
                : isProcessing
                ? [8, 18, 8]
                : 10,
              opacity: isActive ? 1 : isProcessing ? 0.85 : 0.45,
            }}
            transition={{
              duration: status === 'listening' ? 0.7 : status === 'speaking' ? 0.95 : 1.3,
              repeat: isActive || isProcessing ? Infinity : 0,
              repeatType: 'reverse',
              ease: 'easeInOut',
              delay: index * 0.06,
            }}
          />
        );
      })}
    </div>
  );
}
