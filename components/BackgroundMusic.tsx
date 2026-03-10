import React, { useEffect, useRef, useContext } from 'react';
import { SoundContext } from '../contexts/SoundContext';

const BackgroundMusic: React.FC = () => {
  const { isMuted, volume } = useContext(SoundContext);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
      audioRef.current.volume = volume * 0.3; // Background music is usually quieter
    }
  }, [isMuted, volume]);

  return (
    <audio
      ref={audioRef}
      loop
      autoPlay
      src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
    />
  );
};

export default BackgroundMusic;
