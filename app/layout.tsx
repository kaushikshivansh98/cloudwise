import "./globals.css";

export const metadata = {
  title: "CloudWise | Cloud Cost Advisor",
  description: "Cloud service model and cost advisor",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}