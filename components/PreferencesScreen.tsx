
import React, { useState, useEffect } from 'react';
import { UserProfile, Difficulty, FontSize, ThemeColor } from '../types';
import { DIFFICULTY_OPTIONS, SESSION_DURATION_OPTIONS, FONT_SIZE_OPTIONS, THEME_OPTIONS } from '../constants';
import InfoIcon from './icons/InfoIcon';

interface PreferencesScreenProps {
  profile: UserProfile;
  onSave: (updatedData: {
    preferredDifficulty: Difficulty,
    dailySessionDuration: number,
    favoriteGameTypes: string,
    fontSize: FontSize,
    themeColor: ThemeColor,
  }) => void;
  onCancel: () => void;
  theme: { button: string };
  onHelpTrigger?: (text: string) => void;
}

const THEME_COLOR_MAP: Record<ThemeColor, string> = {
    [ThemeColor.SKY]: 'bg-sky-500',
    [ThemeColor.MINT]: 'bg-emerald-500',
    [ThemeColor.LAVENDER]: 'bg-violet-500',
    [ThemeColor.PEACH]: 'bg-orange-500',
    [ThemeColor.ROSE]: 'bg-rose-500',
    [ThemeColor.AMBER]: 'bg-amber-500',
    [ThemeColor.CYAN]: 'bg-cyan-500',
    [ThemeColor.FUCHSIA]: 'bg-fuchsia-500',
};

const PreferencesScreen: React.FC<PreferencesScreenProps> = ({ profile, onSave, onCancel, theme, onHelpTrigger }) => {
  const [difficulty, setDifficulty] = useState<Difficulty>(profile.preferredDifficulty || Difficulty.EASY);
  const [duration, setDuration] = useState<number>(profile.dailySessionDuration || 15);
  const [favoriteGames, setFavoriteGames] = useState<string>(profile.favoriteGameTypes || '');
  const [fontSize, setFontSize] = useState<FontSize>(profile.fontSize || FontSize.NORMAL);
  const [themeColor, setThemeColor] = useState<ThemeColor>(profile.themeColor || ThemeColor.SKY);
  
  const handleSave = () => {
    onSave({
      preferredDifficulty: difficulty,
      dailySessionDuration: duration,
      favoriteGameTypes: favoriteGames,
      fontSize: fontSize,
      themeColor: themeColor,
    });
  };

  const FormLabel: React.FC<{ children: React.ReactNode; tooltip?: string }> = ({ children, tooltip }) => (
    <label className="flex items-center gap-1.5 text-base font-semibold text-slate-600 mb-2">
      <span>{children}</span>
      {tooltip && (
        <div className="relative group">
          <InfoIcon />
          <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-48 p-2 text-xs font-normal text-white bg-slate-700 rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-10">
            {tooltip}
          </span>
        </div>
      )}
    </label>
  );

  return (
    <div className="w-full max-w-lg mx-auto p-0">
      <div className="flex flex-col items-center mb-6">
        <div className="w-16 h-16 rounded-full flex items-center justify-center text-4xl bg-gray-100 mb-3">
          {profile.avatar}
        </div>
      </div>

      <div className="space-y-6">
        {/* Dificultad Preferida */}
        <div>
          <FormLabel tooltip="Ajusta qué tan desafiantes serán las actividades generadas por la IA.">
            Dificultad Preferida
          </FormLabel>
          <div className="flex w-full bg-gray-100 rounded-lg p-1 border border-gray-200">
            {DIFFICULTY_OPTIONS.map((opt) => (
              <button
                key={opt}
                onClick={() => {
                    setDifficulty(opt);
                    onHelpTrigger?.("Elige qué tan difíciles quieres que sean los retos.");
                }}
                onFocus={() => onHelpTrigger?.("Elige qué tan difíciles quieres que sean los retos.")}
                className={`w-full text-center font-semibold py-2 rounded-md transition-all duration-300 ${
                  difficulty === opt
                    ? `${theme.button} text-white shadow`
                    : 'text-slate-600 hover:bg-gray-200'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
        
        {/* Color del Tema */}
        <div>
            <FormLabel tooltip="Elige el color principal de la aplicación.">
                Color del Tema
            </FormLabel>
            <div className="grid grid-cols-4 gap-4 mt-2">
                {THEME_OPTIONS.map(opt => (
                    <button 
                        type="button" 
                        key={opt} 
                        onClick={() => {
                            setThemeColor(opt);
                            onHelpTrigger?.("Elige tu color favorito para la aplicación.");
                        }}
                        className={`w-12 h-12 rounded-full transition-transform transform hover:scale-110 ${THEME_COLOR_MAP[opt]} ${themeColor === opt ? `ring-4 ring-offset-2 ring-slate-400` : ''}`} 
                    ></button>
                ))}
            </div>
        </div>
        <div>
            <FormLabel tooltip="Ajusta el tamaño del texto en toda la aplicación para una mejor legibilidad.">
                Tamaño de Letra
            </FormLabel>
            <div className="flex w-full bg-gray-100 rounded-lg p-1 border border-gray-200">
                {FONT_SIZE_OPTIONS.map((opt) => (
                    <button
                        key={opt}
                        onClick={() => {
                            setFontSize(opt);
                            onHelpTrigger?.("¿Prefieres la letra grande o normal para leer mejor?");
                        }}
                        onFocus={() => onHelpTrigger?.("¿Prefieres la letra grande o normal para leer mejor?")}
                        className={`w-full text-center font-semibold py-2 rounded-md transition-all duration-300 ${
                        fontSize === opt
                            ? `${theme.button} text-white shadow`
                            : 'text-slate-600 hover:bg-gray-200'
                        }`}
                    >
                        {opt}
                    </button>
                ))}
            </div>
        </div>


        {/* Duración de la Sesión */}
        <div>
          <FormLabel tooltip="Define cuánto tiempo durará una sesión de juego antes de mostrar la pantalla de resumen.">
            Duración de la Sesión Diaria
          </FormLabel>
          <select
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            onFocus={() => onHelpTrigger?.("¿Cuánto tiempo quieres jugar cada día?")}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-400"
          >
            {SESSION_DURATION_OPTIONS.map((minutes) => (
              <option key={minutes} value={minutes}>
                {minutes} minutos
              </option>
            ))}
          </select>
        </div>

        {/* Tipos de Juegos Favoritos */}
        <div>
          <FormLabel tooltip="Describe los juegos o temas que le gustan al niño. La IA usará esto como inspiración para crear actividades más personalizadas.">
            Tipos de Juegos Favoritos
          </FormLabel>
          <textarea
            value={favoriteGames}
            onChange={(e) => setFavoriteGames(e.target.value)}
            onFocus={() => onHelpTrigger?.("Cuéntame qué juegos te divierten más para crear unos parecidos.")}
            placeholder="Ej: Actividades de colorear, juegos de encontrar diferencias, rompecabezas de animales..."
            className="w-full h-24 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-400"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-8 flex justify-center gap-4">
        <button
          onClick={onCancel}
          className="bg-gray-200 text-slate-700 font-bold py-3 px-8 rounded-lg hover:bg-gray-300 transition-colors shadow-sm"
        >
          Cancelar
        </button>
        <button
          onClick={handleSave}
          className={`${theme.button} text-white font-bold py-3 px-8 rounded-lg transition-transform transform hover:scale-105 shadow-lg`}
        >
          Guardar Preferencias
        </button>
      </div>
    </div>
  );
};

export default PreferencesScreen;
