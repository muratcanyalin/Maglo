const BASE_URL = 'https://case.nodelabs.dev/api';

class ApiClient {
    constructor() {
        this.baseURL = BASE_URL;
    }

    async request(endpoint, options = {}) {
        const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...(token && { Authorization: `Bearer ${token}` }),
                ...options.headers,
            },
            ...options,
        };

        if (config.body && typeof config.body === 'object') {
            config.body = JSON.stringify(config.body);
        }

        try {
            const response = await fetch(`${this.baseURL}${endpoint}`, config);

            // Handle 204 No Content
            if (response.status === 204) {
                return null;
            }

            let data = null;
            const contentType = response.headers.get('content-type');

            if (contentType && contentType.includes('application/json')) {
                try {
                    const text = await response.text();
                    if (text && text.trim()) {
                        data = JSON.parse(text);
                    }
                } catch (jsonError) {
                    if (!response.ok) {
                        throw new Error('Geçersiz JSON yanıtı alındı');
                    }
                }
            } else if (!response.ok) {
                const text = await response.text();
                throw new Error(text || `HTTP error! status: ${response.status}`);
            }

            // Check if API returns success: false in response body (even with 200 status)
            if (data && data.success === false) {
                const errorMessage = data.message || data.error || 'İşlem başarısız';
                const error = new Error(errorMessage);
                error.response = data;
                error.status = response.status;
                throw error;
            }

            // Handle 401 Unauthorized - token expired or invalid
            if (response.status === 401) {
                // Remove invalid token
                if (typeof window !== 'undefined') {
                    localStorage.removeItem('token');
                }
                const error = new Error('Oturum süresi doldu. Lütfen tekrar giriş yapın.');
                error.response = data;
                error.status = 401;
                error.isUnauthorized = true;
                throw error;
            }

            if (!response.ok) {
                // API returns error messages in data.message or data.error
                let errorMessage = `HTTP error! status: ${response.status}`;

                if (data) {
                    if (data.details && Array.isArray(data.details) && data.details.length > 0) {
                        // Detaylı validasyon hatalarını birleştir
                        const detailMessages = data.details.map(detail => {
                            const field = detail.field || '';
                            const message = detail.message || '';
                            return `${field ? field + ': ' : ''}${message}`;
                        }).join(' ');
                        errorMessage = detailMessages || data.message || data.error || errorMessage;
                    } else if (data.message) {
                        errorMessage = data.message;
                    } else if (data.error) {
                        errorMessage = data.error;
                    } else if (data.errorMessage) {
                        errorMessage = data.errorMessage;
                    } else if (data.errors && Array.isArray(data.errors) && data.errors.length > 0) {
                        errorMessage = data.errors.join(' ');
                    }
                }

                const error = new Error(errorMessage);
                error.response = data;
                error.status = response.status;
                throw error;
            }

            return data;
        } catch (error) {
            if (error.message) {
                throw error;
            }
            throw new Error('Bir ağ hatası oluştu');
        }
    }

    get(endpoint, options = {}) {
        return this.request(endpoint, Object.assign({}, options, { method: 'GET' }));
    }

    post(endpoint, body, options = {}) {
        return this.request(endpoint, Object.assign({}, options, { method: 'POST', body: body }));
    }

    put(endpoint, body, options = {}) {
        return this.request(endpoint, Object.assign({}, options, { method: 'PUT', body: body }));
    }

    delete(endpoint, options = {}) {
        return this.request(endpoint, Object.assign({}, options, { method: 'DELETE' }));
    }
}

const apiClient = new ApiClient();
export default apiClient;