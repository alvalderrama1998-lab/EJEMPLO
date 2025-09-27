const bcrypt = require("bcrypt");

const registrarUsuario = async (req, res) => {
  const { nombre_usuario, email, password } = req.body;

  // ✅ Validación de campos
  if (!nombre_usuario || !email || !password) {
    return res.status(400).json({
      success: false,
      message: "Todos los campos son obligatorios",
    });
  }

  try {
    // 🔑 Encriptar contraseña antes de guardar
    const hashedPassword = await bcrypt.hash(password, 10);

    req.db.query(
      "INSERT INTO usuarios (nombre_usuario, email, password) VALUES (?, ?, ?)",
      [nombre_usuario, email, hashedPassword],
      (err) => {
        if (err) {
          console.error("❌ Error MySQL:", err);

          // 📌 Si el error es por email duplicado
          if (err.code === "ER_DUP_ENTRY") {
            return res.status(400).json({
              success: false,
              message: "El correo electrónico ya está registrado",
            });
          }

          return res.status(500).json({
            success: false,
            message: "Error al registrar usuario",
          });
        }

        return res.status(200).json({
          success: true,
          message: "Usuario registrado con éxito",
        });
      }
    );
  } catch (error) {
    console.error("❌ Error interno:", error);
    res.status(500).json({
      success: false,
      message: "Error en el servidor",
    });
  }
};

module.exports = { registrarUsuario };
