/* ============================================
   app.js - Main Application Controller
   Entry point aplikasi ExplorerGate
   ============================================ */

// Import modules
import * as API from "./api.js";
import * as Storage from "./storage.js";
import * as UI from "./ui.js";

/* ==============================================
   APPLICATION STATE
   ============================================== */
const appState = {
  isLoading: false,
  currentCity: null,
  lastSearchTime: null,
};

/* ==============================================
   MAIN SEARCH FUNCTION
   ============================================== */

/**
 * Handle pencarian kota
 * @param {string} cityName - Nama kota yang dicari
 */
const handleSearch = async (cityName) => {
  console.log("🔍 handleSearch called with:", cityName);

  // Validasi input
  if (!cityName || cityName.trim() === "") {
    console.warn("⚠️ City name is empty!");
    UI.showError("Silakan masukkan nama kota");
    return;
  }

  // Prevent double search
  if (appState.isLoading) {
    console.log("⚠️ Search sedang berlangsung...");
    return;
  }

  try {
    console.log("✅ Starting search process...");

    // Set loading state
    appState.isLoading = true;
    appState.currentCity = cityName;
    appState.lastSearchTime = Date.now();

    // Hide error jika ada
    UI.hideError();

    // Show loading skeleton
    console.log("🔄 Showing loading skeleton...");
    UI.showLoading();

    console.log("🔍 Mencari data untuk:", cityName);

    // Cek cache terlebih dahulu
    console.log("💾 Checking cache...");
    const cachedData = Storage.getCachedWeatherData(cityName);

    if (cachedData) {
      console.log("⚡ Menggunakan data dari cache");

      // Render dari cache
      UI.renderWeatherData(cachedData);
      UI.showWeatherContent();
      UI.hideLoading();

      // Update UI lainnya
      updateUIAfterSearch(cityName);

      appState.isLoading = false;
      return;
    }

    console.log("🌐 No cache found, fetching from API...");

    // Fetch data dari API (parallel)
    console.log("📡 Calling API.fetchWeatherAndPhoto...");
    const result = await API.fetchWeatherAndPhoto(cityName);
    console.log("✅ API call successful:", result);

    // Render weather data
    console.log("🎨 Rendering weather data...");
    UI.renderWeatherData(result.weather);

    // Update background image
    if (result.photo && result.photo.success) {
      UI.updateBackgroundImage(result.photo);
    }

    // Show content & hide loading
    UI.showWeatherContent();
    UI.hideLoading();

    // Cache weather data
    Storage.cacheWeatherData(cityName, result.weather);

    // Update UI lainnya
    updateUIAfterSearch(cityName);

    console.log(`✅ Search selesai dalam ${result.fetchDuration}ms`);
  } catch (error) {
    console.error("❌ Error dalam handleSearch:", error);

    // Hide loading
    UI.hideLoading();

    // Show error message
    UI.showError(error.message || "Terjadi kesalahan saat mencari data");
  } finally {
    // Reset loading state
    appState.isLoading = false;
  }
};

/* ==============================================
   UI UPDATE HELPERS
   ============================================== */

/**
 * Update UI setelah search berhasil
 * @param {string} cityName - Nama kota
 */
const updateUIAfterSearch = (cityName) => {
  // Simpan ke history
  Storage.saveToHistory(cityName);
  Storage.saveLastSearch(cityName);

  // Clear & focus input
  UI.clearSearchInput();
  UI.focusSearchInput();

  // Render history
  renderHistory();

  // Scroll ke weather dashboard
  const dashboard = document.getElementById("weatherDashboard");
  UI.scrollToElement(dashboard);
};

/**
 * Render search history
 */
const renderHistory = () => {
  const history = Storage.getSearchHistory();
  UI.renderSearchHistory(history, handleHistoryClick);
};

/**
 * Handle klik pada history item
 * @param {string} cityName - Nama kota dari history
 */
const handleHistoryClick = (cityName) => {
  console.log("📜 History item diklik:", cityName);
  UI.setSearchInputValue(cityName);
  handleSearch(cityName);
};

/* ==============================================
   INITIALIZATION
   ============================================== */

/**
 * Initialize aplikasi
 */
const init = () => {
  console.log("🚀 Initializing ExplorerGate...");
  console.log("📍 Current URL:", window.location.href);
  console.log("📄 Document ready state:", document.readyState);

  // Check if all required DOM elements exist
  const requiredElements = ["cityInput", "searchBtn", "weatherDashboard"];
  const missingElements = [];

  requiredElements.forEach((id) => {
    const element = document.getElementById(id);
    if (!element) {
      missingElements.push(id);
      console.error(`❌ Element not found: ${id}`);
    } else {
      console.log(`✅ Element found: ${id}`);
    }
  });

  if (missingElements.length > 0) {
    console.error("❌ Missing DOM elements:", missingElements);
    console.error("⚠️ Aplikasi mungkin tidak berfungsi dengan baik!");
    return;
  }

  // Setup event listeners
  console.log("🔧 Setting up event listeners...");
  UI.setupSearchListeners(handleSearch);

  // Render history jika ada
  renderHistory();

  // Load last search (opsional)
  const lastSearch = Storage.getLastSearch();
  if (lastSearch) {
    console.log("📌 Last search ditemukan:", lastSearch);
    // Uncomment jika ingin auto-load last search
    // UI.setSearchInputValue(lastSearch);
    // handleSearch(lastSearch);
  }

  // Log storage info
  const storageInfo = Storage.getStorageInfo();
  console.log("💾 Storage Info:", storageInfo);

  // Log API config
  const apiConfig = API.getAPIConfig();
  console.log("🔑 API Config:", apiConfig);

  console.log("✅ ExplorerGate initialized successfully!");
  console.log("👋 Selamat datang! Mulai cari kota destinasi Anda.");
};

/* ==============================================
   START APPLICATION
   ============================================== */

// Wait for DOM to be ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}

/* ==============================================
   EXPORT FOR DEBUGGING
   ============================================== */
window.ExplorerGate = {
  state: appState,
  search: handleSearch,
  storage: Storage,
  api: API,
  ui: UI,
};

console.log("💡 Debug: window.ExplorerGate tersedia untuk debugging");
