# Sistem Monitoring Lingkungan Ruang Server IoT (ReactJS + Python FastAPI)

Aplikasi dashboard IoT sederhana untuk memantau parameter lingkungan ruang server (suhu, kelembaban relatif, deteksi asap, dan status pintu) menggunakan **Python (FastAPI)** sebagai backend REST API dan **ReactJS (Vite)** sebagai antarmuka pemantauan real-time.

## Struktur Folder Project

```text
iot-server-monitoring/
├── backend/
│   ├── main.py              # Server REST API FastAPI & logika deteksi ambang batas
│   └── requirements.txt     # Daftar dependensi Python
├── frontend/
│   ├── index.html
│   ├── package.json         # Konfigurasi & dependensi ReactJS (Vite)
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx          # Komponen utama dashboard & simulasi sensor
│       └── main.jsx
└── README.md                # Panduan instalasi dan penggunaan
```

## Prasyarat Sistem

Sebelum memulai instalasi, pastikan perangkat Anda sudah terpasang:
1. **Python 3.9+** (`python --version`)
2. **Node.js 18+ & npm** (`node -v` dan `npm -v`)

---

## Langkah 1: Instalasi & Menjalankan Backend (Python)

1. Buka terminal/Command Prompt dan masuk ke direktori `backend`:
   ```bash
   cd iot-server-monitoring/backend
   ```

2. Buat virtual environment (opsional, disarankan) dan aktifkan:
   * **Windows (CMD/PowerShell):**
     ```bash
     python -m venv venv
     venv\Scripts\activate
     ```
   * **macOS / Linux:**
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```

3. Install paket dependensi yang dibutuhkan:
   ```bash
   pip install -r requirements.txt
   ```

4. Jalankan server FastAPI:
   ```bash
   uvicorn main:app --reload --port 8000
   ```
   Backend akan berjalan di `http://localhost:8000`. Anda dapat mengecek dokumentasi API interaktif di `http://localhost:8000/docs`.

---

## Langkah 2: Instalasi & Menjalankan Frontend (ReactJS)

1. Buka **terminal baru** (biarkan terminal backend tetap berjalan), lalu masuk ke direktori `frontend`:
   ```bash
   cd iot-server-monitoring/frontend
   ```

2. Install seluruh dependensi Node.js:
   ```bash
   npm install
   ```

3. Jalankan server pengembangan React (Vite):
   ```bash
   npm run dev
   ```

4. Buka browser dan akses URL yang muncul di terminal (biasanya `http://localhost:5173`).

---

## Cara Pengujian & Integrasi Perangkat Keras (ESP32)

* **Melalui Dashboard Web:** Gunakan panel **Simulasi Pengiriman Data Sensor** pada halaman web untuk menguji perubahan status **NORMAL** ke **ALERT / DARURAT** (misalnya memasukkan suhu `> 27.0` atau kelembaban `> 65.0`).
* **Melalui Mikrokontroler (ESP32) / cURL:** Kirim HTTP `POST` ke `http://<IP_KOMPUTER_ANDA>:8000/api/telemetry` dengan format JSON berikut:
  ```json
  {
    "temperature": 28.5,
    "humidity": 68.0,
    "smoke_detected": false,
    "door_open": true
  }
  ```
  *(Catatan: Jalankan backend dengan `--host 0.0.0.0` agar dapat diakses dari perangkat ESP32 dalam satu jaringan Wi-Fi yang sama: `uvicorn main:app --reload --host 0.0.0.0 --port 8000`)*
