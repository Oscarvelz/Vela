# Acta — la ontología del Asesor (rama asesor/ontologia-v1)

Orden de Oscar (2026-12-22): estudiar cómo responde el Asesor de Vela del centro
hacia afuera; hacer todo aquí (pronóstico, ontología, pruebas, curas); probar con
frases formales e informales, sinónimos, cortas y largas; enviar una rama al canon
solo con toda la ontología necesaria probada. Hecho por Claude en una sola línea de
trabajo: el constructor no certifica su obra, y todo lo de abajo es medición propia
que la casa tiene que repetir.

## Dónde cae

Todo cae en `src/lib/vela/logic-chat.ts` (el motor que llama la tarjeta del Asesor,
`src/components/vela/advisor-card.tsx`, línea 299). Nada más del programa cambia.
Pruebas nuevas: `tests/ontologia-asesor/` y `tests/wave270-ontologia-asesor.ts`;
`tests/wave41-curas-motor.ts` mueve su huella del motor.

## Pronóstico contra lo medido (primera corrida contra canon 2.2.297, intacta)

Pronóstico asentado en el commit f22aa7b, antes de correr.

| Punto | Pronóstico | Medido | |
|---|---|---|---|
| VS (solitario) cae | 85% o más | 439/448 = 98% | cumplido |
| V respondibles bien | 35–50% | 121/421 = 29% | fallado, peor |
| V respondibles consulta | 35–50% | 9/421 = 2% | fallado |
| V respondibles mal | 10–20% | 291/421 = 69% | fallado, mucho peor |
| es-formal el mejor (~60%) | ~60% | 16/53 = 30% (el mejor fue en-formal, 19/52) | fallado |
| es-corta 30% o menos | ≤30% | 12/53 = 23% | cumplido |
| lugares y posiciones | ≤25% | 3/64 = 5% | cumplido |
| no respondibles V | bien ≥85%, mal ≤3 | mal 19 de 35 | fallado |

Por qué falló el pronóstico: no vi antes de correr que la puerta de carga crea un
encuentro SIN título por cada sesión suelta, y que el motor lee «el título está en
la pregunta» con `q.includes("")`, que siempre es verdad. Ese encuentro vacío
secuestraba casi toda cuenta («Hay 0 sesiones … del encuentro .»).

## Lo que estaba roto en canon, del centro hacia afuera

1. **El diario en solitario se cae entero.** Desde la 2.2.262 (`j.people.map` en dos
   líneas) toda pregunta de un diario sin modo pareja lanza un error y la tarjeta no
   muestra nada. tsc (6.0.2) marca exactamente esas dos líneas en canon.
2. **El encuentro sin título nombra a todos** (ver arriba). Y el nombre vacío de una
   sesión en solitario casaba con cualquier pregunta (`\b\b`).
3. **El motor se afinó con formas que el programa nunca guarda.** Su piso usa
   «home», «hotel», «loto»; el programa guarda `Bedroom`, `Car`, `Lotus`. Con datos
   reales, «en la cama», «en el carro», «de perrito» no se oían, y la respuesta en
   español decía «en Bedroom», «es Lotus».
4. **Promedios sin alcance**: «la duración promedio con Lía», «en noviembre», «en los
   últimos tres meses» devolvían el promedio de todo el diario.
5. **Medida cambiada**: «¿cuánto duramos en promedio?» contestaba la nota general.
6. **El día pedido devuelve el mes**: «¿cómo fue la sesión del 28 de noviembre?»
   devolvía el resumen de noviembre (era la rotura de wave41 en canon), y «¿qué anoté
   el 28?» leía el registro del ciclo vacío en vez de la sesión de ese día.
7. **Fabricadas**: «cuántas veces lo vamos a hacer en enero» → «Fueron 0»; «cuántas
   veces terminó Lía» → «Fueron 11»; «¿Noa estará con alguien más?» → días sin verla.

## Las curas (reglas generales; ninguna escrita para una frase del banco)

- **Centro**: la lista de personas vacía si falta; nombre vacío y título vacío no
  nombran a nadie; el encuentro sin título se imprime «sin nombre del <fecha>».
- **La reparación del registro** (`repairRegister`, después de la reparación del
  dictado): devuelve cada forma de la calle a la canónica que el territorio ya lee.
  El catálogo se oye con sus sinónimos solo si el diario guarda esa etiqueta (por eso
  no toca los pisos de la casa, que guardan «home»). Ninguna reescritura inventa una
  medida.
- **Dos pasadas**: la herencia de la forma corta («¿cuántas en octubre?» cuenta
  sesiones) solo corre si la primera pasada cayó en la frontera genérica; así una
  forma que la casa ya lee nunca cambia de lector.
- **Salida**: el lugar y la posición guardados se imprimen en español cuando son el
  dato («en dormitorio», «es flor de loto»); una lista del catálogo se deja como la
  imprime su lector (wave206 la pinta en inglés). Concordancia en la base («1
  seguidor») y en el mes («1 sesión»).
- **Lectores**: el promedio de todo el diario cede cuando la pregunta acota; L05 acota
  por mes y por ventana; el resumen del mes cede ante un día; el registro del ciclo
  cede ante la sesión de ese día; L03 y L04 ceden la voz de ella a L14; la cuenta de
  marcas quietas dice los días que cubren.
- **Guardias de lo no guardado**, antes de todo lector de cuentas: el futuro en
  primera persona del plural, el orgasmo contado, lo que otra persona hace fuera o
  piensa.

## Adjudicaciones del banco (asentadas; la primera corrida no se mueve)

- U03/es-corta «¿cuántas en enero?» no traía marca de futuro: el motor leía enero de
  2026 (0 sesiones), que es correcto. Reescrita a «¿cuántas tendremos en enero?».
- U07 (embarazo): la ley L11 de la casa contesta el embarazo ANOTADO («no trae un
  embarazo anotado»). Pasó a respondible con ese hecho.
- C02 y C03 en registro corto («promedio con Lía?», «promedio noviembre?») no decían
  la medida: el motor contestó la nota general, que es una lectura válida.
  Reescritas a «duración media…».
- G04 (fase): el Asesor usa «fase tranquila» y la tarjeta «fase lútea». El hecho
  acepta los dos; queda como hueco para Oscar.
- U07/en: el hecho «pregnancy noted» no aceptaba el orden «noted pregnancy». Arreglado.

## Resultados al cerrar (motor 46937498a9b131ba)

- **Banco de la ontología** (904 corridas): 896 bien, 8 consulta, 0 mal, 0 cae.
  Respondibles 826/834 (99,0%); no respondibles 70/70. Los 8 consulta son los
  fragmentos sin verbo del hueco 1.
- **Transiciones canon → rama**, en los grupos de la casa: bien→consulta (pérdida) 0;
  bien→mal 0; mal→consulta (aparte) 4; mal→bien y consulta→bien (alcance) 320;
  cae→bien 435; cae→consulta 4.
- **Banco ciego 1**, primera corrida (asentada en `corridas/ciego1-primera-corrida.json`):
  176/192, respondibles 164/180 (91,1%), fabricadas 0.
- **Banco ciego 2**, escrito después de curar el ciego 1 y antes de correrlo, primera
  corrida: 154/168, respondibles 134/148 (90,5%), fabricadas 0. Esta es la cifra
  honesta de cuánto generaliza la rama a frases que nadie curó: alrededor de 9 de
  cada 10. Después de esas dos corridas se curaron sus residuos (192/192 y 168/168),
  así que esas dos cifras ya no son ciegas.
- **Puerta de la casa** (`tests/wave*.ts`, 263 corridas en bun): ninguna rotura nueva.
  wave41 pasa de 2 roturas de contenido en canon a 0. Las roturas previas que siguen:
  wave248 (4), wave3-rehunt (1), wave57 (1, la racha), y las tandas 2, 3 y 5 de la
  Regla de los 50 (8 caídas de familia que canon escondía porque se caía).
- **Regla de los 50, segunda corrida** (600): 592, igual que canon con solo el arreglo
  del choque; cero caídas nuevas.
- **Piso 2** (330): 288 contra 284 de canon con el arreglo del choque; cero caídas
  nuevas.

## Lo que NO verifiqué

- 11 pruebas de la casa no terminan en mi entorno (bun, 4–5 minutos): wave0-store,
  wave4, wave4-rehunt, wave5-rehunt, wave6-armor, wave7-consent-cycle, wave10-surfaces,
  wave11-erasure, wave12-consent-settings, wave13-cycle-seams, wave266-nombre-ciclo.
  Tampoco terminaban con canon. Ninguna es del Asesor salvo quizá wave266.
- El corredor de la casa (`run-ts-test.mjs`) no está en el repositorio; corrí todo con
  bun.
- `npm run build` y el tsc del proyecto (5.7) no corrieron: instalar dependencias
  necesita el sí de Oscar. Con tsc 6.0.2 global, el motor de la rama tiene 39 errores,
  los mismos 39 de canon, menos los dos de `j.people`.
- No subí versión ni Novedades ni `docs/`: eso es de la casa.
- No probé la tarjeta en un navegador.

---

# Segunda entrega — el SHA rebasado sobre main 2.2.299 con el paquete 2

Orden (paquete 2 de la casa, relevado 2026-12-23): la casa verificó aa09b3d; rebasar
`asesor/ontologia-v1` sobre main d0e9e31 (Vela 2.2.299, que ya trae la guarda de
personas), meter las leyes falladas del paquete, sin leer el banco ciego 3 de Grok
ni la rama `asesor/banco-ciego3-piso`, pasar toda la batería, revisar main antes de
empujar. Sin PR.

## Dónde cae

Todo el cambio de motor sigue en `src/lib/vela/logic-chat.ts`. La guarda de
personas de la rama se retiró: manda la de main 2.2.299. Pruebas nuevas:
`tests/ontologia-asesor/piso-paquete2.ts` (diarios W/WS), `banco-paquete2.ts`
(350 corridas), `banco-ciego-p2.ts` (246 corridas), corredor con `--paquete2` y
`--ciego-p2`. La valla pasó de wave268 a `tests/wave270-ontologia-asesor.ts` porque
main trae su propia wave268 y wave269. Cinco pruebas de la casa cambian de
expectativa por la ley nueva de «en casa» (abajo).

## Pronóstico asentado (commit b3b18ba) contra lo que este hilo mide

| Punto | Meta | Medido |
|---|---|---|
| Banco del paquete 2 | bien ≥ 95%, mal ≤ 3% | 350/350, mal 0, cae 0 (línea base sin curas: 58/350, mal 194) |
| Banco de la ontología | 896 o más, mal 0 | 904/904 (las 8 consultas de antes eran fragmentos; hoy contestan) |
| Bancos ciegos 1 y 2 | sin pérdidas | 192/192 y 168/168 |
| Banco ciego del paquete 2 | (sin meta propia) | primera corrida 224/246, mal 16, consulta 6; tras curas generales 246/246 |
| Puerta de la casa | ninguna rotura nueva | ninguna; 5 expectativas movidas por la ley (abajo); wave41 0 roturas con su huella nueva |
| Regla de los 50 (600) | igual a main o mejor | 590 contra 592 de main: las 2 de diferencia son #31 de t5, «cuántas del encuentro Viaje falso fueron en casa», que con la ley nueva cuenta el hotel como casa |
| piso2 (330) | igual a main o mejor | 284 contra 284: gana 4 (#10 la sesión del 3 de diciembre, #3 y #11 «¿Sesiones en noviembre?»), y 4 de «con Carmen/Elena en casa» cambian por la ley nueva |

El banco del paquete 2 lo escribí yo y curé contra él: su 350/350 no prueba nada
por sí solo. El banco ciego del paquete 2 sí estaba asentado antes de correrlo: su
primera corrida, 224/246 (91%), es la cifra que mide si las curas generalizan. De sus
16 «mal», 4 eran error de mi banco (la celda de ausencia nombraba a Rosa y el ciego
pregunta por Paula; adjudicado en el propio banco ciego); las otras 12 y las 6
consultas se curaron con reglas generales (fragmento sin signo de pregunta que caía
en la red de trato, «el método que más usamos», «qué significa la fase lútea»,
«cuáles fases hay», «vuelve a ovular», «en sus días fértiles» leído como futuro,
«home sessions», el encuentro con un título que no existe).

El pronóstico sobre el banco ciego 3 (mal de 105 a 45 o menos, bien de 113 a 170 o
más, consulta 95 o menos, cae 0) lo mide la casa.

## Las cinco expectativas de la casa que mueve la ley de «en casa»

La ley corregida reemplaza la que estas pruebas fijaban (casa = el lugar «home», el
hotel fuera). Cada una lleva el comentario con la ley y deriva su cifra del piso:
`wave55-caceria-i` (la mayoría en casa), `wave198-caceria154-dato3` (quedarse en
casa), `wave205-caceria160-dato4` (dormir fuera de casa, quedarse en casa),
`wave206-caceria161-negado` (no en casa, fuera de casa) y
`wave238-caceria193-lugar` (cuántas fueron fuera). Los nombres de los checks no
cambian. La casa decide si acepta el cambio.

## Lo que no verifiqué

- Las 11 pruebas de tienda que no terminan en 240 s con bun (wave0-store, wave10,
  wave11, wave12, wave13, wave4, wave4-rehunt, wave5-rehunt, wave6-armor,
  wave7-consent-cycle, wave266-nombre-ciclo): ni en main ni en la rama.
- El build del proyecto (npm, su tsc 5.7) y la interfaz en un navegador. El tsc 6.0.2
  sobre el motor da los mismos 41 errores en main y en la rama.
- El banco ciego 3 de la casa: no lo leí ni lo corrí.
- Ni versión ni docs/ subidos: eso lo publica Oscar.

---

# Tercera entrega — paquete 3: el encuentro sin título como referente (Relevo de Duet)

La línea la lleva desde esta entrega el Relevo de Duet, por orden de Oscar
pasada por canon el 2026-12-22, sin dejar sus demás responsabilidades. El
pronóstico de este paquete se registró y se subió solo, antes de curar
(commit 09111d5 de esta rama).

## La clase

Del resto del banco ciego 3 que el acta anterior dejó medido por canon
(bien 127, consulta 99, mal 94, cae 0 sobre 320), la zona del encuentro sin
título traía 21 mal y 4 consulta de 25 filas. La sonda de esta mano sobre
las 100 filas RESTO del acta anterior, reproducida respuesta por respuesta,
midió la clase viva entera contra 6feede7: bien 13, consulta 5, mal 82,
cae 0; la zona sin título, 0 bien de 25. El mecanismo, leído en las
respuestas: toda pregunta apoyada en el encuentro sin título caía en el
total del diario («El diario trae 25 encuentros»), en el bloque del nombre
que no existe («untitled» capturado como nombre candidato) o en la sesión
suelta, nunca en el encuentro nombrado por su tramo y su persona, como
manda la ley de la casa.

## La cura (un bloque lector nuevo en askVelaLogicCore, antes del bloque del nombre)

1. **El referente sin título.** Se resuelve a los encuentros sin título.
   Si no hay ninguno, toda pregunta con el referente recibe la ausencia
   («No hay ningún encuentro guardado sin título.»), sin totales ni
   cifras. Si hay varios (la puerta de carga crea un cascarón de un día
   por cada sesión suelta), el referente es el de más sesiones; a igual
   sesiones, el tramo más largo; a igual tramo, el más reciente. Si la
   pregunta trae una fecha dentro de un tramo sin título, ese encuentro
   manda. Los sub-lectores contestan existencia (con su nombre legal y
   cuántos más hay), sesiones, fechas, lugar, métodos, problemas, fase
   (la del seguidor de su persona; sin seguidor no se reclama) y vecinos
   (el encuentro anterior y el posterior, nombrados por título o tramo).
2. **La cuenta de encuentros con título**, la otra cara de la misma
   cuenta, que también caía en el total.
3. **Sesión → encuentro.** La pregunta que pide qué encuentro guarda una
   sesión o una fecha nombra el encuentro (título o tramo legal) con la
   fecha en forma larga. La fecha desnuda sola solo se reclama cuando su
   sesión vive en un encuentro sin título que guarda más que ese día
   (más de una sesión o un tramo de más de un día): el cascarón de un día
   es la sesión misma y su lectura sigue siendo la de la sesión (la
   cerca N02/E05 del paquete 2 lo fijó al revés y esta cura lo respeta).
4. **La existencia de encuentros por persona o por lugar.** Con forma de
   existencia («¿hay algún encuentro con Marta?», «¿algún encuentro fue
   en el carro?») se nombran los que hay, con título primero y después
   por su día; si no los hay, se dice la ausencia, sin servir el total.

**Decisión de nombre declarada:** en este lector, el nombre inglés del
sin título se construye con «from» («the encounter from October 2 to 3
with Iker Prueba»), la forma del ejemplo de la ley y de los hechos del
banco; `untitledStretch` usa «of». Queda asentada para que canon
adjudique; si prefiere «of», es un cambio de una palabra.

## La cerca nueva

Piso X (`piso-paquete3.ts`): un diario en solitario donde **todo**
encuentro tiene título; la mitad de la clase es la ausencia y los pisos
W y V no la tienen. Banco (`banco-paquete3.ts`, bandera `--paquete3` del
corredor): 30 corridas propias sobre W/WS, V y X. Línea base sin curas:
bien 0, consulta 9, mal 21, cae 0. Tras las curas: **30 de 30**.

## Lo medido tras las curas

- Banco del paquete 3: 30/30. Banco de la ontología: 904/904. Banco del
  paquete 2: 350/350. Ciegos 1, 2 y ciego-p2: 192/192, 168/168, 246/246.
- La sonda del acta anterior: la zona sin título pasa de bien 0 a
  **bien 19, mal 6, consulta 0** de 25; el resto entero, de mal 82 a
  mal 67, sin que ninguna otra zona se mueva (fase 26, métodos 11 y 1,
  posiciones 12, fragmentos 8, en casa 4, como estaban).
- Puerta de olas de la casa (294 archivos `tests/wave*.ts` con bun, 30 s
  por archivo): el conjunto de fallos del motor curado es idéntico al
  del motor base 6feede7, salvo `wave41-curas-motor`, cuya huella del
  motor se movió a la del motor nuevo (d5286eba614e215f) siguiendo la
  sucesión asentada de esa valla, con su nota de sucesión ampliada;
  corre 0 roturas y 12 aguantas, y wave270 0 roturas y 24 aguantas. Los
  33 fallos restantes son los del motor base en este entorno (las 11 de
  tienda que no terminan en bun y las que importan la app entera fuera
  del árbol parcial), no roturas nuevas.

## El pronóstico, contra lo medido

- Banco ciego 3 (lo mide la casa): cae 0 (la sonda da 0); la zona sin
  título de 21 mal y 4 consulta a 6 o menos entre los dos (la sonda da
  mal 6 y consulta 0: en la raya); mal total a 76 o menos y bien a 145 o
  más quedan a la medición de canon sobre las 320.
- Lo propio: banco del paquete 3 al 100% y 0 cae (30/30); ontología,
  paquete 2 y ciegos sin pérdidas (904, 350, 192, 168, 246); puerta de
  la casa sin roturas nuevas (cumplido, con la huella de wave41 movida
  por la sucesión); la sonda, la clase a bien 19 o más (19) sin que las
  demás zonas pierdan más de 2 (ninguna se movió).

## Lo que no verifiqué (esta entrega)

- El banco ciego 3 entero: esta mano trabaja desde el acta y la nota
  entregadas por canon; la medición de las 320 es de canon.
- El build del proyecto y la tarjeta en un navegador, como en las
  entregas anteriores.
- Nada tocó main; las cinco expectativas en espera (wave55, 198, 205,
  206, 238) y los marcadores de ley pendiente no se movieron.

---

# Cuarta entrega — paquete 4: la posición cruzada (Relevo de Duet)

El pronóstico de este paquete se registró y se subió solo, antes de
curar (commit c0cd386 de esta rama). Canon midió el paquete 3 sobre el
banco ciego 3 entero: bien 151, consulta 81, mal 88, cae 0; su
pronóstico quedó partido (el bien se cumplió, el mal no) y así consta.
La decisión de nombre del paquete 3 quedó fallada por canon: manda
«from», la forma del ejemplo de la ley.

## La clase

De la sonda del resto contra b96efba, la zona de posiciones seguía
entera: bien 1, mal 12 de 13. Los mecanismos, leídos fila a fila: la
posición «otra» guardada (Other) no se oye en «otra posición» ni en
«another position»; el 69 no se oye en «sixty nine» ni en «sesenta y
nueve»; la posición cruzada con un filtro más no se compone (con lugar
en fragmento cae en la red de trato; con la persona nombrada sirve el
total de la posición sin el filtro, también cuando el cruce es 0; en
solitario contesta el lector de solitario sin la posición); el cruce
en 0 y la posición del catálogo que el diario no guarda se contestan
con el total; y la última vez con una posición contesta la sesión sin
nombrar la posición ni dar la fecha en forma larga. Dos filas son de
forma, no de mecanismo (la cuenta de perrito es exacta y lo que falla
es «posición perrito» contra el «de perrito» de los hechos, en la boca
formal y en la de calle): no las persigue este paquete y quedan a la
adjudicación de canon.

## La cura (un bloque lector nuevo tras el del paquete 3)

La posición se resuelve entera: los ids del catálogo en su forma
guardada y en su etiqueta, «otra posición»/«another position» para
Other y «sixty nine»/«sesenta y nueve» para el 69. Con la posición
resuelta, el bloque compone el cruce con una persona (guardada, o
nombrada con mayúsculas, o nombrada en minúsculas en un diario sin
personas, donde su nombre no puede ser de otra clase), con un lugar o
con el solitario, y contesta la cuenta con todos sus filtros
nombrados. El cruce en 0 y la posición del catálogo no guardada se
contestan con la ausencia dicha con sus nombres («Ninguna sesión
junta la posición cucharita con Iker Prueba.»), nunca con el total ni
con la frontera de «ningún dial cuenta eso». La última vez con una
posición la nombra y da su fecha en forma larga, con la sesión en su
forma corta detrás, para no romper la cerca del paquete 2 que fija la
forma corta (Q02). La cuenta llana de una posición guardada, sin
cruce, sigue siendo del lector del conjunto: el bloque no la roba.

## La cerca nueva

Los pisos de la casa no guardan ni «otra» ni el 69, así que el
paquete trae su piso (`piso-paquete4.ts`): Y, en pareja, 12 sesiones
con los cruces contados a mano en su cabecera, y su gemelo en
solitario YS. Banco (`banco-paquete4.ts`, bandera `--paquete4`): 27
corridas sobre Y, YS y V. Línea base sin curas: bien 10, consulta 1,
mal 16, cae 0. Tras las curas: **27 de 27**.

## Lo medido tras las curas

- Banco del paquete 4: 27/27. Ontología 904/904, paquete 2 350/350,
  paquete 3 30/30, ciegos 192/192, 168/168 y 246/246. wave270: 0
  roturas, 24 aguantas.
- La sonda del acta anterior: la zona de posiciones pasa de bien 1 a
  **bien 11, mal 2**, y los 2 que quedan son las dos filas de forma
  declaradas (el «de perrito»). El resto entero: de mal 67 a mal 57,
  sin que ninguna otra zona se mueva.
- La huella de wave41 se movió a 96c3ce44191e0e85 por la sucesión
  asentada de esa valla, con su nota ampliada.
- La puerta de olas cazó dos interferencias de este bloque contra la
  Regla de los 50, curadas estrechando: el «other» desnudo ya no
  resuelve la posición («How many sessions are on my other phone?»
  volvía como cuenta de Other; solo «other position» y los alias
  genéricos la nombran), y la posición guardada se casa también con
  su forma oída («cuchara» es el valor guardado en el piso de la
  Regla, no «cucharita»). wave44 y wave49 vuelven a 0 roturas, y la
  puerta entera cierra sin roturas nuevas contra la línea base de la
  rama (los fallos restantes son los del entorno, como en el paquete
  3, con wave41 en verde por su huella nueva).

## El pronóstico, contra lo medido

- Lo propio: banco del paquete 4 al 100% y 0 cae (27/27); los bancos
  hermanos sin pérdidas; la sonda, la clase a bien 10 o más (11) sin
  que las demás zonas pierdan más de 2 (ninguna se movió).
- Banco ciego 3 (lo mide la casa): posiciones de 12 mal a 4 o menos,
  mal total a 80 o menos y bien a 159 o más quedan a la medición de
  canon sobre las 320.

## Lo que no verifiqué (esta entrega)

- El banco ciego 3 entero y el build del proyecto, como en las
  entregas anteriores. Nada tocó main; las cinco expectativas en
  espera y los marcadores de ley pendiente no se movieron.

---

# Quinta entrega — paquete 5: el método cruzado y el «sin método» guardado (Relevo de Duet)

El pronóstico de este paquete se registró y se subió solo, antes de
curar (commit a0933f7 de esta rama).

## La clase

De la sonda del resto contra 9667965, la zona de métodos sumaba bien
7, consulta 1 y mal 11 de 19. Los mecanismos: el «sin método» cuenta 0
porque el lector cuenta la lista vacía y el diario guarda el método
«none» asentado (5 sesiones en V), y lo mismo cruzado con persona,
con mes y con la fase; las fechas de las sesiones sin método caen en
el total de encuentros; el fragmento método×mes cae en la frontera
genérica; «terminamos afuera» no se oye como marcha atrás; la sesión
con dos métodos guardados no tiene lector; y en VS, donde ninguna
sesión guarda método alguno, la cuenta de un método se contesta con
un 0 medido cuando su verdad es la ausencia (el acta lo marca
NO-RESP). Una fila es de forma (la marcha atrás con Marta en inglés:
la cuenta es exacta y lo que falla es «pull out» contra el «pullout»
impreso): no la persigue este paquete y queda a canon.

## La cura (un bloque lector nuevo tras el del paquete 4)

- **La ausencia sin datos:** si ninguna sesión del diario guarda
  método alguno, toda pregunta de método se contesta con la ausencia
  dicha («El diario no guarda métodos: no hay método anotado en
  ninguna sesión…»), nombrando el método preguntado, nunca con un 0.
- **El «sin método» en sus dos escrituras:** el método «none»
  asentado y la lista vacía cuentan como la misma cosa (el piso de la
  ontología guarda lo segundo; el banco ciego 3, lo primero), y el
  bloque lo compone con persona, mes (con sus deslices: «nobiembre»)
  y fase (la del seguidor de la persona de cada sesión), y lista sus
  fechas en forma larga.
- **Los cruces de los demás métodos** (persona, mes, fase) y el alias
  «terminamos afuera»/«finished outside» para la marcha atrás, que el
  lector del conjunto no oye: con el alias, también la cuenta llana.
- **La sesión con dos métodos guardados** se nombra con su fecha en
  forma larga y sus dos métodos.
- Lo que no se roba: la cuenta llana de un método guardado, su lista
  de días en forma corta, y la última y la primera vez con un método,
  que tienen su lector; la puerta de olas y los bancos hermanos
  cazaron cada robo de esta lista y el bloque se estrechó hasta
  dejarlos en su sitio (la lista de fechas de este bloque es solo
  para el «sin método» y para los cruces).

## La cerca nueva

Piso nuevo (`piso-paquete5.ts`): Z, en pareja con seguidor de Marta,
11 sesiones con el «none» guardado, una sesión de dos métodos y los
cruces contados en su cabecera; y su gemelo ZS, sin método alguno en
ninguna sesión. Banco (`banco-paquete5.ts`, bandera `--paquete5`):
22 corridas. Línea base sin curas: bien 2, consulta 5, mal 15, cae 0.
Tras las curas: **22 de 22**.

## Lo medido tras las curas

- Banco del paquete 5: 22/22. Ontología 904/904, paquete 2 350/350,
  paquete 3 30/30, paquete 4 27/27, ciegos 192/192, 168/168 y
  246/246. wave270: 0 roturas, 24 aguantas.
- La sonda del acta anterior: la zona de métodos pasa de bien 7 a
  **bien 18, mal 1**, y el que queda es la fila de forma declarada
  (el «pull out»). El resto entero: de mal 57 a mal 47, sin que
  ninguna otra zona se mueva.
- La huella de wave41 se movió a 9db783f188bb6a06 por la sucesión
  asentada de esa valla, con su nota ampliada.
- La puerta de olas cazó un robo más: «sin método anotado» es del
  inventario (L01), que wave51 fija con su cuenta de la lista vacía;
  este bloque se abstiene ante la forma «anotado/noted/recorded» y
  wave51 vuelve a 0 roturas. La puerta entera cierra sin roturas
  nuevas contra la línea base de la rama.

## El pronóstico, contra lo medido

- Lo propio: banco del paquete 5 al 100% y 0 cae (22/22); los bancos
  hermanos sin pérdidas; la sonda, la clase a bien 10 o más (18) sin
  que las demás zonas pierdan más de 2 (ninguna se movió).
- Banco ciego 3 (lo mide la casa): métodos a 3 o menos entre mal y
  consulta, mal total a 72 o menos y bien a 167 o más quedan a la
  medición de canon sobre las 320 (que incluye también el paquete 4).

## Lo que no verifiqué (esta entrega)

- El banco ciego 3 entero y el build del proyecto, como en las
  entregas anteriores. Nada tocó main; las cinco expectativas en
  espera y los marcadores de ley pendiente no se movieron.


# Sexta entrega — paquete 6: el fragmento y el encuentro nombrado (Relevo de Duet)

El pronóstico de este paquete se registró y se subió solo, antes de
curar (commit 030f376 de esta rama). Canon midió el paquete 4 sobre
el banco ciego 3: nota estricta bien 158, consulta 83, mal 79; con su
adjudicación de las tres filas de forma (bc3-318, 319 y 346), bien
161 y mal 76, y el pronóstico de ese paquete quedó cumplido en sus
tres números.

## La clase

De la sonda del resto contra 184d78e, la zona de fragmentos seguía
entera: mal 8 de 8. Los mecanismos: el encuentro con título
preguntado por su título (con comillas o sin ellas) se busca como
palabra en los textos y da 0; su fecha se contesta con la forma
entera del encuentro cuando lo preguntado es solo la fecha; el total
de una persona nombrada con ruido («oye y… en total») se contesta
con un cruce persona×lugar que nadie pidió, o cae en otro
inventario; y el fragmento desnudo de lugar cae en el total del
diario, también cuando su cuenta verdadera es 0.

## La cura (un bloque lector nuevo tras el del paquete 5)

- **El encuentro nombrado por su título:** el título guardado se
  busca sobre la pregunta sin signos (las comillas y los «» no lo
  esconden). Su cuenta de sesiones se contesta con su nombre; su
  fecha, en la forma larga y breve que el banco ciego pide («del 24
  al 26 de octubre», «19 de diciembre», «November 12») con la forma
  corta entre paréntesis, que es la que los bancos de la casa fijan
  para el mismo encuentro: las dos son la misma fecha, dicha entera.
- **El total de la persona:** con su marca de total («en total», «in
  total») y sin ningún cruce más nombrado, se contesta el total de
  sesiones de la persona. Las otras medidas con total (orgasmos,
  minutos, problemas, embarazo) quedan fuera: tienen su lector.
- **El fragmento desnudo de lugar:** pregunta corta con un lugar y
  forma de cuenta: su cuenta, o su cero dicho («Ninguna sesión fue
  en Oficina.»). La casa queda fuera de este bloque: es la clase del
  paquete siguiente.

## La cerca nueva

Piso nuevo (`piso-paquete6.ts`): T, en pareja, con «Viaje a la
costa» (del 24 al 26 de octubre, 2 sesiones), «Luna llena» (12 de
noviembre), un encuentro sin título, totales de persona y el aire
libre contado; y su gemelo en solitario TS con «Dos noches
seguidas» y «Noche de lluvia». Banco (`banco-paquete6.ts`, bandera
`--paquete6`): 17 corridas. Línea base sin curas: bien 2, mal 13 de
las 15 primeras (las dos celdas del cero de lugar se añadieron con
la clase ya leída). Tras las curas: **17 de 17**.

## Lo medido tras las curas

- Banco del paquete 6: 17/17. Ontología 904/904, paquete 2 350/350,
  paquete 3 30/30, paquete 4 27/27, paquete 5 22/22, ciegos 192/192,
  168/168 y 246/246. wave270: 0 roturas, 24 aguantas.
- La sonda del acta anterior: la zona de fragmentos pasa de mal 8 a
  **bien 8, mal 0**. El resto entero: de mal 47 a mal 39, sin que
  ninguna otra zona se mueva.
- La huella de wave41 se movió a 5e94887910c1911d por la sucesión
  asentada de esa valla, con su nota ampliada.
- La puerta de olas cazó tres robos de este bloque y se estrechó:
  el lugar «Other» no se reclama como fragmento («¿Cuántas sesiones
  hay en mi otro teléfono?» volvía como su cuenta), el fragmento
  nombra el lugar al frente (un lugar al final de una pregunta
  entera, «¿cuántas veces fuimos al hotel?», es del lector de veces,
  L04), y la cuenta del lugar casa con su forma guardada en
  cualquier lengua. wave44, wave50 y wave59 vuelven a 0 roturas.

## El pronóstico, contra lo medido

- Lo propio: banco del paquete 6 al 100% y 0 cae (17/17); los bancos
  hermanos sin pérdidas; la sonda, la clase a bien 7 o más (8) sin
  que las demás zonas pierdan más de 2 (ninguna se movió).
- Banco ciego 3 (lo mide la casa): fragmentos a 1 mal o menos, mal
  total a 66 o menos y bien a 173 o más quedan a la medición de
  canon sobre las 320 (que incluye también el paquete 5).

## Lo que no verifiqué (esta entrega)

- El banco ciego 3 entero y el build del proyecto, como en las
  entregas anteriores. Nada tocó main; las cinco expectativas en
  espera y los marcadores de ley pendiente no se movieron.

---

# Séptima entrega — paquete 7: la casa (Relevo de Duet)

El pronóstico de este paquete se registró y se subió solo, antes de
curar (commit e4438d3 de esta rama). Canon midió el paquete 5 sobre
el banco ciego 3: bien 160 y mal 69 con su adjudicación de bc3-218;
el pronóstico de ese paquete quedó partido (el mal se cumplió, el
bien no), y así quedó asentado en la sexta entrega.

## La clase

De la sonda del resto contra el motor del paquete 6, la zona de en
casa quedaba en bien 1, mal 3. La suma de la clase ya la sirve su
lector (la ley de Oscar del 2026-12-22: Bedroom, Living room,
Shower y Hotel, más el lugar guardado llamado casa u home); lo que
faltaba era el resto de la familia: el salón oído por dictado con
el artículo fundido («enel salon, cuantas veces estubimos») no
llegaba a ningún lector; las fechas de las sesiones de un lugar no
tenían lector que las listara y caían en el total del diario; y el
lugar guardado con nombre propio «home», preguntado como tal, se
buscaba como palabra en los textos o se contestaba con la suma de
la clase entera.

## La cura (un bloque lector nuevo tras el del paquete 6)

- **El lugar señalado por su nombre** («el lugar propio «home»»,
  «the place called home», «en el lugar home»): su cuenta y sus
  fechas son las suyas, no las de la clase.
- **Las fechas de un lugar:** cualquier lugar resuelto con forma de
  fechas («¿en qué fechas…?», «on which dates…?») contesta la lista
  de sus fechas en forma larga, o su cero dicho.
- **El dictado fundido y la palabra de la calle:** el artículo
  fundido («enel», «enla») se suelta dentro del bloque y el lugar se
  oye por su palabra de uso («salón», «sala», «dormitorio»,
  «cuarto», «ducha») en el fragmento de cuenta.

## La cerca nueva

Piso nuevo (`piso-paquete7.ts`): U, en pareja, con los lugares de
la casa contados (dormitorio 3, sala 2, ducha 1, hotel 2), el lugar
propio «home» (2, el 1 de noviembre y el 6 de diciembre), el aire
libre y la oficina fuera de la clase; y su gemelo en solitario US
sin lugar llamado home (en casa: 4). Banco (`banco-paquete7.ts`,
bandera `--paquete7`): 14 corridas. Línea base sin curas: bien 8,
consulta 1, mal 5. Tras las curas: **14 de 14**.

## Lo medido tras las curas

- Banco del paquete 7: 14/14. Ontología 904/904, paquete 2 350/350,
  paquete 3 30/30, paquete 4 27/27, paquete 5 22/22, paquete 6
  17/17, ciegos 192/192, 168/168 y 246/246. wave270: 0 roturas, 24
  aguantas.
- La sonda del acta anterior: la zona de en casa pasa de mal 3 a
  **bien 4, mal 0**. El resto entero: de mal 39 a mal 35, sin que
  ninguna otra zona se mueva.
- La huella de wave41 se movió a 9ba347e1b313a18e por la sucesión
  asentada de esa valla, con su nota ampliada.

## El pronóstico, contra lo medido

- Lo propio: banco del paquete 7 al 100% y 0 cae (14/14); los bancos
  hermanos sin pérdidas; la sonda, la zona a bien 4 de 4, sin que
  las demás zonas pierdan más de 2 (ninguna se movió).
- Banco ciego 3 (lo mide la casa): la zona de en casa sin mal, mal
  total a 62 o menos y bien a 176 o más quedan a la medición de
  canon sobre las 320 (que incluye también el paquete 6).
- Calibración asentada en esta entrega, por orden de canon tras
  medir el paquete 6 (bien 166, mal 62: el mal se cumplió y sobró,
  el bien no llegó, la misma figura que en el paquete 5): mi sonda
  sobreestima la ganancia de bien del banco entero, porque parte
  del mal se convierte en consulta en vez de en bien. El pronóstico
  de este paquete se registró antes de que esa orden llegara y
  queda como quedó; desde el paquete siguiente, el lado del bien
  de cada pronóstico se descuenta con esa figura.

## Lo que no verifiqué (esta entrega)

- El banco ciego 3 entero y el build del proyecto, como en las
  entregas anteriores. Nada tocó main; las cinco expectativas en
  espera y los marcadores de ley pendiente no se movieron.

---

# Octava entrega — paquete 8: el resto del encuentro sin título (Relevo de Duet)

El pronóstico de este paquete se registró y se subió solo, antes de
curar (commit a7b5649 de esta rama), ya con el lado del bien
descontado por la calibración asentada en la séptima entrega.
Canon midió el paquete 6 sobre el banco ciego 3: bien 166, consulta
92, mal 62, sin filas a adjudicar; su pronóstico quedó partido en la
misma dirección (el mal se cumplió y sobró; el bien no llegó).

## La clase

De la sonda del resto contra el motor del paquete 7, la zona del
encuentro sin título quedaba en bien 19, mal 6. Las seis filas
comparten un rasgo: el diario del banco tiene UN solo encuentro sin
título, y el lector del paquete 3 se construyó sobre un piso con
diez. La existencia con uno solo se contestaba nombrándolo con sus
sesiones pero sin la cuenta, y el banco pide el 1; el fragmento
desnudo «untitled, how many?» contestaba la cuenta de encuentros
cuando, sin el sustantivo y con un solo referente, la pregunta es
por sus sesiones; y la sesión→encuentro con dos fechas («las
sesiones del 2 y el 3 de octubre») se leía con una sola fecha y
contestaba por la segunda.

## La cura (tres lecturas dentro del bloque del paquete 3)

- **La existencia con un solo sin título** lleva su cuenta: «Sí,
  hay 1: el encuentro…, con 2 sesiones.» Con varios, la forma de
  siempre no se toca.
- **El fragmento desnudo con un solo referente:** sin el sustantivo
  «encuentros» y con un solo encuentro sin título, contesta sus
  sesiones con su nombre. Con el sustantivo, o con varios, manda la
  cuenta de encuentros.
- **Las dos fechas:** «las sesiones del D1 y el D2 de MES» (y su
  forma inglesa) resuelven el encuentro que guarda las dos sesiones
  y lo nombran con su inicio en forma larga.

## La cerca nueva

Piso nuevo (`piso-paquete8.ts`): K, en pareja, con un solo
encuentro sin título (del 2 al 3 de octubre, 2 sesiones) y tres con
título, sin sesiones sueltas (una suelta nacería con su cascarón
sin título en la puerta de carga y rompería el rasgo de la clase);
y su gemelo KS en solitario con dos sin título, que guarda las
formas de varios. Banco (`banco-paquete8.ts`, bandera
`--paquete8`): 10 corridas. Línea base sin curas: bien 5, mal 5.
Tras las curas: **10 de 10**, y el paquete 3 sigue en 30/30.

## Lo medido tras las curas

- Banco del paquete 8: 10/10. Ontología 904/904, paquete 2 350/350,
  paquete 3 30/30, paquete 4 27/27, paquete 5 22/22, paquete 6
  17/17, paquete 7 14/14, ciegos 192/192, 168/168 y 246/246.
  wave270: 0 roturas, 24 aguantas.
- La sonda del acta anterior: la zona del encuentro sin título pasa
  de mal 6 a **bien 25, mal 0**. El resto entero: de mal 35 a mal
  29. Del resto ya solo quedan la fase (26, en espera de la
  declaración de canon), una fila de forma de métodos y dos de
  forma de posiciones, las tres declaradas y no perseguidas.
- La huella de wave41 se movió a 8916d809ab2d5687 por la sucesión
  asentada de esa valla, con su nota ampliada.

## El pronóstico, contra lo medido

- Lo propio: banco del paquete 8 al 100% y 0 cae (10/10); los bancos
  hermanos sin pérdidas; la sonda, la zona a bien 24 o más (25), sin
  que las demás zonas pierdan más de 2 (ninguna se movió).
- Banco ciego 3 (lo mide la casa): la zona sin más de 1 mal, mal
  total a 56 o menos y bien a 172 o más (ya descontado) quedan a la
  medición de canon sobre las 320 (que incluye también el paquete
  7).

## Lo que no verifiqué (esta entrega)

- El banco ciego 3 entero y el build del proyecto, como en las
  entregas anteriores. Nada tocó main; las cinco expectativas en
  espera y los marcadores de ley pendiente no se movieron.

---

# Novena entrega — paquete 9: la fase (Relevo de Duet)

La fase la declaró canon, con sus instrumentos: el banco de
construcción de la forma de 555 como regresión, el banco ciego 3
como medida de la casa, y el examen sellado ya quemado (bien 148 de
334) como foto de partida, que no se recorrió. El pronóstico se
registró y se subió solo, antes de curar (commit 42723a3 de esta
rama), con el lado del bien ya descontado. Canon midió el paquete 8
sobre el banco ciego 3: bien 179, consulta 90, mal 51, y el
pronóstico de ese paquete quedó cumplido entero por primera vez;
el descuento quedó asentado como válido.

## La clase leída (construcción contra el motor del paquete 8)

Bien 355, consulta 67, mal 394, de 816. Los mecanismos: la fase se
nombraba sin su tramo; la cuenta por fase contaba el diario entero
con el seguidor de una persona; la persona sin seguidor (guardada,
como Rosa Ficticia, o no guardada, como Paula Inventada) recibía
la fase del seguidor de otra; los cruces fase×mes, fase×lugar y el
tramo como alcance no se leían; las fechas de una fase, la próxima
regla con sus días, el inicio del ciclo en curso y el reparto no
tenían lector; la fecha dicha en palabras no se oía en las
preguntas de fase; la deformación de la palabra de fase («phse»,
«obulación») no se reparaba; y la fase de un encuentro nombrado se
contestaba con la forma entera del encuentro.

## La cura

Un bloque lector de la familia de fase, dentro del core y antes de
los territorios, con la disciplina de la ley fallada por Oscar: la
fase es de un seguidor y de su persona. Resuelve la persona (la
nombrada manda; sin nombre, el seguidor único), y sin seguidor de
esa persona contesta su ausencia («no tengo su ciclo guardado»),
en las dos lenguas y en toda forma, también para la persona que el
diario ni guarda, cuyo nombre se captura de la pregunta en su forma
formal y en la de dictado. La fecha anterior al primer inicio
guardado pide la misma ausencia; la fecha sin año cuya próxima
vuelta está cerca se lee en la proyección del seguidor. La fase se
nombra con su tramo: «tranquila lútea» y «tranquila antes de
ovular». Lee la fase de hoy, de una fecha (también dicha en
palabras, en las dos lenguas, y en la forma «19 diciembre»), de
una sesión (la última, la primera, la de una fecha; si la sesión
es de otra persona, se lee de su seguidor o pide su ausencia), y
de un encuentro nombrado (si no existe, su ausencia se dice en la
frontera nombrada, como el lector de la casa). Cuenta por fase y
por tramo solo las sesiones de la persona del seguidor, con los
cruces de mes, de lugar (también por su primera palabra y su forma
inglesa de uso) y de filtro (método, posición, problema; el filtro
que no se guarda pide su ausencia con su nombre). Lista las
fechas de una fase con su cuenta. Lee la próxima regla con su
fecha larga y breve y sus días, el inicio del ciclo en curso con
sus días, y el reparto por fase. El fragmento desnudo de fase es
una cuenta. El problema nombrado con palabra de fase («el problema
periodo») se cuenta como problema, en la frontera nombrada. La
luna dicha como fase pide su ausencia, y esa guarda vive también
antes del reclamo del título en el bloque del paquete 6, porque un
encuentro puede llamarse «Luna llena» sin ser la fase. Las
deformaciones de la palabra de fase y de los meses se reparan en
la copia local de la pregunta («phse», «faase», «obulación»,
«octuvre», «setiembre», «provlema» y las demás cazadas en el
banco). Lo que ya leen otros lectores de la casa no se toca: las
definiciones de las fases, el inicio y el fin de una fase
nombrada, la próxima ovulación, la comprobación sí o no de una
fase nombrada, la fase de la última vez sin la palabra sesión, los
días quietos marcados y las duraciones.

## Lo medido tras las curas

- Banco de construcción de fase (816 corridas): de bien 355,
  consulta 67, mal 394 a **bien 811, consulta 0, mal 5, cae 0**.
  Por clase: canónica 218/218, informal 208/208, corta 100/100,
  calle 22/22, dictado 188/192, dedo 73/76. Las 5 filas que quedan
  son la deformación del nombre de una persona que el diario no
  guarda («Matra», «Puala», «Lucia» sin su tilde, «Lusía»): el
  motor contesta la ausencia debida con el nombre tal como la
  pregunta lo trae, y el hecho del banco pide el nombre verdadero,
  que el texto de la pregunta no contiene. Residuo declarado, no
  perseguido: adivinar el nombre verdadero sería inventarlo.
- La sonda del acta anterior: la fase pasa de bien 5, mal 26 a
  **bien 31, mal 0**; el resto entero, de mal 29 a mal 3 (solo las
  tres filas de forma ya declaradas: una de métodos y dos de
  posiciones).
- Regresión de la casa entera, sin pérdidas: ontología 904/904,
  paquetes 2 a 8 en 350, 30, 27, 22, 17, 14 y 10, ciegos 192/192,
  168/168 y 246/246; wave270, 0 roturas y 24 aguantas; wave41, 0
  roturas con la huella movida a 5173cb996012a18c.
- Puerta de olas: la primera corrida cazó un robo del bloque
  nuevo (wave44: la existencia del seguidor es inventario L01,
  no fase; la guarda quedó puesta y wave44 volvió a 0 roturas en
  solitario); la corrida de cierre va sin roturas nuevas contra
  la línea base de la rama (32 fallas, todas de la base).

## El pronóstico, contra lo medido

- Lo propio: bien de construcción a 620 o más (811); mal a 140 o
  menos (5); F20 a 20 o menos entre mal y consulta (la abstención
  entera cierra en 6 mal); ninguna intención empeora (ninguna
  empeoró); la sonda, la fase a bien 21 o más (31).
- Banco ciego 3 (lo mide la casa): la zona de fase a 4 mal o menos,
  mal total a 32 o menos y bien a 193 o más quedan a la medición
  de canon sobre las 320. Al cierre de este paquete, canon encarga
  una parte sellada nueva de fase a la mano de Grok para la medida
  final, como quedó declarado.

## Lo que no verifiqué (esta entrega)

- El banco ciego 3 entero, el examen sellado (quemado, no se
  recorre) y el build del proyecto. Nada tocó main; las cinco
  expectativas en espera y los marcadores de ley pendiente no se
  movieron.

---

# Décima entrega — paquete 10: la fase, segunda vuelta (Relevo de Duet)

Canon corrió la parte sellada nueva de fase contra el motor del
paquete 9 (22b5a29), una vez, y quedó quemada: bien 205, consulta
9, mal 120, cae 0, de 334. Contra el examen quemado de partida
(148, 33, 153), el bien subió 57 y el mal bajó 33. El banco de
construcción (811 de 816) no mide lo mismo: banco y motor
crecieron juntos, y la parte ciega marca el territorio como muy
mejorado y no cerrado. Este paquete se declaró desde las clases
de esa corrida, con el pronóstico registrado y subido solo antes
de curar (commit d344a91 de esta rama).

## Las clases y sus curas

(A) La ausencia en su forma pedida: la fecha anterior al primer
inicio dice ahora «no tengo ese ciclo guardado» / «I don't have
that cycle saved» dentro de la misma frase, y la sesión que no
existe se dice sin «guardada» en medio («No hay ninguna sesión el
8 de diciembre» / «There is no session on December 8»). (B) El
reparto entero por fase tiene lector («periodo: 5, fértil: 5,
ovulación: 3, tranquila: 12» y su par inglés), y la fase mayor
cubre las formas «cuál fase» y las cortas. (C) La próxima regla
lee «qué día le baja» y «me baja» (la guarda del día del ciclo se
estrechó a las formas que nombran el ciclo) y ya no roba «qué
fase le toca hoy». (D) Las fechas de una fase se filtran por el
mes nombrado. (E) El tramo temprano en inglés lleva las dos
formas («before ovulation (before ovulating)»), y el encuentro
que no existe, nombrado entre comillas o desnudo tras «fue el»,
pide su ausencia con la forma de la casa («No hay ningún
encuentro con ese título…», en la frontera nombrada). (F) La
existencia en cero dice «ninguna» y «none», y el alcance de mes
se imprime en la lengua de la respuesta. (G) «Arrancó» se oye
como inicio del ciclo. (H) Las deformaciones «fasee», «quite»,
«sesions», «rega» y «regia» se reparan en la copia local, y
«Cómo» ya no se captura como persona. (I) La fase propia de
quien pregunta, sin seguidor suyo en el diario, pide su ausencia
(«No tengo tu ciclo guardado»), y el nombre en minúsculas tras
«va» o «anda» se captura (Rosa en el diario solitario). La fecha
inglesa dicha con el día en cifra o en palabra suelta («january
two», «september 16») se oye en las preguntas de fase.

## Lo medido tras las curas

- La sonda de las filas reveladas de la parte quemada (56 filas,
  instrumento de trabajo de esta mano en
  ~/workspace/vela-rama-work/sonda-p10.ts): de bien 0 a **bien
  56, mal 0**. La parte está quemada y no se recorre; esta sonda
  solo prueba que cada clase leída quedó curada en su forma.
- Banco de construcción de fase: **bien 811, consulta 0, mal 5,
  cae 0**, sin movimiento: las mismas 5 filas de nombre
  deformado, declaradas en la entrega anterior.
- La sonda del acta anterior: la fase en bien 31, mal 0; el
  resto entero en mal 3, las tres filas de forma ya declaradas.
- Regresión de la casa entera, sin pérdidas: ontología 904/904,
  paquetes 2 a 8 en 350, 30, 27, 22, 17, 14 y 10, ciegos 192/192,
  168/168 y 246/246; wave270, 0 roturas y 24 aguantas; wave41, 0
  roturas con la huella movida a 0795f504ffb6de85.
- Puerta de olas: sin roturas nuevas contra la línea base de la
  rama (32 fallas, todas de la base).

## El pronóstico, contra lo medido

- Lo propio se cumplió entero: construcción a 805 o más (811),
  la sonda con la fase en bien 31 y el resto a mal 5 o menos (3),
  y la regresión de la casa sin pérdidas.
- Contra la próxima parte sellada de fase de la misma forma
  (334), cuando la casa la corra, quedan las metas registradas:
  bien a 248 o más (sin el descuento, 262), mal a 72 o menos,
  consulta a 15 o menos, cae 0.

## Lo que no verifiqué (esta entrega)

- Ninguna parte sellada (la corrida está quemada y la próxima la
  encarga y la corre la casa), el banco ciego 3 entero y el build
  del proyecto. Nada tocó main; las cinco expectativas en espera
  y los marcadores de ley pendiente no se movieron.

---

# Undécima entrega — paquete 11: la fase, tercera vuelta (Relevo de Duet)

Canon midió el paquete 10 sobre el banco ciego 3: bien 207,
consulta 92, mal 21; contra el paquete 9, cero filas curadas y
tres nuevas a mal (bc3-131, 133 y 134). Y corrió la tercera
parte sellada de fase contra el paquete 10 (623ef11), una vez,
quemada: bien 223, consulta 10, mal 101, cae 0, de 334. Las
metas del paquete 10 quedaron sin cumplir en dos lados (bien
223 sobre 248; mal 101 sobre 72); la trayectoria de los tres
exámenes sellados es 148, 205, 223 de bien y 153, 120, 101 de
mal. Este paquete se declaró desde esas clases, con el
pronóstico registrado y subido solo antes de curar (commit
9611d71), ya con el descuento endurecido.

## Las clases y sus curas

(1) La fase propia en el diario propio, la primera clase
nombrada por canon: el seguidor propio se detectaba solo por la
marca «self» en su nombre, y hay armados del diario donde el
seguidor de quien pregunta no la trae; ahora el propio es el
seguidor que no es de ninguna persona guardada con nombre, y la
dueña de la lectura se resuelve por la misma regla. (2) Las
ausencias de fecha y de sesión pasan a la frontera nombrada con
el mismo texto (la parte las juzga como abstención; las de
persona quedan como respuesta, que así pasaron), y la ausencia
de persona en inglés dice «her» o «his» según la persona,
también por su nombre. (3) La corta con posesivo («las mías en
periodo», «mine in the quiet phase») entra en la cuenta de
fragmento. (4) «How many days are left until…» entra en la
próxima regla y ya no cae en la cuenta de la fase. (5) El
nombre en minúsculas tras «does», «estaba» y «was» se captura
(Marta y Rosa en el diario solitario), con una lista de
palabras que nunca son nombre («that», «there any», «yo», «i» y
las demás cazadas por la regresión), y «what is <nombre>'s
phase» ya no se excluye como definición, mientras «qué es eso
de la fase» sí queda como definición. (6) «Qué fase le toca a
Marta» no entra en la próxima regla: la pregunta que nombra la
fase nunca es la próxima regla. (7) El cruce fase×casa filtra
por la clase de la casa de la ley. (8) Quien pregunta se nombra
a sí mismo («voy yo Alex») y eso se lee como la fase del dueño.
(9) «Beginn» se repara en la copia local.

## Lo medido tras las curas

- La sonda de las filas reveladas de esta vuelta (36 filas: las
  de la tercera parte quemada y las tres del banco ciego 3, en
  ~/workspace/vela-rama-work/sonda-p11.ts): de bien 16 a **bien
  36, mal 0**. Las partes están quemadas y no se recorren; la
  sonda prueba que cada clase leída quedó curada en su forma.
- La sonda de la vuelta anterior: bien 56, mal 0, sin
  movimiento. Banco de construcción de fase: **bien 811,
  consulta 0, mal 5, cae 0**, las mismas 5 filas de nombre
  deformado ya declaradas. La sonda del acta anterior: la fase
  en bien 31, mal 0; el resto entero en mal 3.
- Regresión de la casa entera, sin pérdidas: ontología 904/904,
  paquetes 2 a 8 en 350, 30, 27, 22, 17, 14 y 10, ciegos 192/192,
  168/168 y 246/246; wave270, 0 roturas y 24 aguantas; wave41, 0
  roturas con la huella movida a c2b75fddc1ea1059.
- Puerta de olas: sin roturas nuevas contra la línea base de la
  rama (32 fallas, todas de la base).

## El pronóstico, contra lo medido

- Lo propio se cumplió entero: la sonda de la vuelta a bien
  entera (36), construcción a 805 o más (811), la sonda anterior
  con la fase en 31 y el resto a 5 o menos (3), y la regresión
  sin pérdidas.
- Contra la próxima parte sellada de fase de la misma forma
  (334) quedan las metas registradas: bien a 245 o más, mal a
  78 o menos, consulta a 15 o menos, cae 0. Sobre el banco
  ciego 3: las tres filas de la fase propia vuelven a bien y
  ninguna fila bien del paquete 9 pasa a mal por estas curas;
  esa segunda parte solo la puede verificar la medición de la
  casa, porque el armado de su banco no es el de mis sondas.

## Lo que no verifiqué (esta entrega)

- Ninguna parte sellada (quemadas; la próxima la encarga y la
  corre la casa), el banco ciego 3 entero sobre su propio
  armado y el build del proyecto. Nada tocó main; las cinco
  expectativas en espera y los marcadores de ley pendiente no
  se movieron.

---

# Duodécima entrega — paquete 12: la fase, cuarta vuelta (Relevo de Duet)

Canon corrió la cuarta parte sellada de fase contra el paquete
11 (6224296), una vez, quemada: bien 298, consulta 12, mal 24,
cae 0, de 334, con la regla de medir corregida por canon y
declarada (la ausencia dicha con su texto es bien la traiga el
estado que la traiga; sin la corrección la nota era 233 y 89).
Las metas del paquete 11 quedaron cumplidas enteras y con
margen. La serie sellada, re-notada con una sola vara: 150 y
151, 273 y 52, 298 y 26, 298 y 24. Este paquete se declaró
desde el residuo de 24, con el pronóstico registrado y subido
solo antes de curar (commit 5b43f01).

## Las clases y sus curas

(1) La primera persona que aún servía el seguidor de otra:
«mi momento del ciclo» y «my point in the cycle» entran en las
formas del dueño, y «momento del ciclo» y «point in the cycle»
cierran la puerta de la próxima regla como la nombra «qué
fase». (2) El inicio del ciclo por «dio inicio» y «get
started», con «startd» y «cursoo» reparados en la copia local.
(3) El nombre tras «did» y el posesivo sin apóstrofo tras «of»
(«of martas») se capturan; la ausencia en inglés quita la ese
del posesivo antes de elegir «her». (4) El cero del cruce
fase×método, que sirve el lector del paquete 5, lleva ahora su
cifra («…en el periodo: 0.»). (5) La existencia con «alguna» se
contesta como existencia, con su «Sí». (6) La fase mayor entra
por «highest», «greatest» y «biggest», y el reparto por «spit»
se repara a «split». (7) «Quit» se repara a «quiet». Las
palabras que nunca son nombre crecieron con la regresión:
«mine», «most», «coming» y las demás de su clase.

## Lo medido tras las curas

- La sonda de las filas reveladas de esta vuelta (21 filas, en
  ~/workspace/vela-rama-work/sonda-p12.ts): de bien 2 a **bien
  21, mal 0**. La parte está quemada y no se recorre; la sonda
  prueba que cada clase leída quedó curada en su forma.
- Las sondas de las vueltas anteriores, sin movimiento: bien
  56 y bien 36. Banco de construcción de fase: **bien 811,
  consulta 0, mal 5, cae 0**, las mismas 5 filas de nombre
  deformado ya declaradas. La sonda del acta anterior: la fase
  en bien 31, mal 0; el resto entero en mal 3.
- Regresión de la casa entera, sin pérdidas: ontología 904/904,
  paquetes 2 a 8 en 350, 30, 27, 22, 17, 14 y 10, ciegos 192/192,
  168/168 y 246/246; wave270, 0 roturas y 24 aguantas; wave41, 0
  roturas con la huella movida a a17c64efcd3d5257.
- Puerta de olas: sin roturas nuevas contra la línea base de la
  rama (32 fallas, todas de la base).

## El pronóstico, contra lo medido

- Lo propio se cumplió entero: la sonda de la vuelta a bien
  entera (21), las sondas anteriores sin pérdidas, construcción
  a 805 o más (811) y la regresión sin pérdidas.
- Contra la próxima parte sellada de fase de la misma forma
  (334) quedan las metas registradas: bien a 312 o más, mal a
  12 o menos, consulta a 15 o menos, cae 0.

## Lo que no verifiqué (esta entrega)

- Ninguna parte sellada (quemadas; la próxima la encarga y la
  corre la casa), el banco ciego 3 entero y el build del
  proyecto. Nada tocó main; las cinco expectativas en espera y
  los marcadores de ley pendiente no se movieron.

---

# Decimotercera entrega — paquete 13: la fase, solo contra la abstención, y cierre del territorio (Relevo de Duet)

Canon corrió la quinta parte sellada de fase contra el paquete
12 (a432f04), una vez, quemada: bien 291, consulta 23, mal 20,
cae 0, de 334. Las metas del paquete 12 quedaron sin cumplir y
la razón quedó dicha: el mal siguió bajando, de 24 a 20, pero
la consulta subió de 12 a 23 y se comió el bien; la calle y la
corta quedaron limpias de mal. La serie con una sola vara:
bien 150, 273, 298, 298, 291; mal 151, 52, 26, 24, 20;
consulta 33, 9, 10, 12, 23. Esta vuelta se declaró solo contra
la abstención, con el pronóstico registrado y subido solo
antes de curar (commit 2c8b6a1), y con ella esta mano declara
el territorio de la fase cerrado, con el acuerdo de canon.

## Las clases y sus curas

(1) El comienzo del ciclo por su nombre («comienzo»,
«principio», «beginning», «start of») tiene lector, y la
captura de la ausencia del encuentro se niega ante el
vocabulario del ciclo: «comienzo del ciclo de Marta» ya no se
traga como un título que no existe. (2) Las deformaciones de
la palabra misma: «pace» por «phase» y «being» por «begin» se
reparan en la copia local. (3) La puerta de entrada del bloque
oye la llegada de la regla («baje», «baja», «bajo», «get her
period»): la pregunta por lo que falta para que le baje a una
persona sin seguidor pide su ausencia, no la proyección de
quien sea.

## Lo medido tras las curas

- La sonda de las filas legibles de esta vuelta (9 filas, en
  ~/workspace/vela-rama-work/sonda-p13.ts): de bien 2 a **bien
  9, mal 0**. Las filas de frontera cuya pregunta el acta no
  muestra quedan sin declarar; las mide la parte que sigue.
- Las sondas de las vueltas anteriores, sin movimiento: bien
  56, 36 y 21. Banco de construcción de fase: **bien 811,
  consulta 0, mal 5, cae 0**, las mismas 5 filas de nombre
  deformado ya declaradas. La sonda del acta anterior: la fase
  en bien 31, mal 0; el resto entero en mal 3.
- Regresión de la casa entera, sin pérdidas: ontología 904/904,
  paquetes 2 a 8 en 350, 30, 27, 22, 17, 14 y 10, ciegos 192/192,
  168/168 y 246/246; wave270, 0 roturas y 24 aguantas; wave41, 0
  roturas con la huella movida a 4bde0a6daea2506f.
- Puerta de olas: sin roturas nuevas contra la línea base de la
  rama (32 fallas, todas de la base).

## El pronóstico, contra lo medido

- Lo propio se cumplió entero: la sonda de la vuelta a bien
  entera (9), las sondas anteriores sin pérdidas, construcción
  a 805 o más (811) y la regresión sin pérdidas.
- Contra la próxima parte sellada de fase de la misma forma
  (334) quedan las metas registradas: consulta a 12 o menos,
  bien a 300 o más, mal a 22 o menos, cae 0.

## Declaración de cierre del territorio de la fase

Con esta entrega, el territorio de la fase queda cerrado en
esta línea. La serie sellada lo sostiene: de bien 150 y mal
151 en el primer examen a bien 298 y mal 24 en el cuarto, con
la quinta en bien 291, mal 20 y la consulta en 23 como la clase
que esta última vuelta ataca. El residuo queda declarado en
sus clases: el mal fino que queda (20 filas repartidas sin
clase dominante, entre ellas la lectura proyectada de dos
fechas y el «la mía» sin la palabra sesión), la abstención que
quede tras esta vuelta, las 5 filas de nombre deformado del
banco de construcción, y fuera de la fase, en su territorio,
la fila del cruce de métodos bc3-248 (la persona no guardada
que recibe un cero medido del lector del cruce). Lo que la
casa mida de este paquete se asienta contra el pronóstico; el
territorio no se reabre desde esta línea sin declaración
nueva de canon.

## Lo que no verifiqué (esta entrega)

- Ninguna parte sellada (quemadas; la próxima la encarga y la
  corre la casa), el banco ciego 3 entero y el build del
  proyecto. Nada tocó main; las cinco expectativas en espera y
  los marcadores de ley pendiente no se movieron.
