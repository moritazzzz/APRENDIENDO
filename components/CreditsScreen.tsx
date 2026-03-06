import React from 'react';
import HomeIcon from './icons/HomeIcon';

interface CreditsScreenProps {
  onBack: () => void;
}

const CreditsScreen: React.FC<CreditsScreenProps> = ({ onBack }) => {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center p-4 animate-fade-in text-slate-700">
      <h1 className="text-5xl font-bold text-sky-600 mb-8">Créditos</h1>
      <div className="max-w-2xl space-y-6 text-lg">
        <section>
          <h2 className="text-2xl font-semibold mb-2">Autora</h2>
          <p>Abigail Mora</p>
        </section>
        
        <section>
          <h2 className="text-2xl font-semibold mb-2">Proyecto de investigación</h2>
          <div className="max-w-xl mx-auto text-base space-y-2">
            <p className="italic">
              Tema: Estudio de la aceptación de un robot de apoyo al aprendizaje de niños con necesidades educativas especiales en educación básica elemental.
            </p>
            <p>Carrera de Ingeniería en Telemática</p>
            <p className="mt-4">Tutora: Daisy Nata</p>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-2">Tecnologías</h2>
          <ul className="list-disc list-inside text-left mx-auto max-w-sm">
            <li>Google Gemini API</li>
            <li>React & TypeScript</li>
            <li>Tailwind CSS</li>
          </ul>
        </section>
        
        <section>
          <h2 className="text-2xl font-semibold mb-2">Recursos Externos</h2>
           <ul className="list-disc list-inside text-left mx-auto max-w-sm">
            <li>Efectos de sonido de <a href="https://actions.google.com/sounds" target="_blank" rel="noopener noreferrer" className="text-sky-500 hover:underline">Google Actions Sounds</a>.</li>
            <li>Inspiración de metodologías de aprendizaje silábico.</li>
          </ul>
        </section>
      </div>
      <button
        onClick={onBack}
        className="mt-12 inline-flex items-center gap-3 px-8 py-3 bg-sky-500 text-white font-bold rounded-full text-xl hover:bg-sky-600 transition-transform transform hover:scale-105 shadow-lg"
      >
        <HomeIcon />
        <span>Volver al Inicio</span>
      </button>
    </div>
  );
};

export default CreditsScreen;
