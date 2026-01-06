import axios from 'axios';

// In Docker, client-side requests go to localhost:8000
// Server-side (RSC) requests would need to go to http://app:8000
// For simplicity in this assessment, we assume client-side fetching primarily
// or we use a relative URL if proxied.
// But since we are not setting up Nginx, we will hit the Public URL.

const API_URL = 'http://localhost:8000';

export const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});
