#include <WiFi.h>
#include <WebServer.h>

const char* ssid = "Nama Wifi";
const char* password = "Pw Wifi";

#define TRIG_PIN 14
#define ECHO_PIN 27
#define RELAY_PIN 26
#define FLOAT_PIN 25

// Pertahankan konfigurasi relay yang sudah berhasil
#define RELAY_ON HIGH
#define RELAY_OFF LOW

#define BATAS_MATI 8.0

WebServer server(80);

bool pompaNyala = false;
bool sensorValid = false;
bool pelampungPenuh = false;
bool modeOtomatis = true;
bool permintaanPompaManual = false;

float jarakAir = -1;

unsigned long waktuBaca = 0;
const unsigned long INTERVAL_SENSOR = 250;

// Mengatur pompa dengan pengaman
void aturPompa(bool nyala) {
  if (nyala && (!sensorValid || jarakAir <= BATAS_MATI)) {
    nyala = false;
  }

  pompaNyala = nyala;
  digitalWrite(RELAY_PIN, nyala ? RELAY_ON : RELAY_OFF);
}

// Membaca sensor ultrasonik
void bacaSensor() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);

  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  unsigned long durasi = pulseIn(ECHO_PIN, HIGH, 30000);

  if (durasi == 0) {
    sensorValid = false;
    jarakAir = -1;
    aturPompa(false);
    return;
  }

  float hasil = durasi * 0.0343 / 2.0;

  if (hasil < 2 || hasil > 400) {
    sensorValid = false;
    jarakAir = -1;
    aturPompa(false);
    return;
  }

  sensorValid = true;
  jarakAir = hasil;

  // Status pelampung hanya untuk informasi dashboard
  pelampungPenuh = (digitalRead(FLOAT_PIN) == HIGH);

  if (modeOtomatis) {
    aturPompa(jarakAir > BATAS_MATI);
  } else {
    aturPompa(permintaanPompaManual);
  }
}

// Mengirim data sensor ke dashboard
void kirimData() {
  String json = "{";

  json += "\"valid\":";
  json += sensorValid ? "true" : "false";

  json += ",\"jarak\":";
  json += String(jarakAir, 1);

  json += ",\"pelampung\":";
  json += pelampungPenuh ? "true" : "false";

  json += ",\"relay\":";
  json += pompaNyala ? "true" : "false";

  json += ",\"pompa\":";
  json += pompaNyala ? "true" : "false";

  json += ",\"penuh\":";
  json += (sensorValid && jarakAir <= BATAS_MATI) ? "true" : "false";

  json += ",\"mode\":\"";
  json += modeOtomatis ? "otomatis" : "manual";
  json += "\"";

  json += ",\"status\":\"";
  json += sensorValid ? "Sensor normal" : "Sensor gagal";
  json += "\"}";

  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.send(200, "application/json", json);
}

// Mengendalikan pompa dari dashboard
void kontrolPompa() {
  server.sendHeader("Access-Control-Allow-Origin", "*");

  if (server.hasArg("mode")) {
    String mode = server.arg("mode");

    if (mode == "otomatis") {
      modeOtomatis = true;
      permintaanPompaManual = false;

      // Langsung evaluasi kondisi sensor terakhir
      aturPompa(sensorValid && jarakAir > BATAS_MATI);
    }

    else if (mode == "manual") {
      modeOtomatis = false;
      permintaanPompaManual = false;
      aturPompa(false);
    }
  }

  if (server.hasArg("pompa") && !modeOtomatis) {
    String perintah = server.arg("pompa");

    if (perintah == "1") {
      permintaanPompaManual = true;
      aturPompa(true);
    }

    else if (perintah == "0") {
      permintaanPompaManual = false;
      aturPompa(false);
    }
  }

  String json = "{\"berhasil\":true,\"mode\":\"";
  json += modeOtomatis ? "otomatis" : "manual";
  json += "\",\"pompa\":";
  json += pompaNyala ? "true" : "false";
  json += "}";

  server.send(200, "application/json", json);
}

void tanganiOptions() {
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.sendHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  server.sendHeader("Access-Control-Allow-Headers", "Content-Type");
  server.send(204);
}

void setup() {
  Serial.begin(115200);

  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(RELAY_PIN, OUTPUT);
  pinMode(FLOAT_PIN, INPUT_PULLUP);

  // Pompa wajib mati saat ESP32 dinyalakan
  digitalWrite(RELAY_PIN, RELAY_OFF);

  WiFi.begin(ssid, password);

  Serial.print("Menghubungkan Wi-Fi");

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.println("Wi-Fi terhubung!");
  Serial.print("Alamat IP ESP32: ");
  Serial.println(WiFi.localIP());

  server.on("/", HTTP_GET, []() {
    server.sendHeader("Access-Control-Allow-Origin", "*");
    server.send(200, "text/plain", "ESP32 Water Tank aktif");
  });

  server.on("/data", HTTP_GET, kirimData);
  server.on("/control", HTTP_GET, kontrolPompa);

  server.on("/data", HTTP_OPTIONS, tanganiOptions);
  server.on("/control", HTTP_OPTIONS, tanganiOptions);

  server.begin();
  Serial.println("Web server aktif!");

  // Ambil pembacaan awal sebelum kontrol otomatis
  bacaSensor();
  waktuBaca = millis();
}

void loop() {
  server.handleClient();

  if (millis() - waktuBaca >= INTERVAL_SENSOR) {
    waktuBaca = millis();
    bacaSensor();
  }
}
