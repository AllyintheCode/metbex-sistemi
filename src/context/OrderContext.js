"use client";

import { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";

import { PrinterService, ESCPOSEncoder } from "@/lib/printerService";

const OrderContext = createContext();

// Instantiate printer service outside to persist across renders
const printerService = new PrinterService();

export function OrderProvider({ children }) {
  const [orders, setOrders] = useState([]);
  const [archive, setArchive] = useState([]);
  const [toast, setToast] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [printerName, setPrinterName] = useState(null);

  const kitchenOrders = useMemo(() => orders.filter(o => o.status === "pending"), [orders]);
  const readyOrders = useMemo(() => orders.filter(o => o.status === "ready"), [orders]);
  const printedOrders = useMemo(() => archive.filter(o => o.status === "printed"), [archive]);

  // Connection logic
  const connectPrinter = async () => {
    try {
      const name = await printerService.connect();
      setPrinterName(name);
      showToast(`🔌 Printer qoşuldu: ${name}`);
    } catch (err) {
      showToast("❌ Printerə qoşulmaq mümkün olmadı", "error");
    }
  };

  const printDirectly = async (order) => {
    if (!printerName) return false;
    
    try {
      const encoder = new ESCPOSEncoder();
      encoder.initialize()
        .alignCenter()
        .bold()
        .text("METBEX PRO")
        .lineFeed()
        .bold(false)
        .text("Restoran Sistemi")
        .lineFeed()
        .text("--------------------------------")
        .lineFeed()
        .alignLeft()
        .text(`Sifaris: #${order._id ? order._id.slice(-5) : '...'}`)
        .lineFeed()
        .text(`Masa: ${order.tableNumber}`)
        .lineFeed()
        .text(`Tarix: ${new Date().toLocaleString("az-AZ")}`)
        .lineFeed()
        .text("--------------------------------")
        .lineFeed();

      order.items.forEach(item => {
        encoder.text(`${item.quantity} x ${item.name}`)
          .alignLeft()
          .text(`        ${(item.price * item.quantity).toFixed(2)} MAN`)
          .lineFeed();
      });

      encoder.text("--------------------------------")
        .lineFeed()
        .bold()
        .text(`CEMİ: ${order.total.toFixed(2)} MAN`)
        .lineFeed()
        .bold(false)
        .lineFeed()
        .alignCenter()
        .text("Nus olsun!")
        .lineFeed(4)
        .cut();

      await printerService.print(encoder.encode());
      return true;
    } catch (err) {
      console.error("Print error:", err);
      showToast("❌ Çap xətası baş verdi", "error");
      return false;
    }
  };

  // Fetch orders from MongoDB on mount
  useEffect(() => {
    async function fetchOrders() {
      try {
        const res = await fetch('/api/orders');
        if (res.ok) {
          const data = await res.json();
          setArchive(data);
          // For active orders, filter those that aren't printed yet (or as needed)
          setOrders(data.filter(o => o.status !== 'printed'));
        }
      } catch (e) {
        console.error("Failed to load data from API:", e);
      } finally {
        setIsLoading(false);
      }
    }
    fetchOrders();
  }, []);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  // Create a new order & save to DB
  const createOrder = useCallback(async (items, tableNumber, note) => {
    const orderData = {
      items: items.map((item) => ({
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        emoji: item.emoji,
      })),
      tableNumber,
      note: note || "",
      status: "pending",
      total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      });

      if (res.ok) {
        const newOrder = await res.json();
        setOrders((prev) => [newOrder, ...prev]);
        setArchive((prev) => [newOrder, ...prev]);
        showToast(`✅ Sifariş #${newOrder._id.slice(-5)} çap edildi!`);
        
        // Play notification sound
        try {
          const audio = new Audio("data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbsGczGjmI0teleS8dTYe60LuLTjA5bqW808ePWjQ0WIykzsmdiFs1NG+kz8yYhFoyMlaBo9HQqJFgMytUcJHByK6ccFI7WH+jyMinjWM+OGOEp8m3mX5PQVqCp8a0lXhMQFqEqce1knRIPliBp8e4l3tRQ1yBpcO0kXRKQlyDqcm5mHtOPVh/pcW3l31TRl+FqM24mnxNPlp+o8O1l3xSRl6EqMe4m31SQ12DpcW3l35TRl2CpMO1lnxTR2CFqci5m31SPll+pMO3mH5VR2GFqs28nH1OPVp/pMS2lnxURmGHq8y5mnlLO1p/pcW5mHxRRF+EqMa3l3tSRV2DpcW4l3xSRF+Dp8W3l3xTR2CEqMa3l3tRRF6Dp8a4mXxSRF6Ep8i5mn1RPVl+pMW3l3tRRF+Fqci5mnxQQVx/pMO1lHpPQ16DqMe3mHxQQVt/o8S3mX5TRl+FqMa4mHtQQl2Cp8e4mn5TRWCEqMa3l3tQQl6Dp8a3l3tQQl2DpsW3l3tRQ16Ep8i5mnxPQFx/pMW4mX5URmCFq8u7nH9SPVl+o8O1lHpPQ16Dpsm5m39TRV+DpMOzlHlOQFt/o8S3mX5TRl+Fr869noBSPVh9osKzknhNPll+pMa4nIBVSGKGqs28n4FVR2GGqs28n4FVR2KFqci6nH5SPlt/pMS3mH5URmCFqci5mn1TRl6EqMe3l3tQQFx/pMW3mH5URmGGq828nX5SPFl+pMS3mH5URmGGq8y7m35RPVl+pMS3mH5URmGGq8y7m35RPVp/pcW3l3tRQ16Dpsm5m39TRV+Dp8a4mHxQQl2DpsW3l3tRQ2CDqMi5m39TRF6Ep8a4mXxQQ12DpcW3l3tRQ12Dp8a4mXxRQ16Ep8e4mXxQQl2DpsW3l3tQQ12DpcO1lHlPP1x/pMW4nIBVR2KGq8y5mnlLP1qApcW3l3tQQl2DpcW3l3tRQ16Dp8a3l3tQQVx/pMO1lHpPQF2Cp8e4mXxQQl2Dp8a3mHxRQ16EqMe3mHxQQFx/pMO1lHpPQ16Dpsm6ooBXSGKGqs28n4FVR2GGqs28n4FVSGKGq8y7m35RPVl+o8O0k3dLP1qApcW4nIBWR2KGq828noFVR2GFqcm6nH1TRGCF");
          audio.volume = 0.3;
          audio.play().catch(() => {});
        } catch (e) {}
        
        return newOrder;
      }
    } catch (e) {
      console.error("Failed to create order:", e);
      showToast("❌ Sifariş bazaya yazıla bilmədi", "error");
    }
  }, [showToast]);

  const markReady = useCallback((orderId) => {
    // Note: In a full implementation, this should also call an API to update status in DB
    setOrders((prev) =>
      prev.map((order) =>
        order._id === orderId
          ? { ...order, status: "ready", readyAt: new Date().toISOString() }
          : order
      )
    );
    showToast(`✅ Sifariş hazırdır!`);
  }, [showToast]);

  const markPrinted = useCallback((orderId) => {
    setOrders((prev) =>
      prev.map((order) =>
        order._id === orderId
          ? { ...order, status: "printed", printedAt: new Date().toISOString() }
          : order
      )
    );
  }, []);

  const deleteOrder = useCallback((orderId) => {
    setOrders((prev) => prev.filter((order) => order._id !== orderId));
    showToast("🗑️ Sifariş silindi");
  }, [showToast]);

  // Get statistics for a specific range
  const getStats = useCallback((range = "today") => {
    const now = new Date();
    const safeArchive = Array.isArray(archive) ? archive : [];
    let filteredOrders = safeArchive;

    try {
      if (range === "today") {
        const today = now.toLocaleDateString("en-US");
        filteredOrders = safeArchive.filter(order => 
          order && order.createdAt && new Date(order.createdAt).toLocaleDateString("en-US") === today
        );
      } else if (range === "24h") {
        const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        filteredOrders = safeArchive.filter(order => order && order.createdAt && new Date(order.createdAt) >= dayAgo);
      } else if (range === "7d") {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        filteredOrders = safeArchive.filter(order => order && order.createdAt && new Date(order.createdAt) >= weekAgo);
      } else if (range === "30d") {
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        filteredOrders = safeArchive.filter(order => order && order.createdAt && new Date(order.createdAt) >= monthAgo);
      }
    } catch (err) {
      console.error("Filter error:", err);
      filteredOrders = [];
    }

    const turnover = filteredOrders.reduce((sum, order) => sum + (Number(order.total) || 0), 0);
    const itemSales = {};

    filteredOrders.forEach(order => {
      if (order && Array.isArray(order.items)) {
        order.items.forEach(item => {
          if (item && item.name) {
            if (!itemSales[item.name]) {
              itemSales[item.name] = { count: 0, total: 0, emoji: item.emoji || "📦" };
            }
            itemSales[item.name].count += (Number(item.quantity) || 0);
            itemSales[item.name].total += (Number(item.quantity) || 0) * (Number(item.price) || 0);
          }
        });
      }
    });

    const topItems = Object.entries(itemSales)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.count - a.count);

    return {
      orderCount: filteredOrders.length,
      turnover,
      topItems,
      filteredOrders
    };
  }, [archive]);

  return (
    <OrderContext.Provider
      value={{
        orders,
        archive,
        kitchenOrders,
        readyOrders,
        printedOrders,
        isLoading,
        createOrder,
        markReady,
        markPrinted,
        deleteOrder,
        getStats,
        toast,
        printerName,
        connectPrinter,
        printDirectly,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error("useOrders must be used within OrderProvider");
  }
  return context;
}
