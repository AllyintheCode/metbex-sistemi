"use client";

import React from 'react';

export default function ReceiptModal({ order, onClose }) {
  if (!order) return null;

  return (
    <div className="modal-overlay" onClick={onClose} style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.7)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      backdropFilter: 'blur(4px)'
    }}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{
        background: 'var(--bg-card)',
        padding: '30px',
        borderRadius: '16px',
        width: '100%',
        maxWidth: '450px',
        boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
        border: '1px solid var(--border-color)',
        color: 'var(--text-primary)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '1.5rem', color: 'var(--accent-orange)' }}>Elektron Çek</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Sifariş ID: #{order._id.slice(-5)}</p>
        </div>

        <div style={{ padding: '15px 0', borderTop: '1px dashed var(--border-color)', borderBottom: '1px dashed var(--border-color)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span>Masa:</span>
            <span style={{ fontWeight: '700' }}>{order.tableNumber === "Paket" ? "Paket" : `Masa ${order.tableNumber}`}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Tarix:</span>
            <span style={{ fontWeight: '600' }}>{new Date(order.createdAt).toLocaleDateString("az-AZ")} {new Date(order.createdAt).toLocaleTimeString("az-AZ", { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        </div>

        <div style={{ margin: '20px 0' }}>
          <h4 style={{ marginBottom: '10px', fontSize: '0.95rem', opacity: 0.8 }}>Məhsullar:</h4>
          {order.items.map((item, idx) => (
            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span>{item.emoji} {item.name} x {item.quantity}</span>
              <span style={{ fontWeight: '600' }}>{(item.price * item.quantity).toFixed(2)} ₼</span>
            </div>
          ))}
        </div>

        {order.note && (
          <div style={{ padding: '10px', background: 'rgba(255,165,0,0.05)', borderRadius: '8px', marginBottom: '20px', fontSize: '0.85rem' }}>
             <strong>Qeyd:</strong> {order.note}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '15px', borderTop: '2px solid var(--border-color)', fontSize: '1.2rem', fontWeight: '800' }}>
          <span>Cəmi:</span>
          <span style={{ color: 'var(--accent-green)' }}>{order.total.toFixed(2)} ₼</span>
        </div>

        <button 
          onClick={onClose}
          style={{
            width: '100%',
            marginTop: '30px',
            padding: '12px',
            borderRadius: '10px',
            background: 'var(--accent-orange)',
            color: 'white',
            border: 'none',
            fontWeight: '700',
            cursor: 'pointer'
          }}
        >
          Bağla
        </button>
      </div>
    </div>
  );
}
