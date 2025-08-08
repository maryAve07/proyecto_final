const express = require('express');
const cors = require('cors');
const db = require('./db');
require('dotenv').config();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3000;

// Test de conexión
app.get('/ping', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT 1 + 1 AS result');
    res.json({ success: true, result: rows[0].result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// REGISTRO TERAPEUTA
app.post('/terapeutas', async (req, res) => {
  const { nombre, apellidos, cedula, correo } = req.body;

  if (!nombre || !apellidos || !cedula || !correo) {
    return res.status(400).json({ success: false, message: 'Faltan campos obligatorios.' });
  }

  try {
    const [result] = await db.query(
      `INSERT INTO terapeutas (nombre, apellidos, cedula, correo)
       VALUES (?, ?, ?, ?)`,
      [nombre, apellidos, cedula, correo]
    );

    res.status(201).json({
      success: true,
      message: 'Terapeuta registrado con éxito',
      id: result.insertId,
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'La cédula o el correo ya están registrados.',
      });
    }

    res.status(500).json({ success: false, message: 'Error del servidor', error: err.message });
  }
});

// REGISTRO ESTUDIANTE
app.post('/estudiantes', async (req, res) => {
  const { id_terapeuta, nombre, apellidos, carnet, grado, correo_institucional } = req.body;

  if (!id_terapeuta || !nombre || !apellidos || !carnet || !grado || !correo_institucional) {
    return res.status(400).json({ success: false, message: 'Faltan campos obligatorios.' });
  }

  try {
    const [result] = await db.query(
      `INSERT INTO estudiantes (id_terapeuta, nombre, apellidos, carnet, grado, correo_institucional)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id_terapeuta, nombre, apellidos, carnet, grado, correo_institucional]
    );

    res.status(201).json({
      success: true,
      message: 'Estudiante registrado con éxito',
      id: result.insertId,
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'El carnet o el correo ya están registrados.' });
    }

    res.status(500).json({ success: false, message: 'Error del servidor', error: err.message });
  }
});

// LOGIN TERAPEUTA
app.post('/auth/login', async (req, res) => {
  const { correo, contraseña } = req.body;

  if (!correo || !contraseña) {
    return res.status(400).json({ message: 'Correo y contraseña son requeridos' });
  }

  try {
    const [rows] = await db.query('SELECT * FROM terapeutas WHERE correo = ?', [correo]);
    const terapeuta = rows[0];

    if (!terapeuta) {
      return res.status(401).json({ success: false, message: 'Credenciales inválidas' });
    }

    const contraseñaValida = await bcrypt.compare(contraseña, terapeuta.contraseña);
    if (!contraseñaValida) {
      return res.status(401).json({ success: false, message: 'Credenciales inválidas' });
    }

    const token = jwt.sign(
      { id: terapeuta.id, nombre: terapeuta.nombre, correo: terapeuta.correo },
      'secreto_super_seguro',
      { expiresIn: '1d' }
    );

    res.json({ success: true, message: 'Inicio de sesión exitoso', token });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error en el servidor', error: err.message });
  }
});

// LOGIN ESTUDIANTE
app.post('/auth/login-estudiante', async (req, res) => {
  const { carnet, correo } = req.body;

  if (!carnet || !correo) {
    return res.status(400).json({ success: false, message: 'Faltan datos' });
  }

  try {
    const [rows] = await db.query(
      'SELECT id FROM estudiantes WHERE carnet = ? AND correo_institucional = ?',
      [carnet, correo]
    );

    if (rows.length > 0) {
      res.json({ success: true, id: rows[0].id });
    } else {
      res.status(401).json({ success: false, message: 'Estudiante no encontrado' });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error del servidor', error: err.message });
  }
});

// PROGRESO
app.post('/progreso', async (req, res) => {
  const { id_estudiante, id_juego, puntuacion, nivel } = req.body;

  if (!id_estudiante || !id_juego || puntuacion == null) {
    return res.status(400).json({ success: false, message: 'Faltan campos obligatorios.' });
  }

  try {
    const [result] = await db.query(
      `INSERT INTO progreso_juegos (id_estudiante, id_juego, puntuacion, nivel)
       VALUES (?, ?, ?, ?)`,
      [id_estudiante, id_juego, puntuacion, nivel]
    );

    res.status(201).json({
      success: true,
      message: 'Progreso registrado con éxito',
      id: result.insertId,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error al guardar el progreso', error: err.message });
  }
});

// VER PROGRESO POR ESTUDIANTE
app.get('/estudiantes/:id/progreso', async (req, res) => {
  const idEstudiante = req.params.id;

  try {
    const [rows] = await db.query(
      `SELECT j.nombre AS nombre_juego, j.tipo, p.puntuacion, p.nivel, p.fecha
       FROM progreso_juegos p
       INNER JOIN juegos j ON p.id_juego = j.id
       WHERE p.id_estudiante = ?
       ORDER BY p.fecha DESC`,
      [idEstudiante]
    );

    res.json(rows);
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error al obtener el progreso', error: err.message });
  }
});

// COMENTARIOS
app.post('/comentarios', async (req, res) => {
  console.log('BODY RECIBIDO:', req.body);

  const { id_estudiante, id_terapeuta, comentario } = req.body;

  if (!id_estudiante || !id_terapeuta || !comentario) {
    return res.status(400).json({ success: false, message: 'Faltan campos obligatorios.' });
  }

  try {
    const [result] = await db.query(
      `INSERT INTO comentarios (id_estudiante, id_terapeuta, comentario)
       VALUES (?, ?, ?)`,
      [id_estudiante, id_terapeuta, comentario]
    );

    res.status(201).json({
      success: true,
      message: 'Comentario registrado con éxito',
      id: result.insertId,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error al registrar el comentario', error: err.message });
  }
});

// VER COMENTARIOS DE ESTUDIANTE
app.get('/comentarios/estudiante/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await db.query(
      `SELECT comentarios.comentario, comentarios.fecha, terapeutas.nombre AS terapeuta
       FROM comentarios
       JOIN terapeutas ON comentarios.id_terapeuta = terapeutas.id
       WHERE comentarios.id_estudiante = ?
       ORDER BY comentarios.fecha DESC`,
      [id]
    );

    res.json(rows);
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error al obtener los comentarios', error: err.message });
  }
});

// LISTA DE ESTUDIANTES
app.get('/estudiantes', async (req, res) => {
  const busqueda = req.query.busqueda;
  let query = `
    SELECT 
      e.id,
      e.nombre,
      e.apellidos,
      e.carnet,
      e.grado,
      e.correo_institucional,
      e.fecha_registro,
      CONCAT(t.nombre, ' ', t.apellidos) AS terapeuta
    FROM estudiantes e
    INNER JOIN terapeutas t ON e.id_terapeuta = t.id
  `;
  let params = [];

  if (busqueda) {
    query += `
      WHERE 
        e.nombre LIKE ? OR 
        e.apellidos LIKE ? OR 
        e.carnet LIKE ?
    `;
    const like = `%${busqueda}%`;
    params = [like, like, like];
  }

  query += ` ORDER BY e.nombre ASC`;

  try {
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error al obtener los estudiantes', error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
