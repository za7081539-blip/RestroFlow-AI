import "./globals.css";

export const metadata = {
  title: "RestroFlow AI | Restaurant Management",
  description:
    "Manage restaurant orders, staff, menu, kitchen and customers with RestroFlow AI.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}