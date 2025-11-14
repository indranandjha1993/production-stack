import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Orrava - AI Agents Reimagined",
  description: "Advanced AI chat interface with voice and text capabilities",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta name="permissions-policy" content="camera=*, microphone=*, clipboard-write=*, autoplay=*, geolocation=*" />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
