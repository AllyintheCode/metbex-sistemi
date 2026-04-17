"use client";

import { useState, useRef } from "react";
import { useOrders } from "@/context/OrderContext";
import { MENU_ITEMS, CATEGORIES, TABLE_COUNT } from "@/data/menu";
import PrintableReceipt from "@/components/PrintableReceipt";

export default function Kassa() {
  const { createOrder, printerName, connectPrinter, printDirectly } = useOrders();
  const [activeCategory, setActiveCategory] = useState("Hamısı");
  const [currentOrder, setCurrentOrder] = useState([]);
  const [tableNumber, setTableNumber] = useState("1");
  const [note, setNote] = useState("");
  const [lastOrder, setLastOrder] = useState(null);

  const filteredItems = activeCategory === "Hamısı" 
    ? MENU_ITEMS 
    : MENU_ITEMS.filter(item => item.category === activeCategory);

  const addToOrder = (item) => {
    setCurrentOrder(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeFromOrder = (id) => {
    setCurrentOrder(prev => {
      const existing = prev.find(i => i.id === id);
      if (existing.quantity > 1) {
        return prev.map(i => i.id === id ? { ...i, quantity: i.quantity - 1 } : i);
      }
      return prev.filter(i => i.id !== id);
    });
  };

  const total = currentOrder.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleSendOrder = async () => {
    if (currentOrder.length === 0) return;
    
    // Create the order
    const order = await createOrder(currentOrder, tableNumber, note);
    if (!order) return; // Prevent printing if creation failed

    setLastOrder(order);
    
    // Attempt Direct Printing if Bluetooth is connected
    let directPrinted = false;
    if (printerName) {
      directPrinted = await printDirectly(order);
    }

    // Clear the form
    setCurrentOrder([]);
    setNote("");

    // Fallback to Browser Print only if no bluetooth printer or direct print failed
    if (!directPrinted) {
      setTimeout(() => {
        window.print();
        setLastOrder(null);
      }, 500);
    } else {
      // If direct printed, we don't need the lastOrder for PrintableReceipt anymore
      setTimeout(() => setLastOrder(null), 100);
    }
  };

  return (
    <div className="page-container">
      <div className="no-print">
        <div className="page-header">
          <h1>Kassa Terminalı</h1>
          <p>Sifarişləri daxil edin və çek çap edin</p>
        </div>

        <div className="cashier-layout">
          <div className="menu-section">
            <div className="category-tabs">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  className={`category-tab ${activeCategory === cat ? 'active' : ''}`}
                  onClick={() => setActiveCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="menu-grid">
              {filteredItems.map(item => (
                <div key={item.id} className="menu-item" onClick={() => addToOrder(item)}>
                  <span className="emoji">{item.emoji}</span>
                  <div className="name">{item.name}</div>
                  <div className="price">{item.price.toFixed(2)} ₼</div>
                </div>
              ))}
            </div>
          </div>

          <div className="order-panel">
            {/* Printer Connection Status */}
            <div style={{ 
              padding: '12px', 
              background: printerName ? 'rgba(76, 175, 80, 0.1)' : 'rgba(255, 152, 0, 0.1)', 
              borderRadius: '12px', 
              marginBottom: '15px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              border: `1px solid ${printerName ? '#4caf50' : '#ff9800'}`
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '1.2rem' }}>{printerName ? '✅' : '🔌'}</span>
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: '700', color: printerName ? '#4caf50' : '#ff9800' }}>
                    {printerName ? 'PRİNTER QOŞULDU' : 'PRİNTER QOŞULMAYIB'}
                  </div>
                  {printerName && <div style={{ fontSize: '0.7rem' }}>{printerName}</div>}
                </div>
              </div>
              <button 
                onClick={connectPrinter}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: 'none',
                  background: printerName ? '#eee' : 'var(--accent-orange)',
                  color: printerName ? '#666' : 'white',
                  fontSize: '0.75rem',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                {printerName ? 'Yenilə' : 'Bağlan'}
              </button>
            </div>

            <div className="order-panel-header">
              <h2>
                <span>📝</span> Cari Sifariş
              </h2>
              <span className="order-count">{currentOrder.length} element</span>
            </div>

            <div className="table-selector">
              <label>Masa:</label>
              <select value={tableNumber} onChange={(e) => setTableNumber(e.target.value)}>
                {Array.from({ length: TABLE_COUNT }, (_, i) => (
                  <option key={i + 1} value={i + 1}>Masa {i + 1}</option>
                ))}
                <option value="Paket">Paket Sifariş</option>
              </select>
            </div>

            <div className="order-items">
              {currentOrder.length === 0 ? (
                <div className="order-empty">
                  <div className="empty-icon">🛒</div>
                  <p>Sifariş boşdur</p>
                </div>
              ) : (
                currentOrder.map(item => (
                  <div key={item.id} className="order-item">
                    <div className="item-info">
                      <div className="item-name">{item.name}</div>
                      <div className="item-price">{item.price.toFixed(2)} ₼</div>
                    </div>
                    <div className="qty-controls">
                      <button className="qty-btn remove" onClick={() => removeFromOrder(item.id)}>-</button>
                      <span className="qty-value">{item.quantity}</span>
                      <button className="qty-btn" onClick={() => addToOrder(item)}>+</button>
                    </div>
                    <div className="item-total">
                      {(item.price * item.quantity).toFixed(2)} ₼
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="order-footer">
              <textarea
                className="note-input"
                placeholder="Sifariş qeydi (məs: duzsuz olsun...)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows="2"
              />
              <div className="order-total-row">
                <span className="order-total-label">Cəmi:</span>
                <span className="order-total-value">{total.toFixed(2)} ₼</span>
              </div>
              <button
                className="btn-send-order"
                disabled={currentOrder.length === 0}
                onClick={handleSendOrder}
              >
                <span>🖨️</span> {printerName ? 'BİRBAŞA ÇAP ET' : 'SİFARİŞİ TAMAMLA VƏ ÇAP ET'}
              </button>
              {currentOrder.length > 0 && (
                <button className="btn-clear" onClick={() => setCurrentOrder([])}>
                  Təmizlə
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Printing Area */}
      <div className="only-print" style={{ display: 'none' }}>
        <style dangerouslySetInnerHTML={{ __html: `
          @media print {
            .no-print { display: none !important; }
            .only-print { display: block !important; }
            body { background: white !important; }
          }
        ` }} />
        {lastOrder && <PrintableReceipt order={lastOrder} />}
      </div>
    </div>
  );
}
