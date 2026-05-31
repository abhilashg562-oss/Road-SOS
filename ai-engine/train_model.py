import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score
import joblib

def train_and_save_model():
    print("Generating simulated accident data...")
    # Simulated feature columns: impact_force (g), tilt_angle (deg), speed_drop (km/h)
    
    # Normal driving (Low impact, low tilt, low/medium speed drop)
    normal = np.random.normal(loc=[1000, 10, 5], scale=[500, 5, 2], size=(500, 3))
    
    # Minor accidents (Medium impact, medium tilt, medium speed drop)
    minor = np.random.normal(loc=[5000, 25, 20], scale=[1000, 10, 5], size=(200, 3))
    
    # Severe accidents (High impact, high tilt, high speed drop)
    severe = np.random.normal(loc=[18000, 60, 50], scale=[3000, 15, 10], size=(200, 3))
    
    # Critical accidents (Extreme impact, extreme tilt)
    critical = np.random.normal(loc=[30000, 80, 80], scale=[5000, 10, 15], size=(100, 3))
    
    X = np.vstack([normal, minor, severe, critical])
    y = np.array(['Normal']*500 + ['Minor']*200 + ['Severe']*200 + ['Critical']*100)
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print("Training Random Forest Classifier...")
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)
    
    preds = model.predict(X_test)
    acc = accuracy_score(y_test, preds)
    print(f"Model trained with Accuracy: {acc*100:.2f}%")
    
    print("Saving model to roadsos_model.pkl")
    joblib.dump(model, 'roadsos_model.pkl')
    print("Done!")

def predict_severity(impact, tilt, speed_drop):
    try:
        model = joblib.load('roadsos_model.pkl')
        features = np.array([[impact, tilt, speed_drop]])
        pred = model.predict(features)
        return pred[0]
    except FileNotFoundError:
        print("Model not found. Run train_and_save_model() first.")
        return "Unknown"

if __name__ == "__main__":
    train_and_save_model()
    
    # Test inference
    test_case = [26000, 55, 60]
    print(f"\nTesting inference with Impact: {test_case[0]}, Tilt: {test_case[1]}, Speed Drop: {test_case[2]}")
    res = predict_severity(*test_case)
    print(f"Predicted Severity: {res}")
