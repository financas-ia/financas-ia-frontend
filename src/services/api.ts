import axios from 'axios';
import { getToken } from '@/lib/auth';

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json'
    },
});

// Anexa o token de sessão (quando existir) em toda requisição autenticada,
// evitando repetir esse cabeçalho manualmente em cada service.
api.interceptors.request.use((config) => {
    const token = getToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});