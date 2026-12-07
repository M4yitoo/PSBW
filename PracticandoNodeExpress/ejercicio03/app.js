const express = require('express');
const validarCoordenadas = require('./validarCoordenadas');

const app = express();
app.use(express.json());

app.post('/api/coordenadas', validarCoordenadas, (req, res) => {
  const { latitud, longitud } = req.body;
  res.status(200).json({ valida: true, coordenadas: { latitud, longitud } });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ errores: [{ campo: 'cuerpo', motivo: 'JSON mal formado' }] });
  }
  res.status(500).json({ error: 'Error interno del servidor' });
});

const PUERTO = 3003;
app.listen(PUERTO, () => console.log(`Ejercicio 03 escuchando en http://localhost:${PUERTO}`));
