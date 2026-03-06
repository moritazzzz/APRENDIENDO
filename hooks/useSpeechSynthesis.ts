
import { useEffect, useRef, useState, useContext } from 'react';
import { AssistantVoice } from '../types';
import { SoundContext } from '../contexts/SoundContext';

export const useSpeechSynthesis = (text: string, preferredVoice: AssistantVoice, onEnd?: () => void) => {
  const synth = useRef<SpeechSynthesis | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const { isMuted, volume } = useContext(SoundContext);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synth.current = window.speechSynthesis;
      
      const loadVoices = () => {
        const availableVoices = synth.current?.getVoices() || [];
        if (availableVoices.length > 0) {
          setVoices(availableVoices);
        }
      };
      
      // Initial load
      loadVoices();

      // Event listener for when voices change (crucial for Chrome/Chromium on Linux)
      if (synth.current) {
        synth.current.onvoiceschanged = loadVoices;
      }

      // Retry mechanism for slower devices (like Raspberry Pi)
      // Sometimes onvoiceschanged doesn't fire reliability on Linux if the engine is busy
      const intervalId = setInterval(() => {
        if (voices.length === 0) {
            loadVoices();
        } else {
            clearInterval(intervalId);
        }
      }, 500);

      return () => {
          clearInterval(intervalId);
          if (synth.current) {
              synth.current.onvoiceschanged = null;
          }
      }
    }
  }, [voices.length]);

  useEffect(() => {
    if (text && synth.current && !isMuted) {
      // Cancel any ongoing speech
      synth.current.cancel(); 
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'es-ES';
      utterance.rate = 0.9; 
      utterance.pitch = 1.0;
      utterance.volume = volume;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        setIsSpeaking(false);
        if (onEnd) onEnd();
      };
      utterance.onerror = (event) => {
        console.warn("Speech synthesis error:", event);
        setIsSpeaking(false);
        if (onEnd) onEnd();
      };
      
      // Voice selection logic optimized for cross-platform compatibility (Debian/Linux friendly)
      if (voices.length > 0) {
          // 1. Try to match language strictly (es-ES, es-MX, etc.)
          const spanishVoices = voices.filter(v => v.lang.toLowerCase().includes('es'));
          
          let selectedVoice: SpeechSynthesisVoice | undefined;

          if (spanishVoices.length > 0) {
              // 2. Try to match gender preference based on voice name
              // Linux voices often have names like "spanish-latin-am" or "espeak" without gender indicators,
              // so this is a "best effort" match.
              if (preferredVoice === AssistantVoice.MALE) {
                selectedVoice = spanishVoices.find(v => 
                    v.name.toLowerCase().includes('male') || 
                    v.name.toLowerCase().includes('hombre') ||
                    v.name.toLowerCase().includes('jorge') || // Common male voice name
                    v.name.toLowerCase().includes('pablo')
                );
              } else { // FEMALE
                selectedVoice = spanishVoices.find(v => 
                    v.name.toLowerCase().includes('female') || 
                    v.name.toLowerCase().includes('mujer') ||
                    v.name.toLowerCase().includes('monica') || // Common female voice name
                    v.name.toLowerCase().includes('marisol')
                );
              }

              // 3. Fallback: Prefer Google voices (best quality on Chromium) if gender match failed
              if (!selectedVoice) {
                  selectedVoice = spanishVoices.find(v => v.name.includes('Google'));
              }

              // 4. Fallback: First available Spanish voice
              if (!selectedVoice) {
                  selectedVoice = spanishVoices[0];
              }
          }

          // Apply the voice if found. If not, the browser will use its default (which is better than silence).
          if (selectedVoice) {
              utterance.voice = selectedVoice;
          }
      }

      try {
          synth.current.speak(utterance);
      } catch (e) {
          console.error("Error calling speak:", e);
          setIsSpeaking(false);
      }

    } else if (synth.current) {
        synth.current.cancel();
        setIsSpeaking(false);
    }
  }, [text, preferredVoice, voices, isMuted, volume, onEnd]);

  return { isSpeaking };
};
