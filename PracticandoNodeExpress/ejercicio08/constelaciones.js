const fs = require('node:fs');
const path = require('node:path');

const ESQUEMA = `
CREATE TABLE IF NOT EXISTS constelaciones (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL UNIQUE CHECK (length(trim(nombre)) > 0)
);
CREATE TABLE IF NOT EXISTS estrellas (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL CHECK (length(trim(nombre)) > 0),
  brillo_registrado REAL NOT NULL CHECK (brillo_registrado >= 0),
  constelacion_id INTEGER NOT NULL REFERENCES constelaciones(id)
);
`;

function ejecutar(db, sql, parametros = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, parametros, function (err) {
      if (err) return reject(err);
      resolve({ id: this.lastID, cambios: this.changes });
    });
  });
}

function consultarUno(db, sql, parametros = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, parametros, (err, fila) => (err ? reject(err) : resolve(fila)));
  });
}

function consultarTodos(db, sql, parametros = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, parametros, (err, filas) => (err ? reject(err) : resolve(filas)));
  });
}

function ejecutarScript(db, sql) {
  return new Promise((resolve, reject) => db.exec(sql, (err) => (err ? reject(err) : resolve())));
}

async function activarClavesForaneas(db) {
  await ejecutar(db, 'PRAGMA foreign_keys = ON');
  const { foreign_keys } = await consultarUno(db, 'PRAGMA foreign_keys');
  if (foreign_keys !== 1) {
    throw new Error('No fue posible activar las claves foráneas');
  }
  return true;
}

async function prepararBase(db, rutaDatos = path.join(__dirname, '..', 'material_apoyo', 'ejercicio08', 'datos.json')) {
  const datos = JSON.parse(fs.readFileSync(rutaDatos, 'utf8'));
  await activarClavesForaneas(db);
  await ejecutarScript(db, ESQUEMA);

  await ejecutar(db, 'BEGIN TRANSACTION');
  try {
    for (const { id, nombre } of datos.constelaciones) {
      await ejecutar(
        db,
        'INSERT INTO constelaciones(id, nombre) VALUES(?, ?) ON CONFLICT(id) DO NOTHING',
        [id, nombre]
      );
    }
    for (const { id, nombre, brillo_registrado, constelacion_id } of datos.estrellas) {
      await ejecutar(
        db,
        'INSERT INTO estrellas(id, nombre, brillo_registrado, constelacion_id) VALUES(?, ?, ?, ?) ON CONFLICT(id) DO NOTHING',
        [id, nombre, brillo_registrado, constelacion_id]
      );
    }
    await ejecutar(db, 'COMMIT');
  } catch (err) {
    await ejecutar(db, 'ROLLBACK').catch(() => {});
    throw err;
  }
}

function resumenConstelaciones(db) {
  return consultarTodos(
    db,
    `SELECT c.id,
            c.nombre,
            COUNT(e.id) AS cantidad_estrellas,
            AVG(e.brillo_registrado) AS promedio_brillo
       FROM constelaciones c
       LEFT JOIN estrellas e ON e.constelacion_id = c.id
      GROUP BY c.id, c.nombre
      ORDER BY c.id ASC`
  );
}

async function insertarEstrella(db, { id, nombre, brillo_registrado, constelacion_id }) {
  return ejecutar(
    db,
    'INSERT INTO estrellas(id, nombre, brillo_registrado, constelacion_id) VALUES(?, ?, ?, ?)',
    [id, nombre, brillo_registrado, constelacion_id]
  );
}

async function contar(db) {
  const c = await consultarUno(db, 'SELECT COUNT(*) AS n FROM constelaciones');
  const e = await consultarUno(db, 'SELECT COUNT(*) AS n FROM estrellas');
  return { constelaciones: c.n, estrellas: e.n };
}

module.exports = {
  activarClavesForaneas,
  prepararBase,
  resumenConstelaciones,
  insertarEstrella,
  contar,
  consultarUno
};
