import "./globals.css";
import { OrderProvider } from "@/context/OrderContext";
import Navbar from "@/components/Navbar";
import Toast from "@/components/Toast";

export const metadata = {
  title: "MetbəxPro - Restoran Sifariş Sistemi",
  description: "Kassa, metbəx və çek idarəetmə sistemi",
};

export default function RootLayout({ children }) {
  return (
    <html lang="az">
      <body>
        <OrderProvider>
          <Navbar />
          <main>{children}</main>
          <Toast />
        </OrderProvider>
      </body>
    </html>
  );
}
