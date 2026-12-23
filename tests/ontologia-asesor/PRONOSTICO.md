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

---

# Pronóstico del SHA nuevo — paquete 2 (asentado antes de curar)

Escrito el 2026-12-23, con la rama ya rebasada sobre main d0e9e31
(Vela 2.2.299), ANTES de tocar el motor para el paquete 2. Motor al
escribir: sha256 `7bf46a1d7d0ff2d3…` (rama rebasada, sin curas nuevas).

## Lo que ya vi antes de este pronóstico

- La nota que la casa da por clase sobre el banco ciego 3 (punto 6 del
  paquete), que este hilo NO ha leído: rama en aa09b3d = 113 bien,
  102 consulta, 105 mal, 0 cae de 320. Mal por clase: fase 31, encuentro
  sin título 25, métodos 19, posiciones 13, fragmentos 8, en casa 4,
  nombre de la fase 5.
- Sondeos a mano sobre los pisos V/VS y W/WS (frases mías): los
  fragmentos desnudos caen todos en la frontera genérica; «cuántas veces
  en su periodo» devuelve el total; «qué es la fase lútea», «cuánto dura»,
  «cuándo empieza», «qué fases hay» devuelven la fase de hoy; la fase de
  la última sesión devuelve el resumen de la sesión; la primera o última
  vez con un método o una posición devuelve la sesión sin filtrar; el
  encuentro sin título imprime un hueco («fue : del…»); «en casa» no se
  oye con las etiquetas del catálogo.
- **Falta del constructor, dicha:** corrí una vez el banco propio del
  paquete 2 (abajo) contra el motor sin curas ANTES de escribir esta
  sección: 58/350 bien, 98 consulta, 194 mal, 0 cae. Esa cifra queda como
  línea base medida, no como pronóstico. Lo que sigue se escribe antes de
  cualquier cura y antes de toda corrida del motor curado.

## Pronóstico sobre el banco ciego 3 de la casa (lo mide la casa)

Contra el SHA nuevo, en sus 320 corridas puntuadas (las 51 de ley
pendiente aparte):

1. `cae` = 0.
2. `mal` total de 105 a 45 o menos. Por clase: fase 31 → 12 o menos;
   nombre de la fase 5 → 1 o menos; encuentro sin título 25 → 10 o menos;
   métodos 19 → 6 o menos; posiciones 13 → 8 o menos (no conozco sus
   palabras); fragmentos 8 → 2 o menos; en casa 4 → 1 o menos.
3. `bien` de 113 a 170 o más.
4. `consulta` de 102 a 95 o menos (las curas convierten mal en bien más
   que consulta en bien; no sé qué preguntas son esas consultas).

## Meta sobre lo que este hilo sí corre

- Banco propio del paquete 2 (350 corridas): `bien` 95% o más, `mal`
  3% o menos, `cae` 0.
- Banco de la ontología (904): 896 bien o más, 0 mal, 0 cae.
- Bancos ciegos 1 y 2 (192 y 168): sin pérdidas.
- Puerta de la casa contra una línea base fresca de main 2.2.299:
  ninguna rotura nueva, salvo las expectativas que la ley corregida de
  «en casa» reemplaza, que se marcan en la prueba con la ley y se listan.
- Regla de los 50, segunda corrida (600): igual a main 2.2.299 o mejor.
