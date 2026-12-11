import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  SkipBack,
  SkipForward,
  RotateCcw,
  Captions,
  FileText,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Globe2,
  Wallet,
  Clock,
  Users,
  Sparkles,
} from 'lucide-react';
import cinemaAfricanHq from '../assets/images/cinema_african_hq_1796208067181.jpg';
import cinemaPayrollCommand from '../assets/images/cinema_payroll_command_1796208067066.jpg';
import cinemaWorkforceOps from '../assets/images/cinema_workforce_ops_1796208068787.jpg';
import cinemaTeamGrowth from '../assets/images/cinema_team_growth_1796208067878.jpg';

interface CinematicScene {
  id: string;
  chapter: string;
  title: string;
  headline: string;
  subline: string;
  metricLabel: string;
  metricValue: string;
  image: string;
  fallbackGradient: string;
  kenBurnsClass: string;
  durationMs: number;
  spokenLines: string[];
}

const CINEMATIC_SCENES: CinematicScene[] = [
  {
    id: 'unified-workforce',
    chapter: '01',
    title: 'Unified Enterprise HR',
    headline: 'Every team across every border, orchestrated on one platform.',
    subline:
      'Replace fragmented spreadsheets and disconnected tools with a single source of truth built for ambitious African and global enterprises.',
    metricLabel: 'Connected Teams',
    metricValue: '40+ Countries',
    image: cinemaAfricanHq,
    fallbackGradient: 'from-slate-900 via-[#0C2147] to-[#060B18]',
    kenBurnsClass: 'cinema-kenburns-1',
    durationMs: 13000,
    spokenLines: [
      'Great organizations are built by aligned people — not disconnected spreadsheets.',
      'NextSofthr brings hiring, onboarding, HR records, and executive visibility into one unified command center.',
    ],
  },
  {
    id: 'borderless-payroll',
    chapter: '02',
    title: 'Automated Multi-Currency Payroll',
    headline: 'Run compliant payroll across currencies in minutes, not days.',
    subline:
      'Automated statutory deductions, pension filings, PAYE tax schedules, and instant bank disbursements across Nigeria, Africa, and global hubs.',
    metricLabel: 'Payroll Processing',
    metricValue: 'Under 15 Mins',
    image: cinemaPayrollCommand,
    fallbackGradient: 'from-[#070E24] via-[#0B1D42] to-[#040711]',
    kenBurnsClass: 'cinema-kenburns-2',
    durationMs: 13000,
    spokenLines: [
      'When payday arrives, finance leaders deserve precision without manual reconciliation.',
      'Calculate Naira, Dollar, Pound, and regional payroll runs with automatic statutory compliance in a single click.',
    ],
  },
  {
    id: 'field-attendance',
    chapter: '03',
    title: 'Real-Time Operations & Shifts',
    headline: 'Mobile attendance, geo-fencing, and shift rosters that move with your field.',
    subline:
      'Connect headquarters with factories, retail hubs, logistics routes, and hybrid offices with real-time biometric and mobile check-ins.',
    metricLabel: 'Shift Accuracy',
    metricValue: '99.4% Synced',
    image: cinemaWorkforceOps,
    fallbackGradient: 'from-[#0A192F] via-[#0F294A] to-[#060B18]',
    kenBurnsClass: 'cinema-kenburns-3',
    durationMs: 13000,
    spokenLines: [
      'Work does not only happen behind a desk — your HR system should travel everywhere your people operate.',
      'Track shifts, overtime, and leave approvals seamlessly from headquarters to the front line.',
    ],
  },
  {
    id: 'people-growth',
    chapter: '04',
    title: 'Performance & Culture at Scale',
    headline: 'Hire faster, measure goals clearly, and grow leaders from within.',
    subline:
      'Continuous OKR reviews, employee self-service, and AI-guided workforce insights designed to retain top talent as you scale.',
    metricLabel: 'Onboarding Velocity',
    metricValue: '3.2x Faster',
    image: cinemaTeamGrowth,
    fallbackGradient: 'from-[#081526] via-[#0F2A3E] to-[#050A14]',
    kenBurnsClass: 'cinema-kenburns-4',
    durationMs: 13000,
    spokenLines: [
      'From first interview to multi-year leadership milestones, give every employee clarity and ownership.',
      'This is modern people operations. Ready when your business is.',
    ],
  },
];

const CHAPTER_ICONS: Record<string, React.ElementType> = {
  'unified-workforce': Globe2,
  'borderless-payroll': Wallet,
  'field-attendance': Clock,
  'people-growth': Users,
};

interface CinematicShowcaseSectionProps {
  onStartTrial?: () => void;
  onBookDemo?: () => void;
  embeddedInHero?: boolean;
}

export const CinematicShowcaseSection: React.FC<CinematicShowcaseSectionProps> = ({
  onStartTrial,
  onBookDemo,
  embeddedInHero = false,
}) => {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [sceneElapsedMs, setSceneElapsedMs] = useState<number>(0);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(false);
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [showCaptions, setShowCaptions] = useState<boolean>(true);
  const [showTranscript, setShowTranscript] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [speechSupported, setSpeechSupported] = useState<boolean>(false);

  const speechGenerationRef = useRef<number>(0);
  const lastSpokenSceneRef = useRef<string | null>(null);
  const activeScene = CINEMATIC_SCENES[activeIndex];

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeechSupported(false);
      return;
    }

    setSpeechSupported(true);

    const loadVoices = () => {
      try {
        const voices = window.speechSynthesis.getVoices();
        const englishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
        const list = englishVoices.length > 0 ? englishVoices : voices;
        setAvailableVoices(list);

        if (list.length > 0 && !selectedVoiceURI) {
          const preferred =
            list.find((v) =>
              /google uk english female|samantha|libby|natural|aria|jenny|daniel/i.test(v.name)
            ) || list[0];
          if (preferred) {
            setSelectedVoiceURI(preferred.voiceURI);
          }
        }
      } catch {
        // Ignore restricted browser environments
      }
    };

    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);

    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, [selectedVoiceURI]);

  const stopSpeech = useCallback(() => {
    speechGenerationRef.current += 1;
    setIsSpeaking(false);
    lastSpokenSceneRef.current = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }, []);

  const speakScene = useCallback(
    (scene: CinematicScene, rate: number, voiceURI: string) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }

      const generation = ++speechGenerationRef.current;
      const fullText = scene.spokenLines.join(' ');
      const utterance = new SpeechSynthesisUtterance(fullText);
      utterance.rate = rate;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      if (voiceURI && availableVoices.length > 0) {
        const match = availableVoices.find((v) => v.voiceURI === voiceURI);
        if (match) utterance.voice = match;
      }

      utterance.onstart = () => {
        if (speechGenerationRef.current === generation) {
          setIsSpeaking(true);
        }
      };

      utterance.onend = () => {
        if (speechGenerationRef.current === generation) {
          setIsSpeaking(false);
        }
      };

      utterance.onerror = () => {
        if (speechGenerationRef.current === generation) {
          setIsSpeaking(false);
        }
      };

      lastSpokenSceneRef.current = `${scene.id}-${rate}-${voiceURI}`;
      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        setIsSpeaking(false);
      }
    },
    [availableVoices]
  );

  useEffect(() => {
    if (!isPlaying) return;

    const tickMs = 100;
    const interval = window.setInterval(() => {
      setSceneElapsedMs((prev) => {
        const next = prev + tickMs;
        if (next >= activeScene.durationMs) {
          setActiveIndex((curr) => (curr + 1) % CINEMATIC_SCENES.length);
          return 0;
        }
        return next;
      });
    }, tickMs);

    return () => window.clearInterval(interval);
  }, [isPlaying, activeScene.durationMs]);

  useEffect(() => {
    if (!voiceEnabled || !isPlaying || !speechSupported) {
      stopSpeech();
      return;
    }

    const signature = `${activeScene.id}-${speechRate}-${selectedVoiceURI}`;
    if (lastSpokenSceneRef.current !== signature) {
      speakScene(activeScene, speechRate, selectedVoiceURI);
    }
  }, [
    voiceEnabled,
    isPlaying,
    speechSupported,
    activeScene,
    speechRate,
    selectedVoiceURI,
    speakScene,
    stopSpeech,
  ]);

  const handleSelectChapter = (index: number, triggerVoice = false) => {
    setActiveIndex(index);
    setSceneElapsedMs(0);
    setIsPlaying(true);

    if (triggerVoice && speechSupported) {
      setVoiceEnabled(true);
      lastSpokenSceneRef.current = null;
      speakScene(CINEMATIC_SCENES[index], speechRate, selectedVoiceURI);
    } else if (voiceEnabled && speechSupported) {
      lastSpokenSceneRef.current = null;
      speakScene(CINEMATIC_SCENES[index], speechRate, selectedVoiceURI);
    }
  };

  const handleTogglePlay = () => {
    const nextPlay = !isPlaying;
    setIsPlaying(nextPlay);
    if (!nextPlay) {
      stopSpeech();
    } else if (voiceEnabled && speechSupported) {
      speakScene(activeScene, speechRate, selectedVoiceURI);
    }
  };

  const handleToggleVoice = () => {
    if (!speechSupported) return;
    const nextVoice = !voiceEnabled;
    setVoiceEnabled(nextVoice);
    if (nextVoice) {
      setIsPlaying(true);
      lastSpokenSceneRef.current = null;
      speakScene(activeScene, speechRate, selectedVoiceURI);
    } else {
      stopSpeech();
    }
  };

  const handleReplay = () => {
    setActiveIndex(0);
    setSceneElapsedMs(0);
    setIsPlaying(true);
    if (voiceEnabled && speechSupported) {
      lastSpokenSceneRef.current = null;
      speakScene(CINEMATIC_SCENES[0], speechRate, selectedVoiceURI);
    }
  };

  const handleRateCycle = () => {
    const rates = [0.95, 1.0, 1.15];
    const currentIdx = rates.indexOf(speechRate);
    const nextRate = rates[(currentIdx + 1) % rates.length];
    setSpeechRate(nextRate);
    if (voiceEnabled && isPlaying && speechSupported) {
      lastSpokenSceneRef.current = null;
      speakScene(activeScene, nextRate, selectedVoiceURI);
    }
  };

  const sceneProgressRatio = Math.min(1, sceneElapsedMs / activeScene.durationMs);
  const spokenLineIdx =
    sceneProgressRatio < 0.5 ? 0 : Math.min(activeScene.spokenLines.length - 1, 1);
  const currentCaptionLine = activeScene.spokenLines[spokenLineIdx];

  const totalDurationSec = CINEMATIC_SCENES.reduce((sum, s) => sum + s.durationMs / 1000, 0);
  const elapsedBeforeCurrentSec = CINEMATIC_SCENES.slice(0, activeIndex).reduce(
    (sum, s) => sum + s.durationMs / 1000,
    0
  );
  const currentTotalSec = Math.floor(elapsedBeforeCurrentSec + sceneElapsedMs / 1000);
  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const playerContent = (
    <div className={embeddedInHero ? 'max-w-5xl mx-auto mt-8 mb-8 text-left' : 'relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'}>
      {/* Section Header */}
      {embeddedInHero ? (
        <div className="rounded-2xl bg-[#060B18] text-white p-4 sm:p-6 lg:p-7 border border-slate-800/90 shadow-2xl shadow-blue-950/20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A3E635] mb-1.5">
                Workforce Film Showcase
              </div>
              <h2 className="font-display text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-white leading-tight">
                Built for modern African and global enterprises.
              </h2>
            </div>
            {speechSupported && (
              <button
                type="button"
                onClick={handleToggleVoice}
                className={`self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  voiceEnabled
                    ? 'bg-[#0265DC] text-white shadow-lg shadow-[#0265DC]/30'
                    : 'bg-[#A3E635] hover:bg-[#BEF264] text-[#060B18]'
                }`}
              >
                {voiceEnabled ? <Volume2 className="w-4 h-4 shrink-0" /> : <VolumeX className="w-4 h-4 shrink-0" />}
                <span>{voiceEnabled ? 'Voice-Over Playing' : 'Play Voice-Over'}</span>
              </button>
            )}
          </div>

          {renderCinemaViewport()}
          {renderChapterStrip()}
          {renderTranscriptDrawer()}
        </div>
      ) : (
        <>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#A3E635] mb-3">
                Workforce Film Showcase
              </div>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-white leading-[1.12]">
                Built for the ambition of modern African and global enterprises.
              </h2>
              <p className="mt-3 text-base sm:text-lg text-slate-300 leading-relaxed">
                Watch how growing organizations unify hiring, borderless payroll, and daily attendance on NextSofthr — with live voice-over narration.
              </p>
            </div>

            {(onStartTrial || onBookDemo) && (
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {onStartTrial && (
                  <button
                    type="button"
                    onClick={onStartTrial}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0265DC] hover:bg-[#0055BE] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer shadow-lg shadow-[#0265DC]/25"
                  >
                    <span>Start Free Trial</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                {onBookDemo && (
                  <button
                    type="button"
                    onClick={onBookDemo}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Book a Demo</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {renderCinemaViewport()}
          {renderChapterStrip()}
          {renderTranscriptDrawer()}
        </>
      )}
    </div>
  );

  function renderCinemaViewport() {
    return (
      <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-[#040711] shadow-2xl shadow-black/60">
        {/* Background Media Layer + Measured Contrast Scrims */}
        <div className="relative w-full min-h-[430px] sm:min-h-[490px] lg:min-h-[540px] flex flex-col justify-between overflow-hidden">
          {CINEMATIC_SCENES.map((scene, idx) => {
            const isActive = idx === activeIndex;
            const imgFailed = failedImages[scene.id];

            return (
              <div
                key={scene.id}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                  isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                }`}
              >
                {!imgFailed ? (
                  <img
                    src={scene.image}
                    alt={`${scene.title} — ${scene.headline}`}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [scene.id]: true }))
                    }
                    style={{
                      animationPlayState: isPlaying && isActive ? 'running' : 'paused',
                    }}
                    className={`w-full h-full object-cover object-center will-change-transform ${
                      isActive ? scene.kenBurnsClass : ''
                    }`}
                  />
                ) : (
                  <div
                    className={`w-full h-full bg-gradient-to-br ${scene.fallbackGradient} flex items-center justify-center`}
                  >
                    {React.createElement(CHAPTER_ICONS[scene.id] || Sparkles, {
                      className: 'w-24 h-24 text-white/10',
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {/* Multi-stop gradient overlays guarantee crisp text contrast */}
          <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-[#040711]/95 via-[#040711]/55 to-[#040711]/45" />
          <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-r from-[#040711]/85 via-[#040711]/35 to-transparent" />

          {/* Flow-Based Foreground Layer: Prevents any vertical collision on narrow mobile screens */}
          <div className="relative z-30 flex-1 flex flex-col justify-between gap-6 p-4 sm:p-7">
            {/* Top Frame Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-black/65 backdrop-blur-md border border-white/15 text-[11px] sm:text-xs font-semibold tracking-wider text-[#A3E635] whitespace-nowrap">
                  CHAPTER {activeScene.chapter} / 0{CINEMATIC_SCENES.length}
                </span>
                <span className="hidden sm:inline text-xs sm:text-sm font-medium text-slate-200 truncate drop-shadow">
                  {activeScene.title}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {speechSupported && (
                  <button
                    type="button"
                    onClick={handleToggleVoice}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold backdrop-blur-md border transition-all whitespace-nowrap cursor-pointer ${
                      voiceEnabled
                        ? 'bg-[#0265DC] border-[#3B82F6] text-white shadow-lg shadow-[#0265DC]/30'
                        : 'bg-black/65 hover:bg-black/80 border-white/20 text-white'
                    }`}
                  >
                    {voiceEnabled ? (
                      <Volume2 className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5 shrink-0 text-slate-300" />
                    )}
                    <span className="sm:hidden">{voiceEnabled ? 'Audio On' : 'Voice-Over'}</span>
                    <span className="hidden sm:inline">
                      {voiceEnabled ? 'Voice-Over On' : 'Enable Voice-Over'}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowCaptions((prev) => !prev)}
                  aria-label={showCaptions ? 'Hide captions' : 'Show captions'}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold backdrop-blur-md border transition-colors whitespace-nowrap cursor-pointer ${
                    showCaptions
                      ? 'bg-white/15 border-white/30 text-white'
                      : 'bg-black/60 border-white/15 text-slate-300 hover:text-white'
                  }`}
                >
                  <Captions className="w-3.5 h-3.5 shrink-0" />
                  <span>CC</span>
                </button>
              </div>
            </div>

            {/* Bottom Content Stack: Story Words + Captions + Scrubber + Transport */}
            <div className="flex flex-col justify-end">
              <div className="max-w-3xl mb-4">
                <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] text-[#A3E635] mb-1.5">
                  {activeScene.metricLabel}: {activeScene.metricValue}
                </p>
                <h3
                  key={`headline-${activeScene.id}`}
                  className="font-display text-xl sm:text-3xl lg:text-[2.25rem] font-bold text-white leading-[1.18] tracking-tight drop-shadow-md"
                >
                  {activeScene.headline}
                </h3>
                <p className="mt-2 text-xs sm:text-base text-slate-200 max-w-2xl leading-relaxed">
                  {activeScene.subline}
                </p>

                {speechSupported && !voiceEnabled && !embeddedInHero && (
                  <div className="mt-3.5 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleToggleVoice}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#A3E635] hover:bg-[#BEF264] text-[#060B18] text-xs sm:text-sm font-bold transition-colors whitespace-nowrap cursor-pointer shadow-lg"
                    >
                      <Volume2 className="w-4 h-4 shrink-0" />
                      <span>Play Film with Voice-Over</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Synchronized Live Spoken-Word Closed Captions Bar */}
              {showCaptions && (
                <div className="mb-3.5 rounded-xl bg-black/75 backdrop-blur-md border border-white/15 px-3.5 sm:px-4 py-2.5 sm:py-3 flex items-start sm:items-center gap-3">
                  <div
                    className="flex items-end gap-0.5 h-4 pt-0.5 shrink-0"
                    aria-hidden="true"
                  >
                    <span
                      className={`w-1 rounded-full bg-[#A3E635] transition-all duration-300 ${
                        isSpeaking || (isPlaying && voiceEnabled)
                          ? 'h-4'
                          : isPlaying
                          ? 'h-2.5 opacity-60'
                          : 'h-1 opacity-40'
                      }`}
                    />
                    <span
                      className={`w-1 rounded-full bg-[#38BDF8] transition-all duration-300 ${
                        isSpeaking || (isPlaying && voiceEnabled)
                          ? 'h-3'
                          : isPlaying
                          ? 'h-3.5 opacity-60'
                          : 'h-1 opacity-40'
                      }`}
                    />
                    <span
                      className={`w-1 rounded-full bg-[#A3E635] transition-all duration-300 ${
                        isSpeaking || (isPlaying && voiceEnabled)
                          ? 'h-2.5'
                          : isPlaying
                          ? 'h-2 opacity-60'
                          : 'h-1 opacity-40'
                      }`}
                    />
                  </div>
                  <p className="text-xs sm:text-sm text-white font-medium leading-snug">
                    “{currentCaptionLine}”
                  </p>
                </div>
              )}

              {/* 4-Chapter Progress Scrubber */}
              <div
                className="grid grid-cols-4 gap-2 mb-2.5"
                role="tablist"
                aria-label="Film chapter progress"
              >
                {CINEMATIC_SCENES.map((scene, idx) => {
                  const pct =
                    idx < activeIndex
                      ? 100
                      : idx === activeIndex
                      ? Math.min(100, (sceneElapsedMs / scene.durationMs) * 100)
                      : 0;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === activeIndex}
                      aria-label={`Jump to chapter ${scene.chapter}: ${scene.title}`}
                      onClick={() => handleSelectChapter(idx)}
                      className="group py-1.5 text-left cursor-pointer"
                    >
                      <div className="h-1.5 w-full rounded-full bg-white/25 overflow-hidden group-hover:bg-white/35 transition-colors">
                        <div
                          className="h-full bg-[#A3E635] transition-[width] duration-100 ease-linear"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Transport Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    aria-label={isPlaying ? 'Pause showcase film' : 'Play showcase film'}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white text-[#060B18] hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4 fill-current" />
                    ) : (
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleSelectChapter(
                        (activeIndex - 1 + CINEMATIC_SCENES.length) % CINEMATIC_SCENES.length
                      )
                    }
                    aria-label="Previous chapter"
                    className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleSelectChapter((activeIndex + 1) % CINEMATIC_SCENES.length)
                    }
                    aria-label="Next chapter"
                    className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={handleReplay}
                    aria-label="Replay film from start"
                    className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>

                  <span className="ml-1 text-xs font-mono text-slate-300 tabular-nums whitespace-nowrap">
                    {formatTime(currentTotalSec)} / {formatTime(totalDurationSec)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {speechSupported && (
                    <>
                      <button
                        type="button"
                        onClick={handleRateCycle}
                        title="Change voice-over narration speed"
                        className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-slate-200 transition-colors cursor-pointer tabular-nums whitespace-nowrap"
                      >
                        {speechRate.toFixed(2).replace(/\.00$/, '.0')}x
                      </button>

                      {availableVoices.length > 1 && (
                        <select
                          aria-label="Select voice-over narrator"
                          value={selectedVoiceURI}
                          onChange={(e) => {
                            const nextUri = e.target.value;
                            setSelectedVoiceURI(nextUri);
                            if (voiceEnabled && isPlaying) {
                              lastSpokenSceneRef.current = null;
                              speakScene(activeScene, speechRate, nextUri);
                            }
                          }}
                          className="hidden md:block max-w-[165px] px-2.5 py-1.5 rounded-lg bg-white/10 border border-white/15 text-xs text-slate-200 focus:outline-none focus:border-[#0265DC] cursor-pointer"
                        >
                          {availableVoices.slice(0, 8).map((v) => (
                            <option
                              key={v.voiceURI}
                              value={v.voiceURI}
                              className="bg-[#0B132B] text-white"
                            >
                              {v.name.replace(/Microsoft |Google /g, '')}
                            </option>
                          ))}
                        </select>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  function renderChapterStrip() {
    return (
      <div className="mt-4 sm:mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {CINEMATIC_SCENES.map((scene, idx) => {
          const isActive = idx === activeIndex;
          const Icon = CHAPTER_ICONS[scene.id] || Globe2;
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => handleSelectChapter(idx, speechSupported && voiceEnabled)}
              className={`text-left rounded-xl p-3.5 sm:p-4 border transition-all cursor-pointer ${
                isActive
                  ? 'bg-white/10 border-[#A3E635]/60 shadow-lg'
                  : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07] hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span
                  className={`text-xs font-bold tracking-wider ${
                    isActive ? 'text-[#A3E635]' : 'text-slate-400'
                  }`}
                >
                  {scene.chapter} · {scene.metricValue}
                </span>
                <Icon
                  className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#A3E635]' : 'text-slate-400'}`}
                />
              </div>
              <div className="font-semibold text-sm text-white">{scene.title}</div>
              <p className="mt-1 text-xs text-slate-400 line-clamp-2 leading-relaxed">
                {scene.spokenLines[0]}
              </p>
            </button>
          );
        })}
      </div>
    );
  }

  function renderTranscriptDrawer() {
    return (
      <div className="mt-4 sm:mt-5 flex flex-col items-start">
        <button
          type="button"
          onClick={() => setShowTranscript((prev) => !prev)}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer"
        >
          <FileText className="w-4 h-4 text-[#A3E635]" />
          <span>
            {showTranscript ? 'Hide Full Voice-Over Script' : 'Read Full Voice-Over Script'}
          </span>
          {showTranscript ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        {showTranscript && (
          <div className="mt-4 w-full rounded-xl bg-white/[0.04] border border-white/10 p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {CINEMATIC_SCENES.map((scene, idx) => (
              <div
                key={scene.id}
                className={`rounded-lg p-4 border ${
                  idx === activeIndex
                    ? 'bg-[#0265DC]/15 border-[#0265DC]/50'
                    : 'bg-black/25 border-white/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-bold text-[#A3E635]">
                    Scene {scene.chapter} — {scene.title}
                  </span>
                  {speechSupported && (
                    <button
                      type="button"
                      onClick={() => handleSelectChapter(idx, true)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-300 hover:text-white cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Listen</span>
                    </button>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  “{scene.spokenLines.join(' ')}”
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (embeddedInHero) {
    return <div id="workforce-film">{playerContent}</div>;
  }

  return (
    <section
      id="workforce-film"
      className="relative py-20 lg:py-24 bg-[#060B18] text-white overflow-hidden border-y border-slate-800/80"
      aria-label="NextSofthr Enterprise Workforce Showcase Film"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 20%, rgba(2, 101, 220, 0.22), transparent 45%), radial-gradient(circle at 80% 80%, rgba(163, 230, 53, 0.08), transparent 40%)',
        }}
      />
      {playerContent}
    </section>
  );
};
