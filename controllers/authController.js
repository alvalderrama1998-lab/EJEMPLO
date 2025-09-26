const bcrypt = require("bcrypt");

exports.registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.json({ success: false, message: "Todos los campos son obligatorios" });
  }

  try {
    const db = req.db;

    // Verificar si el email ya existe
    db.query("SELECT * FROM usuarios WHERE email = ?", [email], async (err, results) => {
      if (err) return res.status(500).json({ success: false, message: "Error en el servidor" });
      if (results.length > 0) {
        return res.json({ success: false, message: "El correo ya está registrado" });
      }

      // Hashear la contraseña
      const hashedPassword = await bcrypt.hash(password, 10);

      // Insertar usuario en tu estructura
      db.query(
        "INSERT INTO usuarios (nombre_usuario, email, password_hash) VALUES (?, ?, ?)",
        [name, email, hashedPassword],
        (err) => {
          if (err) return res.status(500).json({ success: false, message: "Error al registrar" });
          res.json({ success: true, message: "Usuario registrado correctamente" });
        }
      );
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error en el servidor" });
  }
};

exports.loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.json({ success: false, message: "Correo y contraseña requeridos" });
  }

  try {
    const db = req.db;

    db.query("SELECT * FROM usuarios WHERE email = ?", [email], async (err, results) => {
      if (err) return res.status(500).json({ success: false, message: "Error en el servidor" });
      if (results.length === 0) {
        return res.json({ success: false, message: "Credenciales inválidas" });
      }

      const user = results[0];

      // Comparar contraseña ingresada con la almacenada en password_hash
      const isMatch = await bcrypt.compare(password, user.password_hash);

      if (!isMatch) {
        return res.json({ success: false, message: "Credenciales inválidas" });
      }

      res.json({ success: true, message: "Login exitoso", user: { id: user.id, nombre: user.nombre_usuario } });
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error en el servidor" });
  }
};
