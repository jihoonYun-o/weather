// src/app/api/weather/route.ts
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get('lat');
  const lon = searchParams.get('lon');
  // 🚀 추가됨: 프론트엔드에서 보낸 단위(units) 파라미터를 받습니다. (기본값: metric)
  const units = searchParams.get('units') || 'metric'; 
  
  const API_KEY = process.env.OPENWEATHER_API_KEY;

  if (!API_KEY) {
    return NextResponse.json({ error: '서버에 API 키가 설정되지 않았습니다.' }, { status: 500 });
  }

  try {
    // 🚀 변경됨: url에 units 변수를 적용합니다.
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=${units}&appid=${API_KEY}`
     );
    const data = await res.json();

    if (!res.ok) throw new Error(data.message);

    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
