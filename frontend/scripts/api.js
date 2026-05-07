/**
 * NIHONGO WEB — api.js
 * Centralized API utility for fetch calls to microservices via Gateway.
 */

const API_BASE_URL = 'http://localhost:5000/api';

const api = {
    /**
     * Generic fetch wrapper
     */
    async request(endpoint, options = {}) {
        const url = `${API_BASE_URL}${endpoint}`;
        
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        const token = localStorage.getItem('access_token');
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const config = {
            ...options,
            headers
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw { 
                    status: response.status, 
                    message: data.message || 'Có lỗi xảy ra',
                    errors: data.errors 
                };
            }

            return data;
        } catch (error) {
            console.error(`[API Error] ${endpoint}:`, error);
            
            // Translate common network errors to Vietnamese
            if (error.message === 'Failed to fetch') {
                error.message = 'Không thể kết nối đến máy chủ. Máy chủ có thể đang tải trọng hoặc chưa được khởi động.';
            }
            
            throw error;
        }
    },

    get(endpoint, options = {}) {
        return this.request(endpoint, { ...options, method: 'GET' });
    },

    post(endpoint, body, options = {}) {
        return this.request(endpoint, { 
            ...options, 
            method: 'POST', 
            body: JSON.stringify(body) 
        });
    },

    put(endpoint, body, options = {}) {
        return this.request(endpoint, { 
            ...options, 
            method: 'PUT', 
            body: JSON.stringify(body) 
        });
    },

    delete(endpoint, options = {}) {
        return this.request(endpoint, { ...options, method: 'DELETE' });
    }
};

window.api = api; // Make it globally accessible
