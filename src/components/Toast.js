"use client";

import { useOrders } from "@/context/OrderContext";

export default function Toast() {
  const { toast } = useOrders();

  if (!toast) return null;

  return (
    <div className={`toast ${toast.type}`}>
      <span>{toast.message}</span>
    </div>
  );
}
