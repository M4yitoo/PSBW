const express = require('express');
const { ErrorHttp, leerNumero } = require('./errores');

const router = express.Router();

router.get('/division', (req, res) => {
  const a = leerNumero(req.query, 'a');
  const b = leerNumero(req.query, 'b');
  if (b === 0) {
    throw new ErrorHttp(422, 'Operación no permitida: división entre cero');
  }
  res.status(200).json({ resultado: a / b });
});

router.get('/raiz', (req, res) => {
  const valor = leerNumero(req.query, 'valor');
  if (valor < 0) {
    throw new ErrorHttp(422, 'Operación no permitida: raíz cuadrada de un número negativo');
  }
  res.status(200).json({ resultado: Math.sqrt(valor) });
});

module.exports = router;
