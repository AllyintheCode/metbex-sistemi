"use client";

import { useState } from "react";
import { useOrders } from "@/context/OrderContext";
import ReceiptModal from "@/components/ReceiptModal";

export default function Admin() {
  const { getStats, isLoading, printerName, connectPrinter, printDirectly } = useOrders();
  const [range, setRange] = useState("today");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showZReport, setShowZReport] = useState(false);
  const stats = getStats(range);

  const rangeLabels = {
    today: "Bugün",
    "24h": "Son 24 saat",
    "7d": "Son 1 həftə",
    "30d": "Son 30 gün",
    all: "Bütün vaxtlar",
  };

  if (isLoading) {
    return (
      <div className="page-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Məlumatlar yüklənir...</p>
      </div>
    );
  }

  const handlePrintZReport = async () => {
    // If Bluetooth printer is connected, logic is slightly different
    if (printerName) {
      const reportOrder = {
        _id: "REPORT",
        tableNumber: "Hesabat",
        createdAt: new Date(),
        total: stats.turnover,
        items: stats.topItems.map(item => ({
          name: item.name,
          quantity: item.count,
          price: item.total / item.count, // pseudo price
          emoji: "📊"
        }))
      };
      await printDirectly(reportOrder);
    } else {
      setShowZReport(true);
      setTimeout(() => {
        window.print();
        setShowZReport(false);
      }, 500);
    }
  };

  return (
    <div className="page-container">
      {/* Z-Report specifically for printing */}
      {showZReport && (
        <div className="only-print">
          <div style={{ padding: '20px', background: 'white', color: 'black', fontFamily: 'monospace' }}>
            <h2 style={{ textAlign: 'center', borderBottom: '1px dashed black', paddingBottom: '10px' }}>GÜN SONU (Z-HESABAT)</h2>
            <p>Tarix: {new Date().toLocaleDateString("az-AZ")} {new Date().toLocaleTimeString("az-AZ")}</p>
            <p>Dövr: {rangeLabels[range]}</p>
            <div style={{ borderBottom: '1px dashed black', margin: '15px 0' }}></div>
            
            <div style={{ marginBottom: '15px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Cəm Sifariş:</span>
                <span>{stats.orderCount}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1.2rem' }}>
                <span>Cəm Dövriyyə:</span>
                <span>{stats.turnover.toFixed(2)} ₼</span>
              </div>
            </div>

            <h3 style={{ fontSize: '0.9rem', borderBottom: '1px solid black' }}>SATIŞLAR (MƏHSUL ÜZRƏ)</h3>
            {stats.topItems.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0' }}>
                <span>{item.name} x {item.count}</span>
                <span>{item.total.toFixed(2)} ₼</span>
              </div>
            ))}
            
            <div style={{ borderTop: '1px dashed black', marginTop: '20px', textAlign: 'center', fontSize: '0.8rem' }}>
              MetbəxPro tərəfindən yaradıldı
            </div>
          </div>
        </div>
      )}

      <div className="no-print">
        <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px", flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <h1>Admin Panel</h1>
            <p>Satış statistikası və dövriyyə hesabatları</p>
          </div>

          <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
            {/* Printer Status for Admin */}
            <div style={{ 
              padding: '8px 15px', 
              background: printerName ? 'rgba(76, 175, 80, 0.1)' : 'rgba(255, 152, 0, 0.1)', 
              borderRadius: '10px', 
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              border: `1px solid ${printerName ? '#4caf50' : '#ff9800'}`
            }}>
              <span style={{ fontSize: '0.8rem', fontWeight: '700', color: printerName ? '#4caf50' : '#ff9800' }}>
                {printerName ? `✅ ${printerName}` : '🔌 PRİNTER QOŞULMAYIB'}
              </span>
              <button 
                onClick={connectPrinter}
                style={{
                  padding: '4px 8px',
                  borderRadius: '6px',
                  border: 'none',
                  background: printerName ? '#eee' : 'var(--accent-orange)',
                  color: printerName ? '#666' : 'white',
                  fontSize: '0.7rem',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                {printerName ? 'Yenilə' : 'Bağlan'}
              </button>
            </div>

            <button 
              onClick={handlePrintZReport}
              style={{
                padding: '10px 20px',
                borderRadius: '10px',
                background: 'var(--accent-blue)',
                color: 'white',
                border: 'none',
                fontWeight: '700',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <span>🖨️</span> {printerName ? 'Z-HESABAT ÇAP ET' : 'GÜN SONU ÇAP ET'}
            </button>

            <div className="filter-selector" style={{ 
              display: "flex", 
              background: "var(--bg-card)", 
              padding: "5px", 
              borderRadius: "12px", 
              border: "1px solid var(--border-color)", 
              gap: "5px" 
            }}>
              {Object.entries(rangeLabels).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setRange(key)}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "8px",
                    border: "none",
                    background: range === key ? "var(--accent-orange)" : "transparent",
                    color: range === key ? "white" : "var(--text-secondary)",
                    cursor: "pointer",
                    fontSize: "0.85rem",
                    fontWeight: "600",
                    transition: "all 0.2s",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "20px", marginBottom: "40px" }}>
          <div className="kitchen-card" style={{ padding: "24px", textAlign: "center" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: "10px" }}>💰</div>
            <div style={{ fontSize: "0.9rem", color: "var(--text-secondary)", fontWeight: "600", textTransform: "uppercase" }}>
              DÖVRİYYƏ ({rangeLabels[range]})
            </div>
            <div style={{ fontSize: "2rem", fontWeight: "800", color: "var(--accent-green)", marginTop: "5px" }}>
              {(stats.turnover || 0).toFixed(2)} ₼
            </div>
          </div>

          <div className="kitchen-card" style={{ padding: "24px", textAlign: "center" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: "10px" }}>📦</div>
            <div style={{ fontSize: "0.9rem", color: "var(--text-secondary)", fontWeight: "600", textTransform: "uppercase" }}>
              CƏMİ SİFARİŞ
            </div>
            <div style={{ fontSize: "2rem", fontWeight: "800", color: "var(--accent-blue)", marginTop: "5px" }}>
              {stats.orderCount || 0}
            </div>
          </div>

          <div className="kitchen-card" style={{ padding: "24px", textAlign: "center" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: "10px" }}>⭐</div>
            <div style={{ fontSize: "0.9rem", color: "var(--text-secondary)", fontWeight: "600", textTransform: "uppercase" }}>
              TOP MƏHSUL
            </div>
            <div style={{ fontSize: "1.4rem", fontWeight: "700", color: "var(--accent-orange)", marginTop: "5px" }}>
              {stats.topItems && stats.topItems[0]
                ? `${stats.topItems[0].emoji} ${stats.topItems[0].name}`
                : "Hələ yoxdur"}
            </div>
          </div>
        </div>

        <div className="admin-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: "30px" }}>
          <section>
            <h2 style={{ fontSize: "1.2rem", marginBottom: "15px", display: "flex", alignItems: "center", gap: "10px" }}>
              <span>🔥</span> Ən çox satılanlar
            </h2>
            <div className="kitchen-card" style={{ padding: "20px" }}>
              {!stats.topItems || stats.topItems.length === 0 ? (
                <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Məlumat yoxdur</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {stats.topItems.slice(0, 10).map((item, idx) => (
                    <div key={idx} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: "8px", borderBottom: "1px solid var(--border-color)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <span style={{ fontSize: "1.2rem" }}>{item.emoji}</span>
                        <span style={{ fontWeight: "500", fontSize: "0.95rem" }}>{item.name}</span>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontWeight: "700" }}>{item.count} ədəd</div>
                        <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>{(item.total || 0).toFixed(2)} ₼</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section>
            <h2 style={{ fontSize: "1.2rem", marginBottom: "15px", display: "flex", alignItems: "center", gap: "10px" }}>
              <span>🕒</span> Son Arxiv ({stats.filteredOrders ? stats.filteredOrders.length : 0})
            </h2>
            <div className="kitchen-card" style={{ maxHeight: "600px", overflowY: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead style={{ position: "sticky", top: 0, background: "var(--bg-card)", zIndex: 1 }}>
                  <tr style={{ borderBottom: "1px solid var(--border-active)" }}>
                    <th style={{ padding: "15px", fontSize: "0.85rem" }}>ID / MASA</th>
                    <th style={{ padding: "15px", fontSize: "0.85rem" }}>VAXT</th>
                    <th style={{ padding: "15px", fontSize: "0.85rem", textAlign: "right" }}>MƏBLƏĞ</th>
                  </tr>
                </thead>
                <tbody>
                  {!stats.filteredOrders || stats.filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan="3" style={{ padding: "30px", textAlign: "center", color: "var(--text-muted)" }}>Heç bir sifariş yoxdur</td>
                    </tr>
                  ) : (
                    stats.filteredOrders.map((order) => (
                      <tr 
                        key={order._id} 
                        style={{ borderBottom: "1px solid var(--border-color)", cursor: 'pointer' }}
                        onClick={() => setSelectedOrder(order)}
                        className="history-row"
                      >
                        <td style={{ padding: "15px" }}>
                          <div style={{ fontWeight: "700", color: "var(--accent-orange)" }}>#{order._id.slice(-5)}</div>
                          <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>Table {order.tableNumber}</div>
                        </td>
                        <td style={{ padding: "15px", fontSize: "0.85rem" }}>
                          {new Date(order.createdAt).toLocaleTimeString("az-AZ", { hour: "2-digit", minute: "2-digit" })}
                        </td>
                        <td style={{ padding: "15px", textAlign: "right", fontWeight: "700" }}>
                          {(order.total || 0).toFixed(2)} ₼
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>

      {selectedOrder && (
        <ReceiptModal 
          order={selectedOrder} 
          onClose={() => setSelectedOrder(null)} 
        />
      )}

      <style jsx>{`
        .history-row:hover {
          background: rgba(255,165,0,0.05);
        }
        @media (max-width: 1024px) {
          .admin-grid {
            grid-template-columns: 1fr !important;
          }
        }
        @media print {
          .no-print { display: none !important; }
          .only-print { display: block !important; }
          body { background: white !important; }
        }
        .only-print { display: none; }
      `}</style>
    </div>
  );
}
