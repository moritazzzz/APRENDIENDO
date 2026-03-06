import React from 'react';
import { UserProfile } from '../types';

interface LevelMapScreenProps {
  profile: UserProfile;
  onSelectLevel: (level: number) => void;
  onGoBack: () => void;
  theme: { button: string };
}

const LevelMapScreen: React.FC<LevelMapScreenProps> = ({ profile, onSelectLevel, onGoBack, theme }) => {
  const totalLevels = 15;
  const levels = Array.from({ length: totalLevels }, (_, i) => i + 1);

  return (
    <div className="w-full max-w-4xl mx-auto p-4">
      <h2 className={`text-3xl font-bold text-center mb-8 ${theme.button.replace('hover:', '').replace('bg-', 'text-')}`}>
        Mapa de Aventuras - Nivel {profile.currentLevel}
      </h2>
      <div className="grid grid-cols-3 md:grid-cols-5 gap-4">
        {levels.map((level) => {
          const isUnlocked = level <= profile.currentLevel;
          const isCurrent = level === profile.currentLevel;
          
          return (
            <button
              key={level}
              disabled={!isUnlocked}
              onClick={() => onSelectLevel(level)}
              className={`
                w-24 h-24 rounded-full flex items-center justify-center text-2xl font-bold
                transition-all duration-300 transform hover:scale-105
                ${isUnlocked 
                  ? isCurrent 
                    ? `${theme.button} text-white shadow-xl ring-4 ring-offset-2 ring-slate-400` 
                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }
              `}
            >
              {isUnlocked ? level : '🔒'}
            </button>
          );
        })}
      </div>
      <div className="mt-8 flex justify-center">
        <button
          onClick={onGoBack}
          className="bg-gray-200 text-slate-700 font-bold py-3 px-8 rounded-lg hover:bg-gray-300 transition-colors shadow-sm"
        >
          Volver
        </button>
      </div>
    </div>
  );
};

export default LevelMapScreen;
