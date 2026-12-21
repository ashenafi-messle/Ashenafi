import { Manrope, DM_Sans, DM_Mono } from "next/font/google";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";
import AdminShell from "@/components/AdminShell";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
  display: "swap",
});

export const metadata = {
  title: {
    default: "Knowledge Admin — Ashenafi",
    template: "%s | Knowledge Admin",
  },
  description:
    "Private AI knowledge management workspace for the Ashenafi Messle portfolio.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${dmSans.variable} ${dmMono.variable}`}
    >
      <body>
        <AdminShell>{children}</AdminShell>
      </body>
    </html>
  );
}
