# RoadSoS - AI Powered Smart Rider Safety & Emergency Response Ecosystem

RoadSoS is an AI-powered smart rider safety and emergency response ecosystem designed to detect road accidents automatically using IoT sensors, AI analysis, and intelligent communication systems.

## Features
- Real-time telemetry dashboard
- Crash severity classification (AI)
- GPS live tracking
- Emergency workflow system
- Voice confirmation popup
- MQTT emergency alerts
- Offline fallback simulation (LoRa/GSM)
- Smart city heatmap analytics
- Incident history logging

## Tech Stack
- **Frontend:** React.js, Tailwind CSS, Recharts
- **Backend:** FastAPI, Python, MQTT
- **Database:** MongoDB (via Motor)
- **Embedded:** ESP32, Arduino C++
- **AI/ML:** Scikit-learn

## Setup Instructions

### 1. Backend (FastAPI)
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
cp ../.env.example .env
uvicorn main:app --reload
```

### 2. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```

### 3. Simulation
To run without real hardware:
```bash
cd simulation
pip install paho-mqtt requests
python simulate_telemetry.py
```

### 4. Hardware
Flash `hardware/RoadSoS_ESP32/RoadSoS_ESP32.ino` to your ESP32 board using Arduino IDE. Make sure to update your WiFi and MQTT credentials in the code.

## Docker Support
You can run the entire stack using Docker Compose:
```bash
docker-compose up --build
```
