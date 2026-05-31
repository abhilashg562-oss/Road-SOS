#include <WiFi.h>
#include <PubSubClient.h>
#include <Wire.h>
#include <MPU6050.h>
#include <TinyGPS++.h>
#include <HardwareSerial.h>

// WiFi & MQTT Credentials
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const char* mqtt_server = "broker.hivemq.com";
const int mqtt_port = 1883;

WiFiClient espClient;
PubSubClient client(espClient);

// Sensors
MPU6050 mpu;
TinyGPSPlus gps;
HardwareSerial SerialGPS(1); // RX, TX for GPS

// Thresholds for Crash Detection
const int IMPACT_THRESHOLD = 20000;
const int TILT_THRESHOLD = 45;

void setup() {
  Serial.begin(115200);
  Wire.begin();
  
  // Init MPU6050
  mpu.initialize();
  if(!mpu.testConnection()) {
    Serial.println("MPU6050 connection failed");
  }

  // Init GPS
  SerialGPS.begin(9600, SERIAL_8N1, 16, 17); // GPIO 16 (RX), GPIO 17 (TX)

  setup_wifi();
  client.setServer(mqtt_server, mqtt_port);
}

void setup_wifi() {
  delay(10);
  Serial.println();
  Serial.print("Connecting to ");
  Serial.println(ssid);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi connected");
}

void reconnect() {
  while (!client.connected()) {
    Serial.print("Attempting MQTT connection...");
    if (client.connect("ESP32_RoadSoS_Client")) {
      Serial.println("connected");
    } else {
      Serial.print("failed, rc=");
      Serial.print(client.state());
      Serial.println(" try again in 5 seconds");
      delay(5000);
    }
  }
}

void loop() {
  if (!client.connected()) {
    reconnect();
  }
  client.loop();

  // Read MPU6050
  int16_t ax, ay, az, gx, gy, gz;
  mpu.getMotion6(&ax, &ay, &az, &gx, &gy, &gz);
  
  // Calculate approximate impact (magnitude of acceleration)
  long impact = sqrt(sq((long)ax) + sq((long)ay) + sq((long)az));
  
  // Calculate approximate tilt (simplified)
  float tilt = atan2(ay, az) * 180.0 / PI;
  if(tilt < 0) tilt += 360;

  // Read GPS
  float lat = 0.0, lng = 0.0;
  float speed = 0.0;
  while (SerialGPS.available() > 0) {
    gps.encode(SerialGPS.read());
  }
  if (gps.location.isValid()) {
    lat = gps.location.lat();
    lng = gps.location.lng();
    speed = gps.speed.kmph();
  }

  // Detect Crash locally as fallback
  bool is_crash = (impact > IMPACT_THRESHOLD) || (abs(tilt) > TILT_THRESHOLD && speed > 10.0);

  // Construct JSON Payload manually to save memory
  String payload = "{";
  payload += "\"device_id\":\"ESP32_001\",";
  payload += "\"impact\":" + String(impact) + ",";
  payload += "\"tilt\":" + String(tilt) + ",";
  payload += "\"speed\":" + String(speed) + ",";
  payload += "\"location\":{\"lat\":" + String(lat, 6) + ",\"lng\":" + String(lng, 6) + "},";
  payload += "\"battery\":98.5";
  payload += "}";

  Serial.println("Publishing: " + payload);
  client.publish("roadsos/telemetry", payload.c_str());

  if (is_crash) {
    Serial.println("CRASH DETECTED LOCALLY! Triggering alarm/GSM module...");
    // Logic for buzzer and GSM/LoRa would go here
    delay(5000); // Prevent spamming
  }

  delay(1000); // 1Hz telemetry rate
}
