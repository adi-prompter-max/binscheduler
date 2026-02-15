import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bin Day - Waste Collection Reminder",
  description: "Keep track of your waste collection schedule in Elmshorn",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
