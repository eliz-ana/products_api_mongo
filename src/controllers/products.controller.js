import Product from "../models/product.model.js";
import { parseQuery } from "../utils/query.js";

// GET /api/products
export const getProducts = async (req, res, next) => {
  try {
    const { filter, textSearch, sort, page, limit, skip } = parseQuery(
      req.query
    );

    const mongoFilter = textSearch ? { ...filter, ...textSearch } : filter;

    const [items, total] = await Promise.all([
      Product.find(mongoFilter).sort(sort).skip(skip).limit(limit).lean(),
      Product.countDocuments(mongoFilter),
    ]);

    res.json({
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      items,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/products/:id
export const getProductById = async (req, res, next) => {
  try {
    const item = await Product.findById(req.params.id).lean();
    if (!item) return res.status(404).json({ error: "Product not found" });
    res.json(item);
  } catch (err) {
    next(err);
  }
};

// POST /api/products
export const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      price,
      category,
      description = "",
      stock = 0,
      isActive = true,
    } = req.body;

    if (!name || typeof price === "undefined") {
      return res.status(400).json({ error: "name and price are required" });
    }
    if (price < 0) return res.status(400).json({ error: "price must be >= 0" });
    if (stock < 0) return res.status(400).json({ error: "stock must be >= 0" });

    const created = await Product.create({
      name,
      price,
      category,
      description,
      stock,
      isActive,
    });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};

// PUT /api/products/:id
export const updateProduct = async (req, res, next) => {
  try {
    const { price, stock } = req.body;
    if (typeof price !== "undefined" && price < 0)
      return res.status(400).json({ error: "price must be >= 0" });
    if (typeof stock !== "undefined" && stock < 0)
      return res.status(400).json({ error: "stock must be >= 0" });

    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) return res.status(404).json({ error: "Product not found" });
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/products/:id
export const deleteProduct = async (req, res, next) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id).lean();
    if (!deleted) return res.status(404).json({ error: "Product not found" });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};
