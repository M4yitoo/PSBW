function leerTexto(query, nombre, errores) {
  const valor = query[nombre];
  if (valor === undefined) return undefined;
  if (typeof valor !== 'string') {
    errores.push({ parametro: nombre, motivo: 'no puede repetirse' });
    return undefined;
  }
  if (valor.trim() === '') {
    errores.push({ parametro: nombre, motivo: 'no puede estar vacío' });
    return undefined;
  }
  return valor;
}

function leerNumero(query, nombre, errores) {
  const texto = leerTexto(query, nombre, errores);
  if (texto === undefined) return undefined;
  const numero = Number(texto);
  if (!Number.isFinite(numero)) {
    errores.push({ parametro: nombre, motivo: 'debe ser un número finito' });
    return undefined;
  }
  return numero;
}

function leerEntero(query, nombre, predeterminado, minimo, maximo, errores) {
  if (query[nombre] === undefined) return predeterminado;
  const numero = leerNumero(query, nombre, errores);
  if (numero === undefined) return undefined;
  if (!Number.isInteger(numero)) {
    errores.push({ parametro: nombre, motivo: 'debe ser un número entero' });
    return undefined;
  }
  if (numero < minimo || (maximo !== undefined && numero > maximo)) {
    errores.push({
      parametro: nombre,
      motivo: maximo === undefined ? `debe ser mayor o igual a ${minimo}` : `debe estar entre ${minimo} y ${maximo}`
    });
    return undefined;
  }
  return numero;
}

function validarFiltrosRegistros(req, res, next) {
  const errores = [];
  const estacion = leerTexto(req.query, 'estacion', errores);
  const minimo = leerNumero(req.query, 'minimo', errores);
  const maximo = leerNumero(req.query, 'maximo', errores);
  const pagina = leerEntero(req.query, 'pagina', 1, 1, undefined, errores);
  const limite = leerEntero(req.query, 'limite', 5, 1, 20, errores);

  if (errores.length === 0 && minimo !== undefined && maximo !== undefined && minimo > maximo) {
    errores.push({ parametro: 'minimo', motivo: 'no puede ser mayor que maximo' });
  }

  if (errores.length > 0) {
    return res.status(400).json({ errores });
  }

  res.locals.filtros = { estacion, minimo, maximo, pagina, limite };
  next();
}

module.exports = { validarFiltrosRegistros };
