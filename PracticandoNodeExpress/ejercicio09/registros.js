function consultarUno(db, sql, parametros) {
  return new Promise((resolve, reject) => {
    db.get(sql, parametros, (err, fila) => (err ? reject(err) : resolve(fila)));
  });
}

function consultarTodos(db, sql, parametros) {
  return new Promise((resolve, reject) => {
    db.all(sql, parametros, (err, filas) => (err ? reject(err) : resolve(filas)));
  });
}

async function buscarRegistros(db, { estacion, minimo, maximo, pagina, limite }) {
  const condiciones = [];
  const parametros = [];

  if (estacion !== undefined) {
    condiciones.push('estacion = ? COLLATE NOCASE');
    parametros.push(estacion);
  }
  if (minimo !== undefined) {
    condiciones.push('temperatura >= ?');
    parametros.push(minimo);
  }
  if (maximo !== undefined) {
    condiciones.push('temperatura <= ?');
    parametros.push(maximo);
  }

  const where = condiciones.length > 0 ? 'WHERE ' + condiciones.join(' AND ') : '';

  const { total } = await consultarUno(db, `SELECT COUNT(*) AS total FROM registros ${where}`, parametros);
  const datos = await consultarTodos(
    db,
    `SELECT id, estacion, temperatura, fecha FROM registros ${where} ORDER BY id ASC LIMIT ? OFFSET ?`,
    [...parametros, limite, (pagina - 1) * limite]
  );

  return { total, pagina, limite, datos };
}

module.exports = { buscarRegistros };
