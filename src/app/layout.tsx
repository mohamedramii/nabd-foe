import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fustat";
import "./globals.css";

export const metadata: Metadata = {
  title: "مبادرة نبض الموظف · المرصد المعنوي لجهاز مستقبل مصر للتنمية المستدامة",
  description: "استبيان خاص لموظفي جهاز مستقبل مصر للتنمية المستدامة",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#14110d", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
