import os
import json
import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict
import paho.mqtt.client as mqtt
from motor.motor_asyncio import AsyncIOMotorClient

# Load env vars (in production use python-dotenv)
MQTT_BROKER = os.getenv("MQTT_BROKER", "broker.hivemq.com")
MQTT_PORT = int(os.getenv("MQTT_PORT", 1883))
MQTT_TOPIC = os.getenv("MQTT_TOPIC", "roadsos/telemetry")
MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")

# Global state
active_connections: List[WebSocket] = []
db_client = None
db = None

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except WebSocketDisconnect:
                self.disconnect(connection)

manager = ConnectionManager()

# Basic AI logic simulation (In production, load a saved scikit-learn model)
def analyze_crash_severity(impact: float, tilt: float, speed_drop: float) -> str:
    """
    AI logic: Analyze impact force, tilt angle, and speed drop.
    Returns: 'Normal', 'Minor', 'Moderate', 'Severe', 'Critical'
    """
    if impact > 25000 and tilt > 45:
        return "Critical"
    elif impact > 15000 and tilt > 30:
        return "Severe"
    elif impact > 8000:
        return "Moderate"
    elif impact > 3000:
        return "Minor"
    return "Normal"

def on_mqtt_message(client, userdata, msg):
    try:
        payload = msg.payload.decode('utf-8')
        data = json.loads(payload)
        
        # Analyze data
        impact = data.get('impact', 0)
        tilt = data.get('tilt', 0)
        speed_drop = data.get('speed_drop', 0)
        
        severity = analyze_crash_severity(impact, tilt, speed_drop)
        data['severity'] = severity
        
        if severity != "Normal":
            print(f"CRASH DETECTED! Severity: {severity}")
            
        # Broadcast to websockets
        asyncio.run_coroutine_threadsafe(manager.broadcast({"type": "telemetry", "data": data}), loop)
        
        # Save to DB
        if db is not None:
            asyncio.run_coroutine_threadsafe(db.telemetry.insert_one(data), loop)
            
    except Exception as e:
        print(f"Error processing MQTT message: {e}")

mqtt_client = mqtt.Client()
mqtt_client.on_message = on_mqtt_message

@asynccontextmanager
async def lifespan(app: FastAPI):
    global loop, db_client, db
    loop = asyncio.get_running_loop()
    
    # Init DB
    try:
        db_client = AsyncIOMotorClient(MONGODB_URL)
        db = db_client.roadsos
        print("Connected to MongoDB")
    except Exception as e:
        print(f"Failed to connect to MongoDB: {e}")
        
    # Init MQTT
    try:
        mqtt_client.connect(MQTT_BROKER, MQTT_PORT, 60)
        mqtt_client.subscribe(MQTT_TOPIC)
        mqtt_client.loop_start()
        print(f"Connected to MQTT broker {MQTT_BROKER}")
    except Exception as e:
        print(f"Failed to connect to MQTT: {e}")
        
    yield
    
    # Cleanup
    if db_client:
        db_client.close()
    mqtt_client.loop_stop()

app = FastAPI(title="RoadSoS API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "RoadSoS Backend API running"}

@app.get("/api/incidents")
async def get_incidents(limit: int = 50):
    if db is None:
        return []
    cursor = db.telemetry.find({"severity": {"$ne": "Normal"}}).sort("_id", -1).limit(limit)
    incidents = []
    async for document in cursor:
        document["_id"] = str(document["_id"])
        incidents.append(document)
    return incidents

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Keep connection alive, listen for client messages if any
            data = await websocket.receive_text()
            if data == "confirm_safety":
                await manager.broadcast({"type": "status", "data": "Rider confirmed safety"})
    except WebSocketDisconnect:
        manager.disconnect(websocket)
