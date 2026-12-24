import type { Metadata } from "next";
import { Lexend, Playpen_Sans } from "next/font/google";
import { AuthProvider } from "@/components/auth-provider";
import "./globals.css";

// Lexend was drawn to make reading easier, and both fonts cover Vietnamese.
const lexend = Lexend({ subsets: ["latin", "vietnamese"], variable: "--font-lexend" });
const playpen = Playpen_Sans({ subsets: ["latin", "vietnamese"], variable: "--font-pen" });

export const metadata: Metadata = {
  title: { default: "Mini LMS: học theo từng tuần", template: "%s | Mini LMS" },
  description: "Lớp học trực tuyến mở bài theo tuần. Sinh viên thấy mình đang ở đâu, giảng viên thấy lớp đang ở đâu.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" className={`${lexend.variable} ${playpen.variable}`}>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
