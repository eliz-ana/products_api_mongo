import express from "express";
import cors from "cors";
import morgan from "morgan";
import productsRouter from "./routes/products.routes.js";
import { errorHandler, notFound } from "./middlewares/error.middleware.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/", (req, res) => {
  res.json({ ok: true, name: "products-api-mongo", version: "1.0.0" });
});

app.use("/api/products", productsRouter);

// 404 y manejo de errores
app.use(notFound);
app.use(errorHandler);

export default app;
