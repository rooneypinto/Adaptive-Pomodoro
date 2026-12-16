import { useCallback, useEffect, useRef, useState } from 'react';
import {
  formatOvertime,
  formatTimeMMSS,
  getBreakRemainingSeconds,
  getFocusRemainingSeconds,
  type TimerState,
} from '../domain/timerEngine';
import { useI18n } from '../i18n/I18nContext';

interface DocumentPictureInPictureAPI {
  requestWindow: (options?: {
    width?: number;
    height?: number;
  }) => Promise<Window>;
  window?: Window | null;
}

interface UseMiniTimerPiPOptions {
  state: TimerState;
  onTogglePause: () => void;
  onPrimaryAction: () => void;
}

export function useMiniTimerPiP({
  state,
  onTogglePause,
  onPrimaryAction,
}: UseMiniTimerPiPOptions) {
  const { t } = useI18n();
  const pipWindowRef = useRef<Window | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const isSupported =
    typeof window !== 'undefined' &&
    'documentPictureInPicture' in window;

  const callbacksRef = useRef({ onTogglePause, onPrimaryAction });
  callbacksRef.current = { onTogglePause, onPrimaryAction };

  const closePiP = useCallback(() => {
    if (pipWindowRef.current && !pipWindowRef.current.closed) {
      pipWindowRef.current.close();
    }
    pipWindowRef.current = null;
    setIsOpen(false);
  }, []);

  const syncContent = useCallback((win: Window, current: TimerState) => {
    const doc = win.document;
    const root = doc.getElementById('pip-root');
    if (!root) return;

    const isFlow = current.phase === 'FLOW_OVERTIME';
    const isBreak = current.phase === 'BREAK';
    const ctxLabel = t.contexts[current.context];

    const bg = isBreak
      ? 'linear-gradient(155deg,#1b130c,#2a1c10)'
      : isFlow
        ? 'linear-gradient(155deg,#08181a,#0d2629)'
        : 'linear-gradient(155deg,#09131f,#0f2133)';
    const accent = isBreak ? '#fcd34d' : isFlow ? '#5eead4' : '#7dd3fc';

    const timeText = isBreak
      ? formatTimeMMSS(getBreakRemainingSeconds(current))
      : isFlow
        ? formatOvertime(current.flowOvertimeSeconds)
        : formatTimeMMSS(getFocusRemainingSeconds(current));

    const phaseText = current.isPaused
      ? t.pausedLabel
      : isBreak
        ? t.breakBadge
        : isFlow
          ? t.flowBadge
          : ctxLabel;

    const primaryLabel = isBreak
      ? t.newCycleBtn
      : isFlow
        ? t.finishFlowBtn
        : t.finishFocusBtn;

    doc.body.style.background = bg;
    const badgeEl = doc.getElementById('pip-badge');
    const timeEl = doc.getElementById('pip-time');
    const pauseBtn = doc.getElementById('pip-pause');
    const primaryBtn = doc.getElementById('pip-primary');

    if (badgeEl) {
      badgeEl.textContent = phaseText;
      badgeEl.style.color = accent;
    }
    if (timeEl) {
      timeEl.textContent = timeText;
      timeEl.style.color = isFlow ? '#99f6e4' : isBreak ? '#fef3c7' : '#f1f5f9';
    }
    if (pauseBtn) {
      pauseBtn.textContent = current.isPaused ? t.resumeBtn : t.pauseBtn;
    }
    if (primaryBtn) {
      primaryBtn.textContent = primaryLabel;
      primaryBtn.style.borderColor = `${accent}66`;
      primaryBtn.style.color = accent;
    }
  }, [t]);

  const openPiP = useCallback(async () => {
    if (!isSupported) return;
    if (pipWindowRef.current && !pipWindowRef.current.closed) {
      closePiP();
      return;
    }

    try {
      const api = (
        window as unknown as {
          documentPictureInPicture: DocumentPictureInPictureAPI;
        }
      ).documentPictureInPicture;

      const pipWin = await api.requestWindow({ width: 310, height: 148 });
      pipWindowRef.current = pipWin;
      setIsOpen(true);

      const doc = pipWin.document;
      doc.title = 'Pomodoro Adaptativo';
      doc.body.style.margin = '0';
      doc.body.style.height = '100vh';
      doc.body.style.display = 'flex';
      doc.body.style.alignItems = 'center';
      doc.body.style.justifyContent = 'center';
      doc.body.style.fontFamily =
        "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
      doc.body.style.color = '#f1f5f9';
      doc.body.style.userSelect = 'none';

      doc.body.innerHTML = `
        <div id="pip-root" style="width:100%;padding:14px 18px;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;align-items:center;">
          <div id="pip-badge" style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;font-weight:600;opacity:0.9;"></div>
          <div id="pip-time" style="font-family:'JetBrains Mono',ui-monospace,monospace;font-size:38px;font-weight:300;line-height:1;font-variant-numeric:tabular-nums;"></div>
          <div style="display:flex;gap:8px;width:100%;justify-content:center;margin-top:2px;">
            <button id="pip-pause" style="padding:6px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.3);background:rgba(15,23,42,0.6);color:#e2e8f0;font-size:12px;cursor:pointer;"></button>
            <button id="pip-primary" style="padding:6px 12px;border-radius:10px;border:1px solid rgba(125,211,252,0.4);background:rgba(15,23,42,0.65);color:#7dd3fc;font-size:12px;cursor:pointer;font-weight:500;"></button>
          </div>
        </div>
      `;

      doc.getElementById('pip-pause')?.addEventListener('click', () => {
        callbacksRef.current.onTogglePause();
      });
      doc.getElementById('pip-primary')?.addEventListener('click', () => {
        callbacksRef.current.onPrimaryAction();
      });

      pipWin.addEventListener('pagehide', () => {
        pipWindowRef.current = null;
        setIsOpen(false);
      });

      syncContent(pipWin, state);
    } catch {
      setIsOpen(false);
    }
  }, [isSupported, closePiP, state, syncContent]);

  // Keep PiP live-synced on every tick
  useEffect(() => {
    if (pipWindowRef.current && !pipWindowRef.current.closed) {
      if (state.phase === 'IDLE' || state.phase === 'CHECK_IN') {
        closePiP();
      } else {
        syncContent(pipWindowRef.current, state);
      }
    }
  }, [state, syncContent, closePiP]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (pipWindowRef.current && !pipWindowRef.current.closed) {
        pipWindowRef.current.close();
      }
    };
  }, []);

  return {
    isSupported,
    isOpen,
    togglePiP: openPiP,
    closePiP,
  };
}
