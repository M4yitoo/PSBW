class ErrorHttp extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.status = status;
  }
}

function leerNumero(query, nombre) {
  const valor = query[nombre];
  if (valor === undefined) {
    throw new ErrorHttp(400, `El parámetro ${nombre} es obligatorio`);
  }
  if (Array.isArray(valor) || typeof valor !== 'string') {
    throw new ErrorHttp(400, `El parámetro ${nombre} no puede repetirse`);
  }
  if (valor.trim() === '') {
    throw new ErrorHttp(400, `El parámetro ${nombre} no puede estar vacío`);
  }
  const numero = Number(valor);
  if (!Number.isFinite(numero)) {
    throw new ErrorHttp(400, `El parámetro ${nombre} debe ser un número finito`);
  }
  return numero;
}

function rutaNoEncontrada(req, res, next) {
  next(new ErrorHttp(404, 'Ruta no encontrada'));
}

function manejadorErrores(err, req, res, next) {
  if (err instanceof ErrorHttp) {
    return res.status(err.status).json({ error: err.message });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON mal formado' });
  }
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
}

module.exports = { ErrorHttp, leerNumero, rutaNoEncontrada, manejadorErrores };
