import { useEffect, useState, useCallback } from 'react';
import { useSocketStore } from '../store/socketStore';

interface AntiCheatConfig {
  maxWarnings: number;
  onAutoSubmit: () => void;
  attemptId: string;
}

export function useAntiCheat({ maxWarnings, onAutoSubmit, attemptId }: AntiCheatConfig) {
  const [warnings, setWarnings] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const emitViolation = useSocketStore((state) => state.emitViolation);

  const handleViolation = useCallback((type: string, metadata?: any) => {
    setWarnings((prev) => {
      const newWarnings = prev + 1;
      emitViolation(attemptId, type, metadata);
      
      if (newWarnings >= maxWarnings) {
        alert('Maximum warnings reached. Quiz will be auto-submitted.');
        onAutoSubmit();
      }
      return newWarnings;
    });
  }, [maxWarnings, onAutoSubmit, emitViolation, attemptId]);

  useEffect(() => {
    // 1. Fullscreen Enforcement
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
        handleViolation('FULLSCREEN_EXIT');
        alert('Please return to fullscreen to continue the quiz.');
      } else {
        setIsFullscreen(true);
      }
    };
    
    // 2. Tab Switch & Focus Detection
    let blurTimestamp = 0;
    const handleVisibilityChange = () => {
      if (document.hidden) {
        blurTimestamp = Date.now();
        handleViolation('TAB_SWITCH');
      } else {
        if (blurTimestamp > 0) {
          const duration = Date.now() - blurTimestamp;
          console.log(`Away for ${duration}ms`);
        }
      }
    };

    const handleBlur = () => {
      handleViolation('FOCUS_LOSS');
    };

    // 3. Disable Shortcuts, Context Menu, Copy, Paste
    const preventDefaultActions = (e: Event) => e.preventDefault();
    
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent Print (Ctrl+P / Cmd+P), Save (Ctrl+S / Cmd+S), DevTools (F12)
      if (
        (e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 's' || e.key === 'c' || e.key === 'v' || e.key === 'x')
      ) {
        e.preventDefault();
        handleViolation('KEYBOARD_SHORTCUT');
      }
      if (e.key === 'F12') {
        e.preventDefault();
        handleViolation('KEYBOARD_SHORTCUT');
      }
    };

    // Attach listeners
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    document.addEventListener('contextmenu', preventDefaultActions);
    document.addEventListener('copy', preventDefaultActions);
    document.addEventListener('paste', preventDefaultActions);
    document.addEventListener('cut', preventDefaultActions);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      // Cleanup listeners
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('contextmenu', preventDefaultActions);
      document.removeEventListener('copy', preventDefaultActions);
      document.removeEventListener('paste', preventDefaultActions);
      document.removeEventListener('cut', preventDefaultActions);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleViolation]);

  const requestFullscreen = async () => {
    try {
      await document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } catch (err) {
      console.error('Error attempting to enable fullscreen:', err);
    }
  };

  return { warnings, isFullscreen, requestFullscreen };
}
