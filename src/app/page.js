"use client";

import Link from "next/link";

export default function Home() {
  return (
    <div className="home-container">
      <h1 className="home-title">MetbəxPro</h1>
      <p className="home-subtitle">
        Sifarişləri daxil edin və birbaşa çek çap edin — sürətli və asan kassa sistemi.
      </p>

      <div className="home-cards" style={{ justifyContent: 'center' }}>
        <Link href="/kassa" className="home-card">
          <div className="card-icon">🧾</div>
          <h3>Kassa Terminalı</h3>
          <p>Yeni sifariş yaradın və birbaşa çek çap edin</p>
        </Link>

        <Link href="/admin" className="home-card">
          <div className="card-icon">📊</div>
          <h3>Admin Panel</h3>
          <p>Satış statistikasına və sifariş arxivinə baxın</p>
        </Link>
      </div>
    </div>
  );
}
