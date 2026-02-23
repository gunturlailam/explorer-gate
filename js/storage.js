/* ============================================
   storage.js - Local Storage Module
   Menangani penyimpanan data di browser
   ============================================ */

/* ==============================================
   STORAGE CONFIGURATION
   ============================================== */
const STORAGE_KEYS = {
  SEARCH_HISTORY: "explorergate_search_history",
  LAST_SEARCH: "explorergate_last_search",
  WEATHER_CACHE: "explorergate_weather_cache",
};

const CONFIG = {
  MAX_HISTORY_ITEMS: 5, // Maksimal 5 history
  CACHE_DURATION: 10 * 60 * 1000, // Cache 10 menit
};

/* ==============================================
   HELPER FUNCTIONS
   ============================================== */

/**
 * Cek apakah localStorage tersedia
 * @returns {boolean}
 */
const isLocalStorageAvailable = () => {
  try {
    const test = "__storage_test__";
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (e) {
    console.warn("⚠️ localStorage tidak tersedia:", e);
    return false;
  }
};

/**
 * Parse JSON dengan error handling
 * @param {string} jsonString - JSON string
 * @param {*} defaultValue - Default value jika parsing gagal
 * @returns {*}
 */
const safeJSONParse = (jsonString, defaultValue = null) => {
  try {
    return JSON.parse(jsonString);
  } catch (e) {
    console.error("❌ Error parsing JSON:", e);
    return defaultValue;
  }
};

/* ==============================================
   SEARCH HISTORY MANAGEMENT
   ============================================== */

/**
 * Simpan city ke search history
 * @param {string} cityName - Nama kota
 */
export const saveToHistory = (cityName) => {
  if (!isLocalStorageAvailable() || !cityName) return;

  try {
    // Ambil history yang ada
    let history = getSearchHistory();

    // Normalize city name (capitalize first letter)
    const normalizedCity = cityName
      .trim()
      .toLowerCase()
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

    // Hapus duplikat jika ada
    history = history.filter(
      (city) => city.toLowerCase() !== normalizedCity.toLowerCase(),
    );

    // Tambahkan di awal array
    history.unshift(normalizedCity);

    // Batasi jumlah history
    if (history.length > CONFIG.MAX_HISTORY_ITEMS) {
      history = history.slice(0, CONFIG.MAX_HISTORY_ITEMS);
    }

    // Simpan ke localStorage
    localStorage.setItem(STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify(history));

    console.log("✅ History disimpan:", normalizedCity);
  } catch (error) {
    console.error("❌ Error saving history:", error);
  }
};

/**
 * Ambil search history
 * @returns {Array<string>} Array of city names
 */
export const getSearchHistory = () => {
  if (!isLocalStorageAvailable()) return [];

  try {
    const historyJSON = localStorage.getItem(STORAGE_KEYS.SEARCH_HISTORY);
    return historyJSON ? safeJSONParse(historyJSON, []) : [];
  } catch (error) {
    console.error("❌ Error getting history:", error);
    return [];
  }
};

/**
 * Hapus semua search history
 */
export const clearSearchHistory = () => {
  if (!isLocalStorageAvailable()) return;

  try {
    localStorage.removeItem(STORAGE_KEYS.SEARCH_HISTORY);
    console.log("🗑️ History dihapus");
  } catch (error) {
    console.error("❌ Error clearing history:", error);
  }
};

/**
 * Hapus satu item dari history
 * @param {string} cityName - Nama kota yang akan dihapus
 */
export const removeFromHistory = (cityName) => {
  if (!isLocalStorageAvailable() || !cityName) return;

  try {
    let history = getSearchHistory();
    history = history.filter(
      (city) => city.toLowerCase() !== cityName.toLowerCase(),
    );

    localStorage.setItem(STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify(history));

    console.log("🗑️ Item dihapus dari history:", cityName);
  } catch (error) {
    console.error("❌ Error removing from history:", error);
  }
};

/* ==============================================
   LAST SEARCH MANAGEMENT
   ============================================== */

/**
 * Simpan pencarian terakhir
 * @param {string} cityName - Nama kota
 */
export const saveLastSearch = (cityName) => {
  if (!isLocalStorageAvailable() || !cityName) return;

  try {
    localStorage.setItem(STORAGE_KEYS.LAST_SEARCH, cityName);
    console.log("✅ Last search disimpan:", cityName);
  } catch (error) {
    console.error("❌ Error saving last search:", error);
  }
};

/**
 * Ambil pencarian terakhir
 * @returns {string|null}
 */
export const getLastSearch = () => {
  if (!isLocalStorageAvailable()) return null;

  try {
    return localStorage.getItem(STORAGE_KEYS.LAST_SEARCH);
  } catch (error) {
    console.error("❌ Error getting last search:", error);
    return null;
  }
};

/* ==============================================
   WEATHER DATA CACHING
   ============================================== */

/**
 * Simpan weather data ke cache
 * @param {string} cityName - Nama kota
 * @param {object} weatherData - Data cuaca
 */
export const cacheWeatherData = (cityName, weatherData) => {
  if (!isLocalStorageAvailable() || !cityName || !weatherData) return;

  try {
    const cacheData = {
      city: cityName.toLowerCase(),
      data: weatherData,
      timestamp: Date.now(),
    };

    localStorage.setItem(
      `${STORAGE_KEYS.WEATHER_CACHE}_${cityName.toLowerCase()}`,
      JSON.stringify(cacheData),
    );

    console.log("💾 Weather data di-cache untuk:", cityName);
  } catch (error) {
    console.error("❌ Error caching weather data:", error);
  }
};

/**
 * Ambil cached weather data
 * @param {string} cityName - Nama kota
 * @returns {object|null} Weather data atau null jika expired/tidak ada
 */
export const getCachedWeatherData = (cityName) => {
  if (!isLocalStorageAvailable() || !cityName) return null;

  try {
    const cacheKey = `${STORAGE_KEYS.WEATHER_CACHE}_${cityName.toLowerCase()}`;
    const cacheJSON = localStorage.getItem(cacheKey);

    if (!cacheJSON) return null;

    const cacheData = safeJSONParse(cacheJSON);
    if (!cacheData) return null;

    // Cek apakah cache masih valid
    const now = Date.now();
    const cacheAge = now - cacheData.timestamp;

    if (cacheAge > CONFIG.CACHE_DURATION) {
      // Cache expired, hapus
      localStorage.removeItem(cacheKey);
      console.log("⏰ Cache expired untuk:", cityName);
      return null;
    }

    console.log("✅ Menggunakan cached data untuk:", cityName);
    return cacheData.data;
  } catch (error) {
    console.error("❌ Error getting cached data:", error);
    return null;
  }
};

/**
 * Hapus semua cache
 */
export const clearAllCache = () => {
  if (!isLocalStorageAvailable()) return;

  try {
    const keys = Object.keys(localStorage);
    keys.forEach((key) => {
      if (key.startsWith(STORAGE_KEYS.WEATHER_CACHE)) {
        localStorage.removeItem(key);
      }
    });

    console.log("🗑️ Semua cache dihapus");
  } catch (error) {
    console.error("❌ Error clearing cache:", error);
  }
};

/* ==============================================
   STORAGE INFO & DEBUGGING
   ============================================== */

/**
 * Dapatkan informasi storage
 * @returns {object} Storage info
 */
export const getStorageInfo = () => {
  if (!isLocalStorageAvailable()) {
    return {
      available: false,
      historyCount: 0,
      cacheCount: 0,
      lastSearch: null,
    };
  }

  try {
    const history = getSearchHistory();
    const lastSearch = getLastSearch();

    // Hitung jumlah cache
    const keys = Object.keys(localStorage);
    const cacheCount = keys.filter((key) =>
      key.startsWith(STORAGE_KEYS.WEATHER_CACHE),
    ).length;

    return {
      available: true,
      historyCount: history.length,
      cacheCount: cacheCount,
      lastSearch: lastSearch,
      maxHistory: CONFIG.MAX_HISTORY_ITEMS,
      cacheDuration: CONFIG.CACHE_DURATION / 1000 / 60 + " menit",
    };
  } catch (error) {
    console.error("❌ Error getting storage info:", error);
    return null;
  }
};

/**
 * Hapus semua data storage
 */
export const clearAllStorage = () => {
  if (!isLocalStorageAvailable()) return;

  try {
    clearSearchHistory();
    clearAllCache();
    localStorage.removeItem(STORAGE_KEYS.LAST_SEARCH);

    console.log("🗑️ Semua storage data dihapus");
  } catch (error) {
    console.error("❌ Error clearing all storage:", error);
  }
};

/* ==============================================
   EXPORT CONFIGURATION (untuk debugging)
   ============================================== */
export const getStorageConfig = () => ({
  keys: STORAGE_KEYS,
  config: CONFIG,
  available: isLocalStorageAvailable(),
});
