import React, { useState, useEffect, useRef } from 'react';
import { Session } from '@supabase/supabase-js';
import { Play, Pause, RotateCcw, Flower2, Wind, Heart, Brain } from 'lucide-react';

interface MindfulnessProps {
  session: Session;
  userProfile: { name: string; location: string } | null;
}

const Mindfulness: React.FC<MindfulnessProps> = ({ session, userProfile }) => {
  const [activeExercise, setActiveExercise] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [timer, setTimer] = useState(0);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold' | 'exhale' | 'pause'>('inhale');
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const phaseIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const userName = userProfile?.name || 'User';

  const breathingExercises = [
    {
      id: 'box-breathing',
      name: '4-7-8 Breathing',
      description: 'A calming technique that helps reduce anxiety and promote sleep',
      icon: Wind,
      color: 'bg-blue-500',
      duration: 240, // 4 minutes
      pattern: [
        { phase: 'inhale', duration: 4, instruction: 'Breathe in slowly through your nose' },
        { phase: 'hold', duration: 7, instruction: 'Hold your breath' },
        { phase: 'exhale', duration: 8, instruction: 'Exhale completely through your mouth' },
        { phase: 'pause', duration: 2, instruction: 'Rest and prepare for the next cycle' }
      ]
    },
    {
      id: 'equal-breathing',
      name: 'Equal Breathing',
      description: 'Balance your nervous system with equal inhale and exhale counts',
      icon: Heart,
      color: 'bg-green-500',
      duration: 300, // 5 minutes
      pattern: [
        { phase: 'inhale', duration: 4, instruction: 'Breathe in slowly and deeply' },
        { phase: 'exhale', duration: 4, instruction: 'Breathe out slowly and completely' }
      ]
    },
    {
      id: 'triangle-breathing',
      name: 'Triangle Breathing',
      description: 'A simple 3-count breathing pattern for quick stress relief',
      icon: Brain,
      color: 'bg-purple-500',
      duration: 180, // 3 minutes
      pattern: [
        { phase: 'inhale', duration: 3, instruction: 'Breathe in for 3 counts' },
        { phase: 'hold', duration: 3, instruction: 'Hold for 3 counts' },
        { phase: 'exhale', duration: 3, instruction: 'Breathe out for 3 counts' }
      ]
    },
    {
      id: 'belly-breathing',
      name: 'Belly Breathing',
      description: 'Deep diaphragmatic breathing to activate your relaxation response',
      icon: Flower2,
      color: 'bg-pink-500',
      duration: 360, // 6 minutes
      pattern: [
        { phase: 'inhale', duration: 6, instruction: 'Breathe deeply into your belly' },
        { phase: 'hold', duration: 2, instruction: 'Hold gently' },
        { phase: 'exhale', duration: 6, instruction: 'Slowly release the breath' },
        { phase: 'pause', duration: 2, instruction: 'Rest naturally' }
      ]
    }
  ];

  const guidedMeditations = [
    {
      id: 'body-scan',
      name: 'Body Scan Meditation',
      description: 'Progressive relaxation through body awareness',
      duration: 600, // 10 minutes
      steps: [
        'Find a comfortable position and close your eyes',
        'Take three deep breaths to center yourself',
        'Start by focusing on the top of your head',
        'Notice any sensations in your forehead and eyes',
        'Move your attention to your jaw and neck',
        'Feel the sensations in your shoulders',
        'Notice your arms and hands',
        'Focus on your chest and breathing',
        'Feel your back against the surface',
        'Notice your stomach and abdomen',
        'Focus on your hips and pelvis',
        'Feel your thighs and knees',
        'Notice your calves and ankles',
        'Focus on your feet and toes',
        'Take a moment to feel your whole body',
        'Slowly wiggle your fingers and toes',
        'When ready, gently open your eyes'
      ]
    },
    {
      id: 'loving-kindness',
      name: 'Loving-Kindness Meditation',
      description: 'Cultivate compassion for yourself and others',
      duration: 480, // 8 minutes
      steps: [
        'Sit comfortably and close your eyes',
        'Take a few deep breaths to settle in',
        'Bring yourself to mind with kindness',
        'Repeat: "May I be happy and healthy"',
        'Repeat: "May I be at peace"',
        'Repeat: "May I be free from suffering"',
        'Now bring a loved one to mind',
        'Repeat: "May you be happy and healthy"',
        'Repeat: "May you be at peace"',
        'Repeat: "May you be free from suffering"',
        'Think of a neutral person',
        'Extend the same wishes to them',
        'Think of someone difficult',
        'Try to extend compassion to them too',
        'Extend these wishes to all beings everywhere',
        'Rest in this feeling of universal love',
        'Slowly return to the present moment'
      ]
    }
  ];

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (phaseIntervalRef.current) clearInterval(phaseIntervalRef.current);
    };
  }, []);

  const startBreathingExercise = (exerciseId: string) => {
    const exercise = breathingExercises.find(e => e.id === exerciseId);
    if (!exercise) return;

    setActiveExercise(exerciseId);
    setIsPlaying(true);
    setTimer(0);
    setCurrentStep(0);
    setBreathPhase('inhale');

    // Start the main timer
    intervalRef.current = setInterval(() => {
      setTimer(prev => prev + 1);
    }, 1000);

    // Start the breathing pattern
    runBreathingPattern(exercise.pattern, 0);
  };

  const runBreathingPattern = (pattern: any[], stepIndex: number) => {
    if (stepIndex >= pattern.length) {
      stepIndex = 0; // Loop back to the beginning
    }

    const currentPhase = pattern[stepIndex];
    setBreathPhase(currentPhase.phase);
    setCurrentStep(stepIndex);

    phaseIntervalRef.current = setTimeout(() => {
      runBreathingPattern(pattern, stepIndex + 1);
    }, currentPhase.duration * 1000);
  };

  const startGuidedMeditation = (meditationId: string) => {
    const meditation = guidedMeditations.find(m => m.id === meditationId);
    if (!meditation) return;

    setActiveExercise(meditationId);
    setIsPlaying(true);
    setTimer(0);
    setCurrentStep(0);

    // Start the main timer
    intervalRef.current = setInterval(() => {
      setTimer(prev => prev + 1);
    }, 1000);

    // Progress through meditation steps
    const stepDuration = meditation.duration / meditation.steps.length;
    let currentStepIndex = 0;

    const progressSteps = () => {
      if (currentStepIndex < meditation.steps.length - 1) {
        currentStepIndex++;
        setCurrentStep(currentStepIndex);
        setTimeout(progressSteps, stepDuration * 1000);
      }
    };

    setTimeout(progressSteps, stepDuration * 1000);
  };

  const pauseExercise = () => {
    setIsPlaying(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (phaseIntervalRef.current) clearTimeout(phaseIntervalRef.current);
  };

  const resumeExercise = () => {
    if (!activeExercise) return;

    setIsPlaying(true);
    intervalRef.current = setInterval(() => {
      setTimer(prev => prev + 1);
    }, 1000);

    const exercise = breathingExercises.find(e => e.id === activeExercise);
    if (exercise) {
      runBreathingPattern(exercise.pattern, currentStep);
    }
  };

  const resetExercise = () => {
    setIsPlaying(false);
    setActiveExercise(null);
    setTimer(0);
    setCurrentStep(0);
    setBreathPhase('inhale');
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (phaseIntervalRef.current) clearTimeout(phaseIntervalRef.current);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getBreathingCircleScale = () => {
    switch (breathPhase) {
      case 'inhale': return 'scale-150';
      case 'hold': return 'scale-150';
      case 'exhale': return 'scale-75';
      case 'pause': return 'scale-75';
      default: return 'scale-100';
    }
  };

  const getBreathingInstruction = () => {
    const exercise = breathingExercises.find(e => e.id === activeExercise);
    if (!exercise) return '';
    
    const currentPhaseData = exercise.pattern[currentStep];
    return currentPhaseData?.instruction || '';
  };

  if (activeExercise) {
    const exercise = breathingExercises.find(e => e.id === activeExercise);
    const meditation = guidedMeditations.find(m => m.id === activeExercise);
    const currentItem = exercise || meditation;

    return (
      <div className="flex-1 flex flex-col h-full">
        {/* Header */}
        <div className="glass-card border-b border-white/20 p-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-title font-semibold" style={{ color: 'var(--text-primary)' }}>{currentItem?.name}</h2>
              <p className="text-small" style={{ color: 'var(--text-secondary)' }}>{formatTime(timer)}</p>
            </div>
            <button
              onClick={resetExercise}
              className="hover:opacity-70 transition-colors"
              style={{ color: 'var(--text-secondary)' }}
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Exercise Content */}
        <div className="flex-1 flex items-center justify-center p-8" style={{ background: 'linear-gradient(135deg, var(--bg-gradient-start), var(--bg-gradient-end))' }}>
          {exercise && (
            <div className="text-center">
              {/* Breathing Circle */}
              <div className="relative mb-8">
                <div className={`w-64 h-64 rounded-full glass-card border-2 transition-transform duration-1000 ease-in-out ${getBreathingCircleScale()}`} style={{ borderColor: 'var(--accent-color)' }}>
                  <div className="absolute inset-4 rounded-full glass-card flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-2xl font-bold capitalize mb-2" style={{ color: 'var(--text-primary)' }}>
                        {breathPhase}
                      </div>
                      <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                        {breathPhase === 'inhale' ? 'Breathe In' : 
                         breathPhase === 'exhale' ? 'Breathe Out' :
                         breathPhase === 'hold' ? 'Hold' : 'Rest'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Instruction */}
              <p className="text-xl mb-8 max-w-md mx-auto text-chat" style={{ color: 'var(--text-primary)' }}>
                {getBreathingInstruction()}
              </p>

              {/* Controls */}
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={isPlaying ? pauseExercise : resumeExercise}
                  className="w-16 h-16 btn-primary rounded-full flex items-center justify-center transition-colors hover-lift"
                >
                  {isPlaying ? (
                    <Pause className="w-8 h-8 text-white" />
                  ) : (
                    <Play className="w-8 h-8 text-white ml-1" />
                  )}
                </button>
              </div>
            </div>
          )}

          {meditation && (
            <div className="text-center max-w-2xl">
              {/* Meditation Progress */}
              <div className="mb-8">
                <div className="w-32 h-32 mx-auto rounded-full glass-card border-2 flex items-center justify-center mb-6" style={{ borderColor: 'var(--accent-color)' }}>
                  <Flower2 className="w-16 h-16" style={{ color: 'var(--accent-color)' }} />
                </div>
                <div className="w-full glass-card rounded-full h-2 mb-4">
                  <div 
                    className="h-2 rounded-full transition-all duration-1000"
                    style={{ 
                      background: 'linear-gradient(to right, var(--accent-color), #9f7aea)',
                      width: `${((currentStep + 1) / meditation.steps.length) * 100}%`
                    }}
                  />
                </div>
                <p className="text-small" style={{ color: 'var(--text-secondary)' }}>
                  Step {currentStep + 1} of {meditation.steps.length}
                </p>
              </div>

              {/* Current Instruction */}
              <p className="text-2xl mb-8 leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                {meditation.steps[currentStep]}
              </p>

              {/* Controls */}
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={isPlaying ? pauseExercise : resumeExercise}
                  className="w-16 h-16 btn-primary rounded-full flex items-center justify-center transition-colors hover-lift"
                >
                  {isPlaying ? (
                    <Pause className="w-8 h-8 text-white" />
                  ) : (
                    <Play className="w-8 h-8 text-white ml-1" />
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Header */}
      <div className="glass-card border-b border-white/20 p-4">
        <div>
          <h2 className="text-title font-semibold" style={{ color: 'var(--text-primary)' }}>Mindfulness & Meditation</h2>
          <p className="text-small" style={{ color: 'var(--text-secondary)' }}>Practice breathing exercises and guided meditations</p>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {/* Welcome Message */}
        <div className="glass-card rounded-2xl p-6 mb-8 bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30">
          <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
            Welcome to Your Mindfulness Space, {userName}
          </h3>
          <p className="text-chat" style={{ color: 'var(--text-secondary)' }}>
            Take a moment to breathe, center yourself, and find peace. These exercises are designed to help you manage stress, reduce anxiety, and cultivate inner calm.
          </p>
        </div>

        {/* Breathing Exercises */}
        <div className="mb-8">
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Wind className="w-6 h-6 text-blue-400" />
            Breathing Exercises
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {breathingExercises.map((exercise) => (
              <div key={exercise.id} className="glass-card rounded-xl p-6 hover-lift transition-colors">
                <div className="flex items-center gap-4 mb-4">
                  <div className={`w-12 h-12 ${exercise.color} rounded-full flex items-center justify-center`}>
                    <exercise.icon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-menu" style={{ color: 'var(--text-primary)' }}>{exercise.name}</h4>
                    <p className="text-small" style={{ color: 'var(--text-secondary)' }}>{Math.floor(exercise.duration / 60)} minutes</p>
                  </div>
                </div>
                <p className="text-small mb-4 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {exercise.description}
                </p>
                <button
                  onClick={() => startBreathingExercise(exercise.id)}
                  className="w-full btn-primary py-3 rounded-xl transition-colors flex items-center justify-center gap-2 hover-lift text-chat font-medium"
                >
                  <Play className="w-4 h-4" />
                  Start Exercise
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Guided Meditations */}
        <div>
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Flower2 className="w-6 h-6 text-purple-400" />
            Guided Meditations
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {guidedMeditations.map((meditation) => (
              <div key={meditation.id} className="glass-card rounded-xl p-6 hover-lift transition-colors">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(to bottom right, var(--accent-color), #9f7aea)' }}>
                    <Flower2 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-menu" style={{ color: 'var(--text-primary)' }}>{meditation.name}</h4>
                    <p className="text-small" style={{ color: 'var(--text-secondary)' }}>{Math.floor(meditation.duration / 60)} minutes</p>
                  </div>
                </div>
                <p className="text-small mb-4 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {meditation.description}
                </p>
                <button
                  onClick={() => startGuidedMeditation(meditation.id)}
                  className="w-full btn-primary py-3 rounded-xl transition-colors flex items-center justify-center gap-2 hover-lift text-chat font-medium"
                >
                  <Play className="w-4 h-4" />
                  Start Meditation
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Tips */}
        <div className="mt-8 glass-card rounded-xl p-6">
          <h4 className="font-semibold mb-3 text-menu" style={{ color: 'var(--text-primary)' }}>Mindfulness Tips</h4>
          <ul className="text-small space-y-2" style={{ color: 'var(--text-secondary)' }}>
            <li>• Find a quiet, comfortable space where you won't be disturbed</li>
            <li>• Start with shorter sessions and gradually increase the duration</li>
            <li>• Focus on your breath - it's always available as an anchor</li>
            <li>• Be patient with yourself - mindfulness is a practice, not a performance</li>
            <li>• Try to practice at the same time each day to build a routine</li>
            <li>• If your mind wanders, gently bring your attention back without judgment</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Mindfulness;