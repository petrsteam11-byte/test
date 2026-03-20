import React from 'react';
import { ThemeProvider } from "@/components/theme-provider";

export const metadata = {
  title: 'Webový editor SPI API',
  description: 'Webový editor pro vytváření jednoduchých podstránek pro moduly SPI API.',
};

export default function EditorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ThemeProvider
      attribute="class"
      forcedTheme="light"
      enableSystem={false}
    >
      <div className="min-h-screen bg-white text-black">
        {children}
      </div>
    </ThemeProvider>
  );
}
