const express = require('express');

const app = express();
app.use(express.json());

function motivoInvalido(valor) {
  if (typeof valor !== 'number') return 'debe ser de tipo number';
  if (!Number.isFinite(valor)) return 'debe ser un número finito';
  if (!Number.isInteger(valor)) return 'debe ser un número entero';
  if (valor < 0) return 'no puede ser negativo';
  if (!Number.isSafeInteger(valor)) return 'está fuera del rango de enteros seguros';
  return null;
}

app.post('/api/duraciones', (req, res) => {
  const cuerpo = req.body;
  const segundos = cuerpo && typeof cuerpo === 'object' ? cuerpo.segundos : undefined;

  if (!Array.isArray(segundos) || segundos.length === 0) {
    return res.status(400).json({ error: 'La propiedad segundos debe ser un arreglo no vacío' });
  }

  const errores = [];
  segundos.forEach((valor, indice) => {
    const motivo = motivoInvalido(valor);
    if (motivo) errores.push({ indice, valor: valor === undefined ? null : valor, motivo });
  });

  if (errores.length > 0) {
    return res.status(400).json({ errores });
  }

  const resultados = segundos.map((total) => ({
    segundosOriginales: total,
    horas: Math.floor(total / 3600),
    minutos: Math.floor((total % 3600) / 60),
    segundos: total % 60
  }));

  res.status(200).json({ resultados });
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

const PUERTO = 3001;
app.listen(PUERTO, () => console.log(`Ejercicio 01 escuchando en http://localhost:${PUERTO}`));
