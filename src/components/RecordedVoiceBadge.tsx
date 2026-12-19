import React, { useEffect, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { TEACHER_DISPLAY_NAME } from '../firebase';
import { soundEngine } from '../utils/soundEngine';

const TEACHER_GUARD_PHOTO = '/assets/teacher-guard-avatar.jpg';

type BadgeTone = 'alarm' | 'praise' | 'neutral' | 'amber';

const TONE_CLASSES: Record<
  BadgeTone,
  {
    idle: string;
    playing: string;
    bar: string;
    icon: string;
  }
> = {
  alarm: {
    idle: 'border-rose-300 bg-white text-rose-900 hover:bg-rose-50',
    playing: 'border-rose-600 bg-rose-600 text-white shadow-sm',
    bar: 'bg-white',
    icon: 'text-rose-700',
  },
  praise: {
    idle: 'border-emerald-300 bg-white text-emerald-900 hover:bg-emerald-50',
    playing: 'border-emerald-600 bg-emerald-600 text-white shadow-sm',
    bar: 'bg-white',
    icon: 'text-emerald-700',
  },
  neutral: {
    idle: 'border-sky-300 bg-white text-sky-900 hover:bg-sky-50',
    playing: 'border-sky-700 bg-sky-700 text-white shadow-sm',
    bar: 'bg-white',
    icon: 'text-sky-700',
  },
  amber: {
    idle: 'border-amber-300 bg-white text-amber-950 hover:bg-amber-50',
    playing: 'border-amber-600 bg-amber-600 text-white shadow-sm',
    bar: 'bg-white',
    icon: 'text-amber-700',
  },
};

export function useIsAudioPlaying(audioUrl: string | undefined): boolean {
  const [isPlaying, setIsPlaying] = useState<boolean>(() =>
    Boolean(audioUrl && soundEngine.getActiveAudioUrl() === audioUrl)
  );

  useEffect(() => {
    if (!audioUrl) {
      setIsPlaying(false);
      return;
    }
    setIsPlaying(soundEngine.getActiveAudioUrl() === audioUrl);
    return soundEngine.subscribePlayback((activeUrl) => {
      setIsPlaying(activeUrl === audioUrl);
    });
  }, [audioUrl]);

  return isPlaying;
}

interface RecordedVoiceBadgeProps {
  audioDataUrl?: string;
  fallbackText?: string;
  tone?: BadgeTone;
  label?: string;
  showAvatar?: boolean;
  ignoreMute?: boolean;
  compact?: boolean;
  onFallbackSound?: () => void;
  className?: string;
}

export const RecordedVoiceBadge: React.FC<RecordedVoiceBadgeProps> = ({
  audioDataUrl,
  fallbackText,
  tone = 'neutral',
  label,
  showAvatar = false,
  ignoreMute = false,
  compact = false,
  onFallbackSound,
  className = '',
}) => {
  const hasRecording = Boolean(
    audioDataUrl && audioDataUrl.startsWith('data:audio/')
  );
  const isPlaying = useIsAudioPlaying(hasRecording ? audioDataUrl : undefined);
  const styles = TONE_CLASSES[tone];

  if (!hasRecording && !fallbackText) {
    return null;
  }

  const handleToggle = () => {
    if (isPlaying) {
      soundEngine.stopSpeaking();
      return;
    }
    if (hasRecording && audioDataUrl) {
      const ok = soundEngine.playAudioDataUrl(audioDataUrl, undefined, {
        ignoreMute,
        onError: onFallbackSound,
      });
      if (!ok && onFallbackSound) {
        onFallbackSound();
      }
      return;
    }
    if (fallbackText) {
      const played = soundEngine.playTeacherVoiceOrSpeak(
        undefined,
        fallbackText
      );
      if (!played && onFallbackSound) {
        onFallbackSound();
      }
    }
  };

  const buttonText = isPlaying
    ? compact
      ? 'إيقاف'
      : 'جارٍ التشغيل...'
    : label ?? (hasRecording ? 'بصوت أ. مجتبى' : 'اسمع');

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={
        hasRecording
          ? `تشغيل تسجيل الأستاذ ${TEACHER_DISPLAY_NAME}`
          : 'استماع للشرح'
      }
      aria-pressed={isPlaying}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border font-extrabold transition active:scale-95 whitespace-nowrap ${
        compact ? 'h-7 px-2 text-[11px]' : 'min-h-[34px] px-2.5 py-1 text-xs'
      } ${isPlaying ? styles.playing : styles.idle} ${className}`}
    >
      {showAvatar && hasRecording && (
        <img
          src={TEACHER_GUARD_PHOTO}
          alt={`أ. ${TEACHER_DISPLAY_NAME}`}
          className={`shrink-0 rounded-full border object-cover object-top ${
            compact ? 'h-4 w-4' : 'h-5 w-5'
          } ${isPlaying ? 'border-white' : 'border-slate-200'}`}
        />
      )}

      {isPlaying ? (
        <>
          <span
            className="inline-flex h-3 items-end gap-[2px]"
            aria-hidden="true"
          >
            <span
              className={`voice-bar-1 w-[2.5px] rounded-full ${styles.bar}`}
            />
            <span
              className={`voice-bar-2 w-[2.5px] rounded-full ${styles.bar}`}
            />
            <span
              className={`voice-bar-3 w-[2.5px] rounded-full ${styles.bar}`}
            />
          </span>
          <span>{buttonText}</span>
          <Square className="h-2.5 w-2.5 fill-current opacity-85" />
        </>
      ) : (
        <>
          <Volume2 className={`h-3.5 w-3.5 shrink-0 ${styles.icon}`} />
          <span>{buttonText}</span>
        </>
      )}
    </button>
  );
};
