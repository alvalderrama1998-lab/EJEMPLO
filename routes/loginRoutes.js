const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");

router.post("/login", (req, res) => {
  const { email, password } = req.body;
  const db = req.db;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Todos los campos son obligatorios",
    });
  }

  db.query("SELECT * FROM usuarios WHERE email = ?", [email], async (err, results) => {
    if (err) {
      console.error("❌ Error en la base de datos:", err);
      return res.status(500).json({ success: false, message: "Error en la base de datos" });
    }

    if (results.length === 0) {
      return res.status(401).json({ success: false, message: "Usuario no encontrado" });
    }

    const user = results[0];

    try {
      const match = await bcrypt.compare(password, user.password);
      if (!match) {
        return res.status(401).json({ success: false, message: "Contraseña incorrecta" });
      }

      // ✅ Respuesta correcta con el nombre del usuario
      res.json({
        success: true,
        message: "Inicio de sesión exitoso",
        user: {
          id: user.id,
          nombre_usuario: user.nombre_usuario, // 👈 IMPORTANTE
          email: user.email,
        },
      });
    } catch (error) {
      console.error("❌ Error al comparar contraseñas:", error);
      return res.status(500).json({ success: false, message: "Error interno del servidor" });
    }
  });
});

module.exports = router;
