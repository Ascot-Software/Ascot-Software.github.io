import { defineConfig } from "vite";

export default defineConfig({
  publicDir: "public",
  build: {
    target: ["es2020", "edge88", "firefox78", "chrome87", "safari14"],
  },
});
