import { motion } from 'framer-motion';
import { Loader2, Mic, MicOff, Volume2 } from 'lucide-react';
import type { VoiceStatus } from '../types';

interface MicrophoneButtonProps {
  status: VoiceStatus;
  isMuted?: boolean;
  onClick: () => void;
  size?: 'md' | 'lg';
  ariaLabel: string;
}

export function MicrophoneButton({
  status,
  isMuted = false,
  onClick,
  size = 'lg',
  ariaLabel,
}: MicrophoneButtonProps) {
  const isListening = status === 'listening';
  const isSpeaking = status === 'speaking';
  const isBusy = status === 'processing' || status === 'requesting-permission';

  const dimensions = size === 'lg' ? 'h-32 w-32 sm:h-36 sm:w-36' : 'h-24 w-24';
  const iconSize = size === 'lg' ? 'h-12 w-12 sm:h-14 sm:w-14' : 'h-9 w-9';

  return (
    <div className="relative flex items-center justify-center">
      {(isListening || isSpeaking) && (
        <>
          <motion.span
            className={`absolute rounded-full border-2 ${
              isListening ? 'border-forest/40' : 'border-pine/30'
            } ${dimensions}`}
            animate={{ scale: [1, 1.38], opacity: [0.6, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
            aria-hidden="true"
          />
          <motion.span
            className={`absolute rounded-full border ${
              isListening ? 'border-forest/25' : 'border-pine/20'
            } ${dimensions}`}
            animate={{ scale: [1, 1.62], opacity: [0.45, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut', delay: 0.45 }}
            aria-hidden="true"
          />
        </>
      )}

      <motion.button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.96 }}
        className={`relative z-10 flex items-center justify-center rounded-full text-white transition-colors duration-300 shadow-voice focus-visible:ring-4 focus-visible:ring-forest/30 ${dimensions} ${
          isMuted
            ? 'bg-pine-muted hover:bg-pine'
            : isSpeaking
            ? 'bg-pine hover:bg-pine-soft'
            : isListening
            ? 'bg-forest hover:bg-forest-dark'
            : isBusy
            ? 'bg-forest-dark'
            : 'bg-forest hover:bg-forest-dark'
        }`}
      >
        {isBusy ? (
          <Loader2 className={`${iconSize} animate-spin`} aria-hidden="true" />
        ) : isMuted ? (
          <MicOff className={iconSize} aria-hidden="true" />
        ) : isSpeaking ? (
          <Volume2 className={iconSize} aria-hidden="true" />
        ) : (
          <Mic className={iconSize} aria-hidden="true" />
        )}
      </motion.button>
    </div>
  );
}
