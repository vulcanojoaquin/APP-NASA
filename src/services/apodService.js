const BASE_URL = 'https://app-nasa-express.vercel.app/api/apod'

export const getAllApod = async (page = 1, limit = 10, searchQuery = '') => {
    let url = `${BASE_URL}?page=${page}&limit=${limit}`;
    if (searchQuery) {
        url += `&title=${searchQuery}`;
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
