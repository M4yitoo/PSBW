function ejecutar(db, sql, parametros = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, parametros, function (err) {
      if (err) return reject(err);
      resolve({ id: this.lastID, cambios: this.changes });
    });
  });
}

function consultar(db, sql, parametros = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, parametros, (err, filas) => {
      if (err) return reject(err);
      resolve(filas);
    });
  });
}

function validarLote(muestras) {
  if (!Array.isArray(muestras) || muestras.length === 0) {
    return ['El lote debe ser un arreglo no vacío'];
  }
  const errores = [];
  muestras.forEach((muestra, indice) => {
    if (!muestra || typeof muestra !== 'object' || Array.isArray(muestra)) {
      errores.push(`Elemento ${indice}: debe ser un objeto`);
      return;
    }
    const { codigo, masa_gramos } = muestra;
    if (typeof codigo !== 'string' || codigo.trim() === '') {
      errores.push(`Elemento ${indice}: codigo debe ser texto no vacío`);
    }
    if (typeof masa_gramos !== 'number' || !Number.isFinite(masa_gramos) || masa_gramos <= 0) {
      errores.push(`Elemento ${indice}: masa_gramos debe ser un número finito positivo`);
    }
  });
  return errores;
}

async function insertarLote(db, muestras) {
  const errores = validarLote(muestras);
  if (errores.length > 0) {
    const error = new Error('Lote inválido: ' + errores.join('; '));
    error.errores = errores;
    throw error;
  }

  await ejecutar(db, 'BEGIN TRANSACTION');
  try {
    const ids = [];
    for (const { codigo, masa_gramos } of muestras) {
      const { id } = await ejecutar(
        db,
        'INSERT INTO muestras(codigo, masa_gramos) VALUES(?, ?)',
        [codigo.trim(), masa_gramos]
      );
      ids.push(id);
    }
    await ejecutar(db, 'COMMIT');
    return { insertadas: ids.length, ids };
  } catch (err) {
    await ejecutar(db, 'ROLLBACK').catch(() => {});
    throw err;
  }
}

module.exports = { insertarLote, consultar, ejecutar };
