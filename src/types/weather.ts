// src/types/weather.ts
export interface WeatherData {
    current: {
      temp: number;
      feels_like: number;
      humidity: number;
      wind_speed: number;
      weather: [{ main: string; description: string; icon: string }];
    };
    hourly: {
      dt: number;
      temp: number;
    }[];
    daily: {
      dt: number;
      min: number;
      max: number;
      icon: string;
      description: string;
    }[];
    // 🚀 대기질 지수(AQI) 타입 추가 (1: 좋음 ~ 5: 매우 나쁨)
    aqi: number;
    timezone: string;
  }
  