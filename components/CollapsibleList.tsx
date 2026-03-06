import React from 'react';
import ChevronDownIcon from './icons/ChevronDownIcon';
import { ThemeColor } from '../types';

interface CollapsibleListProps {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  themeColor: ThemeColor;
  required?: boolean;
}

const THEME_CLASSES: Record<ThemeColor, { text: string; border: string }> = {
    [ThemeColor.SKY]: { text: 'text-sky-700', border: 'border-sky-200' },
    [ThemeColor.MINT]: { text: 'text-emerald-700', border: 'border-emerald-200' },
    [ThemeColor.LAVENDER]: { text: 'text-violet-700', border: 'border-violet-200' },
    [ThemeColor.PEACH]: { text: 'text-orange-700', border: 'border-orange-200' },
    [ThemeColor.ROSE]: { text: 'text-rose-700', border: 'border-rose-200' },
    [ThemeColor.AMBER]: { text: 'text-amber-700', border: 'border-amber-200' },
    [ThemeColor.CYAN]: { text: 'text-cyan-700', border: 'border-cyan-200' },
    [ThemeColor.FUCHSIA]: { text: 'text-fuchsia-700', border: 'border-fuchsia-200' },
};

const CollapsibleList: React.FC<CollapsibleListProps> = ({ title, isOpen, onToggle, children, themeColor, required }) => {
  const theme = THEME_CLASSES[themeColor];
  
  return (
    <div className="border-b border-gray-200 py-4 last:border-b-0">
      <button
        type="button"
        onClick={onToggle}
        className={`w-full flex justify-between items-center text-left font-semibold text-base transition-colors ${isOpen ? theme.text : 'text-slate-600'}`}
        aria-expanded={isOpen}
      >
        <span className="font-semibold text-slate-600">
          {title} {required && <span className="text-red-500">*</span>}
        </span>
        <ChevronDownIcon className={`transform transition-transform duration-300 ${isOpen ? 'rotate-180' : 'rotate-0'}`} />
      </button>
      <div
        className={`grid transition-all duration-500 ease-in-out ${isOpen ? 'grid-rows-[1fr] opacity-100 mt-4' : 'grid-rows-[0fr] opacity-0'}`}
      >
        <div className="overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  );
};

export default CollapsibleList;
