import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PayMiru（ペイミル）",
  description: "アプリペイの購入履歴を見える化するダッシュボード",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
