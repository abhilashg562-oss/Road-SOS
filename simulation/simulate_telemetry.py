import time
import json
import random
import paho.mqtt.client as mqtt

MQTT_BROKER = "broker.hivemq.com"
MQTT_PORT = 1883
MQTT_TOPIC = "roadsos/telemetry"

def on_connect(client, userdata, flags, rc):
    if rc == 0:
        print("Connected to MQTT Broker!")
    else:
        print("Failed to connect, return code %d\n", rc)

client = mqtt.Client()
client.on_connect = on_connect

client.connect(MQTT_BROKER, MQTT_PORT, 60)
client.loop_start()

def simulate_ride():
    print("Starting simulation...")
    lat = 37.7749
    lng = -122.4194
    speed = 60.0 # km/h
    
    try:
        while True:
            # Randomly trigger an event (1 in 20 chance per second)
            is_crash = random.randint(1, 20) == 1
            
            if is_crash:
                impact = random.uniform(8000, 35000)
                tilt = random.uniform(30, 90)
                speed_drop = random.uniform(20, 60)
                print(f"\n--- SIMULATING CRASH ---")
                print(f"Impact: {impact:.2f}, Tilt: {tilt:.2f}")
            else:
                impact = random.uniform(500, 2000)
                tilt = random.uniform(0, 15)
                speed_drop = random.uniform(0, 5)
                
            # Move location slightly
            lat += random.uniform(-0.0001, 0.0001)
            lng += random.uniform(-0.0001, 0.0001)
                
            payload = {
                "device_id": "ESP32_001",
                "timestamp": time.time(),
                "location": {"lat": lat, "lng": lng},
                "impact": impact,
                "tilt": tilt,
                "speed_drop": speed_drop,
                "speed": speed if not is_crash else speed - speed_drop,
                "battery": random.uniform(70, 100)
            }
            
            client.publish(MQTT_TOPIC, json.dumps(payload))
            print(f"Published: {json.dumps(payload)}")
            
            if is_crash:
                time.sleep(5) # Pause after crash
            else:
                time.sleep(1) # Normal telemetry interval
                
    except KeyboardInterrupt:
        print("\nSimulation stopped.")
        client.loop_stop()
        client.disconnect()

if __name__ == "__main__":
    simulate_ride()
