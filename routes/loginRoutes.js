const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");

router.post("/", (req, res) => {
  const { email, password } = req.body;
  const db = req.db;

  db.query("SELECT * FROM usuarios WHERE email = ?", [email], async (err, results) => {
    if (err) {
      return res.status(500).json({ success: false, message: "Error en la base de datos" });
    }

    if (results.length === 0) {
      return res.status(401).json({ success: false, message: "Usuario no encontrado" });
    }

    const user = results[0];
    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(401).json({ success: false, message: "Contraseña incorrecta" });
    }

    // ✅ Devolvemos el nombre y el id
    res.json({
      success: true,
      message: "Inicio de sesión exitoso",
      user: { id: user.id, nombre: user.nombre, email: user.email },
    });
  });
});

module.exports = router;
