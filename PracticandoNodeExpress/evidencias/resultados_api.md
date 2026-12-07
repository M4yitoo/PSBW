# Resultados de pruebas de las API

Generado ejecutando las peticiones contra cada servidor local. Cada fila muestra la entrada, el resultado esperado y el resultado obtenido (código HTTP y cuerpo).

## Ejercicio 01

Servidor: `node ejercicio01/app.js` (puerto 3001)

| # | Caso | Petición | Esperado | Obtenido |
|---|---|---|---|---|
| 1 | Lote válido | `POST /api/duraciones {"segundos":[0,65,3661]}` | 200 con 0h0m0s, 0h1m5s, 1h1m1s | **200** `{"resultados":[{"segundosOriginales":0,"horas":0,"minutos":0,"segundos":0},{"segundosOriginales":65,"horas":0,"minutos":1,"segundos":5},{"segundosOriginales":3661,"horas":1,"minutos":1,"segundos":1}]}` |
| 2 | Arreglo vacío | `POST /api/duraciones {"segundos":[]}` | 400 error general | **400** `{"error":"La propiedad segundos debe ser un arreglo no vacío"}` |
| 3 | Falta segundos | `POST /api/duraciones {}` | 400 error general | **400** `{"error":"La propiedad segundos debe ser un arreglo no vacío"}` |
| 4 | Entradas inválidas | `POST /api/duraciones {"segundos":[60,-1,"90",2.5]}` | 400 con índices 1, 2 y 3, sin resultados | **400** `{"errores":[{"indice":1,"valor":-1,"motivo":"no puede ser negativo"},{"indice":2,"valor":"90","motivo":"debe ser de tipo number"},{"indice":3,"valor":2.5,"motivo":"debe ser un número entero"}]}` |
| 5 | null y fuera de rango seguro | `POST /api/duraciones {"segundos":[null,9007199254740992]}` | 400 con índices 0 y 1 | **400** `{"errores":[{"indice":0,"valor":null,"motivo":"debe ser de tipo number"},{"indice":1,"valor":9007199254740992,"motivo":"está fuera del rango de enteros seguros"}]}` |

## Ejercicio 02

Servidor: `node ejercicio02/app.js` (puerto 3002)

| # | Caso | Petición | Esperado | Obtenido |
|---|---|---|---|---|
| 1 | Ejemplo del enunciado | `POST /api/estadisticas {"mediciones":[12,18,23,30],"minimo":15,"maximo":25}` | 200 cantidad 2, promedio 20.5, min 18, max 23 | **200** `{"cantidad":2,"promedio":20.5,"minimo":18,"maximo":23}` |
| 2 | Sin límites | `POST /api/estadisticas {"mediciones":[1,2,2]}` | 200 cantidad 3, promedio 1.67 | **200** `{"cantidad":3,"promedio":1.67,"minimo":1,"maximo":2}` |
| 3 | Intervalo sin coincidencias | `POST /api/estadisticas {"mediciones":[12,18,23,30],"minimo":40,"maximo":50}` | 200 cantidad 0 y nulls | **200** `{"cantidad":0,"promedio":null,"minimo":null,"maximo":null}` |
| 4 | Límites invertidos | `POST /api/estadisticas {"mediciones":[12,18],"minimo":25,"maximo":15}` | 400 | **400** `{"error":"minimo no puede ser mayor que maximo"}` |
| 5 | Dato de tipo incorrecto | `POST /api/estadisticas {"mediciones":[12,"18",23]}` | 400 indicando índice 1 | **400** `{"errores":[{"campo":"mediciones","indice":1,"valor":"18","motivo":"debe ser un número finito"}]}` |
| 6 | Límite como cadena | `POST /api/estadisticas {"mediciones":[12],"minimo":"10"}` | 400 | **400** `{"errores":[{"campo":"minimo","motivo":"debe ser un número finito"}]}` |

## Ejercicio 03

Servidor: `node ejercicio03/app.js` (puerto 3003)

| # | Caso | Petición | Esperado | Obtenido |
|---|---|---|---|---|
| 1 | Caso válido | `POST /api/coordenadas {"latitud":19.54,"longitud":-96.92}` | 200 valida true | **200** `{"valida":true,"coordenadas":{"latitud":19.54,"longitud":-96.92}}` |
| 2 | Extremos máximos | `POST /api/coordenadas {"latitud":90,"longitud":180}` | 200 valida true | **200** `{"valida":true,"coordenadas":{"latitud":90,"longitud":180}}` |
| 3 | Extremos mínimos | `POST /api/coordenadas {"latitud":-90,"longitud":-180}` | 200 valida true | **200** `{"valida":true,"coordenadas":{"latitud":-90,"longitud":-180}}` |
| 4 | Errores en ambos campos (rango y tipo) | `POST /api/coordenadas {"latitud":91,"longitud":"10"}` | 400 con dos errores | **400** `{"errores":[{"campo":"latitud","motivo":"debe estar entre -90 y 90"},{"campo":"longitud","motivo":"debe ser de tipo number"}]}` |
| 5 | Ambos campos ausentes | `POST /api/coordenadas {}` | 400 con dos errores | **400** `{"errores":[{"campo":"latitud","motivo":"es obligatorio"},{"campo":"longitud","motivo":"es obligatorio"}]}` |

## Ejercicio 04

Servidor: `node ejercicio04/app.js` (puerto 3004)

| # | Caso | Petición | Esperado | Obtenido |
|---|---|---|---|---|
| 1 | División 12/3 | `GET /api/operaciones/division?a=12&b=3` | 200 resultado 4 | **200** `{"resultado":4}` |
| 2 | Raíz de 81 | `GET /api/operaciones/raiz?valor=81` | 200 resultado 9 | **200** `{"resultado":9}` |
| 3 | Falta parámetro b | `GET /api/operaciones/division?a=12` | 400 | **400** `{"error":"El parámetro b es obligatorio"}` |
| 4 | Parámetro vacío | `GET /api/operaciones/division?a=&b=2` | 400 | **400** `{"error":"El parámetro a no puede estar vacío"}` |
| 5 | Parámetro repetido | `GET /api/operaciones/division?a=1&a=2&b=2` | 400 | **400** `{"error":"El parámetro a no puede repetirse"}` |
| 6 | Parámetro no numérico | `GET /api/operaciones/raiz?valor=abc` | 400 | **400** `{"error":"El parámetro valor debe ser un número finito"}` |
| 7 | Parámetro no finito | `GET /api/operaciones/raiz?valor=Infinity` | 400 | **400** `{"error":"El parámetro valor debe ser un número finito"}` |
| 8 | División entre cero | `GET /api/operaciones/division?a=5&b=0` | 422 | **422** `{"error":"Operación no permitida: división entre cero"}` |
| 9 | Raíz de un negativo | `GET /api/operaciones/raiz?valor=-4` | 422 | **422** `{"error":"Operación no permitida: raíz cuadrada de un número negativo"}` |
| 10 | Ruta inexistente | `GET /api/operaciones/potencia` | 404 JSON | **404** `{"error":"Ruta no encontrada"}` |

## Ejercicio 09

Servidor: `node ejercicio09/app.js` (puerto 3009)

| # | Caso | Petición | Esperado | Obtenido |
|---|---|---|---|---|
| 1 | Ejemplo página 1 | `GET /api/registros?estacion=Norte&minimo=12&maximo=20&pagina=1&limite=2` | 200 total 3, ids 1 y 4 | **200** `{"total":3,"pagina":1,"limite":2,"datos":[{"id":1,"estacion":"Norte","temperatura":12,"fecha":"2026-10-01"},{"id":4,"estacion":"Norte","temperatura":15,"fecha":"2026-10-04"}]}` |
| 2 | Ejemplo página 2 | `GET /api/registros?estacion=Norte&minimo=12&maximo=20&pagina=2&limite=2` | 200 total 3, id 7 | **200** `{"total":3,"pagina":2,"limite":2,"datos":[{"id":7,"estacion":"Norte","temperatura":18,"fecha":"2026-10-07"}]}` |
| 3 | Estación sin distinguir mayúsculas | `GET /api/registros?estacion=nORTE&limite=20` | 200 total 5 | **200** `{"total":5,"pagina":1,"limite":20,"datos":[{"id":1,"estacion":"Norte","temperatura":12,"fecha":"2026-10-01"},{"id":4,"estacion":"Norte","temperatura":15,"fecha":"2026-10-04"},{"id":7,"estacion":"Norte","temperatura":18,"fecha":"2026-10-07"},{"id":10,"estacion":"Norte","temperatura":21,"fecha":"2026-10-10"},{"id":13,"estacion":"Norte","temperatura":10,"fecha":"2026-10-13"}]}` |
| 4 | Sin filtros (predeterminados) | `GET /api/registros` | 200 total 15, pagina 1, limite 5 | **200** `{"total":15,"pagina":1,"limite":5,"datos":[{"id":1,"estacion":"Norte","temperatura":12,"fecha":"2026-10-01"},{"id":2,"estacion":"Centro","temperatura":20,"fecha":"2026-10-02"},{"id":3,"estacion":"Sur","temperatura":28,"fecha":"2026-10-03"},{"id":4,"estacion":"Norte","temperatura":15,"fecha":"2026-10-04"},{"id":5,"estacion":"Centro","temperatura":22,"fecha":"2026-10-05"}]}` |
| 5 | Filtros sin coincidencias | `GET /api/registros?estacion=Este` | 200 total 0, datos [] | **200** `{"total":0,"pagina":1,"limite":5,"datos":[]}` |
| 6 | Página fuera del rango | `GET /api/registros?estacion=Norte&pagina=9` | 200 total 5, datos [] | **200** `{"total":5,"pagina":9,"limite":5,"datos":[]}` |
| 7 | Límites invertidos | `GET /api/registros?minimo=30&maximo=10` | 400 | **400** `{"errores":[{"parametro":"minimo","motivo":"no puede ser mayor que maximo"}]}` |
| 8 | minimo vacío | `GET /api/registros?minimo=` | 400 | **400** `{"errores":[{"parametro":"minimo","motivo":"no puede estar vacío"}]}` |
| 9 | maximo repetido | `GET /api/registros?maximo=10&maximo=20` | 400 | **400** `{"errores":[{"parametro":"maximo","motivo":"no puede repetirse"}]}` |
| 10 | minimo no numérico | `GET /api/registros?minimo=frio` | 400 | **400** `{"errores":[{"parametro":"minimo","motivo":"debe ser un número finito"}]}` |
| 11 | Paginación inválida (pagina 0) | `GET /api/registros?pagina=0` | 400 | **400** `{"errores":[{"parametro":"pagina","motivo":"debe ser mayor o igual a 1"}]}` |
| 12 | Paginación inválida (limite 21) | `GET /api/registros?limite=21` | 400 | **400** `{"errores":[{"parametro":"limite","motivo":"debe estar entre 1 y 20"}]}` |
| 13 | Paginación inválida (pagina 1.5) | `GET /api/registros?pagina=1.5` | 400 | **400** `{"errores":[{"parametro":"pagina","motivo":"debe ser un número entero"}]}` |

## Ejercicio 09 (error controlado)

Servidor: `REGISTROS_DB=ejercicio09/prueba_error.sqlite node ejercicio09/app.js` (puerto 3009)

| # | Caso | Petición | Esperado | Obtenido |
|---|---|---|---|---|
| 1 | Consulta sobre copia de prueba sin tabla registros | `GET /api/registros` | 500 mensaje genérico sin SQL ni rutas | **500** `{"error":"Error interno al consultar los registros"}` |

## Ejercicio 10

Servidor: `node ejercicio10/app.cjs` (puerto 3010)

| # | Caso | Petición | Esperado | Obtenido |
|---|---|---|---|---|
| 1 | Registro de D'Angelo | `POST /api/etiquetas {"nombre":"D'Angelo"}` | 201 con id y nombre | **201** `{"id":3,"nombre":"D'Angelo"}` |
| 2 | Búsqueda de D'Angelo (comilla) | `GET /api/etiquetas?buscar=D'Angelo` | 200 con la etiqueta | **200** `[{"id":3,"nombre":"D'Angelo"}]` |
| 3 | Segundo registro del mismo nombre | `POST /api/etiquetas {"nombre":"D'Angelo"}` | 409 | **409** `{"error":"Ya existe una etiqueta con ese nombre"}` |
| 4 | Petición correcta después del error | `GET /api/etiquetas` | 200 con todas las etiquetas | **200** `[{"id":1,"nombre":"Azul"},{"id":2,"nombre":"Naranja"},{"id":3,"nombre":"D'Angelo"}]` |
| 5 | PATCH id 999 | `PATCH /api/etiquetas/999 {"nombre":"Verde"}` | 404 | **404** `{"error":"Etiqueta no encontrada"}` |
| 6 | DELETE id 999 | `DELETE /api/etiquetas/999` | 404 | **404** `{"error":"Etiqueta no encontrada"}` |
| 7 | Nombre vacío | `POST /api/etiquetas {"nombre":"   "}` | 400 | **400** `{"error":"nombre debe ser texto no vacío"}` |
| 8 | Nombre de tipo incorrecto | `POST /api/etiquetas {"nombre":5}` | 400 | **400** `{"error":"nombre debe ser texto no vacío"}` |
| 9 | id inválido | `PATCH /api/etiquetas/abc {"nombre":"Verde"}` | 400 | **400** `{"error":"El id debe ser un entero positivo"}` |
| 10 | Petición correcta después de los errores | `POST /api/etiquetas {"nombre":"Verde"}` | 201 | **201** `{"id":4,"nombre":"Verde"}` |
| 11 | PATCH existente | `PATCH /api/etiquetas/1 {"nombre":"Azul marino"}` | 200 con id y nombre | **200** `{"id":1,"nombre":"Azul marino"}` |
| 12 | PATCH a nombre repetido | `PATCH /api/etiquetas/1 {"nombre":"Naranja"}` | 409 | **409** `{"error":"Ya existe una etiqueta con ese nombre"}` |
| 13 | DELETE existente | `DELETE /api/etiquetas/2` | 204 sin cuerpo | **204** `(sin cuerpo)` |
| 14 | Ruta inexistente | `GET /api/otra` | 404 JSON | **404** `{"error":"Ruta no encontrada"}` |
