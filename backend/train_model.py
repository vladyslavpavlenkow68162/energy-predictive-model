import pandas as pd
import numpy as np
import joblib
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error
from sklearn.ensemble import RandomForestRegressor

print("Generowanie danych historycznych...")
np.random.seed(42)
dates = pd.date_range(start="2024-01-01", end="2025-12-31", freq="D")

day_of_year = dates.dayofyear
temps = 10 - 15 * np.cos(2 * np.pi * day_of_year / 365) + np.random.normal(0, 3, len(dates))

df = pd.DataFrame({"date": dates, "temp_mean": temps})

print("Inżynieria funkcji...")
df["month"] = df["date"].dt.month
df["day_of_week"] = df["date"].dt.dayofweek
df["hdd"] = df["temp_mean"].apply(lambda x: max(15 - x, 0))

base_consumption = 20 
heating_factor = 5.5  
df["zuzycie"] = base_consumption + (df["hdd"] * heating_factor) + np.random.normal(0, 10, len(dates))
df["zuzycie"] = df["zuzycie"].apply(lambda x: max(x, base_consumption)) 

print("Podział danych i trenowanie modelu lasu losowego...")
features = ["temp_mean", "month", "day_of_week", "hdd"]
X = df[features]
y = df["zuzycie"]

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

model = RandomForestRegressor(n_estimators=100, max_depth=5, random_state=42)
model.fit(X_train, y_train)

predictions = model.predict(X_test)
mae = mean_absolute_error(y_test, predictions)
print(f"-> Dokładność modelu (Średnia błędów): {mae:.2f} kWh")

print("4. Zapis modelu...")
joblib.dump(model, "rf_model.pkl")
print("Model zapisany do pliku 'rf_model.pkl'.")