// src/store/useWeatherStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { WeatherData } from '../types/weather';

interface WeatherState {
  location: { lat: number; lon: number; name: string };
  unit: 'metric' | 'imperial';
  weatherData: WeatherData | null;
  isLoading: boolean;
  error: string | null;
  setLocation: (lat: number, lon: number, name: string) => void;
  toggleUnit: () => void;
  fetchWeather: () => Promise<void>;
  searchCity: (city: string) => Promise<void>;
}

export const useWeatherStore = create<WeatherState>()(
  persist(
    (set, get) => ({
      location: { lat: 37.5665, lon: 126.9780, name: 'Seoul' },
      unit: 'metric',
      weatherData: null,
      isLoading: false,
      error: null,

      setLocation: (lat, lon, name) => set({ location: { lat, lon, name } }),

      toggleUnit: () => {
        const newUnit = get().unit === 'metric' ? 'imperial' : 'metric';
        set({ unit: newUnit });
        get().fetchWeather();
      },

      fetchWeather: async () => {
        const { location, unit } = get();
        set({ isLoading: true, error: null });
        
        try {
          const API_KEY = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY;
          
          // 🚀 현재 날씨, 5일 예보, 대기질 데이터를 동시에 가져옵니다.
          const [currentRes, forecastRes, aqiRes] = await Promise.all([
            fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${location.lat}&lon=${location.lon}&units=${unit}&appid=${API_KEY}` ),
            fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${location.lat}&lon=${location.lon}&units=${unit}&appid=${API_KEY}` ),
            fetch(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${location.lat}&lon=${location.lon}&appid=${API_KEY}` )
          ]);

          const currentData = await currentRes.json();
          const forecastData = await forecastRes.json();
          const aqiData = await aqiRes.json(); // 대기질 데이터 파싱

          if (!currentRes.ok) throw new Error(currentData.message || 'API 호출 실패');

          const hourlyData = forecastData.list.slice(0, 8).map((item: any) => ({
            dt: item.dt,
            temp: item.main.temp,
          }));

          const dailyMap = new Map();
          forecastData.list.forEach((item: any) => {
            const date = new Date(item.dt * 1000).toLocaleDateString();
            if (!dailyMap.has(date)) {
              dailyMap.set(date, {
                dt: item.dt,
                min: item.main.temp_min,
                max: item.main.temp_max,
                icon: item.weather[0].icon,
                description: item.weather[0].description
              });
            } else {
              const day = dailyMap.get(date);
              day.min = Math.min(day.min, item.main.temp_min);
              day.max = Math.max(day.max, item.main.temp_max);
              dailyMap.set(date, day);
            }
          });
          const dailyData = Array.from(dailyMap.values()).slice(0, 5);

          const mappedData: WeatherData = {
            current: {
              temp: currentData.main.temp,
              feels_like: currentData.main.feels_like,
              humidity: currentData.main.humidity,
              wind_speed: currentData.wind.speed,
              weather: currentData.weather,
            },
            hourly: hourlyData,
            daily: dailyData,
            aqi: aqiData.list[0].main.aqi, // 🚀 대기질 지수 (1~5) 저장
            timezone: currentData.name,
          };

          set({ weatherData: mappedData, isLoading: false });
        } catch (error: any) {
          console.warn("API 에러로 임시 데이터를 표시합니다.");
          const isMetric = unit === 'metric';
          const mockTemp = isMetric ? 24.5 : 76.1;
          
          const mockData: WeatherData = {
            current: {
              temp: mockTemp, feels_like: mockTemp + 1.5, humidity: 60, wind_speed: isMetric ? 3.5 : 7.8,
              weather: [{ main: 'Clear', description: '맑음 (임시 데이터)', icon: '01d' }],
            },
            hourly: Array.from({length: 8}).map((_, i) => ({ dt: Date.now()/1000 + i*10800, temp: mockTemp + (i%3) })),
            daily: Array.from({length: 5}).map((_, i) => ({
              dt: Date.now()/1000 + i*86400, min: mockTemp - 5, max: mockTemp + 5, icon: '01d', description: '맑음'
            })),
            aqi: 2, // 임시 대기질 지수 (보통)
            timezone: get().location.name,
          };
          set({ weatherData: mockData, isLoading: false, error: null });
        }
      },

      searchCity: async (city: string) => {
        set({ isLoading: true, error: null });
        try {
          const API_KEY = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY;
          const res = await fetch(`https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${API_KEY}` );
          const data = await res.json();

          if (!res.ok || data.length === 0) throw new Error('도시를 찾을 수 없거나 API 키가 아직 비활성화 상태입니다.');

          const { lat, lon, name } = data[0];
          set({ location: { lat, lon, name } });
          await get().fetchWeather();
        } catch (error: any) {
          alert(error.message);
          set({ isLoading: false });
        }
      }
    }),
    {
      name: 'weather-storage',
      partialize: (state) => ({ location: state.location, unit: state.unit }),
    }
  )
);
