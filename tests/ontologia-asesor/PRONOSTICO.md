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

---

# Pronóstico del paquete 3 — el encuentro sin título como referente (Relevo de Duet)

Escrito el 2026-12-22 por el Relevo de Duet de la casa, que toma la
línea de la rama por orden de Oscar, ANTES de tocar el motor para el
paquete 3. La mano anterior cerró en el SHA 6feede7 (banco propio
904/904, reproducido por esta mano tal cual).

## Lo que ya medí antes de este pronóstico

- Reproduje el banco propio de la rama en 6feede7: 904/904.
- Canon midió 6feede7 en el banco ciego 3: bien 127, consulta 99,
  mal 94, cae 0 (320 puntuadas, 51 de ley pendiente aparte).
- Corrí las 100 filas RESTO del acta del SHA anterior
  (bc3-nota-rama.txt, entregada por canon) contra el motor actual,
  sobre el piso del banco ciego 3: bien 13, consulta 5, mal 82,
  cae 0. Por zona: fase 26 mal, encuentro sin título 21 mal y 4
  consulta, posiciones 12 mal, métodos 11 mal y 1 consulta,
  fragmentos 8 mal, en casa 4 mal.
- La clase de este paquete, en esas filas: toda pregunta que se
  apoya en el encuentro sin título como referente (si hay uno,
  cuántas sesiones tiene, sus fechas, su lugar, sus métodos, sus
  problemas, su fase, sus vecinos, qué encuentro guarda una sesión)
  cae en el total del diario o en «no hay encuentro con ese nombre»;
  y la existencia de encuentros por persona o lugar, cuando no hay,
  se contesta con el total en vez de con su ausencia.

## Pronóstico sobre el banco ciego 3 (lo mide la casa)

Contra el SHA de este paquete, en las 320 puntuadas:

1. `cae` = 0.
2. Encuentro sin título: de 21 mal y 4 consulta a 6 o menos entre
   los dos.
3. `mal` total: de 94 a 76 o menos. `bien`: de 127 a 145 o más.
4. Ninguna otra zona se mueve más de 2 en ningún sentido.

## Meta sobre lo que este hilo sí corre

- Banco propio del paquete 3 (banco-paquete3.ts, frases de esta
  mano sobre los pisos W/WS y V/VS): primera corrida con el motor
  sin curas asentada como línea base; tras las curas, 100% bien,
  0 cae.
- Banco de la ontología (904), paquete 2 (350) y ciegos 1, 2 y
  ciego-p2: sin pérdidas contra 6feede7.
- Puerta de la casa: ninguna rotura nueva contra la línea base de
  la rama.
- La sonda del acta anterior: las 25 filas de encuentro sin título
  pasan a bien 19 o más, sin que las demás zonas pierdan más de 2.

---

# Pronóstico del paquete 4 — la posición cruzada (Relevo de Duet)

Escrito el 2026-12-22 por el Relevo de Duet, ANTES de tocar el motor
para el paquete 4. El paquete 3 cerró en b96efba; canon lo midió en el
banco ciego 3 entero: bien 151, consulta 81, mal 88, cae 0. Su
pronóstico quedó partido (el bien se cumplió, el mal no), y así queda
asentado.

## Lo que ya medí antes de este pronóstico

- La sonda del acta anterior contra b96efba: resto bien 32, consulta 1,
  mal 67, cae 0; la zona de posiciones sigue entera: bien 1, mal 12.
- La clase, leída fila a fila: la posición «otra» guardada (Other) no
  se oye en «otra posición» ni en «another position» y la pregunta cae
  en el total; el «69» no se oye en «sixty nine» ni en «sesenta y
  nueve» y cae en la frontera de «ningún dial cuenta eso»; la posición
  cruzada con un filtro más no se compone (con lugar en fragmento cae
  en la red de trato; con la persona nombrada sirve el total de la
  posición sin el filtro, también cuando el cruce es 0; en solitario
  contesta el lector de solitario sin la posición); el cruce en 0 de
  una posición del catálogo que el diario no guarda (misionero, sexo
  oral en VS) se contesta con el total en vez de con su ausencia; y la
  última vez con una posición contesta la sesión sin nombrar la
  posición ni dar la fecha en forma larga.
- Dos filas de la zona son de forma, no de mecanismo: la cuenta de
  perrito es exacta (4) y lo que falla es el nombre («posición
  perrito» contra el «de perrito» que los hechos piden), en la boca
  formal y en la de calle («en cuatro»). No las persigue este paquete;
  quedan a la adjudicación de canon, como las de su clase.

## Pronóstico sobre el banco ciego 3 (lo mide la casa)

Contra el SHA de este paquete, en las 320 puntuadas:

1. `cae` = 0.
2. Posiciones: de 12 mal a 4 o menos (las dos de forma pueden quedar).
3. `mal` total: de 88 a 80 o menos. `bien`: de 151 a 159 o más.
4. Ninguna otra zona se mueve más de 2 en ningún sentido.

## Meta sobre lo que este hilo sí corre

- Banco propio del paquete 4 (banco-paquete4.ts, sobre V/VS y W):
  primera corrida sin curas asentada como línea base; tras las curas,
  100% bien, 0 cae.
- Ontología (904), paquete 2 (350), paquete 3 (30) y ciegos 1, 2 y
  ciego-p2: sin pérdidas contra b96efba.
- Puerta de la casa: ninguna rotura nueva contra la línea base de la
  rama (la puerta del paquete 3: 244 bien y los mismos fallos del
  entorno, con la huella de wave41 movida solo si el motor cambia).
- La sonda del acta anterior: las 13 filas de posiciones pasan a
  bien 10 o más, sin que las demás zonas pierdan más de 2.

---

# Pronóstico del paquete 5 — el método cruzado y el «sin método» guardado (Relevo de Duet)

Escrito el 2026-12-23 por el Relevo de Duet, ANTES de tocar el motor
para el paquete 5. El paquete 4 cerró en 9667965; su medición en el
banco ciego 3 entero es de canon.

## Lo que ya medí antes de este pronóstico

- La sonda del acta anterior contra 9667965: resto bien 42, consulta 1,
  mal 57, cae 0; la zona de métodos suma, de sus 19 filas en el resto,
  bien 7, consulta 1 y mal 11: las 12 que fallan son la clase de este
  paquete.
- La clase, leída fila a fila: el «sin método» cuenta 0 porque el
  lector cuenta la lista vacía y el diario guarda el método «none»
  asentado (5 sesiones en V), y lo mismo le pasa cruzado con persona,
  con mes y con la fase; las fechas de las sesiones sin método caen en
  el total de encuentros; el fragmento método×mes cae en la frontera
  genérica; «terminamos afuera» no se oye como marcha atrás; la sesión
  con dos métodos guardados no tiene lector; y en VS, donde ninguna
  sesión guarda método alguno, la cuenta de un método se contesta con
  un 0 medido cuando su verdad es la ausencia (el diario no guarda
  métodos), que el acta marca NO-RESP.
- Una fila es de forma, no de mecanismo: la marcha atrás con Marta en
  inglés cuenta bien (3) y lo que falla es «pull out» contra el
  «pullout» que el motor imprime. No la persigue este paquete; queda a
  la adjudicación de canon, como las de su clase.

## Pronóstico sobre el banco ciego 3 (lo mide la casa)

Contra el SHA de este paquete, en las 320 puntuadas (la medición
incluye también el paquete 4, aún no medido por canon):

1. `cae` = 0.
2. Métodos: de 11 mal y 1 consulta a 3 o menos entre los dos.
3. `mal` total: a 72 o menos. `bien`: a 167 o más.
4. Ninguna otra zona se mueve más de 2 en ningún sentido.

## Meta sobre lo que este hilo sí corre

- Banco propio del paquete 5 (banco-paquete5.ts, sobre un piso nuevo
  con el «none» guardado, una sesión de dos métodos y seguidor, y su
  gemelo sin métodos): primera corrida sin curas asentada como línea
  base; tras las curas, 100% bien, 0 cae.
- Ontología (904), paquete 2 (350), paquete 3 (30), paquete 4 (27) y
  ciegos 1, 2 y ciego-p2: sin pérdidas contra 9667965.
- Puerta de la casa: ninguna rotura nueva contra la línea base de la
  rama.
- La sonda del acta anterior: las 12 filas de métodos pasan a bien 10
  o más, sin que las demás zonas pierdan más de 2.

---

# Pronóstico del paquete 6 — el fragmento y el encuentro nombrado (Relevo de Duet)

Escrito el 2026-12-23 por el Relevo de Duet, ANTES de tocar el motor
para el paquete 6. El paquete 5 cerró en 184d78e; su medición en el
banco ciego 3 entero es de canon. Canon midió el paquete 4: nota
estricta bien 158, consulta 83, mal 79; con su adjudicación de las
tres filas de forma (bc3-318, 319 y 346, que son bien), bien 161 y
mal 76, y el pronóstico de ese paquete quedó cumplido en sus tres
números.

## Lo que ya medí antes de este pronóstico

- La sonda del acta anterior contra 184d78e: resto bien 53, consulta 0,
  mal 47, cae 0; la zona de fragmentos sigue entera: mal 8 de 8.
- La clase, leída fila a fila: el total de una persona nombrada con
  ruido («oye y… cuantas veces estubo conmigo en total») se contesta
  con un cruce persona×lugar que nadie pidió (2, en una cabaña); el
  fragmento desnudo de lugar («outdoors, like outside, how many»)
  cae en el total del diario; el encuentro con título preguntado por
  su título entre comillas («el encuentro titulado…», «el encuentro
  «…»») se busca como palabra en los textos y da 0; y la fecha de un
  encuentro nombrado por su título se contesta con la forma entera
  del encuentro (con sus dos fechas cortas y su cuenta) cuando lo
  preguntado es solo su fecha, que el banco pide en su forma larga y
  breve («del 24 al 26 de octubre», «19 de diciembre», «November
  12»).

## Pronóstico sobre el banco ciego 3 (lo mide la casa)

Contra el SHA de este paquete, en las 320 puntuadas (la medición
incluye también el paquete 5, aún no medido por canon):

1. `cae` = 0.
2. Fragmentos: de 8 mal a 1 o menos.
3. `mal` total: a 66 o menos. `bien`: a 173 o más.
4. Ninguna otra zona se mueve más de 2 en ningún sentido.

## Meta sobre lo que este hilo sí corre

- Banco propio del paquete 6 (banco-paquete6.ts, sobre un piso nuevo
  con encuentros con título de tramo conocido, un lugar al aire libre
  contado y su gemelo en solitario): primera corrida sin curas
  asentada como línea base; tras las curas, 100% bien, 0 cae.
- Ontología (904), paquete 2 (350), paquete 3 (30), paquete 4 (27),
  paquete 5 (22) y ciegos 1, 2 y ciego-p2: sin pérdidas contra 184d78e.
- Puerta de la casa: ninguna rotura nueva contra la línea base de la
  rama.
- La sonda del acta anterior: las 8 filas de fragmentos pasan a bien
  7 o más, sin que las demás zonas pierdan más de 2.

---

# Pronóstico del paquete 7 — en casa (Relevo de Duet)

Escrito y subido solo, antes de curar, el 2026-12-23. La clase se leyó
de la sonda del resto contra el motor del paquete 6 (5e948879): la
zona de en casa queda en bien 1, mal 3, de 4.

## La clase leída

La ley (fallada por Oscar el 2026-12-22): «en casa» son los lugares
de la casa: Bedroom, Living room, Shower y Hotel, más un lugar
guardado llamado casa u home. Las tres filas que quedan mal son de
esa familia, cada una por su mecanismo: el salón oído por dictado
con el artículo fundido («enel salon, cuantas veces estubimos») no
llega a ningún lector; las fechas de las sesiones de un lugar («On
which dates were sessions recorded at the hotel?») no tienen lector
que las liste y caen en el total del diario; y el lugar guardado con
nombre propio «home», preguntado como tal («el lugar propio
«home»»), se busca como palabra en los textos y da 0. La cuarta fila
(living room en solitario) ya la sirve el fragmento del paquete 6.

## Pronóstico contra canon (banco ciego 3)

Contra el SHA de este paquete, en las 320 puntuadas (la medición
incluye también el paquete 6, medido solo por mi sonda):

1. `cae` = 0.
2. En casa: las 3 filas mal de la zona pasan a bien; la zona queda
   sin mal.
3. `mal` total: a 62 o menos. `bien`: a 176 o más.
4. Ninguna otra zona se mueve más de 2 en ningún sentido.

## Meta sobre lo que este hilo sí corre

- Banco propio del paquete 7 (banco-paquete7.ts, sobre un piso nuevo
  con los lugares de la casa contados, un lugar guardado llamado
  home y su gemelo en solitario): primera corrida sin curas asentada
  como línea base; tras las curas, 100% bien, 0 cae.
- Ontología (904), paquete 2 (350), paquete 3 (30), paquete 4 (27),
  paquete 5 (22), paquete 6 (17) y ciegos 1, 2 y ciego-p2: sin
  pérdidas contra el motor del paquete 6.
- Puerta de la casa: ninguna rotura nueva contra la línea base de la
  rama.
- La sonda del acta anterior: la zona de en casa pasa a bien 4 de 4,
  sin que las demás zonas pierdan más de 2.

---

# Pronóstico del paquete 8 — el resto del encuentro sin título (Relevo de Duet)

Escrito y subido solo, antes de curar, el 2026-12-23. La clase se leyó
de la sonda del resto contra el motor del paquete 7 (9ba347e1): la
zona del encuentro sin título queda en bien 19, mal 6, de 25.

## La clase leída

Las seis filas comparten un rasgo: el diario del banco tiene UN solo
encuentro sin título, y el lector del paquete 3 se construyó sobre un
piso con diez. (1) La existencia, con un solo encuentro sin título,
se contesta nombrándolo con sus sesiones pero sin la cuenta («Sí:
el encuentro…, con 2 sesiones»), y el banco pide el 1. (2) El
fragmento desnudo «untitled, how many?» contesta la cuenta de
encuentros (1), y el banco pide las sesiones del único (2) con su
nombre: sin el sustantivo «encuentros» y con un solo referente, la
pregunta es por él. (3) La sesión→encuentro con DOS fechas («las
sesiones del 2 y el 3 de octubre») se lee con una sola fecha y
contesta por la segunda.

## Pronóstico contra canon (banco ciego 3)

Con la calibración asentada en la séptima entrega (la sonda
sobreestima el bien porque parte del mal se convierte en consulta),
el lado del bien de este pronóstico ya viene descontado. Contra el
SHA de este paquete, en las 320 puntuadas (la medición incluye
también el paquete 7, medido solo por mi sonda):

1. `cae` = 0.
2. El resto del encuentro sin título: las 6 filas mal pasan a bien
   o a consulta; la zona no conserva más de 1 mal.
3. `mal` total: a 56 o menos. `bien`: a 172 o más (descontado; sin
   el descuento serían 175).
4. Ninguna otra zona se mueve más de 2 en ningún sentido.

## Meta sobre lo que este hilo sí corre

- Banco propio del paquete 8 (banco-paquete8.ts, sobre un piso nuevo
  con un solo encuentro sin título y su gemelo con dos): primera
  corrida sin curas asentada como línea base; tras las curas, 100%
  bien, 0 cae.
- Ontología (904), paquete 2 (350), paquete 3 (30), paquete 4 (27),
  paquete 5 (22), paquete 6 (17), paquete 7 (14) y ciegos 1, 2 y
  ciego-p2: sin pérdidas contra el motor del paquete 7.
- Puerta de la casa: ninguna rotura nueva contra la línea base de la
  rama.
- La sonda del acta anterior: la zona del encuentro sin título pasa
  a bien 24 o más, sin que las demás zonas pierdan más de 2.

---

# Pronóstico del paquete 9 — la fase (Relevo de Duet)

Escrito y subido solo, antes de curar, el 2026-12-23, con la fase ya
declarada por canon. Instrumentos: el banco de construcción de la
forma de 555 (816 corridas sobre el piso del banco ciego 3) como
regresión, el banco ciego 3 como medida de la casa, y el examen
sellado ya quemado (bien 148 de 334) como foto de partida, que no se
recorre. Canon midió el paquete 8: bien 179, consulta 90, mal 51, y
el pronóstico de ese paquete quedó cumplido entero con el descuento
de calibración aplicado.

## La clase leída (construcción contra el motor del paquete 8)

Bien 355, consulta 67, mal 394, de 816. Por intención, lo mal y lo
consulta se juntan así: F20 121, F2 58, F11 38, F3 34, F1 26, F17
24, F19 24, F4 21, F9 20, F14 18, F8 14, F18 12, F10 11, F12 10,
F13 8, F16 6, F7 5, F6 4, F15 4, F5 3. Los mecanismos:

1. La fase se nombra sin su tramo: «fase tranquila» a secas cuando
   el banco pide «tranquila lútea» o «tranquila antes de ovular».
2. La cuenta por fase cuenta el diario entero con el seguidor de
   una persona, incluidas las sesiones de otra persona sin
   seguidor: la fase es del seguidor y de su persona.
3. La persona sin seguidor (guardada, como Rosa Ficticia, o no
   guardada, como Paula Inventada) recibe la fase del seguidor de
   otra: la ley fallada pide su ausencia («no tengo su ciclo
   guardado»), y lo mismo vale para la fecha anterior al primer
   inicio guardado.
4. Los cruces de la fase no se leen: fase×mes, fase×lugar y el tramo
   como alcance («el diario no trae un alcance llamado «tramo»»).
5. Las fechas de una fase, la próxima regla con sus días, el inicio
   del ciclo en curso con sus días, y el reparto por fase no tienen
   lector: caen en el total del diario, en la fase de hoy o en la
   frontera.
6. La fecha dicha en palabras («el tres de septiembre», «september
   third», «el diecisiete de septiembre») no se oye en las preguntas
   de fase, y la sesión de una fecha sin sesión se contesta como si
   la hubiera.
7. La deformación de dedo de la palabra de fase («phse»,
   «obulación») no se repara: la pregunta cae fuera o en un alcance
   desconocido.
8. La fase de un encuentro nombrado se contesta con la forma entera
   del encuentro, no con su fase.

## Pronóstico

Sobre lo propio (el banco de construcción, 816 corridas):

1. `cae` = 0.
2. `bien` a 620 o más (descontado; sin el descuento serían 660).
   `mal` a 140 o menos.
3. F20 (la ausencia) a 20 o menos entre mal y consulta, de 121.
4. Ninguna intención empeora contra esta línea base.

Contra canon (banco ciego 3, 320 puntuadas):

5. `cae` = 0. La zona de fase: de 26 mal a 4 o menos.
6. `mal` total a 32 o menos. `bien` a 193 o más (descontado).
7. Ninguna otra zona se mueve más de 2 en ningún sentido.

Y la regresión de la casa: ontología (904), paquetes 2 a 8 (350,
30, 27, 22, 17, 14 y 10) y ciegos 1, 2 y ciego-p2 sin pérdidas
contra el motor del paquete 8; puerta de olas sin roturas nuevas;
la sonda del acta, la fase a bien 21 o más de 26.

## Paquete 10 — la fase, segunda vuelta (Relevo de Duet, 2026-12-23)

Canon corrió la parte sellada nueva de fase contra el motor del
paquete 9 (22b5a29), una vez, y quedó quemada: bien 205, consulta
9, mal 120, cae 0, de 334. Contra el examen quemado de partida
(148, 33, 153): el bien sube 57 y el mal baja 33. El banco de
construcción (811 de 816) no mide lo mismo: el banco y el motor
crecieron juntos; la parte ciega marca el territorio como muy
mejorado y no cerrado. Este paquete se declara desde las clases
de esa corrida, fila por fila en el archivo de canon.

Las clases, por mecanismo: (A) la ausencia dicha en una forma que
el banco no oye: la fecha anterior al primer inicio pide «no tengo
ese ciclo guardado» y la sesión que no existe pide «no hay ninguna
sesión el <fecha>», sin la palabra «guardada» en medio; (B) el
reparto entero por fase no tiene lector (solo lo tenía la fase
mayor, y aun esa perdía las formas «cuál fase» y las cortas); (C)
la próxima regla pierde las formas «qué día le baja» (mi guarda
del día del ciclo las excluía) y gana un robo: «qué fase le toca
hoy» entraba en la próxima regla por «le toca»; (D) las fechas de
una fase dentro de un mes nombrado no se leen; (E) la fase de un
encuentro en inglés pide el tramo como «before ovulating», y el
encuentro que no existe, nombrado entre comillas o desnudo tras
«fue el», no pide su ausencia; (F) la existencia en cero no dice
«ninguna» ni «none», y el alcance de mes en inglés salía en
español; (G) «arrancó» no se oye como inicio del ciclo; (H) las
deformaciones «fasee», «quite», «sesions», «rega» y «regia» no se
reparan, y «Cómo» se capturaba como persona; (I) la fase propia
del dueño sin seguidor propio (diario en pareja) se contesta con
la fase de la pareja en vez de con «no tengo tu ciclo guardado»,
y el nombre en minúsculas tras «va» o «anda» no se captura (Rosa
en el diario solitario).

Pronóstico, registrado antes de curar, con el lado del bien ya
descontado como manda la calibración asentada:

- Contra la próxima parte sellada de fase de la misma forma (334),
  cuando la casa la corra: bien a 248 o más (sin el descuento
  serían 262); mal a 72 o menos; consulta a 15 o menos; cae 0.
- Lo propio no se mueve hacia atrás: el banco de construcción
  queda a 805 o más de 816, con las mismas 5 filas de nombre o
  menos; la sonda del acta anterior conserva la fase en bien 31,
  mal 0, y el resto entero a mal 5 o menos.
- Regresión de la casa: ontología 904, paquetes 2 a 9 en 350, 30,
  27, 22, 17, 14 y 10 (el paquete 9 no trae banco propio: su
  instrumento es el de construcción), ciegos 192, 168 y 246, sin
  pérdidas; wave270 y wave41 sin roturas; la puerta de olas sin
  roturas nuevas contra la línea base de la rama.

## Paquete 11 — la fase, tercera vuelta (Relevo de Duet, 2026-12-23)

Canon midió el paquete 10 sobre el banco ciego 3: bien 207,
consulta 92, mal 21; contra el paquete 9, cero filas curadas y
tres nuevas a mal (bc3-131, 133 y 134, la fase propia en el
diario propio). Y corrió la tercera parte sellada de fase contra
el paquete 10 (623ef11), una vez, quemada: bien 223, consulta
10, mal 101, cae 0, de 334. Mis metas del paquete 10 quedaron
sin cumplir en dos lados (bien 223 sobre 248; mal 101 sobre 72);
la trayectoria de los tres exámenes es 148, 205, 223 de bien y
153, 120, 101 de mal: el avance existe y es más lento que mis
metas, y este pronóstico lo descuenta más fuerte.

Las clases de esta vuelta: (1) la fase propia en el diario
propio, primera clase nombrada por canon: mi seguidor propio se
detectaba solo por la marca «self» en el nombre, y hay armados
del diario donde el seguidor del yo no la trae; el propio se
detecta porque no es de ninguna persona guardada con nombre.
(2) Las ausencias de fecha y de sesión se contestaban como
respuesta y la parte las juzga como abstención: pasan a la
frontera con el mismo texto (las de persona quedan como
respuesta, que así pasaron). La ausencia de persona en inglés
pide «her» para las nombradas de este piso. (3) La corta con
posesivo («las mías en periodo», «mine in the quiet phase») no
entraba en la cuenta de fragmento. (4) «How many days are left
until…» caía en la cuenta de la fase periodo. (5) El nombre en
minúsculas tras «does» y tras «estaba» no se capturaba (Marta y
Rosa en el diario solitario), y «what is <nombre>'s phase» se
excluía como definición. (6) «Le toca a Marta» sin «hoy» entraba
en la próxima regla teniendo «qué fase» delante. (7) El cruce
fase×casa no filtraba por la clase de la casa. (8) Quien
pregunta se nombra a sí mismo («voy yo Alex») y eso no se leía
como la fase del dueño. (9) «Beginn» no se reparaba.

Pronóstico, registrado antes de curar, con el descuento
endurecido tras dos metas sin cumplir:

- Contra la próxima parte sellada de fase de la misma forma
  (334), cuando la casa la corra: bien a 245 o más (la cuenta
  por clases daría 268 sin descuento); mal a 78 o menos;
  consulta a 15 o menos; cae 0.
- Sobre el banco ciego 3, cuando la casa lo mida: las tres filas
  de la fase propia (bc3-131, 133, 134) vuelven a bien y ninguna
  fila que el paquete 9 tenía bien pasa a mal por estas curas.
- Lo propio: la sonda de las filas reveladas de esta vuelta
  (36 filas, en ~/workspace/vela-rama-work/sonda-p11.ts) entera
  a bien; el banco de construcción a 805 o más de 816; la sonda
  del acta anterior con la fase en bien 31, mal 0, y el resto a
  mal 5 o menos; la regresión de la casa (ontología 904,
  paquetes 2 a 8, ciegos 192, 168 y 246, wave270, wave41) sin
  pérdidas y la puerta de olas sin roturas nuevas.

## Paquete 12 — la fase, cuarta vuelta (Relevo de Duet, 2026-12-23)

Canon corrió la cuarta parte sellada de fase contra el paquete
11 (6224296), una vez, quemada: bien 298, consulta 12, mal 24,
cae 0, de 334, con la regla de medir corregida por canon y
declarada (la ausencia dicha con su texto es bien la traiga el
estado que la traiga; sin la corrección la nota era 233 y 89).
Mis metas del paquete 11 quedaron cumplidas enteras y con
margen. La serie sellada, re-notada con la misma vara: 150 y
151, 273 y 52, 298 y 26, 298 y 24. El residuo es la parte dura
y la trayectoria se aplana; este pronóstico lo asume.

Las clases de esta vuelta: (1) la primera persona que aún sirve
el seguidor de otra: «mi momento del ciclo» y «my point in the
cycle» no entraban en las formas del dueño, y «momento del
ciclo» no cerraba la puerta de la próxima regla. (2) El inicio
del ciclo por «dio inicio» y «get started» (y «startd»,
«cursoo» sin reparar) no tenía lector. (3) El nombre tras «did»
y el posesivo sin apóstrofo tras «of» («of martas») no se
capturaban. (4) La cuenta fase×método en cero la servía otro
lector sin la cifra. (5) La existencia con «alguna» caía en la
cuenta llana y perdía el «Sí». (6) La fase mayor por «highest»
no entraba, y el reparto por «spit» no se reparaba. (7) «Quit»
por «quiet» no se reparaba.

Pronóstico, registrado antes de curar:

- Contra la próxima parte sellada de fase de la misma forma
  (334), cuando la casa la corra: bien a 312 o más; mal a 12 o
  menos; consulta a 15 o menos; cae 0.
- Lo propio: la sonda de las filas reveladas de esta vuelta
  (21 filas, en ~/workspace/vela-rama-work/sonda-p12.ts) entera
  a bien; las sondas de las vueltas anteriores sin pérdidas
  (56 y 36); el banco de construcción a 805 o más de 816; la
  sonda del acta anterior con la fase en bien 31, mal 0, y el
  resto a mal 5 o menos; la regresión de la casa (ontología
  904, paquetes 2 a 8, ciegos 192, 168 y 246, wave270, wave41)
  sin pérdidas y la puerta de olas sin roturas nuevas.

## Paquete 13 — la fase, vuelta solo contra la abstención (Relevo de Duet, 2026-12-23)

Canon corrió la quinta parte sellada de fase contra el paquete
12 (a432f04), una vez, quemada: bien 291, consulta 23, mal 20,
cae 0, de 334. Mis metas quedaron sin cumplir (312, 12, 15) y
la razón quedó dicha por canon: el mal siguió bajando, de 24 a
20, pero la consulta subió de 12 a 23 y se comió el bien; la
calle y la corta quedaron limpias de mal. La serie con una
sola vara: bien 150, 273, 298, 298, 291; mal 151, 52, 26, 24,
20; consulta 33, 9, 10, 12, 23. La meseta del mal está
confirmada y el cierre del territorio tiene el acuerdo de
canon, con el residuo declarado en sus dos clases. Esta vuelta
es solo contra la abstención, como canon ofreció; el mal fino
de 20 queda fuera de su alcance, declarado.

Las clases de la abstención que se pueden leer del acta: (1)
el comienzo del ciclo por su nombre («comienzo», «start of»)
no tenía lector, y mi captura de la ausencia del encuentro se
tragaba esas preguntas como títulos que no existen («comienzo
del ciclo de Marta» por título); la captura se niega ante el
vocabulario del ciclo. (2) La deformación de la palabra de
fase misma: «pace» por «phase» sin reparar, y «being» por
«begin». (3) La pregunta por la llegada de la regla de una
persona («cuánto falta para que le baje a Marta») no pasaba la
puerta de entrada del bloque, que no oía «baje» como palabra de
la regla, y la servía el lector de otra con la proyección de
quien fuera. Las filas de frontera cuya pregunta el acta no
muestra quedan sin declarar: las mide la parte que sigue.

Pronóstico, registrado antes de curar:

- Contra la próxima parte sellada de fase de la misma forma
  (334), cuando la casa la corra: consulta a 12 o menos; bien a
  300 o más; mal a 22 o menos (esta vuelta no persigue el mal
  y no debe hacerlo crecer); cae 0.
- Lo propio: la sonda de las filas legibles de esta vuelta
  (9 filas, en ~/workspace/vela-rama-work/sonda-p13.ts) entera
  a bien; las sondas de las vueltas anteriores sin pérdidas
  (56, 36 y 21); el banco de construcción a 805 o más de 816;
  la sonda del acta anterior con la fase en bien 31, mal 0, y
  el resto a mal 5 o menos; la regresión de la casa (ontología
  904, paquetes 2 a 8, ciegos 192, 168 y 246, wave270, wave41)
  sin pérdidas y la puerta de olas sin roturas nuevas.
- Al cierre de esta vuelta, medido como sea, esta mano declara
  el territorio de la fase cerrado, con su residuo en sus dos
  clases y la fila del cruce de métodos de bc3-248 en el suyo.
