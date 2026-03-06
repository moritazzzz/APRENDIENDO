
import React, { useState, useEffect } from 'react';
import Avatar from './Avatar';
import { AssistantVoice, AvatarExpression, ThemeColor } from '../types';

interface WelcomeScreenProps {
  onStart: () => void;
  onShowCredits: () => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart, onShowCredits }) => {
    const [showSubtitle, setShowSubtitle] = useState(false);
    const [showInitialButton, setShowInitialButton] = useState(false);
    const [startWelcomeSequence, setStartWelcomeSequence] = useState(false);
    
    useEffect(() => {
        const subtitleTimer = setTimeout(() => setShowSubtitle(true), 1500);
        const buttonTimer = setTimeout(() => setShowInitialButton(true), 2500);

        return () => {
            clearTimeout(subtitleTimer);
            clearTimeout(buttonTimer);
        };
    }, []);

    const handleStartClick = () => {
        setStartWelcomeSequence(true);
    };

    const welcomeMessage = "¡Hola! ¡Bienvenido a HABLA, JUEGA Y APRENDE! ¡Estoy muy feliz de que estés aquí! Vamos a empezar.";
    const title = "BIENVENIDO";
    const colors = ['text-red-500', 'text-orange-500', 'text-yellow-500', 'text-green-500', 'text-sky-500', 'text-blue-500', 'text-indigo-500', 'text-violet-500', 'text-pink-500'];

    if (startWelcomeSequence) {
        return (
            <div className="w-full h-full flex flex-col items-center justify-center text-center p-4 animate-fade-in">
                <div className="w-full max-w-md mx-auto">
                    <Avatar 
                        speech={welcomeMessage}
                        expression={AvatarExpression.HAPPY}
                        voice={AssistantVoice.FEMALE}
                        themeColor={ThemeColor.SKY}
                        onSpeechEnd={onStart}
                    />
                </div>
            </div>
        )
    }

    return (
        <div className="w-full h-full flex flex-col items-center justify-center text-center p-4 relative min-h-[60vh]">
            <div>
                <h1 className="text-4xl sm:text-6xl md:text-8xl font-bold mb-6 flex flex-wrap justify-center" aria-label={title}>
                    {title.split('').map((letter, index) => (
                        <span
                            key={index}
                            className={`animate-drop ${colors[index % colors.length]}`}
                            style={{ animationDelay: `${index * 150}ms`, opacity: 0 }}
                        >
                            {letter === ' ' ? '\u00A0' : letter}
                        </span>
                    ))}
                </h1>
                <div className={`transition-opacity duration-1000 min-h-[48px] ${showSubtitle ? 'opacity-100' : 'opacity-0'}`}>
                    {showSubtitle && (
                        <p className="text-xl md:text-2xl text-slate-600 animate-fade-in">
                            ¡Tu aventura mágica de lenguaje comienza aqui! Únete a nosotros para descubrir un mundo de sonidos y diversión
                        </p>
                    )}
                </div>
            </div>

            <div className="transition-opacity duration-500 mt-12 min-h-[160px] flex flex-col items-center justify-center gap-4">
                {showInitialButton && (
                    <>
                        <button
                            onClick={handleStartClick}
                            className="bg-sky-500 text-white font-bold py-4 px-12 rounded-full text-2xl hover:bg-sky-600 transition-transform transform hover:scale-110 shadow-xl animate-fade-in"
                        >
                            Empezar
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

export default WelcomeScreen;
