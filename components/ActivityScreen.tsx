
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import type { Activity, UserProfile } from '../types';
import CheckIcon from './icons/CheckIcon';
import XIcon from './icons/XIcon';
import StarIcon from './icons/StarIcon';
import { LEVEL_UP_SCORE } from '../constants';
import { useSound } from '../hooks/useSound';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';

interface ActivityScreenProps {
  activity: Activity;
  userProfile: UserProfile;
  onAnswer: (answer: string) => void;
  isFeedbackState: boolean;
  selectedAnswer: string | null;
  theme: { button: string };
  isWaitingForContinue: boolean;
  onContinue: () => void;
  isTransitioning?: boolean;
}

const CORRECT_SOUND_URL = 'https://actions.google.com/sounds/v1/positive/success.ogg';
const INCORRECT_SOUND_URL = 'https://actions.google.com/sounds/v1/negative/failure.ogg';

const ConfettiExplosion: React.FC = () => {
  const particles = useMemo(() => {
    const colors = ['#F59E0B', '#EF4444', '#3B82F6', '#10B981', '#8B5CF6', '#EC4899'];
    return Array.from({ length: 25 }).map((_, i) => {
      const angle = Math.random() * 360;
      const dist = 60 + Math.random() * 80;
      const tx = Math.cos(angle * Math.PI / 180) * dist;
      const ty = Math.sin(angle * Math.PI / 180) * dist;
      const rot = Math.random() * 360;
      const color = colors[Math.floor(Math.random() * colors.length)];
      const size = 8 + Math.random() * 6;
      const shape = Math.random() > 0.5 ? '50%' : '2px'; // Circles or squares

      return {
        id: i,
        style: {
          '--tx': `${tx}px`,
          '--ty': `${ty}px`,
          '--rot': `${rot}deg`,
          backgroundColor: color,
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: shape,
          animationDelay: `${Math.random() * 0.2}s`
        } as React.CSSProperties
      };
    });
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-visible z-20">
      {particles.map(p => (
        <div
          key={p.id}
          className="absolute top-1/2 left-1/2 animate-confetti"
          style={p.style}
        />
      ))}
    </div>
  );
};


const ActivityScreen: React.FC<ActivityScreenProps> = ({
  activity,
  userProfile,
  onAnswer,
  isFeedbackState,
  selectedAnswer,
  theme,
  isWaitingForContinue,
  onContinue,
  isTransitioning = false,
}) => {
  const { options, correctAnswer } = activity;
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [showVoiceHint, setShowVoiceHint] = useState(false);
  
  const handleVoiceResult = useCallback((transcript: string, isFinal: boolean) => {
    if (!isFinal) return;
    
    const cleanTranscript = transcript.toLowerCase().trim();
    setVoiceTranscript(cleanTranscript);
    
    // Try to find a match in options
    const match = options.find(opt => {
        const cleanOpt = opt.toLowerCase().trim();
        // Exact match or contains (for cases where child says more than just the syllable)
        return cleanTranscript === cleanOpt || cleanTranscript.includes(cleanOpt);
    });

    if (match) {
      handleOptionClick(match);
      setShowVoiceHint(false);
    } else {
      setShowVoiceHint(true);
      // Hide hint after a few seconds
      setTimeout(() => setShowVoiceHint(false), 3000);
    }
  }, [options, correctAnswer, isFeedbackState]);

  const { isListening, startListening, stopListening, isSupported } = useSpeechRecognition({
    onResult: handleVoiceResult,
  });

  const toggleListening = () => {
    if (isFeedbackState) return;
    if (isListening) {
      stopListening();
    } else {
      setVoiceTranscript('');
      setShowVoiceHint(false);
      startListening();
    }
  };

  const [animatingStarIndex, setAnimatingStarIndex] = useState<number | null>(null);
  const prevStreakRef = useRef(userProfile.correctAnswersStreak);
  
  const playCorrectSound = useSound(CORRECT_SOUND_URL);
  const playIncorrectSound = useSound(INCORRECT_SOUND_URL);

  useEffect(() => {
    if (isFeedbackState && userProfile.correctAnswersStreak > prevStreakRef.current) {
      setAnimatingStarIndex(prevStreakRef.current);
      const timer = setTimeout(() => {
        setAnimatingStarIndex(null);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [userProfile.correctAnswersStreak, isFeedbackState]);
  
  useEffect(() => {
      prevStreakRef.current = userProfile.correctAnswersStreak;
  });

  const handleOptionClick = (option: string) => {
    if (isFeedbackState) return;
    stopListening();

    if (option === correctAnswer) {
        playCorrectSound();
    } else {
        playIncorrectSound();
    }
    
    onAnswer(option);
  };

  const getButtonClass = (option: string) => {
    if (!isFeedbackState) {
      return `bg-white hover:bg-gray-100 text-slate-700 border-gray-300`;
    }

    const isCorrect = option === correctAnswer;
    const isSelected = option === selectedAnswer;

    if (isCorrect) {
      return `bg-green-200 text-green-800 border-green-400 animate-correct-pop`;
    }

    if (isSelected) {
      return "bg-red-200 text-red-800 border-red-400 animate-shake";
    }

    return "bg-gray-100 text-gray-500 border-gray-200 opacity-50";
  };

  return (
    <div className="w-full flex flex-col items-center">
        {isSupported && (
            <div className="w-full flex flex-col items-center mb-6">
                <button
                    onClick={toggleListening}
                    disabled={isFeedbackState}
                    className={`p-4 md:p-6 rounded-full transition-all duration-300 transform hover:scale-105 ${
                        isListening 
                        ? 'bg-red-500 animate-pulse ring-4 ring-red-200' 
                        : isFeedbackState 
                            ? 'bg-gray-300 cursor-not-allowed' 
                            : 'bg-sky-500 hover:bg-sky-600 shadow-lg'
                    } text-white flex items-center gap-3`}
                >
                    <span className="text-2xl">{isListening ? '🛑' : '🎤'}</span>
                    <span className="font-bold text-lg">
                        {isListening ? 'Escuchando...' : 'Responder con voz'}
                    </span>
                </button>
                
                {/* Voice Feedback Area */}
                <div className="h-12 mt-2 flex items-center justify-center">
                    {isListening && (
                        <div className="flex gap-1">
                            <div className="w-2 h-2 bg-sky-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                            <div className="w-2 h-2 bg-sky-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                            <div className="w-2 h-2 bg-sky-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                        </div>
                    )}
                    {!isListening && voiceTranscript && !isFeedbackState && (
                        <div className={`text-center animate-fade-in ${showVoiceHint ? 'text-orange-500' : 'text-sky-600'}`}>
                            <p className="text-sm font-medium uppercase tracking-wider opacity-60">Escuché:</p>
                            <p className="text-xl font-bold italic">"{voiceTranscript}"</p>
                            {showVoiceHint && (
                                <p className="text-xs mt-1 font-semibold">¡Intenta decir una de las opciones de abajo!</p>
                            )}
                        </div>
                    )}
                </div>
            </div>
        )}

        <div className={`w-full grid ${options.length > 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 md:grid-cols-2'} gap-3 md:gap-6`}>
          {options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleOptionClick(option)}
              disabled={isFeedbackState}
              className={`relative flex items-center justify-center p-4 md:p-8 min-h-[80px] md:min-h-[120px] rounded-2xl border-4 text-2xl md:text-4xl font-bold shadow-md transition-all duration-300 transform ${getButtonClass(option)} disabled:cursor-not-allowed break-words whitespace-normal leading-tight`}
            >
              <span className="max-w-full">{option}</span>
              
              {isFeedbackState && option === correctAnswer && selectedAnswer === correctAnswer && (
                  <ConfettiExplosion />
              )}

              {isFeedbackState && (
                <div className="absolute -top-2 -right-2 md:-top-4 md:-right-4 w-8 h-8 md:w-10 md:h-10 rounded-full bg-white shadow-lg flex items-center justify-center z-30">
                  {option === selectedAnswer ? (option === correctAnswer ? <CheckIcon /> : <XIcon />) : null}
                  {option === correctAnswer && selectedAnswer !== correctAnswer && <CheckIcon />}
                </div>
              )}
            </button>
          ))}
        </div>
        <div className="mt-4 md:mt-8 w-full max-w-md text-center text-slate-600 bg-gray-50 rounded-xl p-3 md:p-4 shadow-inner">
            <div className="flex justify-around items-center text-base md:text-lg mb-2 md:mb-3">
                <span><strong>Nivel:</strong> {userProfile.level}</span>
                <span><strong>Puntos:</strong> {userProfile.score}</span>
            </div>
            <div>
                <p className="font-semibold text-sm md:text-base mb-1">Racha para subir de nivel:</p>
                <div className="flex justify-center gap-1 md:gap-1.5 bg-gray-200 p-2 rounded-full overflow-x-auto">
                    {Array.from({ length: LEVEL_UP_SCORE }).map((_, index) => (
                        <StarIcon 
                            key={index} 
                            filled={index < userProfile.correctAnswersStreak} 
                            className={index === animatingStarIndex ? 'animate-star-fill' : ''}
                        />
                    ))}
                </div>
            </div>
        </div>
        {isWaitingForContinue && (
          <div className="mt-6 w-full flex justify-center animate-fade-in pb-4">
            <button
              onClick={onContinue}
              disabled={isTransitioning}
              className={`${theme.button} text-white font-bold py-3 px-10 rounded-full text-xl transition-transform transform hover:scale-105 shadow-lg flex items-center gap-2 disabled:opacity-80 disabled:cursor-not-allowed disabled:transform-none`}
            >
               {isTransitioning ? (
                 <>
                   <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                   <span>Preparando...</span>
                 </>
               ) : (
                 "Continuar"
               )}
            </button>
          </div>
        )}
    </div>
  );
};

export default ActivityScreen;
