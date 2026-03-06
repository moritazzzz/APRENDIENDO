import React, { useState, useEffect } from 'react';
import ZoomInIcon from './icons/ZoomInIcon';
import ZoomOutIcon from './icons/ZoomOutIcon';

interface FullscreenButtonProps {
    theme: { button: string };
}

const FullscreenButton: React.FC<FullscreenButtonProps> = ({ theme }) => {
    const [isFullscreen, setIsFullscreen] = useState(!!document.fullscreenElement);

    const handleFullscreenChange = () => {
        setIsFullscreen(!!document.fullscreenElement);
    };

    useEffect(() => {
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () => {
            document.removeEventListener('fullscreenchange', handleFullscreenChange);
        };
    }, []);

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.error(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
            });
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
        }
    };
    
    // Fallback theme if none is provided
    const buttonClass = theme?.button ? theme.button : 'bg-sky-500 hover:bg-sky-600';

    return (
        <button
            onClick={toggleFullscreen}
            className={`p-3 rounded-full shadow-lg transition-colors z-10 ${buttonClass} text-white transform hover:scale-105`}
            aria-label={isFullscreen ? 'Minimizar pantalla' : 'Maximizar pantalla'}
        >
            {isFullscreen ? <ZoomOutIcon /> : <ZoomInIcon />}
        </button>
    );
};

export default FullscreenButton;