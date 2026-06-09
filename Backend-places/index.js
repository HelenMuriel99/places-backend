// index.js
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '', 
  database: 'places_backend' 
});

db.connect((err) => {
    if (err) console.error('Error DB:', err);
    else console.log('¡Conectado a la base de datos!');
});

// LOGIN
app.post('/login', (req, res) => {
    const { usuario, password } = req.body;
    const sql = "SELECT * FROM usuarios WHERE usuario = ? AND password = ?";
    db.query(sql, [usuario, password], (err, result) => {
        if (err) return res.status(500).send(err);
        if (result.length > 0) res.send({ success: true });
        else res.status(401).send({ success: false, message: "Datos incorrectos" });
    });
});

// REGISTRO
app.post('/register', (req, res) => {
    console.log("Datos recibidos:", req.body); // <-- ESTO ES NUEVO
    const { usuario, email, password } = req.body;
    
    // Validar si llegan datos
    if (!usuario || !email || !password) {
        return res.status(400).send({ message: "Faltan datos" });
    }

    const sql = "INSERT INTO usuarios (usuario, email, password) VALUES (?, ?, ?)";
    db.query(sql, [usuario, email, password], (err, result) => {
        if (err) {
            console.error("Error en DB:", err); // <-- ESTO NOS DIRÁ EL ERROR REAL DE SQL
            return res.status(500).send(err);
        }
        res.send({ success: true, message: "Usuario creado" });
    });
});

// RECUPERAR CONTRASEÑA
app.post('/forgot-password', (req, res) => {
    const { email, newPassword } = req.body;
    const sql = "UPDATE usuarios SET password = ? WHERE email = ?";
    db.query(sql, [newPassword, email], (err, result) => {
        if (err) return res.status(500).send(err);
        if (result.affectedRows === 0) return res.status(404).send({ message: "Email no encontrado" });
        res.send({ success: true, message: "Contraseña actualizada" });
    });
});

// Ruta para obtener los lugares
app.get('/places', (req, res) => {
    const sql = "SELECT * FROM lugares"; // Asegúrate de que tu tabla se llame 'lugares'
    db.query(sql, (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

app.listen(3000, () => console.log('Servidor en http://localhost:3000'));