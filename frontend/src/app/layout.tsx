import type { Metadata } from "next";
import Navigation from "@/components/Navigation";
import "./globals.css";

export const metadata: Metadata = {
  title: "ValleySpeak AI - Learn Silicon Valley Jargon",
  description: "Master startup terminology with AI-powered learning",
  icons: {
    icon: "🚀",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Navigation />
        <main className="min-h-screen">{children}</main>
        <footer className="bg-gray-800 text-white text-center py-6 mt-12">
          <p>&copy; 2026 ValleySpeak AI. Learn startup jargon with AI coaching.</p>
        </footer>
      </body>
    </html>
  );
}
