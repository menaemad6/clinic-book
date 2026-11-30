import type { Metadata, Viewport } from "next";
import "@once-ui-system/core/css/styles.css";
import "@once-ui-system/core/css/tokens.css";
import "./globals.css";
import "./landing.css";
import { ThemeInit } from "@once-ui-system/core";

import { APP_DOMAIN, APP_NAME } from "@/lib/brand";
import { dataStyle, style } from "@/resources/once-ui.config";
import { Providers } from "./providers";

export const metadata: Metadata = {
  metadataBase: new URL(`https://${APP_DOMAIN}`),
  title: APP_NAME,
  applicationName: APP_NAME,
  description: "Appointments without the phone tag.",
};

export const viewport: Viewport = {
  themeColor: "#3B7759",
  colorScheme: "light dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        <ThemeInit config={style} dataStyle={dataStyle} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
