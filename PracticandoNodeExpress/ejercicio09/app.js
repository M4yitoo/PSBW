const path = require('node:path');
const express = require('express');
const sqlite3 = require('sqlite3');
const { buscarRegistros } = require('./registros');
const { validarFiltrosRegistros } = require('./validaciones');

const rutaBase = path.resolve(process.env.REGISTROS_DB || path.join(__dirname, 'registros.sqlite'));

const db = new sqlite3.Database(rutaBase, sqlite3.OPEN_READWRITE, (err) => {
  if (err) console.error('No se pudo abrir la base de datos');
  else console.log('Base utilizada:', path.relative(process.cwd(), rutaBase));
});

const app = express();

app.get('/api/registros', validarFiltrosRegistros, async (req, res, next) => {
  try {
    const resultado = await buscarRegistros(db, res.locals.filtros);
    res.status(200).json(resultado);
  } catch (err) {
    next(err);
  }
});

app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

app.use((err, req, res, next) => {
  console.error('Error interno:', err.code || err.message);
  res.status(500).json({ error: 'Error interno al consultar los registros' });
});

const PUERTO = 3009;
app.listen(PUERTO, () => console.log(`Ejercicio 09 escuchando en http://localhost:${PUERTO}`));
