import { Mona_Sans } from "next/font/google";
import "./globals.css";
import PreloadWrapper from "./Preload";

const monaSans = Mona_Sans({
  variable: "--font-mona-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "Test Case ",
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={monaSans.variable}>
      <head>
        <link
          href="https://api.fontshare.com/v2/css?f[]=switzer@400,500,600,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased font-sans text-foreground bg-background min-h-screen flex flex-col">
          <PreloadWrapper>{children}</PreloadWrapper>
      </body>
    </html>
  );
}
