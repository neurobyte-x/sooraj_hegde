import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sooraj Hegde — Software Engineer",
  description:
    "Sooraj Hegde is an SDE intern at HealthEdge building software systems, full stack applications, and AI products.",
  keywords: [
    "Sooraj Hegde",
    "competitive programming",
    "AI engineer",
    "full stack developer",
    "LangChain",
    "FastAPI",
    "React",
    "portfolio",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var saved = localStorage.getItem('request-world-theme');
                  document.documentElement.dataset.theme = saved === 'dark' || saved === 'light' ? saved : 'dark';
                } catch (e) {}
              })()
            `,
          }}
        />
      </head>
      <body className="antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
