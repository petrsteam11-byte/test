import { Roboto } from "next/font/google";
import "@/app/(main)/globals.css";

const roboto = Roboto({
  weight: ["100", "200", "300", "400"],
  subsets: ["latin"],
  preload: true,
})

export const metadata = {
  title: "SPŠE API",
  description: "Webové rozhraní pro SPŠE API",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="cs" suppressHydrationWarning>
      <body className={`${roboto.className} antialiased transition-colors-100 relative`}>
        {children}
      </body>
    </html>
  );
}
