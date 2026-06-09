# VanguardSense: Home Monitoring, Fall Detector, and SOS 🚨

VanguardSense adalah proyek Tugas Besar (Tubes) IoT yang berfokus pada keselamatan personal (khususnya lansia atau pekerja berisiko tinggi). 

Semua data dikirimkan langsung dari ESP32 menuju **Supabase Cloud Database** secara *real-time* (Wireless & Laptopless). Dashboard web ini dibangun dengan **Next.js** untuk memonitor keadaan secara terpusat. Jika terjadi keadaan darurat, seluruh layar web akan menyala merah secara otomatis.

---

## 🎯 Fitur Utama

- **Real-Time Temperature, Humidity, Gas Level, and Motion Monitoring:** Memonitoring kelayakan kondisi tempat tinggal dan ada atau tidaknya aktivitas di dalam rumah.
- **Real-Time Fall Detection:** Mendeteksi perubahan G-Force drastis menggunakan sensor Accelerometer MPU6050.
- **Tombol S.O.S:** Fitur panik (klik 3x) yang bisa ditekan oleh pengguna saat membutuhkan pertolongan.
- **Laptopless & Wireless:** ESP32 menembakkan data langsung ke Cloud (Supabase REST API) via koneksi WiFi/Hotspot. Tidak butuh koneksi kabel USB ke laptop.
- **Global Emergency Overlay:** Layar web (di menu manapun) akan dibajak dengan warna merah menyala dan suara visual saat darurat terjadi.
- **History Tracking:** Semua riwayat kejadian terekam rapi di database dan dapat diakses di menu `Safety` pada Dashboard.

## 🛠️ Teknologi yang Digunakan

1. **Hardware:**
   - ESP32 Development Board
   - Sensor MPU6050 (Accelerometer & Gyroscope)
   - Sensor DHT22
   - Sensor MQ-2
   - Sensor Pir
   - Push Button & Buzzer
2. **Software/Cloud:**
   - C++ (Arduino IDE) untuk memprogram logika ESP32
   - Next.js (React) & TailwindCSS untuk Web Dashboard
   - Supabase (PostgreSQL) untuk Database & Real-Time API
