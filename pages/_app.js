// pages/_app.js
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "../styles/global.css";

const display = Space_Grotesk({ subsets: ["latin"], weight: ["500", "600", "700"], display: "swap" });
const sans = Inter({ subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], display: "swap" });

export default function App({ Component, pageProps }) {
  return (
    <>
      {/* Set on :root so portaled dialogs get the fonts too. */}
      <style jsx global>{`
        :root {
          --font-display: ${display.style.fontFamily};
          --font-sans: ${sans.style.fontFamily};
          --font-mono: ${mono.style.fontFamily};
        }
      `}</style>
      <Component {...pageProps} />
    </>
  );
}
