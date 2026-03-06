import React from 'react';
import ChevronDownIcon from './icons/ChevronDownIcon';
import { ThemeColor } from '../types';

interface AccordionSectionProps {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  themeColor: ThemeColor;
}

const THEME_CLASSES: Record<ThemeColor, { bg: string; ring: string; text: string }> = {
    [ThemeColor.SKY]: { bg: 'bg-sky-500', ring: 'ring-sky-500', text: 'text-sky-700' },
    [ThemeColor.MINT]: { bg: 'bg-emerald-500', ring: 'ring-emerald-500', text: 'text-emerald-700' },
    [ThemeColor.LAVENDER]: { bg: 'bg-violet-500', ring: 'ring-violet-500', text: 'text-violet-700' },
    [ThemeColor.PEACH]: { bg: 'bg-orange-500', ring: 'ring-orange-500', text: 'text-orange-700' },
    [ThemeColor.ROSE]: { bg: 'bg-rose-500', ring: 'ring-rose-500', text: 'text-rose-700' },
    [ThemeColor.AMBER]: { bg: 'bg-amber-500', ring: 'ring-amber-500', text: 'text-amber-700' },
    [ThemeColor.CYAN]: { bg: 'bg-cyan-500', ring: 'ring-cyan-500', text: 'text-cyan-700' },
    [ThemeColor.FUCHSIA]: { bg: 'bg-fuchsia-500', ring: 'ring-fuchsia-500', text: 'text-fuchsia-700' },
};


const AccordionSection: React.FC<AccordionSectionProps> = ({ title, isOpen, onToggle, children, themeColor }) => {
  const theme = THEME_CLASSES[themeColor];
  
  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden mb-3 transition-all duration-300 shadow-sm">
      <button
        type="button"
        onClick={onToggle}
        className={`w-full flex justify-between items-center p-4 text-left font-semibold text-lg transition-colors duration-200 ${isOpen ? `${theme.bg} text-white` : 'bg-gray-50 hover:bg-gray-100 text-slate-700'}`}
        aria-expanded={isOpen}
      >
        <span>{title}</span>
        <ChevronDownIcon className={`transform transition-transform duration-300 ${isOpen ? 'rotate-180' : 'rotate-0'}`} />
      </button>
      <div
        className={`grid transition-all duration-500 ease-in-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
      >
        <div className="overflow-hidden">
          <div className="p-6 bg-white border-t border-gray-200">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccordionSection;
