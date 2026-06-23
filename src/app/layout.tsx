// src/app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// 🚀 폰트 설정 (기본 Inter 폰트 사용)
const inter = Inter({ subsets: ["latin"] });

// 🚀 검색 엔진 및 SNS 공유를 위한 메타데이터 설정
export const metadata: Metadata = {
  title: "Premium Weather | 실시간 날씨 대시보드",
  description: "전 세계 어디든 정확한 실시간 날씨, 5일 주간 예보, 대기질(미세먼지) 정보를 한눈에 확인하세요.",
  keywords: ["날씨", "예보", "대기질", "미세먼지", "weather", "forecast", "dashboard", "Next.js"],
  authors: [{ name: "Manus Developer" }],
  openGraph: {
    title: "Premium Weather | 실시간 날씨 대시보드",
    description: "전 세계 어디든 정확한 실시간 날씨와 대기질 정보를 확인하세요.",
    url: "https://my-weather-dashboard.com", // 나중에 실제 배포된 도메인으로 변경하면 됩니다.
    siteName: "Premium Weather",
    images: [
      {
        url: "https://images.unsplash.com/photo-1592210454359-9043f067919b?q=80&w=1200&auto=format&fit=crop", // 임시 멋진 날씨 배경 이미지
        width: 1200,
        height: 630,
        alt: "Premium Weather Dashboard Preview",
      },
    ],
    locale: "ko_KR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Premium Weather | 실시간 날씨 대시보드",
    description: "전 세계 어디든 정확한 실시간 날씨와 대기질 정보를 확인하세요.",
    images: ["https://images.unsplash.com/photo-1592210454359-9043f067919b?q=80&w=1200&auto=format&fit=crop"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}> ) {
  return (
    // 🚀 html 언어를 한국어(ko)로 설정
    <html lang="ko">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
