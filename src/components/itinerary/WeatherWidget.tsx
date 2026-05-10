import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Cloud, Sun, Thermometer, Wind, CloudRain, CloudSnow, Loader2 } from "lucide-react";
import { getCityCoords } from "@/lib/cityData";

interface WeatherWidgetProps {
  city: string;
}

export function WeatherWidget({ city }: WeatherWidgetProps) {
  const [weather, setWeather] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWeather() {
      if (!city) return;
      setLoading(true);
      try {
        const [lat, lon] = getCityCoords(city);
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min&timezone=auto`);
        const data = await res.json();
        
        setWeather({
          temp: Math.round(data.current_weather.temperature),
          windSpeed: Math.round(data.current_weather.windspeed),
          code: data.current_weather.weathercode,
          high: Math.round(data.daily.temperature_2m_max[0]),
          low: Math.round(data.daily.temperature_2m_min[0]),
        });
      } catch (error) {
        console.error("Failed to fetch weather", error);
      } finally {
        setLoading(false);
      }
    }
    fetchWeather();
  }, [city]);

  if (!city) return null;

  const getWeatherDetails = (code: number) => {
    if (code <= 3) return { icon: <Sun className="h-8 w-8 text-amber" />, text: "Sunny / Clear" };
    if (code <= 48) return { icon: <Cloud className="h-8 w-8 text-cyan" />, text: "Cloudy / Fog" };
    if (code <= 67 || code >= 80 && code <= 82) return { icon: <CloudRain className="h-8 w-8 text-blue-400" />, text: "Rain Showers" };
    if (code <= 77 || code >= 85 && code <= 86) return { icon: <CloudSnow className="h-8 w-8 text-white" />, text: "Snow Showers" };
    return { icon: <Cloud className="h-8 w-8 text-cyan" />, text: "Mixed" };
  };

  const details = weather ? getWeatherDetails(weather.code) : null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass rounded-3xl p-6 border border-white/5 shadow-glow relative overflow-hidden"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-lg font-semibold tracking-tight">Live Forecast</h3>
        <span className="text-xs text-muted-foreground uppercase tracking-widest">{city}</span>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-[80px]">
          <Loader2 className="h-6 w-6 text-cyan animate-spin" />
        </div>
      ) : weather ? (
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/5 rounded-2xl">
              {details?.icon}
            </div>
            <div>
              <span className="text-3xl font-bold">{weather.temp}°C</span>
              <p className="text-xs text-muted-foreground">{details?.text}</p>
            </div>
          </div>

          <div className="flex-1 grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <Wind className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-xs">{weather.windSpeed} km/h</span>
            </div>
            <div className="flex items-center gap-2">
              <Thermometer className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-xs">H: {weather.high}° L: {weather.low}°</span>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Weather unavailable</p>
      )}
    </motion.div>
  );
}
