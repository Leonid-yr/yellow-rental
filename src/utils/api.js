// API utility functions

// const API_BASE_URL = process.env.NODE_ENV === 'production' 
//   ? 'https://your-domain.com/api' 
//   : 'http://localhost:3000/api';
  const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://yellow-rental.com/api' 
  : 'http://192.168.1.11:3000/api';

export const api = {
  // Agent Profile APIs
  async getAgentProfile(uid) {
    try {
      const response = await fetch(`${API_BASE_URL}/agent/profile?uid=${encodeURIComponent(uid)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          return { success: false, exists: false };
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching agent profile:', error);
      throw error;
    }
  },

  async createAgentProfile(profileData) {
    try {
      const response = await fetch(`${API_BASE_URL}/agent/profile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(profileData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error creating agent profile:', error);
      throw error;
    }
  },

  async getAgentBookings(utmAgent) {
    try {
      const response = await fetch(`${API_BASE_URL}/agent/bookings?utmAgent=${encodeURIComponent(utmAgent)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching agent bookings:', error);
      throw error;
    }
  },

  async requestPayout(uid, amount) {
    try {
      const response = await fetch(`${API_BASE_URL}/agent/request-payout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ uid, amount }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error requesting payout:', error);
      throw error;
    }
  },

  // Get all bikes from Firebase
  async getBikes() {
    try {
      const response = await fetch(`${API_BASE_URL}/bikes`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching bikes:', error);
      throw error;
    }
  },
  async getNeedBike(id) {
    try {
      // Проверяем, что ID передан
      if (!id) {
        throw new Error('ID parameter is required');
      }
  
      // Добавляем ID как query параметр
      const response = await fetch(`${API_BASE_URL}/need-bike?id=${encodeURIComponent(id)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
  
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
  
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching bike:', error);
      throw error;
    }
  },

  // Search bikes with filters
  async searchBikes(filters) {
    try {
      const queryParams = new URLSearchParams();
      
      if (filters.startDate) {
        queryParams.append('startDate', filters.startDate);
      }
      if (filters.endDate) {
        queryParams.append('endDate', filters.endDate);
      }
      if (filters.startTime) {
        queryParams.append('startTime', filters.startTime);
      }
      if (filters.endTime) {
        queryParams.append('endTime', filters.endTime);
      }
      if (filters.deliveryLocation) {
        queryParams.append('deliveryLocation', filters.deliveryLocation);
      }

      const response = await fetch(`${API_BASE_URL}/bikes/search?${queryParams}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error searching bikes:', error);
      throw error;
    }
  },

  // Get all bookings from Firebase
  async getBookings() {
    try {
      const response = await fetch(`${API_BASE_URL}/bookings`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching bookings:', error);
      throw error;
    }
  },

  // Get all bookingNew documents from Firebase
  async getBookingNew() {
    try {
      const response = await fetch(`${API_BASE_URL}/bookingNew`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching bookingNew documents:', error);
      throw error;
    }
  },

  // Get all bikes prices from Firebase
  async getBikesPrices() {
    try {
      const response = await fetch(`${API_BASE_URL}/bikesprice`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching bikes prices:', error);
      throw error;
    }
  },

  // Get all cars from Firebase
  async getCars() {
    try {
      const response = await fetch(`${API_BASE_URL}/cars`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching cars:', error);
      throw error;
    }
  },

  // Create a new booking
  async createBooking(bookingData) {
    try {
      const response = await fetch(`${API_BASE_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookingData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error creating booking:', error);
      throw error;
    }
  },

  // Send booking notification to Telegram
  async sendTelegramMessage(bookingData) {
    try {
      const response = await fetch(`${API_BASE_URL}/telegram`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ bookingData }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error sending Telegram message:', error);
      throw error;
    }
  },

  // Send agent notification to Telegram
  async sendAgentTelegramMessage(agentData) {
    try {
      const response = await fetch(`${API_BASE_URL}/agent/telegram`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ agentData }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error sending agent Telegram message:', error);
      throw error;
    }
  },

  // Owner Profile APIs
  async getOwnerProfile(uid) {
    try {
      const response = await fetch(`${API_BASE_URL}/owner/profile?uid=${encodeURIComponent(uid)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          return { success: false, exists: false };
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching owner profile:', error);
      throw error;
    }
  },

  // Owner Vehicles APIs
  async getOwnerVehicles(uid) {
    try {
      const response = await fetch(`${API_BASE_URL}/owner/vehicles?uid=${encodeURIComponent(uid)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error:', response.status, errorText);
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching owner vehicles:', error);
      throw error;
    }
  },

  async createOwnerVehicle(vehicleData) {
    try {
      const response = await fetch(`${API_BASE_URL}/owner/vehicles`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(vehicleData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error creating owner vehicle:', error);
      throw error;
    }
  },

  async updateOwnerVehicle(vehicleId, vehicleData) {
    try {
      const response = await fetch(`${API_BASE_URL}/owner/vehicles?id=${vehicleId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(vehicleData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error updating owner vehicle:', error);
      throw error;
    }
  },

  async getOwnerVehicle(vehicleId) {
    try {
      const response = await fetch(`${API_BASE_URL}/owner/vehicles?id=${vehicleId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching owner vehicle:', error);
      throw error;
    }
  },

  async uploadFile(file, path) {
    try {
      // Конвертируем файл в base64
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const response = await fetch(`${API_BASE_URL}/upload/file`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          file: base64,
          path: path
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.data.url;
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  },

  async createOwnerProfile(ownerData) {
    try {
      const response = await fetch(`${API_BASE_URL}/owner/profile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(ownerData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error creating owner profile:', error);
      throw error;
    }
  },

  async updateOwnerProfile(uid, updateData) {
    try {
      const response = await fetch(`${API_BASE_URL}/owner/profile`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ uid, ...updateData }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error updating owner profile:', error);
      throw error;
    }
  },

  // Save user role to Firebase
  async saveUserRole(uid, role) {
    try {
      const response = await fetch(`${API_BASE_URL}/user-role-write`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ uid, role }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error saving user role:', error);
      throw error;
    }
  },

  // Send owner notification to Telegram
  async sendOwnerTelegramMessage(ownerData) {
    try {
      const response = await fetch(`${API_BASE_URL}/owner/telegram`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ownerData }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error sending owner Telegram message:', error);
      throw error;
    }
  },

  // Удаление транспорта владельца
  deleteOwnerVehicle: async (vehicleId) => {
    try {
      const response = await fetch(`/api/owner/vehicles?id=${vehicleId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error deleting owner vehicle:', error);
      throw error;
    }
  },

  // Создание периода недоступности транспорта
  createUnavailablePeriod: async (unavailableData) => {
    try {
      const response = await fetch('/api/owner/unavailable-periods', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(unavailableData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error creating unavailable period:', error);
      throw error;
    }
  },

  // Получение периодов недоступности транспорта
  getUnavailablePeriods: async (vehicleId) => {
    try {
      const response = await fetch(`/api/owner/unavailable-periods?vehicleId=${vehicleId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching unavailable periods:', error);
      throw error;
    }
  },

  // Редактирование периода недоступности транспорта
  updateUnavailablePeriod: async (vehicleId, periodIndex, startDate, endDate) => {
    try {
      const response = await fetch('/api/owner/unavailable-periods', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          vehicleId,
          periodIndex,
          startDate,
          endDate
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error updating unavailable period:', error);
      throw error;
    }
  },

  // Удаление периода недоступности транспорта
  deleteUnavailablePeriod: async (vehicleId, periodIndex) => {
    try {
      const response = await fetch(`/api/owner/unavailable-periods?vehicleId=${vehicleId}&periodIndex=${periodIndex}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error deleting unavailable period:', error);
      throw error;
    }
  },

  async getShortUrl(id, options = {}) {
    console.log('Запросик шлем id', id);
    try {
      if (!id) {
        console.log('Short URL id is required Запросик шлем ');
        throw new Error('Short URL id is required');
      }


      const baseUrl = options.baseUrl || API_BASE_URL;
      const queryParams = new URLSearchParams({ id });
      const response = await fetch(`${baseUrl}/urls?${queryParams.toString()}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          return { success: false, exists: false };
        }

        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching short url:', error);
      throw error;
    }
  },

  // Get all articles from Firebase
  async getArticles() {
    try {
      const response = await fetch(`${API_BASE_URL}/articles`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching articles:', error);
      throw error;
    }
  },

  // Get article by URL from Firebase
  async getArticleByUrl(url) {
    try {
      if (!url) {
        throw new Error('URL parameter is required');
      }

      const response = await fetch(`${API_BASE_URL}/articles?url=${encodeURIComponent(url)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          return { success: false, exists: false };
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching article by URL:', error);
      throw error;
    }
  },

  // Weather APIs
  async getWeatherData(type = 'current') {
    try {
      // Use relative path for Next.js API routes when in browser
      const apiUrl = typeof window !== 'undefined' 
        ? `/api/weather?type=${type}`
        : `${API_BASE_URL}/weather?type=${type}`;
      
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching weather data:', error);
      throw error;
    }
  }
};
