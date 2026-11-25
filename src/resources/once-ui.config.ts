import { defineConfig } from "@once-ui-system/core/config";
import { Geist, Geist_Mono } from "next/font/google";

const heading = Geist({
  subsets: ["latin"],
  variable: "--font-heading",
});

const body = Geist({
  subsets: ["latin"],
  variable: "--font-body",
});

const label = Geist({
  subsets: ["latin"],
  variable: "--font-label",
});

const code = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-code",
});

export const { baseURL, fonts, style, dataStyle } = defineConfig({
  baseURL: "http://localhost:3000",
  fonts: { heading, body, label, code },
  style: {
    theme: "system",
    defaultTheme: "light",
    neutral: "gray",
    brand: "blue",
    accent: "indigo",
    solid: "contrast",
    solidStyle: "flat",
    border: "playful",
    surface: "filled",
    transition: "all",
    scaling: "100",
    density: "normal",
  },
  dataStyle: {
    variant: "gradient",
    mode: "categorical",
  },
});
