# 🌍 ExplorerGate - Smart Travel Dashboard

Dashboard cuaca interaktif yang dibangun dengan **Vanilla JavaScript** dan **Async/Await Programming**. Aplikasi ini menampilkan informasi cuaca real-time untuk destinasi perjalanan Anda.

## ✨ Fitur

- 🔍 Pencarian kota di seluruh dunia
- 🌤️ Data cuaca lengkap (suhu, kelembaban, kecepatan angin, tekanan udara, dll)
- 📜 Search history (5 pencarian terakhir)
- 💾 Caching data cuaca (10 menit)
- ⚡ Parallel fetching untuk performa optimal
- 🎨 Loading skeleton animation
- 📱 Responsive design

## 🛠️ Teknologi

- HTML5, CSS3, Vanilla JavaScript (ES6+)
- Async/Await & Fetch API
- LocalStorage API
- ES6 Modules
- OpenWeatherMap API

## 🚀 Cara Menggunakan

### 1. Clone Repository

```bash
git clone <repository-url>
cd explorergate
```

### 2. Setup API Key

Edit file `js/api.js` dan ganti dengan API key Anda:

```javascript
const API_CONFIG = {
  WEATHER: {
    KEY: "YOUR_OPENWEATHERMAP_API_KEY",
    // ...
  },
};
```

Dapatkan API key gratis di: https://openweathermap.org/api

### 3. Jalankan Aplikasi

**PENTING:** Gunakan HTTP server (bukan double-click file HTML)

```bash
# Python
python -m http.server 8000

# Node.js
npx http-server

# PHP
php -S localhost:8000
```

Buka di browser: `http://localhost:8000`

### 4. Gunakan Incognito Mode (Recommended)

Untuk menghindari interference dari browser extensions:

- Chrome/Edge: `Ctrl + Shift + N`
- Firefox: `Ctrl + Shift + P`

## 📁 Struktur Proyek

```
explorergate/
├── index.html          # HTML utama
├── css/
│   └── style.css       # Styling
├── js/
│   ├── app.js          # Main controller
│   ├── api.js          # API module
│   ├── storage.js      # LocalStorage module
│   └── ui.js           # UI module
└── README.md           # Dokumentasi
```

## 🎯 Arsitektur Modular

### app.js - Main Controller

- Entry point aplikasi
- Orchestrate semua module
- Handle search logic
- Manage application state

### api.js - API Module

- Fetch data dari OpenWeatherMap
- Parallel fetching dengan `Promise.all()`
- Error handling & timeout protection
- CORS-safe implementation

### storage.js - Storage Module

- Manage search history
- Cache weather data
- LocalStorage operations
- Data persistence

### ui.js - UI Module

- DOM manipulation dengan lazy loading
- Render weather data
- Loading states & error messages
- Event listeners

## 💡 Fitur Teknis

### Async/Await Programming

```javascript
const result = await API.fetchWeatherAndPhoto(cityName);
```

### Caching Strategy

```javascript
const cachedData = Storage.getCachedWeatherData(cityName);
if (cachedData) {
  renderData(cachedData);
  return;
}
```

### Lazy DOM Loading

```javascript
const $ = (id) => document.getElementById(id);
const tempEl = $("temperature");
if (tempEl) tempEl.textContent = "25°C";
```

## 📊 Data yang Ditampilkan

- 🌡️ Suhu (saat ini, min, max, feels like)
- 🌤️ Kondisi cuaca & deskripsi
- 💨 Kecepatan angin
- 💧 Kelembaban udara
- 🔽 Tekanan udara
- 👁️ Jarak pandang
- 🌅 Waktu sunrise & sunset
- 📍 Lokasi (kota & negara)

## 🔧 Troubleshooting

### Error: "Failed to fetch"

**Penyebab:** File dibuka dengan `file://` protocol atau CORS issue

**Solusi:**

1. Gunakan HTTP server (lihat langkah 3)
2. Gunakan Incognito mode
3. Disable browser extensions

### Error: "Cannot set properties of null"

**Penyebab:** DOM belum ready

**Solusi:**

1. Hard reload: `Ctrl + Shift + R`
2. Clear browser cache
3. Pastikan menggunakan HTTP server

### Error: "401 Unauthorized"

**Penyebab:** API key tidak valid

**Solusi:**

1. Daftar API key baru di OpenWeatherMap
2. Ganti API key di `js/api.js`

## 🐛 Debugging

Aplikasi menyediakan debug object di console:

```javascript
// Akses di browser console
window.ExplorerGate.state; // Application state
window.ExplorerGate.search("Jakarta"); // Manual search
window.ExplorerGate.storage; // Storage methods
window.ExplorerGate.api; // API methods
```

## 📝 Best Practices

1. **Separation of Concerns** - Setiap module punya tanggung jawab spesifik
2. **Error Handling** - Comprehensive try-catch blocks
3. **User Feedback** - Loading states & error messages
4. **Performance** - Caching & parallel fetching
5. **Code Quality** - Clean, readable, well-documented code

## 🚧 Pengembangan Lebih Lanjut

Ide untuk fitur tambahan:

- [ ] Forecast 5 hari ke depan
- [ ] Geolocation detection
- [ ] Multiple city comparison
- [ ] Dark/Light theme toggle
- [ ] Weather charts & graphs
- [ ] Favorite cities

## 📄 License

MIT License - Bebas digunakan untuk pembelajaran dan pengembangan.

## 👨‍💻 Tips Development

### Selalu Gunakan Incognito Mode

- Tidak ada interference dari extensions
- Clean environment untuk testing
- Debugging lebih mudah

### Gunakan Console untuk Debugging

- Lihat semua log messages
- Check error messages
- Monitor API calls

### Hard Reload Setelah Update

- `Ctrl + Shift + R` untuk clear cache
- Pastikan perubahan ter-load

---

**Happy Coding! 🚀**

Dibuat dengan ❤️ untuk pembelajaran JavaScript Async Programming
