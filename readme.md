Sistem Monitoring dan Pengendalian Pengisian Air Berbasis ESP32

Deskripsi Proyek

Proyek ini merupakan sistem monitoring dan pengendalian pengisian air pada tangki menggunakan ESP32. Sistem dirancang untuk memantau kondisi air dan mengendalikan pompa secara otomatis maupun manual melalui website.

Website berkomunikasi langsung dengan ESP32 menggunakan protokol HTTP melalui jaringan Wi-Fi lokal.

Tujuan Proyek

1. Memantau jarak permukaan air menggunakan sensor ultrasonik.
2. Mengendalikan pompa air secara otomatis.
3. Mengendalikan pompa secara manual melalui website.
4. Menampilkan informasi kondisi tangki secara langsung.
5. Memberikan alarm suara dan notifikasi ketika air mencapai batas penuh selama halaman website aktif.

Komponen Hardware

- ESP32
- Sensor ultrasonik HC-SR04
- Float switch (sensor pelampung)
- Relay 1 channel 5V
- Pompa air DC 5V
- Adaptor 5V 2A
- Breadboard
- Kabel jumper
- konektor

Teknologi yang Digunakan

Hardware

- ESP32 sebagai mikrokontroler.
- Arduino IDE untuk pemrograman ESP32.
- HC-SR04 untuk pengukuran jarak air.
- Relay untuk mengendalikan pompa.

Software

- HTML untuk struktur website.
- CSS untuk desain tampilan website.
- JavaScript untuk logika dan komunikasi data.
- Vite sebagai development server.
- HTTP untuk komunikasi antara website dan ESP32.
- Wi-Fi sebagai jaringan penghubung.

Catatan: Proyek ini menggunakan komunikasi HTTP secara langsung dan tidak menggunakan Laravel, MQTT, maupun Firebase pada konfigurasi saat ini.

Konfigurasi Pin ESP32

Komponen| Pin ESP32
HC-SR04 TRIG| GPIO 14
HC-SR04 ECHO| GPIO 27
Relay IN| GPIO 26
Float Switch| GPIO 25

Sensor HC-SR04 menggunakan pembagi tegangan pada pin ECHO untuk menyesuaikan tegangan sebelum masuk ke GPIO ESP32.

Cara Kerja Sistem

1. Sensor ultrasonik mengukur jarak permukaan air.
2. ESP32 memproses hasil pengukuran sensor.
3. ESP32 menentukan kondisi pompa berdasarkan mode yang dipilih.
4. Pada mode otomatis, pompa dikendalikan berdasarkan batas jarak air yang ditentukan.
5. Pada mode manual, pengguna dapat menghidupkan atau mematikan pompa melalui website.
6. Data dari ESP32 dikirim ke website menggunakan HTTP.
7. Website menampilkan informasi sensor dan status pompa.

Komunikasi Website dengan ESP32

ESP32 berfungsi sebagai server HTTP, sedangkan website berfungsi sebagai klien yang mengirimkan perintah dan meminta data.

Contoh alamat ESP32:

"http://10.160.52.127"

Endpoint yang Digunakan

1. Mengambil data sensor

"http://10.160.52.127/data"

Digunakan untuk mengambil informasi seperti:

- Jarak permukaan air.
- Status sensor.
- Status relay dan pompa.
- Kondisi tangki.
- Mode pengoperasian.

2. Mengendalikan pompa

"http://10.160.52.127/control?mode=manual&pompa=0"

Digunakan untuk mengatur mode manual dan mematikan pompa.

Perintah lainnya:

- "mode=manual&pompa=1" untuk menyalakan pompa secara manual.
- "mode=manual&pompa=0" untuk mematikan pompa secara manual.
- "mode=otomatis" untuk mengaktifkan mode otomatis.

Cara Menjalankan Website

1. Persiapan

Pastikan perangkat sudah memiliki:

- Node.js dan npm.
- Visual Studio Code.
- Arduino IDE.
- ESP32 yang sudah diprogram dan terhubung ke Wi-Fi.

2. Menjalankan ESP32

1. Buka program ESP32 melalui Arduino IDE.
2. Masukkan nama dan password Wi-Fi pada konfigurasi program.
3. Upload program ke ESP32.
4. Buka Serial Monitor untuk melihat alamat IP ESP32.
5. Pastikan ESP32 berhasil terhubung ke jaringan Wi-Fi.

3. Menyesuaikan Alamat ESP32

Buka file "src/main.js", kemudian sesuaikan alamat ESP32 pada konfigurasi:

"const ESP32_URL = "http://10.160.52.127";"

Ganti alamat tersebut apabila IP ESP32 berubah.

4. Menjalankan Website

Buka terminal pada folder proyek, kemudian jalankan:

npm install
npm run dev

Setelah berhasil, buka alamat website yang ditampilkan oleh Vite, biasanya:

"http://localhost:5173"

Persyaratan Koneksi

- ESP32 dan laptop harus terhubung ke jaringan Wi-Fi yang sama.
- ESP32 harus dalam kondisi aktif.
- Alamat IP ESP32 pada website harus sesuai.
- Website harus dijalankan melalui development server Vite.

Fitur Website

- Monitoring jarak permukaan air.
- Menampilkan kondisi sensor.
- Menampilkan status pompa.
- Mode otomatis.
- Mode manual.
- Tombol kontrol pompa.
- Alarm suara ketika tangki penuh.
- Notifikasi browser ketika kondisi tangki penuh.

Catatan Penggunaan

1. Alarm suara dan notifikasi browser bekerja ketika halaman website sedang aktif.
2. Jika browser atau halaman website ditutup, alarm berbasis browser tidak berjalan.
3. Sistem menggunakan jaringan Wi-Fi lokal sehingga website tidak otomatis dapat diakses dari luar jaringan tersebut.
4. Pompa menggunakan sumber daya adaptor tersendiri dan dikendalikan melalui relay.
5. Pastikan sambungan listrik, relay, dan pompa sudah benar sebelum melakukan pengujian dengan air.

Pengembang

Proyek ini dibuat sebagai pengembangan sistem monitoring dan pengendalian pengisian air menggunakan ESP32 dan website.