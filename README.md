# FlexEase

FlexEase adalah sebuah extension gratis dan *open source* untuk Adobe After Effects & Adobe Premiere Pro yang memudahkanmu mengatur kurva animasi (easing) layaknya profesional. Dibuat dengan antarmuka yang modern, dinamis, dan sangat interaktif.

Tidak ada lagi pergerakan animasi yang kaku! Dengan FlexEase, kamu bisa mengaplikasikan transisi *Bezier*, *Elastic*, *Bounce*, hingga *Step* dalam hitungan klik. 

## 🚀 Fitur Utama
* **Visual Easing Editor**: Manipulasi kurva kecepatan langsung secara visual tanpa perlu menebak-nebak angka.
* **Smart Bake (AE)**: Membuat keyframe interpolasi kompleks dengan mulus.
* **Premiere Pro Support**: Kompatibel dengan klip dan efek di Adobe Premiere Pro (menggunakan fallback Bezier interpolation).
* **100% Offline & Gratis**: Tidak membutuhkan lisensi server atau koneksi internet.

---

## 🛠 Instalasi

Ada dua cara untuk menginstal FlexEase, tergantung dari format rilis yang kamu gunakan.

### Cara 1: Menggunakan ZXP Installer (Rekomendasi)
Jika kamu mendownload file berekstensi `.zxp` dari halaman *Releases*:
1. Download dan instal [Anastasiy's Extension Manager](https://install.anastasiy.com/) atau [ZXPInstaller](https://zxpinstaller.com/).
2. Buka aplikasinya, lalu *drag & drop* file `FlexEase.zxp` ke dalamnya.
3. Restart After Effects / Premiere Pro.

### Cara 2: Instalasi Manual (Untuk Developer / Source Code)
Jika kamu mengunduh *source code* (folder) secara langsung:
1. Pindahkan folder `FlexEase` ke dalam direktori ekstensi Adobe CEP:
   - **Windows:** `C:\Program Files (x86)\Common Files\Adobe\CEP\extensions\`
   - **Mac:** `/Library/Application Support/Adobe/CEP/extensions/`
2. **Aktifkan Player Debug Mode** agar Adobe mengizinkan ekstensi yang belum di-_sign_ berjalan:
   - **Windows:** Buka `regedit` > Cari `HKEY_CURRENT_USER\Software\Adobe\CSXS.11` (sesuaikan angka dengan versi AE). Buat key string baru bernama `PlayerDebugMode` dan beri nilai `1`.
   - **Mac:** Buka terminal dan jalankan perintah: `defaults write com.adobe.CSXS.11 PlayerDebugMode 1`
3. Restart aplikasi After Effects / Premiere Pro.

---

## 💡 Cara Penggunaan

1. Buka Adobe After Effects atau Premiere Pro.
2. Pergi ke menu navigasi di atas, pilih **Window** > **Extensions** > **FlexEase**.
3. Seleksi *layer* dan klik *stopwatch* untuk membuat setidaknya 2 keyframe (misalnya di posisi atau rotasi).
4. **Blok/Seleksi** keyframe yang ingin kamu edit di panel Timeline.
5. Di panel FlexEase, sesuaikan kurva grafik sesuai keinginan (drag handle untuk *Bezier*, atau gunakan preset yang tersedia).
6. Perubahan akan langsung diaplikasikan ke dalam keyframe yang kamu seleksi.

---

## 💻 Tech Stack
Project ini dibangun dengan arsitektur hybrid Adobe CEP:
- **Frontend Panel:** Svelte + Vite (HTML/CSS/JS)
- **Backend Scripting:** ExtendScript (Adobe JSX API)

---

## 🤝 Kontribusi
Project ini bersifat *open source*! Silakan fork repository ini, buat *branch* baru, lalu kirimkan *Pull Request* jika kamu memiliki ide fitur baru atau perbaikan *bug*.
