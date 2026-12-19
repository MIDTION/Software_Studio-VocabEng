import {useCallback, useEffect, useRef, useState} from 'react';

export function usePronunciation(word:string) {
  const active = useRef<SpeechSynthesisUtterance | null>(null);
  const timer = useRef(0);
  const [state,setState] = useState<'idle'|'pending'|'playing'|'error'>('idle');

  const stop = useCallback(() => {
    window.clearTimeout(timer.current);
    setState('idle');
    if (!active.current) return;
    active.current = null;
    window.speechSynthesis.cancel();
  },[]);

  useEffect(() => {
    window.addEventListener('pagehide',stop);
    return () => {
      window.removeEventListener('pagehide',stop);
      stop();
    };
  },[word,stop]);

  function toggle() {
    if (active.current) return stop();
    try {
      const engine = window.speechSynthesis;
      if (!engine) return setState('error');
      const speech = new SpeechSynthesisUtterance(word);
      speech.lang = 'en-US';
      active.current = speech;
      setState('pending');
      speech.onstart = () => {
        if (active.current === speech) setState('playing');
      };
      function finish(failed:boolean) {
        if (active.current !== speech) return;
        window.clearTimeout(timer.current);
        active.current = null;
        setState(failed ? 'error' : 'idle');
      }
      speech.onend = () => finish(false);
      speech.onerror = () => finish(true);
      // Some engines silently stall when no voice is installed.
      timer.current = window.setTimeout(() => {
        if (active.current !== speech) return;
        stop();
        setState('error');
      },10000);
      engine.speak(speech);
    } catch {
      window.clearTimeout(timer.current);
      active.current = null;
      setState('error');
    }
  }
  return {state,stop,toggle};
}
