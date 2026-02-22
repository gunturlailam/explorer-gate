/* ============================================
   api.js - API Module
   Menangani semua fetch request ke external APIs
   dengan Async/Await dan Error Handling
   ============================================ */

// ===== API CONFIGURATION =====
const API_CONFIG = {
    // OpenWeatherMap API (Ganti dengan API Key Anda)
    WEATHER: {
        KEY: 'a1a8b8769f0079b91e0b0aacab5800b4',
        BASE_URL: 'https://api.openweathermap.org/data/2.5',
        UNITS: 'metric', // Celcius
        LANG: 'id' // Bahasa Indonesia
    },

    // Unsplash API (Ganti dengan API Key Anda)
    UNSPLASH: {
        KEY: 'lcRjBf_u3hoLWI2QMMd8dZHfmgQRib7A5FZswe-5NKk',
        BASE_URL: 'https://api.unsplash.com',
        PER_PAGE: 1
    },

    // Timeout untuk request (dalam miliseconds)
    TIMEOUT: 10000
}

/* ==============================================
   HELPER: Fetch dengan Timeout
   Mencegah request yang terlalu lama menunggu
   ============================================== */
/**
  * Wrapper untuk fetch dengan timeout protection
  * @param {string} url - URL endpoint
  * @param {object} options - Fetch options
  * @param {number} timeout - Timeout dalam ms
  * @returns {promise<Response>}
**/
const fetchWithTimeout = async (url, options = {}, timeout = API_CONFIG.TIMEOUT) => {
    // Membuat Promise untuk Timeout
    const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => {
            reject(new Error('Request timeout - Server tidak merespons'))
        }, timeout)
    })

    // Race antara fetch dan timeout
    // Yang pertama selesai akan menang
    const fetchPromise = fetch(url, options)

    return Promise.race([fetchPromise, timeoutPromise])
}

/* ==============================================
   WEATHER API - OpenWeatherMap
   ============================================== */

/**
 * Mengambil data cuaca berdasarkan nama kota
 * @param {string} cityName - Nama kota yang dicari
 * @returns {Promise<object>} Wheater data object
 * @throws {Error} Jika terjadi error pada API call
 */
export const getWeatherByCity = async (cityName) => {
    try {
        // Validasi input
        if (!cityName || cityName.trim() === '') {
            throw new Error('Nama kota tidak boleh kosong')
        }

        // Konstruksi URL dengan query parameters
        const url = new URL(`${API_CONFIG.WEATHER.BASE_URL}/weather`)
        url.searchParams.append('q', cityName)
        url.searchParams.append('appid', API_CONFIG.WEATHER.KEY)
        url.searchParams.append('units', API_CONFIG.WEATHER.UNITS)
        url.searchParams.append('lang', API_CONFIG.WEATHER.LANG)

        console.log('🌤️ Fetching weather data untuk:', cityName)

        // Fetch dengan timeout protection
        const response = await fetchWithTimeout(url.toString())

        // Cek HTTP status
        if (!response.ok) {
            // Handle different error codes
            if (response.status === 404) {
                throw new Error(`Kota "${cityName}" tidak ditemukan`)
            } else if (response.status === 401) {
                throw new Error('API Key tidak valid. Silahkan cek konfigurasi API.')
            } else if (response.status === 429) {
                throw new Error("Terlalu banyak request. Coba lagi nanti.")
            } else {
                throw new Error(`Error ${response.status}: ${response.statusText}`)
            }
        }

        // Parse JSON response
        const data = await response.json()

        console.log('✅ Weather data berhasil diambil:', data)

        // Return normalized data
        return {
            success: true,
            data: {
                city: data.name,
                country: data.sys.country,
                coordinates: {
                    lat: data.coord.lat,
                    lon: data.coord.lon
                },
                weather: {
                    main: data.weather[0].main,
                    description: data.weather[0].description,
                    icon: data.weather[0].icon
                },
                temperature: {
                    current: Math.round(data.main.temp),
                    feelsLike: Math.round(data.main.feels_like),
                    min: Math.round(data.main.temp_min),
                    max: Math.round(data.main.temp_max) 
                },
                details: {
                    humidity: data.main.humidity,
                    pressure: data.main.pressure,
                    windSpeed: data.wind.speed,
                    visibility: data.visibility ? (data.visibility / 1000).toFixed(1) : 'N/A',
                    clouds: data.clouds.all
                },
                sun: {
                    sunrise: data.sys.sunrise,
                    sunset: data.sys.sunset,
                    timezone: data.timezone
                },
                timestamp: data.dt
            }
        }

    } catch (error) {
        console.error('❌ Error fetching weather data:', error)

        // Lempar error dengan pesan yang lebih informatif
        throw new Error(error.message || 'Gagal mengambil data cuaca. Periksa koneksi internet Anda.')
    }
}

/* ==============================================
   UNSPLASH API - Photo Background
   ============================================== */

/**
 * Mengambil foto background dari Unsplash berdasarkan query
 * @param {string} query - Search query (biasanya nama kota)
 * @returns {Promise<object>} Photo data object
 * @throws {Error} Jika terjadi error pada API call
 */
export const getPhotoByQuery = async (query) => {
    try {
        // Validasi Input
        if (!query || query.trim() === '') {
            throw new Error('Query tidak boleh kosong')
        }

        // Konstruksi URL dengan query parameters
        const url = new URL(`${API_CONFIG.UNSPLASH.BASE_URL}/search/photos`)
        url.searchParams.append('query', query)
        url.searchParams.append('per_page', API_CONFIG.UNSPLASH.PER_PAGE)
        url.searchParams.append('orientation', 'landscape')

        console.log('📸 Fetching photo dari Unsplash untuk:', query)

        // Fetch dengan authorization header
        const response = await fetchWithTimeout(url.toString(), {
            headers: {
                'Authorization': `Client-ID ${API_CONFIG.UNSPLASH.KEY}`
            }
        })

        // Cek HTTP Status
        if (!response.ok) {
            if (response.status === 401) {
                throw new Error('Unsplash API Key tidak valid')
            } else if (response.status === 403) {
                throw new Error('Rate limit Unsplash API tercapai')
            } else {
                throw new Error(`Error ${response.status}: ${response.statusText}`)
            }
        }

        // Parse JSON response
        const data = await response.json()

        // Cek jika tidak ada hasil
        if (!data.results || data.results.length === 0) {
            console.warn('⚠️ Tidak ada foto ditemukan untuk query:', query)
            return {
                success: false,
                data: null,
                message: 'Foto tidak ditemukan'
            }
        }

        console.log('✅ Photo berhasil diambil dari Unsplash')

        // Ambil foto pertama dari hasil
        const photo = data.results[0]

        return {
            success: true,
            data: {
                url: photo.urls.regular, // URL gambar
                urlFull: photo.urls.full,
                urlSmall: photo.urls.small,
                photographer: {
                    name: photo.user.name,
                    username: photo.user.username,
                    link: photo.user.links.html
                },
                description: photo.alt_description || photo.description || 'Beautiful scenery',
                downloadLocation: photo.links.download_location
            }
        }

    } catch (error) {
        console.error('❌ Error fetching photo:', error)

        // Return false tapi tidak throw error
        // Karena photo adalah fitur opsional
        return {
            success: false,
            data: null,
            message: error.message || 'Gagal mengambil foto background'
        }
    }
}

/* ==============================================
   PARALLEL FETCH - Promise.all()
   Fetch Weather & Photo secara paralel
   untuk optimasi performa
   ============================================== */

/**
 * Mengambil Weather Data dan Photo secara paralel
 * Menggunakan Promise.all() untuk efisiensi
 * 
 * KONSEP ASYNC PARALEL:
 * - Kedua request berjalan bersamaan (concurrent)
 * - Event Loop menangani kedua Promise secara non-blocking
 * - Total waktu = waktu request terlama (bukan jumlah keduanya)
 * 
 * @param {string} cityName - Nama kota
 * @returns {Promise<object>} Combined data object
 */
export const fetchWeatherAndPhoto = async (cityName) => {
    try {
        console.log('🚀 Memulai parallel fetch untuk:', cityName)
        const startTime = performance.now()

        // PROMISE.ALL: Execute both requests in parallel
        // Jika salah satu gagal, semuanya akan di-reject
        const [weatherResult, photoResult] = await Promise.all([
            getWeatherByCity(cityName),
            getPhotoByQuery(`${cityName} landscape`)
        ])

        const endTime = performance.now()
        const duration = (endTime - startTime).toFixed(2)

        console.log(`⚡ Parallel fetch selesai dalam ${duration}ms`)

        return {
            success: true,
            weather: weatherResult,
            photo: photoResult,
            fetchDuration: duration
        }

    } catch (error) {
        console.error('❌ Error dalam parallel fetch:', error)

        // Jika weather gagal, lempar error
        // Jika hanya photo yang gagal, itu OK (handled di getPhotoByQuery)
        throw new Error(error.message || 'Gagal mengambil data')
    }
}

/* ==============================================
   ALTERNATIVE: Promise.allSettled()
   Lebih robust - tidak fail jika salah satu error
   ============================================== */

/**
 * Fetch dengan Promise.allSettled
 * Tidak akan throw error jika salah satu request gagal
 * @param {string} cityName - Nama Kota
 * @returns {Promise<object>}
 */
export const fetchWeatherAndPhotoSafe = async (cityName) => {
    try {
        console.log('🚀 Memulai parallel fetch (safe mode) untuk:', cityName)

        // Promise.allSettled() menunggu semua Promise selesai
        // Baik yang fullfilled maupun rejected
        const results = await Promise.allSettled([
            getWeatherByCity(cityName),
            getPhotoByQuery(`${cityName} landscape`)
        ])

        // Ekstrak hasil
        const weatherResult = results[0]
        const photoResult = results[1]

        // Cek status weather (wajib berhasil)
        if (weatherResult.status === 'rejected') {
            throw new Error(weatherResult.reason.message || 'Gagal mengambil data cuaca')
        }

        // Photo boleh gagal (opsional)
        const photoData = photoResult.status === 'fulfilled'
            ? photoResult.value
            : { success: false, data: null}

        return {
            success: true,
            weather: weatherResult.value,
            photo: photoData
        }

    } catch (error) {
        console.error('❌ Error dalam safe parallel fetch:', error)
        throw error        
    }
}

/* ==============================================
   EXPORT API CONFIG (untuk debugging)
   ============================================== */
export const getAPIConfig = () => {
    return {
        weather: {
            hasKey: API_CONFIG.WEATHER.KEY !== 'a1a8b8769f0079b91e0b0aacab5800b4',
            units: API_CONFIG.WEATHER.UNITS,
            lang: API_CONFIG.WEATHER.LANG
        },
        unsplash: {
            hasKey: API_CONFIG.UNSPLASH.KEY !== 'lcRjBf_u3hoLWI2QMMd8dZHfmgQRib7A5FZswe-5NKk'
        },
        timeout: API_CONFIG.TIMEOUT
    }
}