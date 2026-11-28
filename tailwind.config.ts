import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  /**
   * 悬停效果仅在真正支持悬停的设备生效（编译为 @media (hover: hover) and (pointer: fine)）。
   * 触屏设备不再有 hover 态，避免点选后悬停高亮「粘」在复用的选项 DOM 上，
   * 导致进入下一题时仍看到上一题的加深效果。
   */
  future: {
    hoverOnlyWhenSupported: true,
  },
  theme: {
    extend: {
      colors: {
        ink: "#0B0B0B",
        paper: "#F4F1E8",
        warn: "#F5E60A",
        alert: "#FF5C00",
        hot: "#E4002B",
        cattle: "#6B4B2A",
      },
      fontFamily: {
        display: [
          "Smiley Sans",
          "PingFang SC",
          "Hiragino Sans GB",
          "Microsoft YaHei",
          "sans-serif",
        ],
        sans: [
          "PingFang SC",
          "Hiragino Sans GB",
          "Microsoft YaHei",
          "system-ui",
          "sans-serif",
        ],
        mono: ["JetBrains Mono", "SFMono-Regular", "Menlo", "monospace"],
        poster: [
          "NMTI Sans",
          "PingFang SC",
          "Hiragino Sans GB",
          "Microsoft YaHei",
          "sans-serif",
        ],
      },
      boxShadow: {
        brutal: "6px 6px 0 #0B0B0B",
        "brutal-sm": "3px 3px 0 #0B0B0B",
        "brutal-lg": "10px 10px 0 #0B0B0B",
      },
    },
  },
  plugins: [],
};

export default config;