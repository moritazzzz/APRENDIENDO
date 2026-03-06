
import React from 'react';
import type { UserProfile } from '../types';
import DeleteIcon from './icons/DeleteIcon';
import EditIcon from './icons/EditIcon';
import AddProfileIcon from './icons/AddProfileIcon';
import HomeIcon from './icons/HomeIcon';
import PreferencesIcon from './icons/PreferencesIcon';
import HistoryIcon from './icons/HistoryIcon';
import BackArrowIcon from './icons/BackArrowIcon';

interface ManageProfilesScreenProps {
  profiles: UserProfile[];
  onEditProfile: (id: string) => void;
  onDeleteProfile: (id: string) => void;
  onDone: () => void;
  onAddNewProfile: () => void;
  onGoHome: () => void;
  onEditPreferences: (id: string) => void;
  onViewHistory: (id: string) => void;
}

const THEME_BORDERS: Record<string, string> = {
    Cielo: 'border-sky-400',
    Menta: 'border-emerald-400',
    Lavanda: 'border-violet-400',
    Durazno: 'border-orange-400',
};

const ProfileManagementCard: React.FC<{ profile: UserProfile, onDelete: () => void, onEdit: () => void, onEditPreferences: () => void, onViewHistory: () => void }> = ({ profile, onDelete, onEdit, onEditPreferences, onViewHistory }) => {
    const borderColorClass = THEME_BORDERS[profile.themeColor] || 'border-gray-400';

    return (
        <div className={`group w-full bg-white rounded-2xl p-4 border-4 ${borderColorClass} shadow-lg flex flex-col items-center gap-3`}>
            <div 
                className="w-24 h-24 rounded-full border-4 border-white shadow-md flex items-center justify-center text-5xl bg-gray-100"
            >
                {profile.avatar}
            </div>
            <h3 className="text-2xl font-bold text-slate-800">{profile.name}</h3>
            <p className="text-sm text-slate-500">Nivel: {profile.level}</p>
            <div className="mt-2 w-full flex flex-col gap-2">
                 <button
                    onClick={onEditPreferences}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-slate-700 font-semibold rounded-lg hover:bg-gray-200 transition-colors"
                    aria-label={`Preferencias de ${profile.name}`}
                >
                    <PreferencesIcon />
                    <span>Preferencias</span>
                </button>
                <button
                    onClick={onViewHistory}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-slate-700 font-semibold rounded-lg hover:bg-gray-200 transition-colors"
                    aria-label={`Historial de ${profile.name}`}
                >
                    <HistoryIcon />
                    <span>Historial</span>
                </button>
                <div className="flex gap-2">
                    <button
                        onClick={onEdit}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 font-semibold rounded-lg hover:bg-blue-100 transition-colors"
                        aria-label={`Editar perfil de ${profile.name}`}
                    >
                        <EditIcon />
                        <span>Editar</span>
                    </button>
                    <button
                        onClick={onDelete}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 bg-red-50 text-red-600 font-semibold rounded-lg hover:bg-red-100 transition-colors"
                        aria-label={`Eliminar perfil de ${profile.name}`}
                    >
                        <DeleteIcon />
                        <span>Eliminar</span>
                    </button>
                </div>
            </div>
        </div>
    );
}

const ManageProfilesScreen: React.FC<ManageProfilesScreenProps> = ({ profiles, onEditProfile, onDeleteProfile, onDone, onAddNewProfile, onGoHome, onEditPreferences, onViewHistory }) => {
  return (
    <div className="w-full flex flex-col items-center text-center p-0">
        
        {/* Navegación Superior */}
        <div className="w-full flex justify-between items-center mb-6">
            <button
                onClick={onDone}
                className="flex items-center gap-2 text-slate-700 hover:text-sky-600 transition-colors font-bold bg-white hover:bg-sky-50 px-5 py-2.5 rounded-full shadow-sm border border-slate-200"
            >
                <BackArrowIcon className="w-5 h-5" />
                <span>Volver a perfiles</span>
            </button>
            <button
                onClick={onGoHome}
                className="flex items-center gap-2 text-slate-700 hover:text-sky-600 transition-colors font-bold bg-white hover:bg-sky-50 px-5 py-2.5 rounded-full shadow-sm border border-slate-200"
            >
                <HomeIcon />
                <span>Inicio</span>
            </button>
        </div>

        <div className="w-full max-w-3xl grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-8">
            {profiles.map(profile => (
                <ProfileManagementCard 
                    key={profile.id} 
                    profile={profile} 
                    onDelete={() => onDeleteProfile(profile.id)}
                    onEdit={() => onEditProfile(profile.id)}
                    onEditPreferences={() => onEditPreferences(profile.id)}
                    onViewHistory={() => onViewHistory(profile.id)}
                />
            ))}
            <button 
                onClick={onAddNewProfile}
                className="w-full min-h-[250px] flex flex-col items-center justify-center gap-3 bg-gray-50 rounded-2xl p-4 border-4 border-dashed border-gray-300 hover:border-sky-400 hover:bg-sky-50 text-slate-600 hover:text-sky-600 transition-all duration-300 transform hover:scale-105 hover:shadow-xl"
            >
                <AddProfileIcon />
                <span className="font-bold text-xl">Añadir Perfil</span>
            </button>
        </div>

        {profiles.length === 0 && (
             <p className="text-slate-500 my-8 text-lg">
                No hay perfiles para administrar. ¡Crea uno nuevo para empezar!
            </p>
        )}

        <div className="mt-4 pt-6 border-t border-gray-200 w-full max-w-lg flex flex-col sm:flex-row-reverse justify-center items-center gap-4">
            <button
                onClick={onDone}
                className="px-8 py-3 bg-sky-500 text-white font-bold rounded-full text-xl hover:bg-sky-600 transition-transform transform hover:scale-105 shadow-lg"
            >
                Volver a la selección
            </button>
             <button
                onClick={onGoHome}
                className="inline-flex items-center gap-3 px-6 py-3 bg-slate-100 text-slate-700 font-semibold rounded-full hover:bg-slate-200 transition-colors shadow-sm"
            >
                <HomeIcon />
                <span>Inicio</span>
            </button>
        </div>
    </div>
  );
};

export default ManageProfilesScreen;
