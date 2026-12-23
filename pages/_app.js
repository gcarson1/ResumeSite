// pages/_app.js
import { Archivo } from "next/font/google";
import "../styles/global.css";

const sans = Archivo({ subsets: ["latin"], axes: ["wdth"], display: "swap" });

export default function App({ Component, pageProps }) {
  return (
    <>
      {/* Set on :root so portaled dialogs get the font too. */}
      <style jsx global>{`
        :root {
          --font-sans: ${sans.style.fontFamily};
        }
      `}</style>
      <Component {...pageProps} />
    </>
  );
}
