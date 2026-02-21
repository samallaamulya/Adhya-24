// =====================================================
// API Configuration
// =====================================================
const API_BASE_URL = 'http://localhost:5000/api';

// Get token from localStorage
const getToken = () => localStorage.getItem('token');

// API request helper with authentication
async function apiRequest(endpoint, options = {}) {
    const token = getToken();
    
    const config = {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` }),
            ...options.headers
        }
    };

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'API request failed');
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// =====================================================
// Authentication Service
// =====================================================
const AuthService = {
    // Register user
    async register(userData) {
        const data = await apiRequest('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
        
        if (data.success && data.data.token) {
            localStorage.setItem('token', data.data.token);
            localStorage.setItem('user', JSON.stringify(data.data.user));
        }
        
        return data;
    },

    // Login user
    async login(email, password) {
        const data = await apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
        
        if (data.success && data.data.token) {
            localStorage.setItem('token', data.data.token);
            localStorage.setItem('user', JSON.stringify(data.data.user));
        }
        
        return data;
    },

    // Get current user
    async getCurrentUser() {
        return await apiRequest('/auth/me');
    },

    // Logout
    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/index.html';
    },

    // Check if user is logged in
    isAuthenticated() {
        return !!getToken();
    },

    // Get logged in user data
    getUser() {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    }
};

// =====================================================
// Crop Service
// =====================================================
const CropService = {
    // Get all crops
    async getCrops() {
        return await apiRequest('/crops');
    },

    // Get single crop
    async getCrop(id) {
        return await apiRequest(`/crops/${id}`);
    },

    // Create crop
    async createCrop(cropData) {
        return await apiRequest('/crops', {
            method: 'POST',
            body: JSON.stringify(cropData)
        });
    },

    // Update crop
    async updateCrop(id, cropData) {
        return await apiRequest(`/crops/${id}`, {
            method: 'PUT',
            body: JSON.stringify(cropData)
        });
    },

    // Delete crop
    async deleteCrop(id) {
        return await apiRequest(`/crops/${id}`, {
            method: 'DELETE'
        });
    },

    // Get crop statistics
    async getCropStats() {
        return await apiRequest('/crops/stats/summary');
    }
};

// =====================================================
// Disease Detection Service
// =====================================================
const DiseaseService = {
    // Detect disease
    async detectDisease(imageUrl, cropName) {
        return await apiRequest('/diseases/detect', {
            method: 'POST',
            body: JSON.stringify({ imageUrl, cropName })
        });
    },

    // Get all detections
    async getDetections() {
        return await apiRequest('/diseases');
    },

    // Get single detection
    async getDetection(id) {
        return await apiRequest(`/diseases/${id}`);
    },

    // Update detection status
    async updateStatus(id, status, notes) {
        return await apiRequest(`/diseases/${id}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status, notes })
        });
    }
};

// =====================================================
// Market Service
// =====================================================
const MarketService = {
    // Get market prices
    async getPrices(params = {}) {
        const query = new URLSearchParams(params).toString();
        return await apiRequest(`/market/prices?${query}`);
    },

    // Get price history for crop
    async getPriceHistory(crop, days = 90) {
        return await apiRequest(`/market/prices/${crop}?days=${days}`);
    },

    // Get price prediction
    async getPrediction(cropName, weeks = 8) {
        return await apiRequest('/market/prices/predict', {
            method: 'POST',
            body: JSON.stringify({ cropName, weeks })
        });
    },

    // Get available crops
    async getAvailableCrops() {
        return await apiRequest('/market/crops');
    }
};

// =====================================================
// Marketplace Service
// =====================================================
const MarketplaceService = {
    // Get all listings
    async getListings(params = {}) {
        const query = new URLSearchParams(params).toString();
        return await apiRequest(`/marketplace/listings?${query}`);
    },

    // Get single listing
    async getListing(id) {
        return await apiRequest(`/marketplace/listings/${id}`);
    },

    // Create listing
    async createListing(listingData) {
        return await apiRequest('/marketplace/listings', {
            method: 'POST',
            body: JSON.stringify(listingData)
        });
    },

    // Update listing
    async updateListing(id, listingData) {
        return await apiRequest(`/marketplace/listings/${id}`, {
            method: 'PUT',
            body: JSON.stringify(listingData)
        });
    },

    // Delete listing
    async deleteListing(id) {
        return await apiRequest(`/marketplace/listings/${id}`, {
            method: 'DELETE'
        });
    },

    // Send inquiry
    async sendInquiry(listingId, message) {
        return await apiRequest(`/marketplace/listings/${listingId}/inquire`, {
            method: 'POST',
            body: JSON.stringify({ message })
        });
    },

    // Get my listings
    async getMyListings() {
        return await apiRequest('/marketplace/my-listings');
    }
};

// =====================================================
// Compost Service
// =====================================================
const CompostService = {
    // Get recommendation
    async getRecommendation(soilType, cropType, area) {
        return await apiRequest('/compost/recommend', {
            method: 'POST',
            body: JSON.stringify({ soilType, cropType, area })
        });
    },

    // Get compost types
    async getCompostTypes() {
        return await apiRequest('/compost/types');
    }
};

// =====================================================
// User Service
// =====================================================
const UserService = {
    // Get profile
    async getProfile() {
        return await apiRequest('/users/profile');
    },

    // Update profile
    async updateProfile(profileData) {
        return await apiRequest('/users/profile', {
            method: 'PUT',
            body: JSON.stringify(profileData)
        });
    },

    // Change password
    async changePassword(currentPassword, newPassword) {
        return await apiRequest('/users/change-password', {
            method: 'PUT',
            body: JSON.stringify({ currentPassword, newPassword })
        });
    }
};

// =====================================================
// Check authentication on protected pages
// =====================================================
function requireAuth() {
    if (!AuthService.isAuthenticated()) {
        window.location.href = '/login.html';
    }
}

// =====================================================
// Export services (for use in other files)
// =====================================================
window.AuthService = AuthService;
window.CropService = CropService;
window.DiseaseService = DiseaseService;
window.MarketService = MarketService;
window.MarketplaceService = MarketplaceService;
window.CompostService = CompostService;
window.UserService = UserService;
window.requireAuth = requireAuth;
