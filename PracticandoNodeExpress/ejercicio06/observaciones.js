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

function validarEntero(nombre, valor, minimo, maximo) {
  if (!Number.isInteger(valor)) {
    return `${nombre} debe ser un número entero`;
  }
  if (valor < minimo || (maximo !== undefined && valor > maximo)) {
    return maximo === undefined
      ? `${nombre} debe ser mayor o igual a ${minimo}`
      : `${nombre} debe estar entre ${minimo} y ${maximo}`;
  }
  return null;
}

async function buscarObservaciones(db, { categoria, texto, pagina = 1, limite = 5 } = {}) {
  const errores = [];
  if (categoria !== undefined && typeof categoria !== 'string') errores.push('categoria debe ser texto');
  if (texto !== undefined && typeof texto !== 'string') errores.push('texto debe ser texto');
  const errorPagina = validarEntero('pagina', pagina, 1);
  const errorLimite = validarEntero('limite', limite, 1, 20);
  if (errorPagina) errores.push(errorPagina);
  if (errorLimite) errores.push(errorLimite);

  if (errores.length > 0) {
    const error = new Error('Parámetros inválidos: ' + errores.join('; '));
    error.errores = errores;
    throw error;
  }

  const condiciones = [];
  const parametros = [];
  if (categoria !== undefined) {
    condiciones.push('categoria = ?');
    parametros.push(categoria);
  }
  if (texto !== undefined) {
    condiciones.push('descripcion LIKE ?');
    parametros.push(`%${texto}%`);
  }
  const where = condiciones.length > 0 ? 'WHERE ' + condiciones.join(' AND ') : '';

  const { total } = await consultarUno(db, `SELECT COUNT(*) AS total FROM observaciones ${where}`, parametros);
  const datos = await consultarTodos(
    db,
    `SELECT id, categoria, descripcion, fecha FROM observaciones ${where} ORDER BY id ASC LIMIT ? OFFSET ?`,
    [...parametros, limite, (pagina - 1) * limite]
  );

  return { total, pagina, limite, datos };
}

module.exports = { buscarObservaciones };
