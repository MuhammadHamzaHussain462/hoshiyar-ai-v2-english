import "./globals.css";

export const metadata = {
  title: "HOSHIYAR AI — Scam Shield",
  description: "Check First. Trust Later. Simple scam protection for Pakistani families.",
};

export const viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
