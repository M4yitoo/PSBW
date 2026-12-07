const path = require('node:path');
const sqlite3 = require('sqlite3');
const { cambiarEstado } = require('./paquetes');

const rutaBase = path.resolve(process.argv[2] || path.join(__dirname, 'paquetes.sqlite'));

const intentos = [
  { nombre: 'id 1 de recibido a clasificado (permitido)', id: 1, estado: 'clasificado' },
  { nombre: 'id 2 de clasificado a recibido (retroceso)', id: 2, estado: 'recibido' },
  { nombre: 'id 999 inexistente', id: 999, estado: 'clasificado' },
  { nombre: 'id 1 repetir clasificado (mismo estado)', id: 1, estado: 'clasificado' },
  { nombre: 'id 3 de despachado a clasificado (retroceso)', id: 3, estado: 'clasificado' },
  { nombre: 'Argumentos inválidos', id: -5, estado: 'perdido' }
];

function listar(db) {
  return new Promise((resolve, reject) => {
    db.all('SELECT id, codigo, estado FROM paquetes ORDER BY id', [], (err, filas) => (err ? reject(err) : resolve(filas)));
  });
}

const db = new sqlite3.Database(rutaBase, sqlite3.OPEN_READWRITE, async (err) => {
  if (err) {
    console.error('No se pudo abrir la base:', err.message);
    process.exitCode = 1;
    return;
  }
  console.log('Base utilizada:', path.relative(process.cwd(), rutaBase));
  try {
    console.log('\nEstado inicial:');
    console.table(await listar(db));
    for (const { nombre, id, estado } of intentos) {
      console.log(`\n===== ${nombre} =====`);
      console.log('Resultado:', JSON.stringify(await cambiarEstado(db, id, estado)));
      console.table(await listar(db));
    }
  } catch (error) {
    console.error('Error:', error.message);
    process.exitCode = 1;
  } finally {
    db.close(() => console.log('\nConexión cerrada'));
  }
});
