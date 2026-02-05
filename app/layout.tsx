import "./globals.css";
import { ReactNode } from "react";

export const metadata = {
  title: "Personal Finance Tracker",
  description: "Track income, expenses, categories, and monthly summaries."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
