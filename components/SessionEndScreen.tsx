import React from 'react';
import type { UserProfile } from '../types';
import HomeIcon from './icons/HomeIcon';

interface SessionEndScreenProps {
  userProfile: UserProfile;
  onPlayAgain: () => void;
  onSwitchProfile: () => void;
  onGoHome: () => void;
  theme: { button: string };
}

const SessionEndScreen: React.FC<SessionEndScreenProps> = ({ 
    userProfile, 
    onPlayAgain, 
    onSwitchProfile,
    onGoHome,
    theme 
}) => {
  return (
    <div className="w-full flex flex-col items-center justify-center text-center p-4">
      <h2 className="text-3xl font-bold text-slate-700 mb-6">¡Fin de la Aventura por Hoy!</h2>
       <p className="text-slate-600 mb-8 text-lg max-w-sm">
        ¡Hiciste un trabajo fantástico, {userProfile.nickname}! Estoy muy orgulloso de tu esfuerzo.
      </p>
      <div className="flex flex-col sm:flex-row gap-4 items-center">
        <button
            onClick={onPlayAgain}
            className={`${theme.button} text-white font-bold py-3 px-8 rounded-full text-xl hover:bg-opacity-90 transition-transform transform hover:scale-105 shadow-lg`}
        >
            Jugar de Nuevo
        </button>
        <button
            onClick={onSwitchProfile}
            className="bg-gray-200 text-slate-700 font-bold py-3 px-8 rounded-full text-xl hover:bg-gray-300 transition-colors shadow-lg"
        >
            Cambiar Perfil
        </button>
         <button
            onClick={onGoHome}
            className="bg-slate-100 text-slate-700 p-3 rounded-full hover:bg-slate-200 transition-colors shadow-sm"
            aria-label="Volver al inicio"
        >
            <HomeIcon />
        </button>
      </div>
    </div>
  );
};

export default SessionEndScreen;