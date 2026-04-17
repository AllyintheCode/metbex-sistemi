"use client";

import { useState, useEffect } from "react";
import { useOrders } from "@/context/OrderContext";

function OrderTimer({ startTime }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = new Date(startTime).getTime();
    const timer = setInterval(() => {
      setElapsed(Math.floor((Date.now() - start) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [startTime]);

  const minutes = Math.floor(elapsed / 60);
  const seconds = elapsed % 60;
  
  let statusClass = "normal";
  if (minutes >= 10) statusClass = "urgent";
  else if (minutes >= 5) statusClass = "warning";

  return (
    <div className={`timer ${statusClass}`}>
      <span>⏱️</span>
      {minutes}:{seconds.toString().padStart(2, "0")}
    </div>
  );
}

export default function Kitchen() {
  const { kitchenOrders, markReady } = useOrders();

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Metbəx Paneli</h1>
        <p>Aktiv sifarişlər və hazırlıq prosesi</p>
      </div>

      {kitchenOrders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🍳</div>
          <h3>Hal-hazırda sifariş yoxdur</h3>
          <p>Yeni sifariş gəldikdə burada görünəcək.</p>
        </div>
      ) : (
        <div className="kitchen-grid">
          {kitchenOrders.map((order) => (
            <div key={order._id} className="kitchen-card">
              <div className="kitchen-card-header">
                <div>
                  <div className="order-id">#{order._id.slice(-5)}</div>
                  <div className="order-time">
                    {new Date(order.createdAt).toLocaleTimeString("az-AZ", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </div>
                <div className="table-info">
                  <span>📍</span> {order.tableNumber === "Paket" ? "Paket" : `Masa ${order.tableNumber}`}
                </div>
              </div>

              <div className="kitchen-card-items">
                {order.items.map((item, idx) => (
                  <div key={idx} className="kitchen-item">
                    <div className="item-left">
                      <div className="item-qty">{item.quantity}</div>
                      <div className="item-name">{item.name}</div>
                    </div>
                  </div>
                ))}
                
                {order.note && (
                  <div className="order-note-display" style={{ 
                    marginTop: '12px', 
                    padding: '8px', 
                    background: 'rgba(255,255,255,0.03)', 
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    color: 'var(--accent-yellow)',
                    borderLeft: '3px solid var(--accent-yellow)'
                  }}>
                    <strong>Qeyd:</strong> {order.note}
                  </div>
                )}
              </div>

              <div className="kitchen-card-footer">
                <OrderTimer startTime={order.createdAt} />
                <button
                  className="btn-ready"
                  onClick={() => markReady(order._id)}
                >
                  <span>✅</span> HAZIRDIR
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
