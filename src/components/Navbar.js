"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useOrders } from "@/context/OrderContext";

export default function Navbar() {
  const pathname = usePathname();
  const { kitchenOrders, readyOrders } = useOrders();

  return (
    <nav className="navbar">
      <Link href="/" className="navbar-brand">
        <span className="icon">🔥</span>
        <span>MetbəxPro</span>
      </Link>

      <div className="navbar-links">
        <Link
          href="/kassa"
          className={`nav-link ${pathname === "/kassa" ? "active" : ""}`}
        >
          <span>🧾</span>
          <span>Kassa</span>
        </Link>

        <Link
          href="/admin"
          className={`nav-link ${pathname === "/admin" ? "active" : ""}`}
        >
          <span>📊</span>
          <span>Admin</span>
        </Link>
      </div>
    </nav>
  );
}
