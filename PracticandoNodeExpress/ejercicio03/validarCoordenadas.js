const LIMITES = {
  latitud: { min: -90, max: 90 },
  longitud: { min: -180, max: 180 }
};

function validarCoordenadas(req, res, next) {
  const cuerpo = req.body;

  if (!cuerpo || typeof cuerpo !== 'object' || Array.isArray(cuerpo)) {
    return res.status(400).json({
      errores: [{ campo: 'cuerpo', motivo: 'debe ser un objeto JSON con latitud y longitud' }]
    });
  }

  const errores = [];

  for (const campo of Object.keys(LIMITES)) {
    const valor = cuerpo[campo];
    const { min, max } = LIMITES[campo];

    if (valor === undefined) {
      errores.push({ campo, motivo: 'es obligatorio' });
    } else if (typeof valor !== 'number') {
      errores.push({ campo, motivo: 'debe ser de tipo number' });
    } else if (!Number.isFinite(valor)) {
      errores.push({ campo, motivo: 'debe ser un número finito' });
    } else if (valor < min || valor > max) {
      errores.push({ campo, motivo: `debe estar entre ${min} y ${max}` });
    }
  }

  if (errores.length > 0) {
    return res.status(400).json({ errores });
  }

  next();
}

module.exports = validarCoordenadas;
