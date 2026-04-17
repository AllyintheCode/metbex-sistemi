"use client";

import { useOrders } from "@/context/OrderContext";
import { useState } from "react";
import PrintableReceipt from "@/components/PrintableReceipt";

export default function Receipts() {
  const { readyOrders, printedOrders, deleteOrder, markPrinted } = useOrders();
  const [printingOrder, setPrintingOrder] = useState(null);

  const allReady = [...readyOrders, ...printedOrders];

  const handlePrint = (order) => {
    setPrintingOrder(order);
    markPrinted(order._id);
    setTimeout(() => {
      window.print();
      setPrintingOrder(null);
    }, 100);
  };

  return (
    <div className="page-container">
      <div className="no-print">
        <div className="page-header">
          <h1>Çek Aparatı</h1>
          <p>Hazır sifarişlərin çekini çap edin və arxivə baxın</p>
        </div>

        {allReady.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🖨️</div>
            <h3>Hazır sifariş yoxdur</h3>
            <p>Metbəxdə hazır olan sifarişlər burada görünəcək.</p>
          </div>
        ) : (
          <div className="receipt-list">
            {allReady.map((order) => (
              <div key={order._id} className="receipt-card">
                <div className="receipt-card-header">
                  <div>
                    <span className={`receipt-status ${order.status === "ready" ? "ready" : "pending"}`}>
                      {order.status === "ready" ? "Yeni Hazır" : "Çap Edilib"}
                    </span>
                    <div style={{ marginTop: '8px', fontWeight: '800' }}>#{order._id.slice(-5)}</div>
                  </div>
                  <div className="table-info">
                     Masa {order.tableNumber}
                  </div>
                </div>

                <div style={{ padding: '16px 20px' }}>
                  {order.items.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '0.9rem' }}>
                      <span>{item.quantity}x {item.name}</span>
                      <span>{(item.quantity * item.price).toFixed(2)} ₼</span>
                    </div>
                  ))}
                  <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', fontWeight: '700', color: 'var(--accent-orange)' }}>
                    <span>Cəmi:</span>
                    <span>{order.total.toFixed(2)} ₼</span>
                  </div>
                </div>

                <div className="kitchen-card-footer">
                  <button className="btn-print" onClick={() => handlePrint(order)}>
                    <span>🖨️</span> TƏKRAR ÇAP ET
                  </button>
                  <button 
                    className="btn-clear" 
                    style={{ marginTop: 0, width: 'auto', padding: '0 12px' }}
                    onClick={() => deleteOrder(order._id)}
                  >
                    Sil
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Hidden print area */}
      <div className="only-print" style={{ display: 'none' }}>
        <style dangerouslySetInnerHTML={{ __html: `
          @media print {
            .no-print { display: none !important; }
            .only-print { display: block !important; }
            body { background: white !important; }
          }
        ` }} />
        {printingOrder && <PrintableReceipt order={printingOrder} />}
      </div>
    </div>
  );
}
