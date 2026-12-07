const path = require('node:path');
const sqlite3 = require('sqlite3');
const { insertarLote, consultar } = require('./muestras');

const rutaBase = path.resolve(process.argv[2] || path.join(__dirname, 'muestras.sqlite'));

function abrir(ruta) {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(ruta, sqlite3.OPEN_READWRITE, (err) => {
      if (err) return reject(err);
      resolve(db);
    });
  });
}

function cerrar(db) {
  return new Promise((resolve, reject) => db.close((err) => (err ? reject(err) : resolve())));
}

async function mostrar(db, titulo) {
  const filas = await consultar(db, 'SELECT id, codigo, masa_gramos FROM muestras ORDER BY id');
  console.log(`\n${titulo}`);
  console.table(filas);
}

async function probar(db, nombre, lote) {
  console.log(`\n===== ${nombre} =====`);
  console.log('Lote:', JSON.stringify(lote));
  await mostrar(db, 'Antes:');
  try {
    const resultado = await insertarLote(db, lote);
    console.log('Resultado: COMMIT', resultado);
  } catch (err) {
    console.log('Resultado: rechazado ->', err.message);
  }
  await mostrar(db, 'Después:');
}

async function main() {
  console.log('Base utilizada:', path.relative(process.cwd(), rutaBase));
  const db = await abrir(rutaBase);
  try {
    await probar(db, 'Lote correcto', [
      { codigo: 'M011', masa_gramos: 1.1 },
      { codigo: 'M012', masa_gramos: 2.2 }
    ]);
    await probar(db, 'Lote con código repetido (ROLLBACK)', [
      { codigo: 'M010', masa_gramos: 1.2 },
      { codigo: 'M001', masa_gramos: 5 }
    ]);
    await probar(db, 'Lote con masa inválida', [
      { codigo: 'M020', masa_gramos: 3 },
      { codigo: 'M021', masa_gramos: -4 }
    ]);
    await probar(db, 'Lote vacío', []);
    const m010 = await consultar(db, 'SELECT COUNT(*) AS cantidad FROM muestras WHERE codigo = ?', ['M010']);
    console.log('\nFilas con codigo M010 tras el ROLLBACK:', m010[0].cantidad);
  } finally {
    await cerrar(db);
    console.log('\nConexión cerrada');
  }
}

main().catch((err) => {
  console.error('Error en la demostración:', err.message);
  process.exitCode = 1;
});
