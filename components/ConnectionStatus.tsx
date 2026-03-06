import React, { useState, useEffect } from 'react';
import { checkConnection } from '../services/geminiService';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react';

const ConnectionStatus: React.FC = () => {
    const [status, setStatus] = useState<'connecting' | 'connected' | 'error' | 'retrying'>('connecting');

    const verifyConnection = async () => {
        if (status !== 'connecting') setStatus('retrying');
        const isOk = await checkConnection();
        setStatus(isOk ? 'connected' : 'error');
    };

    useEffect(() => {
        verifyConnection();
        const interval = setInterval(verifyConnection, 30000); // Check every 30s
        return () => clearInterval(interval);
    }, []);

    if (status === 'connected') return null;

    return (
        <div className="fixed bottom-4 right-4 z-50 animate-bounce">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-full shadow-lg text-white font-medium ${
                status === 'connecting' || status === 'retrying' ? 'bg-amber-500' : 'bg-red-500'
            }`}>
                {status === 'connecting' || status === 'retrying' ? (
                    <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>{status === 'connecting' ? 'Conectando...' : 'Reintentando...'}</span>
                    </>
                ) : (
                    <>
                        <WifiOff className="w-4 h-4" />
                        <span>Error de conexión</span>
                        <button 
                            onClick={verifyConnection}
                            className="ml-2 underline hover:text-white/80"
                        >
                            Reintentar
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

export default ConnectionStatus;
