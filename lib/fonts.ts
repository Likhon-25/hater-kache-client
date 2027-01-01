import { Anek_Bangla } from "next/font/google";

// One Bengali font for the whole site (Bengali + Latin glyphs).
export const anekBangla = Anek_Bangla({
  variable: "--font-anek-bangla",
  subsets: ["bengali", "latin"],
  display: "swap",
});
