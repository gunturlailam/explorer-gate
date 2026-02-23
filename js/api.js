/* ============================================
   api-cors-fix.js - API Module dengan CORS Fix
   Menggunakan CORS proxy untuk development
   ============================================ */

// ===== API CONFIGURATION =====
const API_CONFIG = {
  // OpenWeatherMap API
  WEATHER: {
    KEY: "a1a8b8769f0079b91e0b0aacab5800b4",
    BASE_URL: "https://api.openweathermap.org/data/2.5",
    UNITS: "metric",
    LANG: "id",
  },

  // Unsplash API - DISABLED karena CORS issue
  UNSPLASH: {
    KEY: "lcRjBf_u3hoLWI2QMMd8dZHfmgQRib7A5FZswe-5NKk",
    BASE_URL: "https://api.unsplash.com",
    PER_PAGE: 1,
    ENABLED: false, // Disable Unsplash untuk avoid CORS
  },

  // Timeout untuk request
  TIMEOUT: 10000,

  // CORS Proxy (optional, untuk development)
  USE_CORS_PROXY: false,
  CORS_PROXY: "https://corsproxy.io/?",
};

/* ==============================================
   HELPER: Fetch dengan Timeout
   ============================================== */
const fetchWithTimeout = async (
  url,
  options = {},
  timeout = API_CONFIG.TIMEOUT,
) => {
  const timeoutPromise = new Promise((_, reject) => {
    setTimeout(() => {
      reject(new Error("Request timeout - Server tidak merespons"));
    }, timeout);
  });

  const fetchPromise = fetch(url, options);

  return Promise.race([fetchPromise, timeoutPromise]);
};

/* ==============================================
   WEATHER API - OpenWeatherMap
   ============================================== */

export const getWeatherByCity = async (cityName) => {
  try {
    if (!cityName || cityName.trim() === "") {
      throw new Error("Nama kota tidak boleh kosong");
    }

    // Konstruksi URL
    const url = new URL(`${API_CONFIG.WEATHER.BASE_URL}/weather`);
    url.searchParams.append("q", cityName);
    url.searchParams.append("appid", API_CONFIG.WEATHER.KEY);
    url.searchParams.append("units", API_CONFIG.WEATHER.UNITS);
    url.searchParams.append("lang", API_CONFIG.WEATHER.LANG);

    console.log("🌤️ Fetching weather data untuk:", cityName);
    console.log("📍 URL:", url.toString());

    // Fetch dengan timeout protection
    const response = await fetchWithTimeout(url.toString());

    console.log("📡 Response status:", response.status);

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error(`Kota "${cityName}" tidak ditemukan`);
      } else if (response.status === 401) {
        throw new Error("API Key tidak valid. Silahkan cek konfigurasi API.");
      } else if (response.status === 429) {
        throw new Error("Terlalu banyak request. Coba lagi nanti.");
      } else {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }
    }

    const data = await response.json();

    console.log("✅ Weather data berhasil diambil:", data);

    return {
      success: true,
      data: {
        city: data.name,
        country: data.sys.country,
        coordinates: {
          lat: data.coord.lat,
          lon: data.coord.lon,
        },
        weather: {
          main: data.weather[0].main,
          description: data.weather[0].description,
          icon: data.weather[0].icon,
        },
        temperature: {
          current: Math.round(data.main.temp),
          feelsLike: Math.round(data.main.feels_like),
          min: Math.round(data.main.temp_min),
          max: Math.round(data.main.temp_max),
        },
        details: {
          humidity: data.main.humidity,
          pressure: data.main.pressure,
          windSpeed: data.wind.speed,
          visibility: data.visibility
            ? (data.visibility / 1000).toFixed(1)
            : "N/A",
          clouds: data.clouds.all,
        },
        sun: {
          sunrise: data.sys.sunrise,
          sunset: data.sys.sunset,
          timezone: data.timezone,
        },
        timestamp: data.dt,
      },
    };
  } catch (error) {
    console.error("❌ Error fetching weather data:", error);
    console.error("❌ Error name:", error.name);
    console.error("❌ Error message:", error.message);

    if (error.message.includes("timeout")) {
      throw new Error("Koneksi timeout. Periksa koneksi internet Anda.");
    } else if (
      error.message.includes("Failed to fetch") ||
      error.name === "TypeError"
    ) {
      throw new Error(
        "Tidak dapat terhubung ke server. Periksa koneksi internet Anda.",
      );
    } else {
      throw error;
    }
  }
};

/* ==============================================
   UNSPLASH API - Photo Background (DISABLED)
   ============================================== */

export const getPhotoByQuery = async (query) => {
  // Return dummy data karena CORS issue
  console.log("📸 Unsplash API disabled (CORS issue)");
  console.log("🎨 Menggunakan gradient background default");

  return {
    success: false,
    data: null,
    message: "Unsplash API disabled untuk avoid CORS issue",
  };
};

/* ==============================================
   PARALLEL FETCH - Hanya Weather
   ============================================== */

export const fetchWeatherAndPhoto = async (cityName) => {
  try {
    console.log("🚀 Memulai fetch untuk:", cityName);
    const startTime = performance.now();

    // Hanya fetch weather, skip photo karena CORS
    const weatherResult = await getWeatherByCity(cityName);

    // Dummy photo result
    const photoResult = {
      success: false,
      data: null,
      message: "Photo disabled",
    };

    const endTime = performance.now();
    const duration = (endTime - startTime).toFixed(2);

    console.log(`⚡ Fetch selesai dalam ${duration}ms`);

    return {
      success: true,
      weather: weatherResult,
      photo: photoResult,
      fetchDuration: duration,
    };
  } catch (error) {
    console.error("❌ Error dalam fetch:", error);
    throw error;
  }
};

/* ==============================================
   ALTERNATIVE dengan CORS Proxy (untuk testing)
   ============================================== */

export const fetchWeatherAndPhotoWithProxy = async (cityName) => {
  try {
    console.log("🚀 Memulai parallel fetch dengan CORS proxy untuk:", cityName);
    const startTime = performance.now();

    // Weather API (biasanya tidak ada CORS issue)
    const weatherPromise = getWeatherByCity(cityName);

    // Unsplash dengan CORS proxy
    const photoPromise = (async () => {
      try {
        const query = `${cityName} landscape`;
        const unsplashUrl = `${API_CONFIG.UNSPLASH.BASE_URL}/search/photos?query=${query}&per_page=1&orientation=landscape`;
        const proxiedUrl = `${API_CONFIG.CORS_PROXY}${encodeURIComponent(unsplashUrl)}`;

        console.log("📸 Fetching photo via proxy:", proxiedUrl);

        const response = await fetchWithTimeout(proxiedUrl, {
          headers: {
            Authorization: `Client-ID ${API_CONFIG.UNSPLASH.KEY}`,
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        if (!data.results || data.results.length === 0) {
          return { success: false, data: null };
        }

        const photo = data.results[0];

        return {
          success: true,
          data: {
            url: photo.urls.regular,
            photographer: {
              name: photo.user.name,
              link: photo.user.links.html,
            },
          },
        };
      } catch (error) {
        console.warn("⚠️ Photo fetch failed:", error.message);
        return { success: false, data: null };
      }
    })();

    const [weatherResult, photoResult] = await Promise.all([
      weatherPromise,
      photoPromise,
    ]);

    const endTime = performance.now();
    const duration = (endTime - startTime).toFixed(2);

    console.log(`⚡ Parallel fetch selesai dalam ${duration}ms`);

    return {
      success: true,
      weather: weatherResult,
      photo: photoResult,
      fetchDuration: duration,
    };
  } catch (error) {
    console.error("❌ Error dalam parallel fetch:", error);
    throw error;
  }
};

/* ==============================================
   EXPORT CONFIG
   ============================================== */
export const getAPIConfig = () => {
  return {
    weather: {
      hasKey: API_CONFIG.WEATHER.KEY !== "YOUR_API_KEY",
      units: API_CONFIG.WEATHER.UNITS,
      lang: API_CONFIG.WEATHER.LANG,
    },
    unsplash: {
      enabled: API_CONFIG.UNSPLASH.ENABLED,
      hasKey: API_CONFIG.UNSPLASH.KEY !== "YOUR_API_KEY",
    },
    timeout: API_CONFIG.TIMEOUT,
    corsProxy: API_CONFIG.USE_CORS_PROXY,
  };
};
