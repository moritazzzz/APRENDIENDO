
import type { Activity, UserProfile, SessionActivityRecord } from '../types';

const API_BASE_URL = (import.meta.env.VITE_API_URL as string) || (typeof window !== 'undefined' ? window.location.origin : '');

const fetchWithRetry = async (url: string, options: RequestInit, retries = 3, timeout = 30000): Promise<Response> => {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);

    // Ensure we have a clean base URL and path
    const cleanBaseUrl = API_BASE_URL.replace(/\/+$/, '');
    const cleanPath = url.startsWith('/') ? url : `/${url}`;
    const fullUrl = url.startsWith('http') ? url : `${cleanBaseUrl}${cleanPath}`;

    try {
        console.log(`[geminiService] Fetching: ${fullUrl}`);
        const response = await fetch(fullUrl, {
            ...options,
            signal: controller.signal,
        });
        clearTimeout(id);

        if (!response.ok) {
            if (retries > 0) {
                console.warn(`Retrying ${url}... (${retries} left)`);
                return fetchWithRetry(url, options, retries - 1, timeout);
            }
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response;
    } catch (error) {
        clearTimeout(id);
        if (retries > 0) {
            console.warn(`Retrying ${url} due to error... (${retries} left)`);
            return fetchWithRetry(url, options, retries - 1, timeout);
        }
        throw error;
    }
};

export const checkConnection = async (): Promise<boolean> => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/health`, { method: 'GET' });
        return response.ok;
    } catch (e) {
        return false;
    }
};

export const generateActivity = async (profile: UserProfile, sessionHistory?: SessionActivityRecord[]): Promise<Activity> => {
    try {
        const response = await fetchWithRetry(`${API_BASE_URL}/api/generate-activity`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ profile, sessionHistory }),
        });
        return await response.json();
    } catch (error) {
        console.error("Error generating activity:", error);
        throw new Error("No se pudo generar la actividad. Revisa tu conexión.");
    }
};

export const generateFeedback = async (isCorrect: boolean, displayName: string, activity: Activity, userAnswer: string): Promise<string> => {
    try {
        const response = await fetchWithRetry(`${API_BASE_URL}/api/generate-feedback`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isCorrect, displayName, activity, userAnswer }),
        });
        const data = await response.json();
        return data.feedback;
    } catch (error) {
        console.error("Error generating feedback:", error);
        return isCorrect ? `¡Muy bien, ${displayName}!` : `¡Buen intento, ${displayName}!`;
    }
};

export const generateSupportStrategies = async (profileData: Omit<UserProfile, 'id' | 'supportStrategies' | 'score' | 'correctAnswersStreak' | 'history'>): Promise<string[]> => {
    try {
        const response = await fetchWithRetry(`${API_BASE_URL}/api/generate-support-strategies`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ profileData }),
        });
        return await response.json();
    } catch (error) {
        console.error("Error generating support strategies:", error);
        return ["Recordar tomar descansos cortos.", "Usar muchos colores para aprender."];
    }
};

export const generateSessionSummary = async (displayName: string, sessionHistory: SessionActivityRecord[]): Promise<string> => {
    try {
        const response = await fetchWithRetry(`${API_BASE_URL}/api/generate-session-summary`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ displayName, sessionHistory }),
        });
        const data = await response.json();
        return data.summary;
    } catch (error) {
        console.error("Error generating session summary:", error);
        return `¡Felicidades, ${displayName}! Completaste tu sesión.`;
    }
};
