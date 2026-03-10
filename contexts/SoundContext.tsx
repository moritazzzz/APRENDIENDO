import React, { createContext, useState, ReactNode } from 'react';

interface SoundContextType {
  isMuted: boolean;
  setIsMuted: (muted: boolean) => void;
  volume: number;
  setVolume: (volume: number) => void;
  playSound: (soundName: string) => void;
}

export const SoundContext = createContext<SoundContextType>({
  isMuted: false,
  setIsMuted: () => {},
  volume: 0.5,
  setVolume: () => {},
  playSound: () => {},
});

export const SoundProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.5);

  const playSound = (soundName: string) => {
    if (isMuted) return;
    console.log(`Playing sound: ${soundName}`);
    // Implementation would go here
  };

  return (
    <SoundContext.Provider value={{ isMuted, setIsMuted, volume, setVolume, playSound }}>
      {children}
    </SoundContext.Provider>
  );
};
