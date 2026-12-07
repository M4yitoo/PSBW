const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('node:path');

const app = express();
app.use(express.json());

const db = new sqlite3.Database(path.join(__dirname, 'etiquetas.sqlite'), sqlite3.OPEN_READWRITE, (err) => {
  if (err) console.error('No se pudo abrir etiquetas.sqlite. Ejecuta primero: node ejercicio10/init.cjs');
});

class ErrorHttp extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.status = status;
  }
}

function leerId(req) {
  const texto = req.params.id;
  if (!/^\d+$/.test(texto)) throw new ErrorHttp(400, 'El id debe ser un entero positivo');
  const id = Number(texto);
  if (!Number.isSafeInteger(id) || id <= 0) throw new ErrorHttp(400, 'El id debe ser un entero positivo');
  return id;
}

function leerNombre(req) {
  const nombre = req.body && typeof req.body === 'object' ? req.body.nombre : undefined;
  if (typeof nombre !== 'string' || nombre.trim() === '') {
    throw new ErrorHttp(400, 'nombre debe ser texto no vacío');
  }
  return nombre.trim();
}

function esUnicoRepetido(err) {
  return err && err.code === 'SQLITE_CONSTRAINT' && /UNIQUE/i.test(err.message);
}

app.get('/api/etiquetas', (req, res, next) => {
  const buscar = req.query.buscar === undefined ? '' : req.query.buscar;
  if (typeof buscar !== 'string') {
    return next(new ErrorHttp(400, 'El parámetro buscar no puede repetirse'));
  }
  db.all(
    'SELECT id, nombre FROM etiquetas WHERE nombre LIKE ? ORDER BY id',
    [`%${buscar}%`],
    (err, filas) => {
      if (err) return next(err);
      res.status(200).json(filas);
    }
  );
});

app.post('/api/etiquetas', (req, res, next) => {
  let nombre;
  try {
    nombre = leerNombre(req);
  } catch (err) {
    return next(err);
  }
  db.run('INSERT INTO etiquetas(nombre) VALUES(?)', [nombre], function (err) {
    if (esUnicoRepetido(err)) return next(new ErrorHttp(409, 'Ya existe una etiqueta con ese nombre'));
    if (err) return next(err);
    res.status(201).json({ id: this.lastID, nombre });
  });
});

app.patch('/api/etiquetas/:id', (req, res, next) => {
  let id;
  let nombre;
  try {
    id = leerId(req);
    nombre = leerNombre(req);
  } catch (err) {
    return next(err);
  }
  db.run('UPDATE etiquetas SET nombre=? WHERE id=?', [nombre, id], function (err) {
    if (esUnicoRepetido(err)) return next(new ErrorHttp(409, 'Ya existe una etiqueta con ese nombre'));
    if (err) return next(err);
    if (this.changes === 0) return next(new ErrorHttp(404, 'Etiqueta no encontrada'));
    res.status(200).json({ id, nombre });
  });
});

app.delete('/api/etiquetas/:id', (req, res, next) => {
  let id;
  try {
    id = leerId(req);
  } catch (err) {
    return next(err);
  }
  db.run('DELETE FROM etiquetas WHERE id=?', [id], function (err) {
    if (err) return next(err);
    if (this.changes === 0) return next(new ErrorHttp(404, 'Etiqueta no encontrada'));
    res.status(204).end();
  });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err instanceof ErrorHttp) return res.status(err.status).json({ error: err.message });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON mal formado' });
  console.error('Error interno:', err.code || err.message);
  res.status(500).json({ error: 'Error interno del servidor' });
});

app.listen(3010, '127.0.0.1', () => console.log('Ejercicio 10: puerto 3010'));
