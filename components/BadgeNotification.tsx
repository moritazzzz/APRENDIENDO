import React, { useEffect } from 'react';
import { Badge } from '../types';

interface BadgeNotificationProps {
  badge: Badge;
  onClose: () => void;
}

const BadgeNotification: React.FC<BadgeNotificationProps> = ({ badge, onClose }) => {
  useEffect(() => {
    // Auto-dismiss after 4 seconds
    const timer = setTimeout(() => {
        onClose();
    }, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-[60] animate-slide-in w-[90%] max-w-md pointer-events-none">
      <div className="bg-white/95 backdrop-blur-md border-l-8 border-yellow-400 rounded-r-xl shadow-2xl p-4 flex items-center gap-4 pointer-events-auto ring-1 ring-black/5">
        <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center text-4xl shadow-inner animate-bounce flex-shrink-0">
          {badge.icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-extrabold text-yellow-600 uppercase tracking-widest mb-1">
            ¡Nuevo Logro Desbloqueado!
          </p>
          <h3 className="text-xl font-bold text-slate-800 truncate leading-tight">
            {badge.name}
          </h3>
          <p className="text-sm text-slate-500 truncate">
            {badge.description}
          </p>
        </div>
      </div>
    </div>
  );
};

export default BadgeNotification;