import { Manrope, DM_Sans, DM_Mono } from "next/font/google";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { AIChatProvider } from "@/components/ai/AIChatContext";
import AIChatWidget from "@/components/ai/AIChatWidget";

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
    default: "Ashenafi Messle — Software Engineer",
    template: "%s | Ashenafi Messle",
  },
  description:
    "Personal portfolio of Ashenafi Messle — Software Engineer, Full-Stack Developer, Mobile Application Developer, and AI Developer based in Ethiopia.",
  icons: {
    icon: "/images/Gemini_Generated_Image_8096d826949814f5.jpeg",
    shortcut: "/images/Gemini_Generated_Image_8096d826949814f5.jpeg",
    apple: "/images/Gemini_Generated_Image_8096d826949814f5.jpeg",
  },
  keywords: [
    "Ashenafi Messle",
    "Software Engineer",
    "Full-Stack Developer",
    "Mobile Application Developer",
    "AI Developer",
    "Next.js",
    "React Native",
    "Ethiopia",
  ],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${dmSans.variable} ${dmMono.variable}`}
    >
      <body>
        <AIChatProvider>
          <Navbar />
          <main>{children}</main>
          <Footer />
          <AIChatWidget />
        </AIChatProvider>
      </body>
    </html>
  );
}
