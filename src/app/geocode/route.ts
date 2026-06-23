import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get('city');
  const API_KEY = process.env.OPENWEATHER_API_KEY;

  if (!API_KEY) {
    return NextResponse.json({ error: '서버에 API 키가 설정되지 않았습니다.' }, { status: 500 });
  }

  try {
    const res = await fetch(
      `http://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${API_KEY}`
     );
    const data = await res.json();

    if (!res.ok) throw new Error(data.message);

    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
