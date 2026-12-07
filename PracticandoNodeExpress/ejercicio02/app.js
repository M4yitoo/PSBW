const express = require('express');

const app = express();
app.use(express.json());

function esNumeroFinito(valor) {
  return typeof valor === 'number' && Number.isFinite(valor);
}

app.post('/api/estadisticas', (req, res) => {
  const cuerpo = req.body && typeof req.body === 'object' ? req.body : {};
  const { mediciones, minimo, maximo } = cuerpo;
  const errores = [];

  if (!Array.isArray(mediciones) || mediciones.length === 0) {
    errores.push({ campo: 'mediciones', motivo: 'debe ser un arreglo no vacío' });
  } else {
    mediciones.forEach((valor, indice) => {
      if (!esNumeroFinito(valor)) {
        errores.push({ campo: 'mediciones', indice, valor: valor === undefined ? null : valor, motivo: 'debe ser un número finito' });
      }
    });
  }

  if (minimo !== undefined && !esNumeroFinito(minimo)) {
    errores.push({ campo: 'minimo', motivo: 'debe ser un número finito' });
  }
  if (maximo !== undefined && !esNumeroFinito(maximo)) {
    errores.push({ campo: 'maximo', motivo: 'debe ser un número finito' });
  }

  if (errores.length > 0) {
    return res.status(400).json({ errores });
  }

  if (minimo !== undefined && maximo !== undefined && minimo > maximo) {
    return res.status(400).json({ error: 'minimo no puede ser mayor que maximo' });
  }

  const seleccionadas = mediciones.filter((valor) =>
    (minimo === undefined || valor >= minimo) && (maximo === undefined || valor <= maximo)
  );

  if (seleccionadas.length === 0) {
    return res.status(200).json({ cantidad: 0, promedio: null, minimo: null, maximo: null });
  }

  const suma = seleccionadas.reduce((acc, valor) => acc + valor, 0);
  const promedio = Math.round((suma / seleccionadas.length) * 100) / 100;

  res.status(200).json({
    cantidad: seleccionadas.length,
    promedio,
    minimo: Math.min(...seleccionadas),
    maximo: Math.max(...seleccionadas)
  });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON mal formado' });
  }
  res.status(500).json({ error: 'Error interno del servidor' });
});

const PUERTO = 3002;
app.listen(PUERTO, () => console.log(`Ejercicio 02 escuchando en http://localhost:${PUERTO}`));
