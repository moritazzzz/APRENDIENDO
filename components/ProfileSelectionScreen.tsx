
import React from 'react';
import type { UserProfile } from '../types';
import { AssistantVoice, AvatarExpression, ThemeColor } from '../types';
import AddProfileIcon from './icons/AddProfileIcon';
import SettingsIcon from './icons/SettingsIcon';
import HomeIcon from './icons/HomeIcon';

interface ProfileSelectionScreenProps {
  profiles: UserProfile[];
  onSelectProfile: (id: string) => void;
  onAddNewProfile: () => void;
  onManageProfiles: () => void;
  onGoHome: () => void;
}

const THEME_BORDERS: Record<string, string> = {
    Cielo: 'border-sky-400 hover:bg-sky-50',
    Menta: 'border-emerald-400 hover:bg-emerald-50',
    Lavanda: 'border-violet-400 hover:bg-violet-50',
    Durazno: 'border-orange-400 hover:bg-orange-50',
};

const ProfileCard: React.FC<{ profile: UserProfile, onSelect: () => void }> = ({ profile, onSelect }) => {
    const borderColorClass = THEME_BORDERS[profile.themeColor] || 'border-gray-400 hover:bg-gray-50';

    return (
        <button
            onClick={onSelect}
            className={`group w-full cursor-pointer bg-white rounded-2xl p-3 md:p-4 border-4 ${borderColorClass} shadow-lg hover:shadow-xl flex flex-col items-center gap-2 md:gap-3 transition-all duration-300 transform hover:scale-105`}
            aria-label={`Jugar como ${profile.nickname || profile.name}`}
        >
            <div 
                className="w-20 h-20 md:w-24 md:h-24 rounded-full border-4 border-white shadow-md flex items-center justify-center text-4xl md:text-5xl bg-gray-100"
            >
                {profile.avatar}
            </div>
            <h3 className="text-xl md:text-2xl font-bold text-slate-800 mt-1 md:mt-2 truncate w-full">{profile.name}</h3>
            <div className="w-full flex flex-col items-center gap-1">
                <p className="text-xs md:text-sm text-slate-500">Nivel: {profile.level} / 15</p>
                <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-sky-500 h-2 rounded-full" style={{ width: `${Math.min((profile.level / 15) * 100, 100)}%` }}></div>
                </div>
            </div>
        </button>
    );
}


const ProfileSelectionScreen: React.FC<ProfileSelectionScreenProps> = ({ profiles, onSelectProfile, onAddNewProfile, onManageProfiles, onGoHome }) => {
  
  return (
    <div className="w-full flex flex-col items-center justify-center text-center p-0 relative">
        <div className="w-full flex justify-end mb-4">
             <button
                onClick={onGoHome}
                className="flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-full text-slate-600 hover:bg-slate-200 transition-colors font-semibold text-sm shadow-sm"
            >
                <HomeIcon />
                <span>Inicio</span>
            </button>
        </div>

        <div className="w-full max-w-4xl grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
            {profiles.map(profile => (
                <ProfileCard 
                    key={profile.id} 
                    profile={profile} 
                    onSelect={() => onSelectProfile(profile.id)}
                />
            ))}
            <button 
                onClick={onAddNewProfile}
                className="w-full min-h-[160px] flex flex-col items-center justify-center gap-3 bg-gray-50 rounded-2xl p-4 border-4 border-dashed border-gray-300 hover:border-sky-400 hover:bg-sky-50 text-slate-600 hover:text-sky-600 transition-all duration-300 transform hover:scale-105 hover:shadow-xl"
            >
                <AddProfileIcon />
                <span className="font-bold text-lg md:text-xl">Añadir Perfil</span>
            </button>
        </div>
        {profiles.length === 0 && (
            <p className="text-slate-500 mt-4 text-base md:text-lg">
                ¡Bienvenido! Parece que no hay perfiles. <br/> ¡Crea uno nuevo para empezar la aventura!
            </p>
        )}
        <div className="mt-4 md:mt-8 pt-6 border-t border-gray-200 w-full max-w-lg flex flex-col sm:flex-row justify-center items-center gap-4">
            <button
                onClick={onGoHome}
                className="w-full sm:w-auto inline-flex justify-center items-center gap-3 px-6 py-3 bg-slate-100 text-slate-700 font-semibold rounded-full hover:bg-slate-200 transition-colors shadow-sm"
            >
                <HomeIcon />
                <span>Inicio</span>
            </button>
             <button
                onClick={onManageProfiles}
                className="w-full sm:w-auto inline-flex justify-center items-center gap-3 px-6 py-3 bg-slate-100 text-slate-700 font-semibold rounded-full hover:bg-slate-200 transition-colors shadow-sm"
            >
                <SettingsIcon />
                <span>Administrar</span>
            </button>
        </div>
    </div>
  );
};

export default ProfileSelectionScreen;
