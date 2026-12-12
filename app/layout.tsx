import type { Metadata } from "next";
import "./globals.css";
import MusicTheme from './MusicTheme';

export const metadata: Metadata = {
  title: "IlleJiViN — Blog",
  description: "프로젝트와 개발 기록, 일기와 음악 이야기.",
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body><MusicTheme>{children}</MusicTheme></body>
    </html>
  );
}
