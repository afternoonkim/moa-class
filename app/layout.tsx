import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { getSiteUrl } from "@/lib/seo";
import { Analytics } from "@vercel/analytics/next";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "MOA CLASS | 하루 10분 기초 학습",
    template: "%s | MOA CLASS",
  },
  description: "하루 10분씩 부담 없이 필요한 기초 지식을 배울 수 있는 모바일 중심 학습 플랫폼입니다.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: "MOA CLASS",
    title: "MOA CLASS | 하루 10분 기초 학습",
    description: "하루 10분씩 필요한 기초 지식을 읽고 복습하는 모바일 중심 학습 플랫폼입니다.",
    url: siteUrl,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>
        <Header />
        {children}
        <Analytics />
        <footer className="footer">
          <div className="container footer-inner">
            <strong>MOA CLASS</strong>
            <span>오늘 하나를 배우고, 내일의 이해를 조금씩 쌓아갑니다.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
