import mongoose from 'mongoose';

const OrderItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true },
  emoji: { type: String },
});

const OrderSchema = new mongoose.Schema({
  items: [OrderItemSchema],
  tableNumber: { type: String, required: true },
  note: { type: String, default: "" },
  status: { type: String, enum: ['pending', 'ready', 'printed'], default: 'pending' },
  total: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now },
  printedAt: { type: Date },
}, { 
  timestamps: true 
});

// Avoid overwriting model if it already exists
export default mongoose.models.Order || mongoose.model('Order', OrderSchema);
