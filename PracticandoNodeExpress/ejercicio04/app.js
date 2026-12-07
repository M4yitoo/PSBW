const express = require('express');
const operaciones = require('./operaciones');
const { rutaNoEncontrada, manejadorErrores } = require('./errores');

const app = express();
app.use(express.json());

app.use('/api/operaciones', operaciones);

app.use(rutaNoEncontrada);
app.use(manejadorErrores);

const PUERTO = 3004;
app.listen(PUERTO, () => console.log(`Ejercicio 04 escuchando en http://localhost:${PUERTO}`));
