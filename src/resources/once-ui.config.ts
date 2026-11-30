import { defineConfig } from "@once-ui-system/core/config";

export const { baseURL, style, dataStyle } = defineConfig({
  baseURL: "http://localhost:3000",
  style: {
    theme: "system",
    defaultTheme: "light",
    neutral: "sand",
    brand: "custom",
    brandSeed: "#3B7759",
    accent: "custom",
    accentSeed: "#7E6438",
    solid: "color",
    solidStyle: "flat",
    border: "conservative",
    surface: "filled",
    transition: "micro",
    scaling: "100",
    density: "normal",
    pageBackground: { light: "#F7F5F0", dark: "#0E1411" },
    surfaceBackground: { light: "#FFFDF9", dark: "#161E1A" },
  },
  dataStyle: {
    variant: "gradient",
    mode: "categorical",
  },
});
