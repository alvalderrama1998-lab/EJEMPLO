// routes/compras.js
const express = require("express");
const router = express.Router();

router.post("/comprar", async (req, res) => {
  const { productos } = req.body;

  if (!productos || productos.length === 0) {
    return res.status(400).json({ success: false, message: "Carrito vacío" });
  }

  try {
    const db = req.db.promise();

    // 1️⃣ Crear una nueva venta
    const [venta] = await db.query(
      "INSERT INTO ventas (fecha, total) VALUES (NOW(), ?)",
      [productos.reduce((sum, p) => sum + p.precio * p.cantidad, 0)]
    );

    const ventaId = venta.insertId;

    // 2️⃣ Insertar cada producto en detalle_ventas
    for (const p of productos) {
      await db.query(
        "INSERT INTO detalle_ventas (venta_id, producto, precio, cantidad) VALUES (?, ?, ?, ?)",
        [ventaId, p.nombre, p.precio, p.cantidad]
      );
    }

    res.json({ success: true, message: "Compra registrada", ventaId });
  } catch (error) {
    console.error("❌ Error al registrar la compra:", error);
    res.status(500).json({ success: false, message: "Error en el servidor" });
  }
});

module.exports = router;
