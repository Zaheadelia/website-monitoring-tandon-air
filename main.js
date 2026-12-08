import "./style.css";

const app = document.querySelector("#app");
const ESP32_URL = "http://10.160.52.127";

app.innerHTML = `
  <div class="dashboard">
    <header class="header">
      <div>
        <h1>💧 Monitoring Tangki Air</h1>
        <p>Dashboard pemantauan dan kontrol pompa</p>
      </div>
      <span id="koneksi" class="connection">Menghubungkan...</span>
    </header>

    <h2 class="section-title">Monitoring Sensor</h2>

    <div class="grid">
      <div class="card blue">
        <p>📏 Jarak Permukaan Air</p>
        <h2 id="jarak">-- cm</h2>
      </div>

      <div class="card green">
        <p>🌊 Status Air</p>
        <h2 id="status">Menunggu...</h2>
      </div>

      <div class="card orange">
        <p>⚙️ Status Pompa</p>
        <h2 id="pompa">--</h2>
      </div>

      <div class="card purple">
        <p>🔘 Status Pelampung</p>
        <h2 id="pelampung">--</h2>
      </div>
    </div>

    <section class="control">
      <h2>🎛️ Kontrol Pompa</h2>
      <p id="modeText">Mode: membaca pengaturan...</p>

      <div class="button-row">
        <button id="modeAuto" class="btn btn-blue">
          Mode Otomatis
        </button>
        <button id="modeManual" class="btn btn-dark">
          Mode Manual
        </button>
      </div>

      <div class="button-row pump-buttons">
        <button id="pumpOn" class="btn btn-green">
          NYALAKAN POMPA
        </button>
        <button id="pumpOff" class="btn btn-red">
          MATIKAN POMPA
        </button>
      </div>

      <p id="pesanKontrol" class="message">
        Menunggu perintah...
      </p>
    </section>

    <section class="control">
      <h2>🔔 Alarm Tangki Air</h2>
      <p id="statusAlarm">Alarm belum diaktifkan.</p>

      <div class="button-row">
        <button id="aktifkanAlarm" class="btn btn-blue">
          AKTIFKAN ALARM
        </button>

        <button id="senyapkanAlarm" class="btn btn-red">
          SENYAPKAN SUARA
        </button>
      </div>

      <p id="pesanAlarm" class="message">
        Alarm berbunyi jika air mencapai batas penuh.
      </p>
    </section>

    <footer>
      Sistem Monitoring Tangki Air ESP32
    </footer>
  </div>
`;

const el = (id) => document.getElementById(id);

let dataTerakhir = null;
let sedangMengirim = false;

// Variabel alarm
let audioContext = null;
let intervalAlarm = null;
let alarmDiaktifkan = false;
let suaraDisenyapkan = false;
let statusPenuhSebelumnya = null;

// Membunyikan satu beep
function bunyikanBeep() {
  if (!audioContext || audioContext.state !== "running") return;

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = 1000;

  gain.gain.setValueAtTime(0.25, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    audioContext.currentTime + 0.3
  );

  oscillator.connect(gain);
  gain.connect(audioContext.destination);

  oscillator.start();
  oscillator.stop(audioContext.currentTime + 0.3);
}

// Memulai alarm berulang
function mulaiAlarm() {
  if (!alarmDiaktifkan || suaraDisenyapkan) return;
  if (intervalAlarm) return;

  el("statusAlarm").textContent = "🚨 ALARM AKTIF - AIR PENUH!";
  el("pesanAlarm").textContent = "Segera periksa tangki air!";

  bunyikanBeep();

  intervalAlarm = setInterval(() => {
    bunyikanBeep();
  }, 1000);
}

// Menghentikan suara
function berhentiAlarm() {
  if (intervalAlarm) {
    clearInterval(intervalAlarm);
    intervalAlarm = null;
  }

  if (dataTerakhir?.penuh) {
    el("statusAlarm").textContent =
      "Air penuh. Suara alarm disenyapkan.";
  } else {
    el("statusAlarm").textContent =
      alarmDiaktifkan ? "Alarm aktif dan siaga." : "Alarm belum diaktifkan.";
  }
}

// Notifikasi browser
function kirimNotifikasi() {
  if (!("Notification" in window)) return;

  if (Notification.permission === "granted") {
    new Notification("🚨 PERINGATAN TANGKI AIR", {
      body: "Air sudah mencapai batas penuh. Segera periksa tangki!",
      tag: "tangki-air-penuh"
    });
  }
}

// Tombol aktivasi alarm dan izin notifikasi
el("aktifkanAlarm").addEventListener("click", async () => {
  try {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) {
      throw new Error("Browser tidak mendukung audio.");
    }

    if (!audioContext) {
      audioContext = new AudioContextClass();
    }

    await audioContext.resume();

    if ("Notification" in window) {
      if (Notification.permission === "default") {
        await Notification.requestPermission();
      }
    }

    alarmDiaktifkan = true;
    suaraDisenyapkan = false;

    el("statusAlarm").textContent = "Alarm aktif dan siaga.";
    el("pesanAlarm").textContent =
      Notification.permission === "granted"
        ? "Suara dan notifikasi sudah diaktifkan."
        : "Suara aktif. Izin notifikasi belum diberikan.";

    // Tes suara singkat
    bunyikanBeep();

    if (dataTerakhir?.penuh) {
      mulaiAlarm();
    }
  } catch (error) {
    el("pesanAlarm").textContent =
      "Gagal mengaktifkan alarm: " + error.message;
  }
});

// Tombol senyapkan suara
el("senyapkanAlarm").addEventListener("click", () => {
  suaraDisenyapkan = true;
  berhentiAlarm();
  el("pesanAlarm").textContent =
    "Suara alarm disenyapkan. Notifikasi tetap dapat muncul.";
});

// Memeriksa kondisi alarm
function periksaAlarm(data) {
  const penuh = data.valid && data.penuh;

  if (penuh) {
    // Notifikasi hanya sekali ketika berubah menjadi penuh
    if (statusPenuhSebelumnya !== true) {
      kirimNotifikasi();
      suaraDisenyapkan = false;
    }

    if (alarmDiaktifkan && !suaraDisenyapkan) {
      mulaiAlarm();
    } else {
      el("statusAlarm").textContent =
        "🚨 AIR PENUH - Aktifkan alarm suara!";
    }
  } else {
    berhentiAlarm();
    suaraDisenyapkan = false;

    el("statusAlarm").textContent =
      alarmDiaktifkan ? "Alarm aktif dan siaga." : "Alarm belum diaktifkan.";
  }

  statusPenuhSebelumnya = penuh;
}

// Mengirim perintah ke ESP32
async function kirimPerintah(perintah) {
  if (sedangMengirim) return;

  sedangMengirim = true;
  tampilkanPesan("Mengirim perintah...");

  try {
    const response = await fetch(
      `${ESP32_URL}/control?${perintah}`,
      { cache: "no-store" }
    );

    if (!response.ok) {
      throw new Error("ESP32 tidak merespons");
    }

    const hasil = await response.json();

    if (perintah.includes("pompa=1") && !hasil.pompa) {
      tampilkanPesan(
        "Pompa tidak bisa ON. Periksa sensor dan batas air."
      );
    } else {
      tampilkanPesan("Perintah berhasil dikirim.");
    }

    await bacaData();
  } catch (error) {
    tampilkanPesan("Gagal: " + error.message);
  } finally {
    sedangMengirim = false;
  }
}

function tampilkanPesan(pesan) {
  el("pesanKontrol").textContent = pesan;
}

// Membaca data ESP32
async function bacaData() {
  try {
    const response = await fetch(
      `${ESP32_URL}/data`,
      { cache: "no-store" }
    );

    if (!response.ok) {
      throw new Error("Gagal membaca data");
    }

    const data = await response.json();
    dataTerakhir = data;

    el("koneksi").textContent = "● ESP32 Terhubung";

    if (data.valid) {
      el("jarak").textContent =
        Number(data.jarak).toFixed(1) + " cm";

      el("status").textContent =
        data.penuh ? "PENUH" : "Belum penuh";
    } else {
      el("jarak").textContent = "Sensor gagal";
      el("status").textContent = "Periksa sensor";
    }

    el("pompa").textContent =
      data.pompa ? "MENYALA" : "MATI";

    el("pelampung").textContent =
      data.pelampung ? "PENUH" : "BELUM PENUH";

    const mode = data.mode || "otomatis";

    el("modeText").textContent =
      "Mode: " + mode.toUpperCase();

    el("modeAuto").classList.toggle(
      "active", mode === "otomatis"
    );

    el("modeManual").classList.toggle(
      "active", mode === "manual"
    );

    el("pumpOn").disabled =
      mode !== "manual" ||
      !data.valid ||
      data.penuh ||
      sedangMengirim;

    el("pumpOff").disabled =
      mode !== "manual" ||
      sedangMengirim;

    // Periksa alarm setiap menerima data
    periksaAlarm(data);

  } catch (error) {
    dataTerakhir = null;

    el("koneksi").textContent = "● ESP32 Tidak Terhubung";
    el("jarak").textContent = "-- cm";
    el("status").textContent = "Tidak ada koneksi";
    el("pompa").textContent = "--";

    // Jika koneksi hilang, hentikan suara
    berhentiAlarm();
    el("statusAlarm").textContent =
      "Koneksi ESP32 terputus. Periksa sistem.";
    el("pumpOn").disabled = true;
    el("pumpOff").disabled = true;
  }
}

// Kontrol mode
el("modeAuto").addEventListener("click", () => {
  kirimPerintah("mode=otomatis");
});

el("modeManual").addEventListener("click", () => {
  kirimPerintah("mode=manual");
});

// Kontrol pompa
el("pumpOn").addEventListener("click", () => {
  if (!dataTerakhir || !dataTerakhir.valid || dataTerakhir.penuh) {
    tampilkanPesan("Air sudah mencapai batas atau sensor gagal.");
    return;
  }

  kirimPerintah("mode=manual&pompa=1");
});

el("pumpOff").addEventListener("click", () => {
  kirimPerintah("mode=manual&pompa=0");
});

// Perbarui dashboard setiap 500 ms
bacaData();
setInterval(bacaData, 500);