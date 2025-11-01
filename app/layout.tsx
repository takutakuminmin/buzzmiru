import type { Metadata } from "next";
import { Montserrat, M_PLUS_Rounded_1c } from 'next/font/google';
import "./globals.css";

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['700', '800'],
  variable: '--font-montserrat',
});

const mPlusRounded = M_PLUS_Rounded_1c({
  subsets: ['latin'],
  weight: ['800'],
  variable: '--font-mplus-rounded',
});

export const metadata: Metadata = {
  title: "buzzmiru - バズツイート分析ツール",
  description: "X（旧Twitter）のバズツイートを自動収集し、AIで分析して表示します",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={`${montserrat.variable} ${mPlusRounded.variable}`}>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
