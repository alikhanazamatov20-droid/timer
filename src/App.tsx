import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Header } from './components/Header';
import { LargeTimerDisplay } from './components/LargeTimerDisplay';
import { SegmentList } from './components/SegmentList';
import { TeacherNotesCard } from './components/TeacherNotesCard';
import { LessonPlanEditor } from './components/LessonPlanEditor';
import { LessonPlanSelector } from './components/LessonPlanSelector';
import { AudioSettingsModal } from './components/AudioSettingsModal';
import { DEFAULT_LESSON_PLANS } from './data/templates';
import { DisplayTheme, LessonPlan, SoundSettings } from './types';
import { soundSynth } from './utils/audio';

const STORAGE_KEY_PLANS = 'classroom_timer_plans_v1';
const STORAGE_KEY_ACTIVE_ID = 'classroom_timer_active_plan_id_v1';
const STORAGE_KEY_SOUND = 'classroom_timer_sound_settings_v1';
const STORAGE_KEY_THEME = 'classroom_timer_theme_v1';

export default function App() {
  // 1. Persistent State
  const [plans, setPlans] = useState<LessonPlan[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PLANS);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return DEFAULT_LESSON_PLANS;
  });

  const [activePlanId, setActivePlanId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ACTIVE_ID);
      if (saved && plans.some((p) => p.id === saved)) return saved;
    } catch {
      // ignore
    }
    return plans[0]?.id || DEFAULT_LESSON_PLANS[0].id;
  });

  const [soundSettings, setSoundSettings] = useState<SoundSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SOUND);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {
      enabled: true,
      soundType: 'chime',
      volume: 0.8,
      playWarningChime: true,
      warningTimeSeconds: 60,
    };
  });

  const [displayTheme, setDisplayTheme] = useState<DisplayTheme>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_THEME);
      if (saved) return saved as DisplayTheme;
    } catch {
      // ignore
    }
    return 'dark-projection';
  });

  // 2. Runtime Timer State
  const activePlan = plans.find((p) => p.id === activePlanId) || plans[0] || DEFAULT_LESSON_PLANS[0];
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState<number>(0);
  const [timeRemaining, setTimeRemaining] = useState<number>(
    activePlan.segments[0]?.durationSeconds || 300
  );
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isLessonCompleted, setIsLessonCompleted] = useState<boolean>(false);
  const [autoAdvance, setAutoAdvance] = useState<boolean>(activePlan.autoAdvance ?? false);
  const [isStudentMode, setIsStudentMode] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // 3. Modals
  const [isEditPlanOpen, setIsEditPlanOpen] = useState<boolean>(false);
  const [isPlanManagerOpen, setIsPlanManagerOpen] = useState<boolean>(false);
  const [isAudioSettingsOpen, setIsAudioSettingsOpen] = useState<boolean>(false);

  // Audio Warning Tracker Ref
  const warningPlayedRef = useRef<boolean>(false);

  // Save to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PLANS, JSON.stringify(plans));
    } catch {
      // ignore
    }
  }, [plans]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ACTIVE_ID, activePlanId);
    } catch {
      // ignore
    }
  }, [activePlanId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SOUND, JSON.stringify(soundSettings));
    } catch {
      // ignore
    }
  }, [soundSettings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_THEME, displayTheme);
    } catch {
      // ignore
    }
  }, [displayTheme]);

  // Sync segment duration when switching plan or segment
  useEffect(() => {
    const currentSeg = activePlan.segments[currentSegmentIndex];
    if (currentSeg) {
      setTimeRemaining(currentSeg.durationSeconds);
      warningPlayedRef.current = false;
      setIsLessonCompleted(false);
    }
    setIsRunning(false);
  }, [activePlanId, currentSegmentIndex, activePlan]);

  // Main Timer Countdown Interval
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isRunning && !isLessonCompleted) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => {
          // Check for 60s warning audio trigger
          if (
            soundSettings.enabled &&
            soundSettings.playWarningChime &&
            prev === soundSettings.warningTimeSeconds + 1 &&
            !warningPlayedRef.current
          ) {
            soundSynth.playWarning(soundSettings.volume);
            warningPlayedRef.current = true;
          }

          if (prev <= 1) {
            // Segment finished!
            handleSegmentFinished();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, isLessonCompleted, currentSegmentIndex, activePlan, autoAdvance, soundSettings]);

  const handleSegmentFinished = () => {
    // Play Chime Sound
    if (soundSettings.enabled) {
      soundSynth.playSound(soundSettings.soundType, soundSettings.volume);
    }

    const nextIdx = currentSegmentIndex + 1;
    if (nextIdx < activePlan.segments.length) {
      // Advance to next segment
      setCurrentSegmentIndex(nextIdx);
      const nextSeg = activePlan.segments[nextIdx];
      setTimeRemaining(nextSeg.durationSeconds);
      warningPlayedRef.current = false;

      if (!autoAdvance) {
        setIsRunning(false);
      }
    } else {
      // Lesson Complete!
      setIsRunning(false);
      setIsLessonCompleted(true);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  };

  // Timer Controls
  const handleTogglePlayPause = () => {
    if (isLessonCompleted) {
      handleRestartLesson();
      return;
    }
    setIsRunning((prev) => !prev);
  };

  const handleResetSegment = () => {
    const currentSeg = activePlan.segments[currentSegmentIndex];
    if (currentSeg) {
      setTimeRemaining(currentSeg.durationSeconds);
      warningPlayedRef.current = false;
      setIsRunning(false);
    }
  };

  const handleNextSegment = () => {
    if (currentSegmentIndex < activePlan.segments.length - 1) {
      const nextIdx = currentSegmentIndex + 1;
      setCurrentSegmentIndex(nextIdx);
      setTimeRemaining(activePlan.segments[nextIdx].durationSeconds);
      warningPlayedRef.current = false;
      setIsRunning(false);
    } else {
      setIsLessonCompleted(true);
      setIsRunning(false);
    }
  };

  const handlePrevSegment = () => {
    if (currentSegmentIndex > 0) {
      const prevIdx = currentSegmentIndex - 1;
      setCurrentSegmentIndex(prevIdx);
      setTimeRemaining(activePlan.segments[prevIdx].durationSeconds);
      warningPlayedRef.current = false;
      setIsRunning(false);
      setIsLessonCompleted(false);
    }
  };

  const handleAdjustTime = (deltaSeconds: number) => {
    setTimeRemaining((prev) => Math.max(0, prev + deltaSeconds));
  };

  const handleRestartLesson = () => {
    setCurrentSegmentIndex(0);
    setTimeRemaining(activePlan.segments[0]?.durationSeconds || 300);
    setIsLessonCompleted(false);
    setIsRunning(false);
    warningPlayedRef.current = false;
  };

  // Plan Management Actions
  const handleSavePlan = (updatedPlan: LessonPlan) => {
    const exists = plans.some((p) => p.id === updatedPlan.id);
    if (exists) {
      setPlans(plans.map((p) => (p.id === updatedPlan.id ? updatedPlan : p)));
    } else {
      setPlans([...plans, updatedPlan]);
      setActivePlanId(updatedPlan.id);
    }
  };

  const handleNewPlan = () => {
    const newPlan: LessonPlan = {
      id: `plan-${Date.now()}`,
      title: `Custom Lesson ${plans.length + 1}`,
      description: 'Custom teacher-created timed segments',
      autoAdvance: false,
      warningTimeSeconds: 60,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      segments: [
        {
          id: `seg-${Date.now()}-1`,
          order: 1,
          name: 'Warm-Up',
          durationSeconds: 300,
          category: 'warmup',
          note: 'Opening class activity',
        },
        {
          id: `seg-${Date.now()}-2`,
          order: 2,
          name: 'Main Activity',
          durationSeconds: 900,
          category: 'instruction',
          note: 'Core lesson presentation',
        },
      ],
    };
    setPlans([...plans, newPlan]);
    setActivePlanId(newPlan.id);
    setCurrentSegmentIndex(0);
    setIsEditPlanOpen(true);
  };

  const handleDuplicatePlan = (planToDup: LessonPlan) => {
    const duplicated: LessonPlan = {
      ...planToDup,
      id: `plan-${Date.now()}`,
      title: `${planToDup.title} (Copy)`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      segments: planToDup.segments.map((s) => ({
        ...s,
        id: `seg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      })),
    };
    setPlans([...plans, duplicated]);
    setActivePlanId(duplicated.id);
    setCurrentSegmentIndex(0);
  };

  const handleDeletePlan = (planId: string) => {
    if (plans.length <= 1) {
      alert('You must keep at least one lesson plan.');
      return;
    }
    const filtered = plans.filter((p) => p.id !== planId);
    setPlans(filtered);
    if (activePlanId === planId) {
      setActivePlanId(filtered[0].id);
      setCurrentSegmentIndex(0);
    }
  };

  const handleUpdateNote = (newNote: string) => {
    const currentSeg = activePlan.segments[currentSegmentIndex];
    if (!currentSeg) return;

    const updatedSegments = [...activePlan.segments];
    updatedSegments[currentSegmentIndex] = { ...currentSeg, note: newNote };

    const updatedPlan: LessonPlan = { ...activePlan, segments: updatedSegments };
    handleSavePlan(updatedPlan);
  };

  // Fullscreen Handler
  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
      }
    }
  };

  // Calculated Progress
  const currentSeg = activePlan.segments[currentSegmentIndex] || null;
  const nextSeg = activePlan.segments[currentSegmentIndex + 1] || null;
  const totalLessonDuration = activePlan.segments.reduce((s, seg) => s + seg.durationSeconds, 0);

  // Completed seconds prior to current segment
  const completedPriorSecs = activePlan.segments
    .slice(0, currentSegmentIndex)
    .reduce((s, seg) => s + seg.durationSeconds, 0);

  const currentSegElapsedSecs = (currentSeg?.durationSeconds || 0) - timeRemaining;
  const totalElapsedSecs = isLessonCompleted
    ? totalLessonDuration
    : Math.min(totalLessonDuration, completedPriorSecs + Math.max(0, currentSegElapsedSecs));

  const overallProgressPercent = totalLessonDuration > 0 ? (totalElapsedSecs / totalLessonDuration) * 100 : 0;

  // Theme wrapper styling classes
  const themeClasses =
    displayTheme === 'dark-projection'
      ? 'dark bg-slate-950 text-slate-100'
      : displayTheme === 'warm-amber'
      ? 'bg-amber-50/60 text-slate-900'
      : 'bg-slate-50 text-slate-900';

  return (
    <div className={`min-h-screen w-full transition-colors duration-300 font-sans ${themeClasses}`}>
      {/* Header Bar */}
      <Header
        currentPlan={activePlan}
        plans={plans}
        onSelectPlan={(id) => {
          setActivePlanId(id);
          setCurrentSegmentIndex(0);
        }}
        onOpenPlanManager={() => setIsPlanManagerOpen(true)}
        onOpenEditPlan={() => setIsEditPlanOpen(true)}
        onOpenNewPlan={handleNewPlan}
        onOpenSoundSettings={() => setIsAudioSettingsOpen(true)}
        displayTheme={displayTheme}
        onChangeTheme={setDisplayTheme}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
        soundSettings={soundSettings}
        isRunning={isRunning}
        onTogglePlayPause={handleTogglePlayPause}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6 space-y-6">
        {/* Large Classroom Timer Display */}
        <LargeTimerDisplay
          currentSegment={currentSeg}
          nextSegment={nextSeg}
          currentSegmentIndex={currentSegmentIndex}
          totalSegments={activePlan.segments.length}
          timeRemaining={timeRemaining}
          totalSegmentTime={currentSeg?.durationSeconds || 300}
          isRunning={isRunning}
          onTogglePlayPause={handleTogglePlayPause}
          onResetSegment={handleResetSegment}
          onNextSegment={handleNextSegment}
          onPrevSegment={handlePrevSegment}
          onAdjustTime={handleAdjustTime}
          autoAdvance={autoAdvance}
          onToggleAutoAdvance={() => setAutoAdvance(!autoAdvance)}
          warningTimeSeconds={soundSettings.warningTimeSeconds}
          overallProgressPercent={overallProgressPercent}
          isCompleted={isLessonCompleted}
          onRestartLesson={handleRestartLesson}
        />

        {/* Teacher Cues Card & Segment Timeline Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Teacher Cue Notes */}
          <div className="lg:col-span-1 space-y-4">
            <TeacherNotesCard
              note={currentSeg?.note}
              segmentName={currentSeg?.name || 'Segment'}
              onUpdateNote={handleUpdateNote}
              isStudentMode={isStudentMode}
              onToggleStudentMode={() => setIsStudentMode(!isStudentMode)}
            />

            {/* Quick Lesson Info Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 text-xs space-y-2">
              <div className="font-extrabold text-slate-900 dark:text-white uppercase tracking-wider text-[11px] text-indigo-600 dark:text-indigo-400">
                Lesson Meta
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Lesson Title:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{activePlan.title}</span>
              </div>
              {activePlan.subject && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Subject:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{activePlan.subject}</span>
                </div>
              )}
              {activePlan.gradeLevel && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Grade Level:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{activePlan.gradeLevel}</span>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Interactive Segment Sequence List */}
          <div className="lg:col-span-2">
            <SegmentList
              segments={activePlan.segments}
              currentSegmentIndex={currentSegmentIndex}
              onSelectSegment={(index) => {
                setCurrentSegmentIndex(index);
                setIsLessonCompleted(false);
              }}
              onOpenEditPlan={() => setIsEditPlanOpen(true)}
              onOpenNewSegment={() => setIsEditPlanOpen(true)}
            />
          </div>
        </div>
      </main>

      {/* Modals */}
      <LessonPlanEditor
        plan={activePlan}
        isOpen={isEditPlanOpen}
        onClose={() => setIsEditPlanOpen(false)}
        onSavePlan={handleSavePlan}
      />

      <LessonPlanSelector
        plans={plans}
        activePlanId={activePlanId}
        isOpen={isPlanManagerOpen}
        onClose={() => setIsPlanManagerOpen(false)}
        onSelectPlan={(id) => {
          setActivePlanId(id);
          setCurrentSegmentIndex(0);
        }}
        onDuplicatePlan={handleDuplicatePlan}
        onDeletePlan={handleDeletePlan}
        onNewPlan={() => {
          setIsPlanManagerOpen(false);
          handleNewPlan();
        }}
        onImportPlan={(imported) => {
          setPlans((prev) => [...prev, imported]);
          setActivePlanId(imported.id);
          setCurrentSegmentIndex(0);
        }}
      />

      <AudioSettingsModal
        isOpen={isAudioSettingsOpen}
        onClose={() => setIsAudioSettingsOpen(false)}
        soundSettings={soundSettings}
        onUpdateSoundSettings={setSoundSettings}
      />
    </div>
  );
}
