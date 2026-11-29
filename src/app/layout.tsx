import type { Metadata } from "next";
import "@once-ui-system/core/css/styles.css";
import "@once-ui-system/core/css/tokens.css";
import "./globals.css";
import "./landing.css";
import { ThemeInit } from "@once-ui-system/core";

import { dataStyle, fonts, style } from "@/resources/once-ui.config";
import { Providers } from "./providers";

const fontVariables = [
  fonts.heading?.variable,
  fonts.body?.variable,
  fonts.label?.variable,
  fonts.code?.variable,
]
  .filter(Boolean)
  .join(" ");

export const metadata: Metadata = {
  title: "ClinicBook",
  description: "Multi-tenant doctor booking.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr" className={fontVariables} suppressHydrationWarning>
      <head>
        <ThemeInit config={style} dataStyle={dataStyle} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
