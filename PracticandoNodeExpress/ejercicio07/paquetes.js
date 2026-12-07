const ESTADOS = ['recibido', 'clasificado', 'despachado'];
const ANTERIOR_REQUERIDO = {
  clasificado: 'recibido',
  despachado: 'clasificado'
};

function ejecutar(db, sql, parametros) {
  return new Promise((resolve, reject) => {
    db.run(sql, parametros, function (err) {
      if (err) return reject(err);
      resolve(this.changes);
    });
  });
}

function consultarUno(db, sql, parametros) {
  return new Promise((resolve, reject) => {
    db.get(sql, parametros, (err, fila) => (err ? reject(err) : resolve(fila)));
  });
}

async function cambiarEstado(db, id, nuevoEstado) {
  const errores = [];
  if (!Number.isSafeInteger(id) || id <= 0) errores.push('id debe ser un entero positivo');
  if (typeof nuevoEstado !== 'string' || !ESTADOS.includes(nuevoEstado)) {
    errores.push(`nuevoEstado debe ser uno de: ${ESTADOS.join(', ')}`);
  }
  if (errores.length > 0) {
    return { resultado: 'argumentos_invalidos', errores };
  }

  const anterior = ANTERIOR_REQUERIDO[nuevoEstado];
  if (anterior) {
    const cambios = await ejecutar(
      db,
      'UPDATE paquetes SET estado = ? WHERE id = ? AND estado = ?',
      [nuevoEstado, id, anterior]
    );
    if (cambios === 1) {
      return { resultado: 'actualizado', id, estadoAnterior: anterior, estadoNuevo: nuevoEstado };
    }
  }

  const paquete = await consultarUno(db, 'SELECT id, estado FROM paquetes WHERE id = ?', [id]);
  if (!paquete) {
    return { resultado: 'no_encontrado', id };
  }
  return {
    resultado: 'transicion_invalida',
    id,
    estadoActual: paquete.estado,
    estadoSolicitado: nuevoEstado
  };
}

module.exports = { cambiarEstado };
