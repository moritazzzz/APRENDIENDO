
import React, { useMemo } from 'react';
// FIX: Enums like AvatarExpression are used as values (e.g., for comparisons), so they must be imported without the `type` keyword.
import { AvatarExpression, AssistantVoice, ThemeColor } from '../types';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';

interface AvatarProps {
  speech: string;
  expression: AvatarExpression;
  voice: AssistantVoice;
  themeColor: ThemeColor;
  onSpeechEnd?: () => void;
}

const AVATAR_ANIMATIONS: Record<AvatarExpression, string> = {
  neutral: '',
  happy: 'animate-happy',
  encouraging: 'animate-encouraging',
};

const THEME_BORDERS: Record<ThemeColor, string> = {
    [ThemeColor.SKY]: 'border-sky-300',
    [ThemeColor.MINT]: 'border-emerald-300',
    [ThemeColor.LAVENDER]: 'border-violet-300',
    [ThemeColor.PEACH]: 'border-orange-300',
    [ThemeColor.ROSE]: 'border-rose-300',
    [ThemeColor.AMBER]: 'border-amber-300',
    [ThemeColor.CYAN]: 'border-cyan-300',
    [ThemeColor.FUCHSIA]: 'border-fuchsia-300',
};

const THEME_BUBBLES: Record<ThemeColor, string> = {
    [ThemeColor.SKY]: 'bg-sky-200 border-t-sky-200',
    [ThemeColor.MINT]: 'bg-emerald-200 border-t-emerald-200',
    [ThemeColor.LAVENDER]: 'bg-violet-200 border-t-violet-200',
    [ThemeColor.PEACH]: 'bg-orange-200 border-t-orange-200',
    [ThemeColor.ROSE]: 'bg-rose-200 border-t-rose-200',
    [ThemeColor.AMBER]: 'bg-amber-200 border-t-amber-200',
    [ThemeColor.CYAN]: 'bg-cyan-200 border-t-cyan-200',
    [ThemeColor.FUCHSIA]: 'bg-fuchsia-200 border-t-fuchsia-200',
};

const cleanTextForTTS = (text: string): string => {
    return text
        // Remove emojis (Ranges for various emoji sets)
        .replace(/([\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF])/g, '')
        // Remove Markdown symbols (*, _, #, `) often used by Gemini
        .replace(/[*_#`~]/g, '')
        // Replace hyphens with spaces to prevent spelling "guión" or "menos" in syllabic words (e.g. "ga-to")
        .replace(/-/g, ' ')
        // Remove extra whitespace resulted from replacements
        .replace(/\s+/g, ' ')
        .trim();
};

const Avatar: React.FC<AvatarProps> = ({ speech, expression, voice, themeColor, onSpeechEnd }) => {
  
  // Clean the speech for the TTS engine (remove emojis, markdown, etc.)
  const spokenText = useMemo(() => cleanTextForTTS(speech), [speech]);

  const { isSpeaking } = useSpeechSynthesis(spokenText, voice, onSpeechEnd);
  
  const getAnimationClass = () => {
    if (expression === AvatarExpression.NEUTRAL && !isSpeaking) {
        return 'animate-waving-robot';
    }
    return AVATAR_ANIMATIONS[expression];
  };


  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <div
        key={speech}
        className={`w-32 h-32 md:w-40 md:h-40 lg:w-48 lg:h-48 flex-shrink-0 rounded-full shadow-xl border-4 p-2 transition-all duration-500 ease-in-out transform bg-slate-100 ${THEME_BORDERS[themeColor]} ${getAnimationClass()}`}
      >
        <div className={`w-full h-full flex items-center justify-center text-6xl ${isSpeaking ? 'animate-talk' : ''}`}>
            🧒
        </div>
      </div>
      <div className={`relative w-full max-w-md rounded-xl p-4 text-center text-slate-700 font-medium shadow-md transition-colors ${THEME_BUBBLES[themeColor]}`}>
        {/* Render the original speech with emojis and markdown visually, but maybe parse markdown if needed later. For now raw string is safer for layouts. */}
        <p className="min-h-[3rem] flex items-center justify-center text-base md:text-lg leading-relaxed break-words whitespace-pre-wrap">
            {speech.replace(/\*\*/g, '') /* Just removing bold markers for cleaner visual text if strictly raw */}
        </p>
        <div className={`absolute bottom-full mb-[-1px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-b-[10px] ${THEME_BUBBLES[themeColor].replace('bg-', 'border-b-')}`}></div>
      </div>
    </div>
  );
};

export default Avatar;
