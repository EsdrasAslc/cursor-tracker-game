import { useCallback, useEffect, useState } from 'react';
import { soundEngine } from '../engine/soundEffects';

const SOUND_KEY = 'cursor_tracker_muted_v1';

export function useSound() {
  const [muted, setMuted] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(SOUND_KEY) === 'true';
  });

  useEffect(() => {
    soundEngine.setMuted(muted);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(SOUND_KEY, String(muted));
    }
  }, [muted]);

  const toggleMute = useCallback(() => {
    setMuted((prev) => !prev);
  }, []);

  return { muted, toggleMute };
}
