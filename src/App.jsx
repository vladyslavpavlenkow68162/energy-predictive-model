import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Thermometer, Zap, DollarSign, Calendar } from 'lucide-react';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cenaPaliwa, setCenaPaliwa] = useState(2.5);

  useEffect(() => {
    fetch('http://localhost:8000/api/dashboard')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Błąd podczas pobierania danych z serwera');
        }
        return response.json();
      })
      .then((jsonData) => {
        setData(jsonData);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl font-semibold text-gray-600 animate-pulse">Ładowanie danych z systemu...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-red-50 p-6 rounded-xl border border-red-200 text-center max-w-md">
          <p className="text-red-600 font-bold text-lg mb-2">Błąd połączenia z Backendem!</p>
          <p className="text-gray-600 text-sm">Upewnij się, że serwer FastAPI jest uruchomiony na porcie 8000.</p>
        </div>
      </div>
    );
  }
  const prognozaSuma = data.weekly_data.reduce((acc, curr) => acc + (curr.zuzycie_prog || 0), 0);
  const szacowanyKoszt = (prognozaSuma * cenaPaliwa).toFixed(2);

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans text-gray-800">
      
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">System Predykcji Zużycia Energii</h1>
        <p className="text-gray-500 mt-2">Dane pobierane na żywo z FastAPI Backend.</p>
      </header>

      {/* KPI Карточки */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-lg mr-4">
            <Thermometer size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Aktualna Temp. Zewn.</p>
            <p className="text-2xl font-bold">{data.current_temp}°C</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
          <div className="p-3 bg-orange-100 text-orange-600 rounded-lg mr-4">
            <Zap size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Prognoza (nast. 3 dni)</p>
            <p className="text-2xl font-bold">{prognozaSuma} kWh</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
          <div className="p-3 bg-green-100 text-green-600 rounded-lg mr-4">
            <DollarSign size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Szacowane Koszty</p>
            <p className="text-2xl font-bold">{szacowanyKoszt} PLN</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
          <div className="p-3 bg-purple-100 text-purple-600 rounded-lg mr-4">
            <Calendar size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Status Serwera</p>
            <p className="text-sm font-bold text-green-600">Połączono online</p>
          </div>
        </div>
      </div>

      {/* Графики */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 lg:col-span-2">
          <h2 className="text-xl font-semibold mb-6">Zużycie Energii: Historia vs Prognoza</h2>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.weekly_data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="dzien" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Legend />
                <Line type="monotone" dataKey="zuzycie_hist" name="Historia (kWh)" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="zuzycie_prog" name="Prognoza (kWh)" stroke="#f97316" strokeWidth={3} strokeDasharray="5 5" dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-semibold mb-6">Pogoda z API</h2>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.weekly_data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="dzien" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Legend />
                <Bar dataKey="temp" name="Temperatura (°C)" fill="#60a5fa" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

    </div>
  );
}