const path = require('node:path');
const sqlite3 = require('sqlite3');
const { buscarObservaciones } = require('./observaciones');

const rutaBase = path.resolve(process.argv[2] || path.join(__dirname, 'observaciones.sqlite'));

const casos = [
  { nombre: 'Ejemplo del enunciado', filtros: { categoria: 'flora', texto: 'hojas', pagina: 2, limite: 2 } },
  { nombre: 'Valores predeterminados sin filtros', filtros: {} },
  { nombre: 'Solo categoria geologia', filtros: { categoria: 'geologia' } },
  { nombre: 'Página fuera del rango', filtros: { categoria: 'flora', texto: 'hojas', pagina: 10, limite: 2 } },
  { nombre: 'Sin coincidencias', filtros: { categoria: 'fauna', texto: 'cuarzo' } },
  { nombre: 'Paginación inválida (pagina 0)', filtros: { pagina: 0 } },
  { nombre: 'Paginación inválida (limite 25)', filtros: { limite: 25 } },
  { nombre: 'Paginación inválida (pagina 1.5)', filtros: { pagina: 1.5 } }
];

const db = new sqlite3.Database(rutaBase, sqlite3.OPEN_READWRITE, async (err) => {
  if (err) {
    console.error('No se pudo abrir la base:', err.message);
    process.exitCode = 1;
    return;
  }
  console.log('Base utilizada:', path.relative(process.cwd(), rutaBase));
  for (const { nombre, filtros } of casos) {
    console.log(`\n===== ${nombre} =====`);
    console.log('Entrada:', JSON.stringify(filtros));
    try {
      const resultado = await buscarObservaciones(db, filtros);
      console.log('Salida:', JSON.stringify({ ...resultado, ids: resultado.datos.map((d) => d.id) }));
      if (resultado.datos.length > 0) console.table(resultado.datos);
    } catch (error) {
      console.log('Rechazado ->', error.message);
    }
  }
  db.close(() => console.log('\nConexión cerrada'));
});
