import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Clock, Music, Timer, FolderDown, Rocket, FileText,
  Cloud, Search, Calendar, Sliders, Compass, Bell,
  Cpu, Clipboard, CheckSquare, Settings
} from 'lucide-react';

export const SANDBOX_TABS = [
  {
    id: 'overview',
    label: 'Overview',
    subtitle: 'StandBy Clock & Daily Quotes',
    type: 'video',
    src: 'tabs/overview.mp4',
    icon: Clock,
  },
  {
    id: 'now-playing',
    label: 'Now Playing',
    subtitle: 'Media Controller & Waveform Scrubber',
    type: 'video',
    src: 'tabs/now-playing.mp4',
    icon: Music,
  },
  {
    id: 'timer',
    label: 'Focus Timer',
    subtitle: 'Pomodoro Presets & Edge Depleting Glow',
    type: 'video',
    src: 'tabs/timer.mp4',
    icon: Timer,
  },
  {
    id: 'shelf',
    label: 'File Shelf',
    subtitle: 'Drag & Drop Temporary Staging Shelf',
    type: 'video',
    src: 'tabs/shelf.mp4',
    icon: FolderDown,
  },
  {
    id: 'app-launcher',
    label: 'App Launcher',
    subtitle: 'Installed App Search & Workspace Switcher',
    type: 'video',
    src: 'tabs/app-launcher.mp4',
    icon: Rocket,
  },
  {
    id: 'notes',
    label: 'Quick Notes',
    subtitle: 'Autosave Notepad & Contextual Capture',
    type: 'video',
    src: 'tabs/notes.mp4',
    icon: FileText,
  },
  {
    id: 'weather',
    label: 'Weather',
    subtitle: '3D Sky-Glass Forecast & Live Atmosphere',
    type: 'image',
    src: 'tabs/weather.webp',
    icon: Cloud,
  },
  {
    id: 'search',
    label: 'Browser Search',
    subtitle: 'Instant Omnibar & Localhost URL Launcher',
    type: 'image',
    src: 'tabs/search.webp',
    icon: Search,
  },
  {
    id: 'calendar',
    label: 'Calendar',
    subtitle: 'Compact Monthly Calendar Grid',
    type: 'image',
    src: 'tabs/calendar.webp',
    icon: Calendar,
  },
  {
    id: 'audio-mixer',
    label: 'Audio Mixer',
    subtitle: 'Native Windows WASAPI Per-App Volume',
    type: 'image',
    src: 'tabs/audio-mixer.webp',
    icon: Sliders,
  },
  {
    id: 'prayer',
    label: 'Prayer Times',
    subtitle: 'Daily Solar Arc & Offline Salah Windows',
    type: 'image',
    src: 'tabs/prayer.webp',
    icon: Compass,
  },
  {
    id: 'notifications',
    label: 'Notifications',
    subtitle: 'Smart Action Cards & WhatsApp VoIP Calls',
    type: 'image',
    src: 'tabs/notifications.webp',
    icon: Bell,
  },
  {
    id: 'system-stats',
    label: 'System Stats',
    subtitle: 'Live CPU Load, RAM & Battery Diagnostics',
    type: 'image',
    src: 'tabs/system-stats.webp',
    icon: Cpu,
  },
  {
    id: 'clipboard',
    label: 'Clipboard',
    subtitle: '50-Item History Buffer & Instant Paste',
    type: 'image',
    src: 'tabs/clipboard.webp',
    icon: Clipboard,
  },
  {
    id: 'tasks',
    label: 'Tasks',
    subtitle: 'Minimalist Apple-Style To-Do Checklist',
    type: 'image',
    src: 'tabs/tasks.webp',
    icon: CheckSquare,
  },
  {
    id: 'settings',
    label: 'Settings',
    subtitle: 'Positioning, Themes & Startup Preferences',
    type: 'image',
    src: 'tabs/settings.webp',
    icon: Settings,
  },
];

const VIDEO_TAB_DURATION_MS = 5000;
const IMAGE_TAB_DURATION_MS = 3500;

export default function InteractiveSandbox() {
  const [activeTabId, setActiveTabId] = useState('overview');
  const [interactionTick, setInteractionTick] = useState(0);
  const [isManualSelection, setIsManualSelection] = useState(false);
  const [manualVideoDurationMs, setManualVideoDurationMs] = useState(null);
  const [isSandboxActive, setIsSandboxActive] = useState(true);
  const wrapperRef = useRef(null);
  const videoRef = useRef(null);

  const activeIndex = Math.max(
    0,
    SANDBOX_TABS.findIndex((t) => t.id === activeTabId)
  );
  const activeTab = SANDBOX_TABS[activeIndex] || SANDBOX_TABS[0];

  // Play the full walkthrough clip when the user clicks a longer video tab manually
  const isFullWalkthroughMode =
    activeTab.type === 'video' &&
    isManualSelection &&
    (manualVideoDurationMs === null || manualVideoDurationMs > VIDEO_TAB_DURATION_MS + 500);

  const cycleDurationMs =
    activeTab.type === 'image'
      ? IMAGE_TAB_DURATION_MS
      : isFullWalkthroughMode
        ? (manualVideoDurationMs || 60000)
        : VIDEO_TAB_DURATION_MS;

  const advanceToNextTab = useCallback(() => {
    const nextTab = SANDBOX_TABS[(activeIndex + 1) % SANDBOX_TABS.length];
    setIsManualSelection(false);
    setManualVideoDurationMs(null);
    setActiveTabId(nextTab.id);
  }, [activeIndex]);

  // Pause auto-cycling and video playback when scrolled offscreen or browser tab is hidden
  useEffect(() => {
    const el = wrapperRef.current;
    let inViewport = true;
    let tabVisible = typeof document === 'undefined' ? true : document.visibilityState === 'visible';
    const syncActive = () => setIsSandboxActive(inViewport && tabVisible);

    const observer =
      el && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              inViewport = entry.isIntersecting;
              syncActive();
            },
            { threshold: 0.15 }
          )
        : null;

    if (observer && el) observer.observe(el);

    const handleVisibilityChange = () => {
      tabVisible = document.visibilityState === 'visible';
      syncActive();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Automatically advance tabs while active and preload next image asset
  useEffect(() => {
    if (!isSandboxActive) return undefined;

    const nextTab = SANDBOX_TABS[(activeIndex + 1) % SANDBOX_TABS.length];
    if (nextTab.type === 'image') {
      const preload = new Image();
      preload.src = nextTab.src;
    }

    // In manual full-walkthrough mode, let video onEnded drive the advance (with a safety fallback)
    const timeoutMs =
      isFullWalkthroughMode && manualVideoDurationMs !== null
        ? manualVideoDurationMs + 1500
        : cycleDurationMs;

    const timer = window.setTimeout(() => {
      advanceToNextTab();
    }, timeoutMs);

    return () => window.clearTimeout(timer);
  }, [
    activeIndex,
    cycleDurationMs,
    interactionTick,
    isSandboxActive,
    isFullWalkthroughMode,
    manualVideoDurationMs,
    advanceToNextTab,
  ]);

  // Reset video to start when switching tabs or re-clicking a tab
  useEffect(() => {
    if (activeTab.type === 'video' && videoRef.current) {
      videoRef.current.currentTime = 0;
    }
  }, [activeTabId, activeTab.type, interactionTick]);

  // Play or pause the active video when visibility changes
  useEffect(() => {
    if (activeTab.type !== 'video' || !videoRef.current) return;
    if (isSandboxActive) {
      videoRef.current.play().catch(() => {});
    } else {
      videoRef.current.pause();
    }
  }, [activeTabId, activeTab.type, interactionTick, isSandboxActive]);

  const handleSelectTab = (tabId) => {
    setActiveTabId(tabId);
    setIsManualSelection(true);
    setManualVideoDurationMs(null);
    setInteractionTick((n) => n + 1);
  };

  return (
    <div
      ref={wrapperRef}
      className="sandbox-wrapper"
      aria-label="Interactive Quick Pill Simulator"
    >
      {/* Interactive 16 Tabs - Positioned at top of sandbox */}
      <div className="sandbox-dock" role="tablist" aria-label="Quick Pill 16 Features">
        {SANDBOX_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.id === activeTabId;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              className={`sandbox-tab-pill ${isActive ? 'is-active' : ''}`}
              style={isActive ? { '--sandbox-cycle-ms': `${cycleDurationMs}ms` } : undefined}
              onClick={() => handleSelectTab(tab.id)}
              aria-selected={isActive}
            >
              <Icon size={14} strokeWidth={isActive ? 2 : 1.5} className="tab-pill-icon" />
              <span className="tab-pill-label">{tab.label}</span>
              {tab.type === 'video' && <span className="tab-pill-dot" title="Video clip" />}
              {isActive && (
                <span
                  key={`${interactionTick}-${isFullWalkthroughMode ? (manualVideoDurationMs || 'loading') : 'auto'}`}
                  className="tab-pill-progress"
                  style={!isSandboxActive ? { animationPlayState: 'paused' } : undefined}
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Simulated Windows 11 Laptop Display Frame */}
      <div className="laptop-frame">
        {/* Top Laptop Bezel with Webcam and Sensor */}
        <div className="laptop-top-bezel">
          <div className="laptop-webcam">
            <span className="webcam-sensor" />
            <span className="webcam-lens" />
            <span className="webcam-led" />
          </div>
        </div>

        {/* Windows 11 Desktop Display Viewport - Fully filled with no gaps */}
        <div className="laptop-screen">
          <div className="sandbox-media-stage">
            {activeTab.type === 'video' ? (
              <video
                key={activeTab.src}
                ref={videoRef}
                src={activeTab.src}
                autoPlay
                loop={!isFullWalkthroughMode}
                muted
                playsInline
                preload="metadata"
                onLoadedMetadata={(e) => {
                  const ms = Math.round((e.currentTarget.duration || 0) * 1000);
                  if (ms > 0) setManualVideoDurationMs(ms);
                }}
                onEnded={() => {
                  if (isFullWalkthroughMode) advanceToNextTab();
                }}
                className="sandbox-screen-media sandbox-screen-media--video"
                title={`Quick Pill ${activeTab.label} interactive demonstration`}
              />
            ) : (
              <img
                key={activeTab.src}
                src={activeTab.src}
                alt={`Quick Pill ${activeTab.label} interface on Windows 11`}
                className="sandbox-screen-media sandbox-screen-media--image"
                loading="eager"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
