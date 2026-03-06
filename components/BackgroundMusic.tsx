
import React, { useEffect, useRef, useContext } from 'react';
import { SoundContext } from '../contexts/SoundContext';

// URL to a gentle, royalty-free ambient track (Gymnopédie No.1 by Erik Satie - Public Domain)
// Using a reliable Wikimedia Commons source.
const MUSIC_URL = "https://upload.wikimedia.org/wikipedia/commons/c/c8/Erik_Satie_-_Gymnop%C3%A9die_No.1.ogg";

const BackgroundMusic: React.FC = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { isMusicEnabled, isMuted, volume } = useContext(SoundContext);

  useEffect(() => {
    if (audioRef.current) {
      // Set music volume to be subtle but audible (50% of global volume)
      // Previous setting of 0.2 was too low for some devices.
      audioRef.current.volume = isMuted ? 0 : (volume * 0.5);
    }
  }, [volume, isMuted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const playAudio = () => {
        const playPromise = audio.play();
        if (playPromise !== undefined) {
            playPromise.catch(error => {
                console.log("Autoplay prevented:", error);
                // If blocked, listeners below will retry on interaction
            });
        }
    };

    const unlockAudio = () => {
        if (isMusicEnabled && !isMuted) {
            playAudio();
        }
        // Remove listeners once triggered to avoid repetitive calls
        document.removeEventListener('click', unlockAudio);
        document.removeEventListener('touchstart', unlockAudio);
        document.removeEventListener('keydown', unlockAudio);
    };

    if (isMusicEnabled && !isMuted) {
      playAudio();

      // Add listeners to unlock audio on first interaction if blocked by browser policy
      document.addEventListener('click', unlockAudio);
      document.addEventListener('touchstart', unlockAudio);
      document.addEventListener('keydown', unlockAudio);
    } else {
      audio.pause();
      // Clean up listeners if disabled manually
      document.removeEventListener('click', unlockAudio);
      document.removeEventListener('touchstart', unlockAudio);
      document.removeEventListener('keydown', unlockAudio);
    }

    return () => {
       document.removeEventListener('click', unlockAudio);
       document.removeEventListener('touchstart', unlockAudio);
       document.removeEventListener('keydown', unlockAudio);
    }
  }, [isMusicEnabled, isMuted]);

  return (
    <audio 
      ref={audioRef} 
      src={MUSIC_URL} 
      loop 
      preload="auto"
    />
  );
};

export default BackgroundMusic;
