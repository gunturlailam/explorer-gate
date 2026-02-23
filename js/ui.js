/* ============================================
   ui-fixed.js - UI Module (Fixed DOM Loading)
   Menangani semua manipulasi DOM dan rendering
   ============================================ */

/* ==============================================
   DOM ELEMENT GETTER (Lazy Loading)
   ============================================== */
const $ = (id) => document.getElementById(id);

/* ==============================================
   LOADING STATE MANAGEMENT
   ============================================== */

export const showLoading = () => {
  $("weatherDashboard").classList.remove("hidden");
  $("loadingSkeleton").classList.remove("hidden");
  $("weatherContent").classList.add("hidden");
  console.log("🔄 Loading skeleton ditampilkan");
};

export const hideLoading = () => {
  $("loadingSkeleton").classList.add("hidden");
  console.log("✅ Loading skeleton disembunyikan");
};

export const showWeatherContent = () => {
  $("weatherContent").classList.remove("hidden");
  console.log("✅ Weather content ditampilkan");
};

/* ==============================================
   WEATHER ICON MAPPING
   ============================================== */
const getWeatherIconClass = (iconCode) => {
  const iconMap = {
    "01d": "fa-sun",
    "01n": "fa-moon",
    "02d": "fa-cloud-sun",
    "02n": "fa-cloud-moon",
    "03d": "fa-cloud",
    "03n": "fa-cloud",
    "04d": "fa-cloud",
    "04n": "fa-cloud",
    "09d": "fa-cloud-showers-heavy",
    "09n": "fa-cloud-showers-heavy",
    "10d": "fa-cloud-sun-rain",
    "10n": "fa-cloud-moon-rain",
    "11d": "fa-cloud-bolt",
    "11n": "fa-cloud-bolt",
    "13d": "fa-snowflake",
    "13n": "fa-snowflake",
    "50d": "fa-smog",
    "50n": "fa-smog",
  };
  return iconMap[iconCode] || "fa-cloud";
};

/* ==============================================
   DATE & TIME FORMATTING
   ============================================== */

const formatTime = (timestamp, timezone) => {
  const date = new Date((timestamp + timezone) * 1000);
  const hours = date.getUTCHours().toString().padStart(2, "0");
  const minutes = date.getUTCMinutes().toString().padStart(2, "0");
  return `${hours}:${minutes}`;
};

const formatCurrentDate = () => {
  const options = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  return new Date().toLocaleDateString("id-ID", options);
};

const formatCurrentTime = () => {
  const options = {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  };
  return new Date().toLocaleTimeString("id-ID", options);
};

let timeInterval;
export const startTimeUpdate = () => {
  if (timeInterval) clearInterval(timeInterval);

  const timeEl = $("currentTime");
  if (timeEl) {
    timeEl.textContent = formatCurrentTime();
    timeInterval = setInterval(() => {
      timeEl.textContent = formatCurrentTime();
    }, 1000);
  }
};

/* ==============================================
   RENDER WEATHER DATA
   ============================================== */

export const renderWeatherData = (weatherData) => {
  try {
    console.log("🎨 Rendering weather data ke UI...");

    const { city, country, weather, temperature, details, sun } =
      weatherData.data;

    // Update lokasi
    const cityNameSpan = $("cityName")?.querySelector("span");
    if (cityNameSpan) cityNameSpan.textContent = city;

    const countryNameEl = $("countryName");
    if (countryNameEl) countryNameEl.textContent = country;

    // Update date & time
    const dateEl = $("currentDate");
    if (dateEl) dateEl.textContent = formatCurrentDate();
    startTimeUpdate();

    // Update weather icon
    const iconClass = getWeatherIconClass(weather.icon);
    const iconEl = $("weatherIcon");
    if (iconEl) iconEl.className = `fas ${iconClass}`;

    // Update temperature
    const tempEl = $("temperature");
    if (tempEl) tempEl.textContent = `${temperature.current}°C`;

    const descEl = $("weatherDescription");
    if (descEl) descEl.textContent = weather.description;

    const feelsEl = $("feelsLike");
    if (feelsEl) feelsEl.textContent = `${temperature.feelsLike}°C`;

    const maxEl = $("tempMax");
    if (maxEl) maxEl.textContent = `${temperature.max}°C`;

    const minEl = $("tempMin");
    if (minEl) minEl.textContent = `${temperature.min}°C`;

    // Update details
    const windEl = $("windSpeed");
    if (windEl) windEl.textContent = `${details.windSpeed} m/s`;

    const humidEl = $("humidity");
    if (humidEl) humidEl.textContent = `${details.humidity}%`;

    const pressEl = $("pressure");
    if (pressEl) pressEl.textContent = `${details.pressure} hPa`;

    const visEl = $("visibility");
    if (visEl) visEl.textContent = `${details.visibility} km`;

    // Update sunrise & sunset
    const sunriseEl = $("sunrise");
    if (sunriseEl)
      sunriseEl.textContent = formatTime(sun.sunrise, sun.timezone);

    const sunsetEl = $("sunset");
    if (sunsetEl) sunsetEl.textContent = formatTime(sun.sunset, sun.timezone);

    console.log("✅ Weather data berhasil di-render");
  } catch (error) {
    console.error("❌ Error rendering weather data:", error);
    throw new Error("Gagal menampilkan data cuaca");
  }
};

/* ==============================================
   BACKGROUND IMAGE MANAGEMENT
   ============================================== */

export const updateBackgroundImage = (photoData) => {
  try {
    if (!photoData || !photoData.success || !photoData.data) {
      console.warn("⚠️ Tidak ada photo data, menggunakan gradient default");
      return;
    }

    console.log("🖼️ Updating background image...");

    const { url, photographer } = photoData.data;
    const bgEl = $("bg-container");

    if (bgEl) {
      bgEl.style.opacity = "0";

      setTimeout(() => {
        bgEl.style.backgroundImage = `url('${url}')`;
        bgEl.style.opacity = "1";

        const photoLink = $("photographerLink");
        if (photoLink) {
          photoLink.textContent = photographer.name;
          photoLink.href = photographer.link;
        }

        const creditEl = $("photoCredit");
        if (creditEl) creditEl.classList.remove("hidden");

        console.log("✅ Background image updated");
      }, 300);
    }
  } catch (error) {
    console.error("❌ Error updating background:", error);
  }
};

/* ==============================================
   SEARCH HISTORY UI
   ============================================== */

export const renderSearchHistory = (history, onClickCallback) => {
  try {
    const historySection = $("historySection");
    const historyList = $("historyList");

    if (!history || history.length === 0) {
      if (historySection) historySection.classList.add("hidden");
      return;
    }

    console.log("📜 Rendering search history...");

    if (historyList) {
      historyList.innerHTML = "";

      history.forEach((cityName) => {
        const historyItem = document.createElement("div");
        historyItem.className = "history-item";
        historyItem.innerHTML = `
          <i class="fas fa-clock"></i>
          <span>${cityName}</span>
        `;

        historyItem.addEventListener("click", () => {
          onClickCallback(cityName);
        });

        historyList.appendChild(historyItem);
      });
    }

    if (historySection) historySection.classList.remove("hidden");

    console.log("✅ Search history rendered");
  } catch (error) {
    console.error("❌ Error rendering history:", error);
  }
};

/* ==============================================
   ERROR HANDLING UI
   ============================================== */

export const showError = (message) => {
  const errorText = $("errorText");
  const errorMsg = $("errorMessage");

  if (errorText) errorText.textContent = message;
  if (errorMsg) {
    errorMsg.classList.remove("hidden");
    setTimeout(() => hideError(), 5000);
  }

  console.log("❌ Error ditampilkan:", message);
};

export const hideError = () => {
  const errorMsg = $("errorMessage");
  if (errorMsg) errorMsg.classList.add("hidden");
};

/* ==============================================
   INPUT HANDLERS
   ============================================== */

export const getSearchInputValue = () => {
  const input = $("cityInput");
  return input ? input.value.trim() : "";
};

export const clearSearchInput = () => {
  const input = $("cityInput");
  if (input) input.value = "";
};

export const focusSearchInput = () => {
  const input = $("cityInput");
  if (input) input.focus();
};

export const setSearchInputValue = (value) => {
  const input = $("cityInput");
  if (input) input.value = value;
};

/* ==============================================
   EVENT LISTENER SETUP
   ============================================== */

export const setupSearchListeners = (searchCallback) => {
  console.log("🔧 Setting up search listeners...");

  const searchBtn = $("searchBtn");
  const searchInput = $("cityInput");

  if (!searchBtn || !searchInput) {
    console.error("❌ Search elements not found!");
    return;
  }

  searchBtn.addEventListener("click", () => {
    console.log("🖱️ Search button clicked!");
    const query = getSearchInputValue();
    console.log("📝 Query:", query);
    if (query) {
      searchCallback(query);
    } else {
      console.warn("⚠️ Query is empty!");
    }
  });

  searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      console.log("⌨️ Enter key pressed!");
      const query = getSearchInputValue();
      console.log("📝 Query:", query);
      if (query) {
        searchCallback(query);
      } else {
        console.warn("⚠️ Query is empty!");
      }
    }
  });

  console.log("✅ Search event listeners setup complete");
};

/* ==============================================
   RESET UI STATE
   ============================================== */

export const resetUI = () => {
  const dashboard = $("weatherDashboard");
  const content = $("weatherContent");
  const loading = $("loadingSkeleton");
  const credit = $("photoCredit");
  const bg = $("bg-container");

  if (dashboard) dashboard.classList.add("hidden");
  if (content) content.classList.add("hidden");
  if (loading) loading.classList.add("hidden");
  if (credit) credit.classList.add("hidden");

  hideError();

  if (timeInterval) clearInterval(timeInterval);
  if (bg) bg.style.backgroundImage = "";

  console.log("🔄 UI reset to initial state");
};

/* ==============================================
   SMOOTH SCROLL
   ============================================== */

export const scrollToElement = (element) => {
  if (element) {
    element.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }
};
