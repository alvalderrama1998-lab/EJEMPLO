require("dotenv").config();
const express = require("express");
const path = require("path");
const mysql = require("mysql2");

const registroRoutes = require("./routes/registroRoutes");
const loginRoutes = require("./routes/loginRoutes");

const app = express();

// Conexión a MySQL
const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASS || "",
  database: process.env.DB_NAME || "login_db",
  port: process.env.DB_PORT || 3307, // 🔴 PUERTO QUE USAS
});

db.connect((err) => {
  if (err) {
    console.error("❌ Error al conectar a MySQL:", err.message);
  } else {
    console.log(`✅ Conectado a MySQL (Base de datos: ${process.env.DB_NAME})`);
  }
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// Pasamos conexión a las rutas
app.use((req, res, next) => {
  req.db = db;
  next();
});

// Rutas de autenticación
app.use("/api/auth/register", registroRoutes);
app.use("/api/auth/login", loginRoutes);

// RUTA DE COMPRAS
app.post("/api/compras", async (req, res) => {
  const { carrito } = req.body;

  if (!carrito || carrito.length === 0) {
    return res.status(400).json({ success: false, message: "El carrito está vacío" });
  }

  try {
    // Usamos promesas de mysql2 para evitar callbacks anidados
    const dbPromise = db.promise();

    // Calcular total
    const total = carrito.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);

    // 1️⃣ Insertar en tabla ventas
    const [ventaResult] = await dbPromise.query(
      "INSERT INTO ventas (fecha, total) VALUES (NOW(), ?)",
      [total]
    );

    const ventaId = ventaResult.insertId;

    // 2️⃣ Insertar cada producto en detalle_ventas
    for (const item of carrito) {
      await dbPromise.query(
        "INSERT INTO detalle_ventas (venta_id, producto, precio, cantidad, subtotal) VALUES (?, ?, ?, ?, ?)",
        [ventaId, item.nombre, item.precio, item.cantidad, item.precio * item.cantidad]
      );
    }

    res.json({ success: true, message: "Compra registrada con éxito", ventaId });

  } catch (error) {
    console.error("❌ Error al procesar compra:", error);
    res.status(500).json({ success: false, message: "Error al registrar la compra" });
  }
});

// Página principal
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
