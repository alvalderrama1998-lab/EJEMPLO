// controllers/registroController.js
const bcrypt = require("bcryptjs");

exports.registrarUsuario = async (req, res) => {
  const { nombre_usuario, email, password } = req.body;

  // Validar datos de entrada
  if (!nombre_usuario || !email || !password) {
    return res.status(400).json({ success: false, message: "Todos los campos son obligatorios" });
  }

  try {
    // Verificar si ya existe un usuario con ese correo
    const [existingUser] = await req.db
      .promise()
      .query("SELECT id FROM usuarios WHERE email = ?", [email]);

    if (existingUser.length > 0) {
      return res.status(400).json({ success: false, message: "El correo ya está registrado" });
    }

    // Encriptar la contraseña antes de guardar
    const passwordHash = await bcrypt.hash(password, 10);

    // Insertar en la base de datos
    const [result] = await req.db
      .promise()
      .query(
        "INSERT INTO usuarios (nombre_usuario, email, password_hash, creado_en) VALUES (?, ?, ?, NOW())",
        [nombre_usuario, email, passwordHash]
      );

    res.status(201).json({
      success: true,
      message: "Usuario registrado correctamente",
      id: result.insertId,
    });

  } catch (error) {
    console.error("❌ Error al registrar usuario:", error);
    res.status(500).json({ success: false, message: "Error en el servidor" });
  }
};
