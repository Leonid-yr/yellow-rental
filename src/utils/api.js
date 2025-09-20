// API utility functions

// const API_BASE_URL = process.env.NODE_ENV === 'production' 
//   ? 'https://your-domain.com/api' 
//   : 'http://localhost:3000/api';
  const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://your-domain.com/api' 
  : 'http://192.168.1.6:3000/api';

export const api = {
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
  }
};
