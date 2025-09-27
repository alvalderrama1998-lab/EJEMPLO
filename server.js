require("dotenv").config();
const express = require("express");
const path = require("path");
const mysql = require("mysql2");

const registroRoutes = require("./routes/registroRoutes");
const loginRoutes = require("./routes/loginRoutes");

const app = express();

// ✅ Conexión a MySQL
const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASS || "",
  database: process.env.DB_NAME || "login_db",
  port: process.env.DB_PORT || 3307, // Ajusta si tu MySQL usa otro puerto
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

// ✅ Pasar conexión a todas las rutas
app.use((req, res, next) => {
  req.db = db;
  next();
});

// ✅ Montamos las rutas con prefijo claro
app.use("/api/auth/register", registroRoutes); // ahora la ruta es /api/auth/register
app.use("/api/auth/login", loginRoutes); // ahora la ruta es /api/auth/login

// ✅ Endpoint de compras
app.post("/api/compras", async (req, res) => {
  const { carrito } = req.body;

  if (!carrito || carrito.length === 0) {
    return res.status(400).json({ success: false, message: "El carrito está vacío" });
  }

  try {
    const dbPromise = db.promise();
    const total = carrito.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);

    const [ventaResult] = await dbPromise.query(
      "INSERT INTO ventas (fecha, total) VALUES (NOW(), ?)",
      [total]
    );

    const ventaId = ventaResult.insertId;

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

// ✅ Página principal
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ✅ Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
