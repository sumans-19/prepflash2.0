import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    mode === 'development' &&
    componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@features": path.resolve(__dirname, "./src/features"),
      "@interview": path.resolve(__dirname, "./src/features/interview"),
      "@chat-practice": path.resolve(__dirname, "./src/features/chat-practice"),
      "@profile": path.resolve(__dirname, "./src/features/profile"),
      "@aptitude": path.resolve(__dirname, "./src/features/aptitude"),
      "@jobs": path.resolve(__dirname, "./src/features/jobs"),
      "@community": path.resolve(__dirname, "./src/features/community"),
      "@learning": path.resolve(__dirname, "./src/features/learning"),
      "@projects": path.resolve(__dirname, "./src/features/projects"),
      "@resume": path.resolve(__dirname, "./src/features/resume"),
      "@behavioral": path.resolve(__dirname, "./src/features/behavioral"),
      "@news": path.resolve(__dirname, "./src/features/news"),
      "@prep-kit": path.resolve(__dirname, "./src/features/prep-kit"),
      "@shared": path.resolve(__dirname, "./src/shared"),
      "@core": path.resolve(__dirname, "./src/core"),
      "@components": path.resolve(__dirname, "./src/shared/components"),
      "@layouts": path.resolve(__dirname, "./src/shared/layouts"),
      "@hooks": path.resolve(__dirname, "./src/shared/hooks"),
      "@utils": path.resolve(__dirname, "./src/shared/utils"),
      "@services": path.resolve(__dirname, "./src/core/services"),
      "@types": path.resolve(__dirname, "./src/core/types"),
      "@auth": path.resolve(__dirname, "./src/core/auth"),
      "@config": path.resolve(__dirname, "./src/core/config"),
      "@constants": path.resolve(__dirname, "./src/core/constants"),
    },
  },
}));
