import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, index: true },
    stock: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Búsqueda por texto simple
productSchema.index({ name: "text", description: "text" });
// Orden frecuente (precio, fecha, categoría)
productSchema.index({ price: 1, createdAt: -1, category: 1 });

export default mongoose.model("Product", productSchema);
