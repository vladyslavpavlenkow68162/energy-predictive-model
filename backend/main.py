from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import requests
from datetime import datetime
import joblib
import pandas as pd
import os

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_PATH = "rf_model.pkl"
if os.path.exists(MODEL_PATH):
    model = joblib.load(MODEL_PATH)
    print("Model AI został pomyślnie pobrany")
else:
    model = None
    print("Ostrzeżenie: Plik rf_model.pkl nie został znaleziony. Sprawdź jego lokalizację.")

@app.get("/api/dashboard")
def get_dashboard_data():
    lat = 50.0413
    lon = 21.9990
    
    url = f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m&daily=temperature_2m_mean&timezone=Europe%2FWarsaw"
    
    try:
        response = requests.get(url)
        weather_data = response.json()
        
        current_temp = round(weather_data["current"]["temperature_2m"], 1)
        dates = weather_data["daily"]["time"]
        temps = weather_data["daily"]["temperature_2m_mean"]
        
        weekly_data = []
        dni_tygodnia = ["Pon", "Wto", "Śro", "Czw", "Pią", "Sob", "Nie"]
        
        for i in range(7):
            date_obj = datetime.strptime(dates[i], "%Y-%m-%d")
            day_name = dni_tygodnia[date_obj.weekday()]
            temp = round(temps[i], 1)
            
            if model:
                hdd = max(15 - temp, 0)
                input_data = pd.DataFrame([{
                    "temp_mean": temp,
                    "month": date_obj.month,
                    "day_of_week": date_obj.weekday(),
                    "hdd": hdd
                }])
                
                pred_zuzycie = round(model.predict(input_data)[0])
            else:
                pred_zuzycie = max(0, round(150 - (temp * 3)))
            
            weekly_data.append({
                "dzien": day_name,
                "zuzycie_hist": pred_zuzycie if i < 3 else None,
                "zuzycie_prog": None if i < 3 else pred_zuzycie,
                "temp": temp
            })
            
    except Exception as e:
        print(f"Błąd API pogody: {e}")
        current_temp = 0
        weekly_data = []

    return {
        "current_temp": current_temp,
        "fuel_price": 2.5,
        "weekly_data": weekly_data
    }