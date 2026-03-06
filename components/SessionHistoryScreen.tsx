
import React, { useState } from 'react';
import type { UserProfile, SessionRecord, SessionActivityRecord } from '../types';
import { AVAILABLE_BADGES } from '../constants';
import CalendarIcon from './icons/CalendarIcon';
import ClockIcon from './icons/ClockIcon';
import EyeIcon from './icons/EyeIcon';
import PercentIcon from './icons/PercentIcon';
import BackArrowIcon from './icons/BackArrowIcon';
import CheckIcon from './icons/CheckIcon';
import XIcon from './icons/XIcon';

interface SessionHistoryScreenProps {
  profile: UserProfile;
  onBack: () => void;
}

const StatCard: React.FC<{ icon: React.ReactNode; value: string | number; label: string }> = ({ icon, value, label }) => (
  <div className="flex flex-col items-center justify-center text-center p-2">
    {icon}
    <p className="text-3xl font-bold text-orange-500 mt-2">{value}</p>
    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">{label}</p>
  </div>
);

const BadgeCard: React.FC<{ icon: string; name: string; description: string; unlocked: boolean }> = ({ icon, name, description, unlocked }) => (
    <div className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all text-center ${unlocked ? 'bg-yellow-50 border-yellow-300 shadow-md transform scale-105' : 'bg-gray-50 border-gray-200 opacity-60 grayscale'}`}>
        <div className="text-4xl mb-2">{icon}</div>
        <h4 className={`font-bold text-sm ${unlocked ? 'text-slate-800' : 'text-slate-400'}`}>{name}</h4>
        <p className="text-xs text-slate-500 mt-1 leading-tight">{description}</p>
        {!unlocked && <span className="text-xs mt-2 font-semibold text-slate-400">🔒 Bloqueado</span>}
    </div>
);

const SessionItemCard: React.FC<{ session: SessionRecord; onClick: () => void }> = ({ session, onClick }) => {
    const startTime = new Date(session.startTime);
    const endTime = new Date(session.endTime);

    const durationSeconds = Math.round((endTime.getTime() - startTime.getTime()) / 1000);
    const totalActivities = session.activities.length;
    const correctAnswers = session.activities.filter(a => a.isCorrect).length;
    const accuracy = totalActivities > 0 ? Math.round((correctAnswers / totalActivities) * 100) : 0;

    const formattedDate = startTime.toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
    const formattedTime = startTime.toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit',
    });

    const formatDuration = (seconds: number) => {
        if (seconds < 60) return `${seconds}s`;
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return secs > 0 ? `${minutes}m ${secs}s` : `${minutes}m`;
    };

    return (
        <button 
            onClick={onClick}
            className="w-full bg-white rounded-xl shadow-md p-4 flex flex-col gap-3 border-l-4 border-orange-400 transition-all hover:shadow-lg hover:scale-[1.01] text-left group"
        >
            <div className="flex justify-between items-baseline border-b border-gray-100 pb-2 w-full">
                <p className="font-bold text-slate-700 group-hover:text-orange-500 transition-colors">{formattedDate}</p>
                <div className="flex items-center gap-2">
                    <p className="text-sm text-slate-400 font-medium">{formattedTime}</p>
                    <div className="text-slate-300 group-hover:text-orange-400">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                    </div>
                </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center w-full">
                <div className="flex flex-col items-center">
                     <span className="text-xl font-bold text-slate-700">{formatDuration(durationSeconds)}</span>
                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Duración</span>
                </div>
                <div className="flex flex-col items-center">
                     <span className="text-xl font-bold text-slate-700">{totalActivities}</span>
                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Actividades</span>
                </div>
                 <div className="flex flex-col items-center">
                     <span className="text-xl font-bold text-slate-700">{correctAnswers}</span>
                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Aciertos</span>
                </div>
                 <div className="flex flex-col items-center">
                     <div className="flex items-center gap-1">
                        <span className={`text-xl font-bold ${accuracy >= 80 ? 'text-green-500' : accuracy >= 50 ? 'text-yellow-500' : 'text-orange-500'}`}>{accuracy}%</span>
                     </div>
                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Precisión</span>
                </div>
            </div>
        </button>
    );
};

const ActivityDetailCard: React.FC<{ activity: SessionActivityRecord, index: number }> = ({ activity, index }) => {
    return (
        <div className={`rounded-xl p-4 border-2 ${activity.isCorrect ? 'border-green-100 bg-green-50' : 'border-red-100 bg-red-50'}`}>
            <div className="flex items-start gap-3">
                <div className={`mt-1 p-1.5 rounded-full ${activity.isCorrect ? 'bg-green-200 text-green-700' : 'bg-red-200 text-red-700'}`}>
                    {activity.isCorrect ? <CheckIcon className="h-5 w-5" /> : <XIcon className="h-5 w-5" />}
                </div>
                <div className="flex-1">
                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Actividad {index + 1}</p>
                    <p className="text-lg font-semibold text-slate-700 mb-3">"{activity.instruction}"</p>
                    
                    <div className="flex flex-col sm:flex-row gap-4 text-sm">
                        <div className={`flex-1 p-2 rounded-lg border ${activity.isCorrect ? 'border-green-200 bg-green-100/50' : 'border-red-200 bg-red-100/50'}`}>
                            <span className="block text-xs font-bold uppercase opacity-70 mb-1">Respuesta de {activity.isCorrect ? 'ti' : 'usuario'}:</span>
                            <span className="font-medium text-base">{activity.userAnswer}</span>
                        </div>
                        
                        {!activity.isCorrect && (
                            <div className="flex-1 p-2 rounded-lg border border-green-200 bg-green-100/50">
                                <span className="block text-xs font-bold uppercase text-green-800 opacity-70 mb-1">Respuesta Correcta:</span>
                                <span className="font-medium text-base text-green-900">{activity.correctAnswer}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

const SessionHistoryScreen: React.FC<SessionHistoryScreenProps> = ({ profile, onBack }) => {
    const [selectedSession, setSelectedSession] = useState<SessionRecord | null>(null);
    const history = profile.history || [];
    const userBadges = profile.badges || [];

    // Calculate summary stats
    const totalSessions = history.length;
    let totalDurationSeconds = 0;
    let totalCorrectAnswersSummary = 0;
    let totalActivitiesSummary = 0;

    history.forEach(session => {
        const duration = (new Date(session.endTime).getTime() - new Date(session.startTime).getTime()) / 1000;
        totalDurationSeconds += duration;
        totalActivitiesSummary += session.activities.length;
        totalCorrectAnswersSummary += session.activities.filter(a => a.isCorrect).length;
    });

    const formatTotalDuration = (seconds: number) => {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        if (hours > 0) return `${hours}h ${minutes}m`;
        if (minutes > 0) return `${minutes}m`;
        return `${Math.round(seconds)}s`;
    };

    const summaryAccuracy = totalActivitiesSummary > 0 ? Math.round((totalCorrectAnswersSummary / totalActivitiesSummary) * 100) : 0;

    // View: Session Details
    if (selectedSession) {
        const sessionDate = new Date(selectedSession.startTime).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        
        // Added key="detail" to trigger animation on mount
        return (
             <div key="detail" className="w-full max-w-2xl mx-auto p-0 animate-fade-in flex flex-col h-[600px] bg-gray-50 rounded-2xl overflow-hidden relative">
                <div className="p-4 bg-white shadow-sm z-10 flex items-center gap-3 border-b border-gray-200">
                     <button
                        onClick={() => setSelectedSession(null)}
                        className="p-2 rounded-full hover:bg-gray-100 transition-colors text-slate-500"
                    >
                        <BackArrowIcon className="w-6 h-6" />
                    </button>
                    <div className="flex-1">
                         <h2 className="text-lg font-bold text-orange-500 capitalize">{sessionDate}</h2>
                         <p className="text-sm text-slate-500">Detalles de la sesión</p>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 custom-scrollbar">
                    <div className="bg-white p-3 rounded-lg shadow-sm border border-orange-100 mb-2 flex items-center justify-around">
                        <div className="text-center">
                             <span className="block text-2xl font-bold text-green-500">
                                 {selectedSession.activities.filter(a => a.isCorrect).length}
                             </span>
                             <span className="text-xs font-bold text-slate-400 uppercase">Aciertos</span>
                        </div>
                        <div className="h-8 w-px bg-gray-200"></div>
                        <div className="text-center">
                             <span className="block text-2xl font-bold text-red-500">
                                 {selectedSession.activities.filter(a => !a.isCorrect).length}
                             </span>
                             <span className="text-xs font-bold text-slate-400 uppercase">Desaciertos</span>
                        </div>
                    </div>

                    {selectedSession.activities.map((activity, index) => (
                        <ActivityDetailCard key={index} activity={activity} index={index} />
                    ))}
                </div>
             </div>
        );
    }

    // View: History List
    // Added key="list" to trigger animation on mount
    return (
        <div key="list" className="w-full max-w-lg mx-auto p-0 animate-fade-in flex flex-col h-[600px] bg-gray-50 rounded-2xl overflow-hidden relative">
            <div className="p-4 text-center bg-white shadow-sm z-10 relative border-b border-gray-100">
                 {/* Top Left Back Button */}
                 <button
                    onClick={onBack}
                    className="absolute left-2 top-2 sm:top-1/2 sm:-translate-y-1/2 p-2 rounded-full hover:bg-gray-100 transition-colors text-slate-500 flex items-center gap-1"
                    aria-label="Volver"
                >
                    <BackArrowIcon className="w-6 h-6" />
                    <span className="text-sm font-semibold hidden sm:inline">Volver</span>
                </button>

                <div className="inline-block bg-white rounded-full p-1 shadow-md mb-2">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center text-3xl sm:text-4xl bg-gray-100">
                        {profile.avatar}
                    </div>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-orange-500">Progreso de {profile.name}</h2>
            </div>
            
            <div className="px-6 py-4">
                 <div className="bg-white rounded-xl shadow-lg p-4">
                    <h3 className="text-center font-bold text-slate-600 mb-3 text-sm uppercase tracking-wide">Resumen General</h3>
                    <div className="grid grid-cols-4 divide-x divide-gray-200">
                        <StatCard icon={<CalendarIcon className="w-6 h-6 text-orange-400" />} value={totalSessions} label="SESIONES" />
                        <StatCard icon={<ClockIcon className="w-6 h-6 text-orange-400" />} value={formatTotalDuration(totalDurationSeconds)} label="TIEMPO" />
                        <StatCard icon={<EyeIcon className="w-6 h-6 text-orange-400" />} value={totalCorrectAnswersSummary} label="ACIERTOS" />
                        <StatCard icon={<PercentIcon className="w-6 h-6 text-orange-400" />} value={`${summaryAccuracy}%`} label="PRECISIÓN" />
                    </div>
                </div>
            </div>

            {/* Badges Section */}
            <div className="px-6 pb-2">
                 <h3 className="font-bold text-slate-600 mb-2 text-sm uppercase tracking-wide">Medallas ({userBadges.length}/{AVAILABLE_BADGES.length})</h3>
                 <div className="grid grid-cols-3 gap-2">
                    {AVAILABLE_BADGES.map(badge => (
                        <BadgeCard 
                            key={badge.id}
                            icon={badge.icon}
                            name={badge.name}
                            description={badge.description}
                            unlocked={userBadges.includes(badge.id)}
                        />
                    ))}
                 </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 space-y-4 pb-4 pt-4 custom-scrollbar">
                <h3 className="font-bold text-slate-600 text-sm uppercase tracking-wide">Historial de Sesiones</h3>
                {history.length > 0 ? (
                    [...history].reverse().map((session, index) => (
                        <SessionItemCard 
                            key={index} 
                            session={session} 
                            onClick={() => setSelectedSession(session)}
                        />
                    ))
                ) : (
                    <div className="h-full flex items-center justify-center py-4">
                        <p className="text-center text-slate-500 bg-white p-6 rounded-xl shadow-sm border border-gray-100 w-full">
                            Aún no hay actividades registradas.<br/>
                            <span className="font-bold text-orange-400 mt-2 block">¡Es hora de jugar!</span>
                        </p>
                    </div>
                )}
            </div>

            <div className="p-4 text-center bg-white border-t border-gray-200 z-10">
                <button
                    onClick={onBack}
                    className="bg-slate-100 text-slate-700 font-bold py-3 px-8 rounded-full text-lg transition-colors hover:bg-slate-200 shadow-md inline-flex items-center gap-2 group"
                >
                    <BackArrowIcon className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
                    <span>Volver</span>
                </button>
            </div>
            
            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 6px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: #f8fafc; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
            `}</style>
        </div>
    );
};

export default SessionHistoryScreen;
