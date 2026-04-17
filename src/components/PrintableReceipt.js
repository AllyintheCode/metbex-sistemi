"use client";

export default function PrintableReceipt({ order }) {
  if (!order) return null;

  return (
    <div className="receipt-print">
      <div className="receipt-header">
        <h2 style={{ fontSize: '1.5rem', fontWeight: '900', marginBottom: '5px' }}>METBƏX PRO</h2>
        <p style={{ fontSize: '0.8rem', opacity: 0.8 }}>Restoran Sistemi</p>
        <p style={{ fontSize: '0.75rem', marginTop: '5px' }}>
          {new Date(order.createdAt).toLocaleDateString("az-AZ")} {new Date(order.createdAt).toLocaleTimeString("az-AZ")}
        </p>
      </div>

      <div style={{ padding: '12px 0', borderBottom: '2px dashed #000', marginBottom: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
          <strong>Sifariş:</strong>
          <span>#{order._id ? order._id.slice(-5) : '...'}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginTop: '4px' }}>
          <strong>Masa:</strong>
          <span>{order.tableNumber === "Paket" ? "Paket" : `Masa ${order.tableNumber}`}</span>
        </div>
      </div>

      <div className="receipt-items" style={{ marginBottom: '15px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: '700', borderBottom: '1px solid #eee', paddingBottom: '5px', marginBottom: '8px' }}>
          <span>MƏHSUL</span>
          <span>MƏBLƏĞ</span>
        </div>
        {order.items.map((item, idx) => (
          <div key={idx} className="receipt-row" style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: '0.85rem' }}>
            <span>{item.quantity} x {item.name}</span>
            <span>{(item.price * item.quantity).toFixed(2)} ₼</span>
          </div>
        ))}
      </div>

      {order.note && (
        <div style={{ padding: '8px', background: '#f9f9f9', fontSize: '0.8rem', marginBottom: '15px', borderLeft: '3px solid #333' }}>
          <strong>Qeyd:</strong> {order.note}
        </div>
      )}

      <div className="receipt-total" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: '900', borderTop: '2px dashed #000', paddingTop: '10px', marginTop: '5px' }}>
        <span>CƏMİ:</span>
        <span>{order.total.toFixed(2)} ₼</span>
      </div>

      <div className="receipt-footer" style={{ textAlign: 'center', marginTop: '25px', paddingTop: '15px', borderTop: '1px solid #eee' }}>
        <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: '600' }}>Nuş olsun!</p>
        <p style={{ margin: '5px 0 0', fontSize: '0.7rem', opacity: 0.6 }}>Bizi seçdiyiniz üçün təşəkkürlər</p>
        <div style={{ marginTop: '15px', fontSize: '0.6rem', opacity: 0.4 }}>
          Powered by MetbəxPro
        </div>
      </div>
    </div>
  );
}
