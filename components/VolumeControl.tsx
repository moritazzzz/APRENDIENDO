import React, { useContext, useState } from 'react';
import { SoundContext } from '../contexts/SoundContext';
import SoundOnIcon from './icons/SoundOnIcon';
import SoundOffIcon from './icons/SoundOffIcon';
import VolumeLowIcon from './icons/VolumeLowIcon';

interface VolumeControlProps {
    theme: { button: string };
}

const VolumeControl: React.FC<VolumeControlProps> = ({ theme }) => {
    const { isMuted, toggleMute, volume, setVolume } = useContext(SoundContext);
    const [showSlider, setShowSlider] = useState(false);

    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newVolume = parseFloat(e.target.value);
        setVolume(newVolume);
    };

    const getVolumeIcon = () => {
        if (isMuted || volume === 0) {
            return <SoundOffIcon />;
        }
        if (volume > 0 && volume < 0.5) {
            return <VolumeLowIcon />;
        }
        return <SoundOnIcon />;
    };

    const buttonClass = theme?.button || 'bg-sky-500 hover:bg-sky-600';
    // Extrae la clase base del color para el pulgar del deslizador.
    const thumbClass = buttonClass.split(' ').find(c => c.startsWith('bg-'))?.replace('bg-', '[&::-webkit-slider-thumb]:bg-') || '[&::-webkit-slider-thumb]:bg-sky-500';

    return (
        <div 
            className="relative flex items-center"
            onMouseEnter={() => setShowSlider(true)}
            onMouseLeave={() => setShowSlider(false)}
        >
            <button
                onClick={toggleMute}
                className={`p-3 rounded-full shadow-lg transition-colors ${buttonClass} text-white transform hover:scale-105 z-10`}
                aria-label={isMuted ? 'Activar sonido' : 'Desactivar sonido'}
            >
                {getVolumeIcon()}
            </button>
            <div 
                className={`absolute right-1/2 translate-x-1/2 bottom-full mb-3 p-4 bg-white rounded-lg shadow-xl transition-all duration-200 ease-out origin-bottom ${showSlider ? 'opacity-100 scale-100' : 'opacity-0 scale-90 pointer-events-none'}`}
            >
                <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={volume}
                    onChange={handleVolumeChange}
                    className={`h-32 w-4 appearance-none cursor-pointer [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-slate-200 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:rounded-full ${thumbClass}`}
                    style={{ writingMode: 'vertical-lr', direction: 'rtl' }}
                    aria-label="Control de volumen"
                />
            </div>
        </div>
    );
};

export default VolumeControl;
