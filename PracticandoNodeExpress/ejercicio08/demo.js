const path = require('node:path');
const sqlite3 = require('sqlite3');
const {
  prepararBase,
  resumenConstelaciones,
  insertarEstrella,
  contar,
  consultarUno
} = require('./constelaciones');

const rutaBase = path.resolve(process.argv[2] || path.join(__dirname, 'constelaciones.sqlite'));

function abrir(ruta) {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(ruta, (err) => (err ? reject(err) : resolve(db)));
  });
}

function cerrar(db) {
  return new Promise((resolve, reject) => db.close((err) => (err ? reject(err) : resolve())));
}

async function main() {
  console.log('Base utilizada:', path.relative(process.cwd(), rutaBase));
  const db = await abrir(rutaBase);
  try {
    await prepararBase(db);
    const pragma = await consultarUno(db, 'PRAGMA foreign_keys');
    console.log('\nPRAGMA foreign_keys =', pragma.foreign_keys);
    console.log('Conteo tras la primera preparación:', await contar(db));

    await prepararBase(db);
    console.log('Conteo tras la segunda preparación:', await contar(db));

    console.log('\nResumen de constelaciones:');
    const resumen = await resumenConstelaciones(db);
    console.table(resumen);
    console.log(JSON.stringify(resumen));

    const vacia = resumen.find((c) => c.cantidad_estrellas === 0);
    console.log('\nConstelación sin estrellas:', JSON.stringify(vacia));

    console.log('\nIntentando insertar una estrella en la constelación 999...');
    try {
      await insertarEstrella(db, { id: 100, nombre: 'Estrella Huérfana', brillo_registrado: 3, constelacion_id: 999 });
      console.log('La inserción no debió completarse');
    } catch (err) {
      console.log('Error capturado:', err.code, '-', err.message);
    }
    const huerfana = await consultarUno(db, 'SELECT COUNT(*) AS n FROM estrellas WHERE id = ?', [100]);
    console.log('Filas guardadas con id 100:', huerfana.n);
    console.log('Conteo final:', await contar(db));
  } finally {
    await cerrar(db);
    console.log('\nConexión cerrada');
  }
}

main().catch((err) => {
  console.error('Error en la demostración:', err.message);
  process.exitCode = 1;
});
