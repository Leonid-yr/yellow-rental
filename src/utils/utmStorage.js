// Utility for managing utm_agent in localStorage with 30-day expiration

const UTM_STORAGE_KEY = 'utm_agent';
const UTM_EXPIRY_KEY = 'utm_agent_expiry';
const EXPIRY_DAYS = 30;

export const utmStorage = {
  // Check if utm_agent exists and is not expired
  hasValidUtm() {
    if (typeof window === 'undefined') return false;
    
    const utmAgent = localStorage.getItem(UTM_STORAGE_KEY);
    const expiry = localStorage.getItem(UTM_EXPIRY_KEY);
    
    if (!utmAgent || !expiry) {
      return false;
    }
    
    const expiryDate = new Date(expiry);
    const now = new Date();
    
    if (now > expiryDate) {
      // Expired, clear it
      this.clearUtm();
      return false;
    }
    
    return true;
  },

  // Get current utm_agent value
  getUtm() {
    if (typeof window === 'undefined') return null;
    
    if (!this.hasValidUtm()) {
      return null;
    }
    
    return localStorage.getItem(UTM_STORAGE_KEY);
  },

  // Set utm_agent with 30-day expiration
  setUtm(utmAgent) {
    if (typeof window === 'undefined') return false;
    
    // Don't overwrite if valid utm already exists
    if (this.hasValidUtm()) {
      console.log('UTM already exists and is valid, skipping save');
      return false;
    }
    
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + EXPIRY_DAYS);
    
    localStorage.setItem(UTM_STORAGE_KEY, utmAgent);
    localStorage.setItem(UTM_EXPIRY_KEY, expiryDate.toISOString());
    
    console.log(`UTM saved: ${utmAgent}, expires: ${expiryDate.toISOString()}`);
    return true;
  },

  // Clear utm_agent from storage
  clearUtm() {
    if (typeof window === 'undefined') return;
    
    localStorage.removeItem(UTM_STORAGE_KEY);
    localStorage.removeItem(UTM_EXPIRY_KEY);
  },

  // Check URL for utm_agent parameter and save if present
  checkAndSaveFromUrl() {
    if (typeof window === 'undefined') return null;
    
    try {
      // Сначала проверяем query параметры (?utm_agent=...)
      const urlParams = new URLSearchParams(window.location.search);
      let utmAgent = urlParams.get('utm_agent');
      
      // Если не найден в query, проверяем путь (/bike/... или /ps/...)
      if (!utmAgent) {
        const pathname = window.location.pathname;
        
        // Проверяем /bike/... или /ps/... пути
        const bikeMatch = pathname.match(/^\/bike\/([a-zA-Z0-9]+)$/);
        const psMatch = pathname.match(/^\/ps\/([a-zA-Z0-9]+)$/);
        
        if (bikeMatch) {
          utmAgent = bikeMatch[1];
          console.log('UTM agent extracted from /bike/ path:', utmAgent);
        } else if (psMatch) {
          utmAgent = psMatch[1];
          console.log('UTM agent extracted from /ps/ path:', utmAgent);
        }
      }
      
      if (utmAgent) {
        const saved = this.setUtm(utmAgent);
        if (saved) {
          console.log('UTM agent saved from URL:', utmAgent);
        }
        return utmAgent;
      }
      
      return null;
    } catch (error) {
      console.error('Error checking URL for utm_agent:', error);
      return null;
    }
  }
};

