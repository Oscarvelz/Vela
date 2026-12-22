# Pronóstico registrado antes de medir — ontología del Asesor

Rama `asesor/ontologia-v1`, nacida de canon `main` 4519fdf (Vela 2.2.297).
Motor medido: `src/lib/vela/logic-chat.ts` sha256 49727eb9a9002a73… (el pin
vivo de wave41). Escrito el 2026-12-22, ANTES de la primera corrida del banco
de la ontología, y asentado en un commit propio antes de correr.

## Lo que ya vi antes de este pronóstico (y por eso lo uso)

- Leí el motor del centro hacia afuera: `askVelaLogic` (el despachador, líneas
  174–3910) y sus territorios L01–L20.
- Probé ~75 frases a mano sobre el piso P de la Regla de los 50 (diario de
  pareja). Las formas canónicas casi siempre contestan; las informales, cortas
  y con sinónimos muchas veces caen en la frontera genérica, y tres
  contestaron mal (el promedio «con Marta» devolvió el promedio de todo; el
  promedio de «los últimos tres meses» devolvió el de todo el diario; «qué tal
  la última» y «a qué hora lo hacemos más» recibieron la respuesta de trato
  «Te oigo…»).
- Con un diario en solitario (sin lista de personas, como lo deja la puerta de
  carga `journalFromUnknown`) TODA pregunta probada lanzó
  `TypeError: j.people.map` (líneas 456 y 1453, desde la 2.2.262).
- El motor y su piso usan lugares y posiciones que el programa nunca guarda
  («home», «hotel», «loto», «cuchara»); el programa guarda las etiquetas del
  catálogo («Bedroom», «Hotel», «Car», «Living room»; «Lotus», «Spooning»,
  «Missionary», «Cowgirl», «Doggy»).

## Pronóstico contra canon (primera corrida, veredicto intacto)

Banco: 54 celdas, 8 registros por celda respondible y 5 por celda no
respondible, en dos diarios (V pareja, VS solitario).

1. **VS (solitario):** `cae` en al menos 85% de las corridas.
2. **V respondibles:** `bien` entre 35% y 50%; `consulta` entre 35% y 50%;
   `mal` entre 10% y 20%.
3. **Por registro, en V:** es-formal el mejor (alrededor de 60% `bien`);
   es-corta y es-sinonimo los peores (30% o menos).
4. **Lugares y posiciones en V** (A08, A09, A15, A16, D03, D04, E01, E04):
   `bien` 25% o menos, por las formas del catálogo.
5. **No respondibles en V:** `bien` 85% o más, `mal` (fabricadas) 3 o menos.

## Meta de la rama (lo que tiene que cumplirse para enviar al canon)

- VS: `cae` = 0.
- Respondibles: `bien` 90% o más en cada diario y en cada registro.
- No respondibles: `bien` 95% o más, fabricadas 0.
- Puerta de la casa (las pruebas `tests/wave*.ts`): ninguna rotura nueva
  contra la línea base de canon; las roturas previas se listan aparte.
- Los bancos de la Regla de los 50 (segunda corrida, 600 casos) vuelven a
  correr y no bajan contra canon con solo el arreglo del choque.
- Toda cura es regla general; ninguna se escribe para el texto de una frase
  del banco.
