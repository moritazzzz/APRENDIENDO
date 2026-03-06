import { useCallback, useContext, useMemo } from 'react';
import { SoundContext } from '../contexts/SoundContext';

export const useSound = (soundUrl: string) => {
    const { isMuted, volume } = useContext(SoundContext);

    // Memoize the Audio object so it's not recreated on every render
    const audio = useMemo(() => {
        if (typeof Audio !== "undefined") {
            const audioInstance = new Audio(soundUrl);
            audioInstance.preload = 'auto';
            return audioInstance;
        }
        return null;
    }, [soundUrl]);

    const play = useCallback(() => {
        if (!isMuted && audio) {
            audio.volume = volume;
            audio.currentTime = 0;
            audio.play().catch(e => {
                // Autoplay restrictions can cause this error, which is common in browsers.
                console.log("Could not play sound automatically:", e);
            });
        }
    }, [isMuted, volume, audio]);

    return play;
};