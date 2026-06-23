// src/app/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useWeatherStore } from '../store/useWeatherStore';
// 🚀 Leaf 아이콘 추가 (대기질 용도)
import { Cloud, Droplets, Wind, Thermometer, Search, Sun, Moon, CloudRain, CloudLightning, Snowflake, CalendarDays, Leaf } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const getWeatherIcon = (iconCode: string, size: number = 120) => {
  const isDay = iconCode.includes('d');
  const code = iconCode.slice(0, 2);

  switch (code) {
    case '01': return isDay ? <Sun size={size} className="text-yellow-400" /> : <Moon size={size} className="text-slate-300" />;
    case '02':
    case '03':
    case '04': return <Cloud size={size} className="text-slate-300" />;
    case '09':
    case '10': return <CloudRain size={size} className="text-blue-400" />;
    case '11': return <CloudLightning size={size} className="text-yellow-500" />;
    case '13': return <Snowflake size={size} className="text-blue-200" />;
    default: return <Cloud size={size} className="text-slate-300" />;
  }
};

// 🚀 대기질 지수(1~5)에 따른 텍스트와 색상을 반환하는 함수
const getAqiInfo = (aqi: number) => {
  switch (aqi) {
    case 1: return { text: '매우 좋음', color: 'text-green-400', bg: 'bg-green-500/10' };
    case 2: return { text: '좋음', color: 'text-emerald-400', bg: 'bg-emerald-500/10' };
    case 3: return { text: '보통', color: 'text-yellow-400', bg: 'bg-yellow-500/10' };
    case 4: return { text: '나쁨', color: 'text-orange-400', bg: 'bg-orange-500/10' };
    case 5: return { text: '매우 나쁨', color: 'text-red-400', bg: 'bg-red-500/10' };
    default: return { text: '알 수 없음', color: 'text-slate-400', bg: 'bg-slate-500/10' };
  }
};

export default function Home() {
  const { location, unit, weatherData, isLoading, error, fetchWeather, searchCity, toggleUnit } = useWeatherStore();
  const [searchInput, setSearchInput] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    fetchWeather();
  }, [fetchWeather]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      searchCity(searchInput);
      setSearchInput('');
    }
  };

  if (!mounted) return null;

  if (isLoading && !weatherData) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error && !weatherData) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white p-6">
        <div className="bg-red-500/10 border border-red-500/50 rounded-2xl p-8 max-w-md text-center">
          <h2 className="text-2xl font-bold text-red-400 mb-4">API 연결 오류</h2>
          <p className="text-slate-300 mb-6">{error}</p>
        </div>
      </div>
    );
  }

  if (!weatherData) return null;

  const current = weatherData.current;
  const aqiInfo = getAqiInfo(weatherData.aqi); // 대기질 정보 가져오기
  
  const chartData = weatherData.hourly?.map((hour) => {
    const date = new Date(hour.dt * 1000);
    const timeString = new Intl.DateTimeFormat('ko-KR', { hour: 'numeric', hour12: true }).format(date);
    return { time: timeString, temp: Math.round(hour.temp) };
  }) || [];

  const tempSymbol = unit === 'metric' ? '°C' : '°F';
  const speedSymbol = unit === 'metric' ? 'm/s' : 'mph';

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 p-6 md:p-12 font-sans">
      <div className="max-w-6xl mx-auto space-y-8">
        
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{location.name}</h1>
            <p className="text-slate-400 mt-1">현재 날씨 개요</p>
          </div>
          
          <div className="flex w-full md:w-auto gap-3">
            <form onSubmit={handleSearch} className="flex-1 relative">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="도시 검색 (예: London)"
                className="w-full md:w-64 bg-slate-900/80 border border-slate-700 rounded-xl py-3 pl-4 pr-12 text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all shadow-inner"
              />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-400 transition-colors">
                <Search size={20} />
              </button>
            </form>
            
            <button 
              onClick={toggleUnit}
              className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white px-4 py-3 rounded-xl transition-colors font-medium flex items-center justify-center min-w-[60px]"
            >
              {tempSymbol}
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="col-span-1 md:col-span-2 bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-2xl flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-20">
              {getWeatherIcon(current.weather[0].icon, 120)}
            </div>
            
            <div>
              <p className="text-6xl font-light">{Math.round(current.temp)}{tempSymbol}</p>
              <div className="flex items-center gap-3 mt-2">
                {getWeatherIcon(current.weather[0].icon, 28)}
                <p className="text-xl text-slate-300 capitalize">
                  {current.weather[0].description}
                </p>
              </div>
            </div>
            <div className="flex gap-6 mt-12">
              <div className="flex items-center gap-2">
                <Thermometer className="text-blue-400" size={20} />
                <span className="text-slate-300">체감 {Math.round(current.feels_like)}{tempSymbol}</span>
              </div>
            </div>
          </div>

          {/* 🚀 우측 상세 정보 카드 영역 (풍속, 습도, 대기질) */}
          <div className="flex flex-col gap-4 justify-between">
            <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-5 flex items-center gap-4 flex-1">
              <div className="p-3 bg-blue-500/10 rounded-2xl text-blue-400">
                <Wind size={24} />
              </div>
              <div>
                <p className="text-slate-400 text-sm">풍속</p>
                <p className="text-xl font-semibold">{current.wind_speed} <span className="text-xs font-normal text-slate-500">{speedSymbol}</span></p>
              </div>
            </div>

            <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-5 flex items-center gap-4 flex-1">
              <div className="p-3 bg-teal-500/10 rounded-2xl text-teal-400">
                <Droplets size={24} />
              </div>
              <div>
                <p className="text-slate-400 text-sm">습도</p>
                <p className="text-xl font-semibold">{current.humidity} <span className="text-xs font-normal text-slate-500">%</span></p>
              </div>
            </div>

            {/* 🚀 새로 추가된 대기질(AQI) 카드 */}
            <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-5 flex items-center gap-4 flex-1">
              <div className={`p-3 rounded-2xl ${aqiInfo.bg} ${aqiInfo.color}`}>
                <Leaf size={24} />
              </div>
              <div>
                <p className="text-slate-400 text-sm">대기질 (AQI)</p>
                <p className={`text-xl font-semibold ${aqiInfo.color}`}>{aqiInfo.text}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-2xl">
            <h2 className="text-xl font-semibold mb-6 text-slate-200">24시간 온도 변화</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} domain={['dataMin - 2', 'dataMax + 2']} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                    itemStyle={{ color: '#3b82f6' }}
                    formatter={(value: any) => [`${value}${tempSymbol}`, '온도']}
                  />
                  <Line type="monotone" dataKey="temp" stroke="#3b82f6" strokeWidth={4} dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }} activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-2xl">
            <div className="flex items-center gap-2 mb-6">
              <CalendarDays className="text-slate-400" size={24} />
              <h2 className="text-xl font-semibold text-slate-200">5일 주간 예보</h2>
            </div>
            <div className="flex flex-col gap-4">
              {weatherData.daily?.map((day, index) => {
                const date = new Date(day.dt * 1000);
                const dayName = index === 0 ? '오늘' : new Intl.DateTimeFormat('ko-KR', { weekday: 'short' }).format(date) + '요일';
                
                return (
                  <div key={day.dt} className="flex items-center justify-between border-b border-slate-800/50 pb-4 last:border-0 last:pb-0">
                    <span className="text-slate-300 w-12">{dayName}</span>
                    <div className="flex items-center gap-2 w-24">
                      {getWeatherIcon(day.icon, 24)}
                      <span className="text-sm text-slate-400 capitalize truncate">{day.description}</span>
                    </div>
                    <div className="flex gap-3 text-right">
                      <span className="text-slate-400">{Math.round(day.min)}°</span>
                      <span className="font-medium text-white">{Math.round(day.max)}°</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>
    </main>
  );
}
