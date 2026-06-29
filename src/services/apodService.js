import { API_BASE } from './apiConfig';

const BASE_URL = `${API_BASE}/apod`;

export const getAllApod = async (page = 1, limit = 10, searchQuery = '') => {
    let url = `${BASE_URL}?page=${page}&limit=${limit}`;
    if (searchQuery) {
        // encodeURIComponent: evita romper la URL (o inyectar params) si el término
        // de búsqueda trae espacios, & o #.
        url += `&title=${encodeURIComponent(searchQuery)}`;
    }

    const response = await fetch(url);
    
    if (!response.ok) {
        return [];
    }
    
    const json = await response.json();
    return json.data;
};

export const getApodById = async (id) => {
    const response = await fetch(`${BASE_URL}/${id}`);
    if (!response.ok){
        return null
    }
    return response.json();
}
