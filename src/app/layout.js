
import Navbar from "@/components/Navbar";
import "./globals.css";
import SmoothScroller from "@/components/SmoothScroller";
import { Inter, JetBrains_Mono } from "next/font/google";
import Loader from "@/components/Loader";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata = {
  title: "Portfolio",
  description: "My personal portfolio",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Navbar />
        <SmoothScroller>
          <Loader />
          {children}
        </SmoothScroller>
      </body>
    </html>
  );
}
