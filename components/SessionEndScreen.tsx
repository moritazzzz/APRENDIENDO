import React, { useMemo } from 'react';
import type { UserProfile, SessionActivityRecord } from '../types';
import HomeIcon from './icons/HomeIcon';
import ClockIcon from './icons/ClockIcon';
import CheckIcon from './icons/CheckIcon';
import StarIcon from './icons/StarIcon';

interface SessionEndScreenProps {
  userProfile: UserProfile;
  sessionHistory: SessionActivityRecord[];
  startTime: string;
  onPlayAgain: () => void;
  onSwitchProfile: () => void;
  onGoHome: () => void;
  theme: { button: string; text: string };
}

const SessionEndScreen: React.FC<SessionEndScreenProps> = ({ 
    userProfile, 
    sessionHistory,
    startTime,
    onPlayAgain, 
    onSwitchProfile,
    onGoHome,
    theme 
}) => {
  const stats = useMemo(() => {
    const totalActivities = sessionHistory.length;
    const correctAnswers = sessionHistory.filter(a => a.isCorrect).length;
    const accuracy = totalActivities > 0 ? Math.round((correctAnswers / totalActivities) * 100) : 0;
    
    const start = new Date(startTime).getTime();
    const end = new Date().getTime();
    const durationMs = end - start;
    const minutes = Math.floor(durationMs / 60000);
    const seconds = Math.floor((durationMs % 60000) / 1000);
    
    return {
      totalActivities,
      correctAnswers,
      accuracy,
      duration: `${minutes}m ${seconds}s`
    };
  }, [sessionHistory, startTime]);

  return (
    <div className="w-full flex flex-col items-center justify-center text-center p-4 animate-fade-in">
      <div className="mb-8">
        <h2 className={`text-4xl font-bold mb-2 ${theme.text}`}>¡Sesión Completada!</h2>
        <p className="text-slate-600 text-lg">
          ¡Increíble trabajo, {userProfile.nickname}! Mira todo lo que lograste hoy:
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-2xl mb-10">
        <div className="bg-white p-6 rounded-2xl shadow-md border-b-4 border-sky-400 flex flex-col items-center">
          <div className="bg-sky-100 p-3 rounded-full mb-3 text-sky-600">
            <ClockIcon />
          </div>
          <span className="text-sm text-slate-500 font-semibold uppercase tracking-wider">Tiempo</span>
          <span className="text-2xl font-bold text-slate-800">{stats.duration}</span>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-md border-b-4 border-emerald-400 flex flex-col items-center">
          <div className="bg-emerald-100 p-3 rounded-full mb-3 text-emerald-600">
            <StarIcon filled={true} />
          </div>
          <span className="text-sm text-slate-500 font-semibold uppercase tracking-wider">Actividades</span>
          <span className="text-2xl font-bold text-slate-800">{stats.totalActivities}</span>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-md border-b-4 border-amber-400 flex flex-col items-center">
          <div className="bg-amber-100 p-3 rounded-full mb-3 text-amber-600">
            <CheckIcon />
          </div>
          <span className="text-sm text-slate-500 font-semibold uppercase tracking-wider">Aciertos</span>
          <span className="text-2xl font-bold text-slate-800">{stats.correctAnswers}</span>
        </div>
      </div>

      <div className="bg-white/50 backdrop-blur-sm p-6 rounded-3xl border border-white/20 shadow-inner mb-10 w-full max-w-md">
        <div className="flex justify-between items-center mb-2">
          <span className="text-slate-600 font-medium">Precisión</span>
          <span className="text-slate-800 font-bold">{stats.accuracy}%</span>
        </div>
        <div className="w-full bg-slate-200 h-4 rounded-full overflow-hidden">
          <div 
            className={`h-full transition-all duration-1000 ease-out ${theme.button.split(' ')[0]}`}
            style={{ width: `${stats.accuracy}%` }}
          />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center">
        <button
            onClick={onPlayAgain}
            className={`${theme.button} text-white font-bold py-4 px-10 rounded-2xl text-xl hover:bg-opacity-90 transition-transform transform hover:scale-105 shadow-xl`}
        >
            ¡Jugar de Nuevo!
        </button>
        <button
            onClick={onSwitchProfile}
            className="bg-white text-slate-700 font-bold py-4 px-10 rounded-2xl text-xl hover:bg-slate-50 border-2 border-slate-200 transition-all shadow-lg"
        >
            Cambiar Perfil
        </button>
         <button
            onClick={onGoHome}
            className="bg-slate-100 text-slate-700 p-4 rounded-2xl hover:bg-slate-200 transition-colors shadow-md"
            aria-label="Volver al inicio"
        >
            <HomeIcon />
        </button>
      </div>
    </div>
  );
};

export default SessionEndScreen;
