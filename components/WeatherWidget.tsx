
import React, { useEffect, useState } from 'react';
import { CloudSun, Thermometer, MapPin } from 'lucide-react';

export const WeatherWidget: React.FC = () => {
  const [weather, setWeather] = useState<{ temp: number; condition: string; location: string } | null>(null);

  useEffect(() => {
    // Simulated weather fetch based on geolocation
    navigator.geolocation.getCurrentPosition((pos) => {
      // In a real app, you'd call a weather API here
      setWeather({
        temp: 28,
        condition: 'Partly Cloudy',
        location: 'Your Farmland'
      });
    }, () => {
       // Fallback for location permission denied
       setWeather({
        temp: 25,
        condition: 'Clear Sky',
        location: 'Region Insight'
      });
    });
  }, []);

  if (!weather) return null;

  return (
    <div 
      className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-4 text-white shadow-lg flex items-center justify-between"
      aria-label="Current farm weather report"
      role="complementary"
    >
      <div className="flex items-center gap-3">
        <div className="bg-white/20 p-2 rounded-xl" aria-hidden="true">
          <CloudSun size={32} />
        </div>
        <div>
          <p className="text-xs opacity-80 flex items-center gap-1">
            <MapPin size={10} aria-hidden="true" /> {weather.location}
          </p>
          <p className="font-bold text-lg leading-tight">{weather.condition}</p>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <Thermometer size={20} className="opacity-80" aria-hidden="true" />
        <span className="text-2xl font-bold" aria-label={`${weather.temp} degrees Celsius`}>{weather.temp}°C</span>
      </div>
    </div>
  );
};
