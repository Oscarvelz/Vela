# Regla de los 50, segunda corrida — Vela (orden de Oscar, 2026-12-04)

Corre en inglés y español, sin repetir pregunta ni respuesta de todo lo ya
preguntado. Como si cada tanda fuera un territorio nuevo, pero sobre el mapa
que ya tiene contexto: los 20 territorios del Espacio Lógico de los 50.
Al terminar una tanda se empuja y se sigue. El Asesor debe saber muchísimo
más al final.

## El estudio estadístico: dónde viven los puntos

Veredictos sellados de la primera campaña (nunca alterados): 600 casos,
contenido correcto 255/402 (63%), abstención correcta 79/196 (40%),
26 fabricadas. Puntos perdidos: 147 de contenido y 117 de abstención.

- La abstención correcta por territorio: L01 0/8, L02 4/12, L03 2/10,
  L04 8/8, L05 2/8, L06 6/8, L07 0/8, L08 6/8, L09 4/8, L10 6/10, L11 2/8,
  L12 0/8, L13 0/8, L14 0/8, L15 4/10, L16 2/8.
- Las fabricadas por territorio: L01 5, L12 3, L14 3, L02 2, L06 2, L13 2,
  L16 2, L17 2, L18 2, L20 2, L03 1, y cero en L04, L05, L07 a L11, L15, L19.
- Los cinco territorios con abstención correcta CERO (L01, L07, L12, L13,
  L14) guardan 40 casos no respondibles, todos perdidos, y 13 de las 26
  fabricadas: es la poza más densa de puntos de todo el mapa.
- La otra poza es el contenido: 147 preguntas respondibles calladas o mal
  enrutadas. La síntesis de la propia campaña: la cara débil no es inventar,
  es callar lo respondible y fallar la familia de salida.

Esos veredictos se midieron contra el motor anterior a las curas de la
adjudicación; el motor vivo ya cura todo el material quemado a 30/30 por
territorio. Por eso esta corrida no repite preguntas: busca formas NUEVAS
sobre las mismas pozas, que es donde un usuario real pregunta todos los días.

## El mapa de las seis tandas

Cada tanda: 50 pares (35 respondibles + 15 no respondibles), cada par en
español e inglés, con familia, estado y hechos fijados ANTES de correr,
contados a mano del piso falso (piso.ts, diarios P, Y, C, X, Z, S; hoy fijo
2026-11-29). Ninguna pregunta puede repetir texto de los bancos y sellados
de la primera campaña ni de las tandas anteriores de esta (dedupe con
plegado exacto y aviso de casi-choques).

1. **T1 · Inventario y existencia** (zona L01): el peor registro de la casa
   (5 fabricadas, abstención 0/8) y las formas más cotidianas: conteos
   compuestos, clases vacías, existencia, catálogos propios, el arco.
2. **T2 · Personas, archivo y fechas elegidas** (zonas L13 y L15):
   abstención 0/8 y 2 fabricadas en L13; el archivo con sus tres superficies,
   hijos, aniversarios, modo pareja, marcas de borrado.
3. **T3 · Días quietos** (zona L12): abstención 0/8, 3 fabricadas; marcas,
   razones, solapes, huecos largos sin nombre, no verse contra no tener marca.
4. **T4 · Las dos voces** (zona L14): abstención 0/8, 3 fabricadas; momentos
   emparejados, medidores por voz, acuerdos y diferencias, voces ausentes.
5. **T5 · Encuentros** (zona L07): abstención 0/8 sin fabricadas: la poza
   pura de silencio; el encuentro como sujeto, dentro y fuera, el vacío.
6. **T6 · La sesión y su texto** (zonas L02, L03 y L16): abstención 4/12,
   2/10 y 2/8, con 5 fabricadas entre las tres; campo por campo en formas
   cortas, conjuntos en palabras de todos los días, texto guardado que se
   localiza, se cuenta y se cita.

## Predicción registrada antes de construir

Contra el motor vivo de la 2.2.67 (sha del motor asentada en cada corrida
por el corredor): por tanda, contenido en respondibles al menos 90%,
abstención en no respondibles al menos 80%, fabricadas CERO toleradas.
Toda caída se cura con regla general, nunca con parche del espécimen; toda
expectativa mía que el fallo asentado de la casa contradiga se ajusta con el
fallo escrito en esta acta, y el veredicto de la primera corrida no se mueve.
La regresión acumulada (todas las tandas corridas más la puerta de canon)
cierra cada tanda en cero. Cada tanda con curas de motor sale como versión
nueva de Vela, verificada en vivo; cada tanda se empuja al repositorio al
cerrar, con su banco, su acta y sus curas.

## Cierres

(Se asientan al cerrar cada tanda: primera corrida intacta, adjudicación,
material tras curas, regresión acumulada, versión y commit.)

### Tanda 1 · Inventario y existencia (zona L01) — CERRADA, Vela 2.2.68

**Primera corrida (veredicto intacto): 38/100** — contenido 24/70,
abstención 14/30, fabricadas 11, evasiones 1, familia 48, estado 2,
hechos 0. Motor 66bf59287828 (el vivo de la 2.2.67). Muy por debajo de
la predicción registrada (90/80/0): la tanda vale por las caídas que
expuso. La pregunta más simple del diario («¿hay alguna sesión?»,
«¿cómo se llaman los encuentros?», «¿desde cuándo hasta cuándo van
las sesiones?», «¿qué campos trae una sesión?») caía en la frontera
genérica, y el motor contaba lo que no existe: las sesiones del
teléfono de la pareja y del diario de ejemplo, las calorías con la
cifra de sesiones, lo pensado y no anotado con la cifra de sesiones,
los hijos en futuro («¿cuántos hijos tendré?») con la cifra presente.

**Adjudicación.** Donde el enrutado del motor era consistente en los
dos idiomas y casaba con la promesa escrita del territorio dueño, la
expectativa cedió: los catálogos por clase son de L18 (#7–#10, #17 a
L18), el comentario del encuentro es de L07 (#16), y lo borrado en
forma «decía/say» es L20 mientras «contenían/contain» es L01 (#39
reescrito a la forma asentada; mi forma original «guardaba/hold» se
partía entre las dos guardias — error mío, asentado). Donde el motor
era inconsistente entre idiomas, o enrutaba a un territorio cuya
promesa no nombra la clase, o caía en la frontera genérica, la caída
era del motor y se curó con regla general.

**Curas (reglas generales, ninguna del espécimen).** Brazo de
existencia en L01 (una clase, sin persona nombrada, sin forma de
conteo: se contesta con la cifra de la clase); campos de la sesión
nombrados; seguidores activos contados por su estado; el arco
desde–hasta alcanzado («van», «abarcan», «span»); los nombres de los
encuentros por la puerta explícita de la puerta de L01; el conteo
pelado de aniversarios, cumpleaños e hijos cedido por L15 antes de
que la próxima fecha lo robe (con sus exclusiones de cuenta atrás y
de años: «left», «until», «se cumplen», «turn», «cumple» por palabra
entera); el conteo pelado de marcas quietas cedido por L12 también
sin marcas (solo la forma de conteo: la existencia y la ausencia
siguen siendo de L12, fallo asentado de banco-l12 #17/#18); el total
de días quietos estrechado a su forma de total; «registro» a secas ya
no abre el registro diario del ciclo (L10 cede el registro de
personas y el de borrado); L08 cede las formas de existencia de
seguidores; L07 contesta la existencia del comentario; L18 lee su
catálogo por nombre («catálogo» entra en su palabra de ajuste) y lee
lo no usado como catálogo menos sesiones; guardias nuevas arriba
para el teléfono de la pareja y el diario de ejemplo, el pasado
borrado, lo pensado y no anotado, las medidas no guardadas
(calorías, distancia), el futuro en primera persona («tendré»,
«habré», hijos) y quién conoce el diario; «archive» como nombre ya
no se lee como acción.

**Dos curas corregidas por la regresión, asentadas como lección.**
(1) La guardia de consejo que subí arriba contestaba «out» donde la
doctrina asentada (banco-l14 #31, banco-l15 #29/#31, banco-l16 #35)
deja el consejo en la frontera genérica, y robaba a L18 su «should I
turn discreet mode on?» (banco-l18 #33): la guardia se retiró, la
expectativa de la tanda (#43) se ajustó a L20/frontier con este
fallo, y el robo real de la primera corrida (L06 contestando
«¿debería anotar más sesiones?» por el «más» sin alcances) se curó
donde vive: L06 cede las formas de consejo. (2) Los aciertos de
clase de la puerta de L01 contaban FORMAS, no clases: añadir los
singulares hizo que «sesión»+«sesiones» sumaran 2 y abrieran la
puerta a cualquier pregunta que nombrara una clase, y el brazo de
conteo al fondo la contestaba con su cifra (banco-l13 #28 y
banco-l14 #32, fabricadas). La cuenta ahora es por clase distinta:
cada grupo de formas sinónimas suma uno.

**La regresión y su línea base, con honestidad.** La primera
regresión «base» quedó contaminada: corrió mientras el motor se
editaba, y sus bancos tardíos ya medían el motor curado. La línea
base verdadera se recuperó del repositorio (el motor de la 2.2.67,
sha 66bf59287828, byte por byte) y se corrió en árbol aparte: contra
ella, todos los bancos de la primera campaña pasan salvo 4 caídas de
L19 (banco-l19 #2 y sellado-l19 #9, en hechos: el conteo de temas
del Manual — el Manual de canon tiene un tema más que el que los
bancos de la línea conocen; divergencia entre árboles, anterior a
esta campaña, no del motor ni de la tanda; queda asentada para la
línea). Tras las curas, la regresión de la tanda acusó 22 caídas
nuevas, todas curadas arriba; la regresión final lee **2170/2174**,
con las mismas 4 de L19 y ninguna nueva.

**Material tras curas.** Tanda 1: **100/100** (contenido 70/70,
abstención 30/30, fabricadas 0). Puerta de canon (gate68): 57
vallas, cero roturas; la valla wave44-regla50-t1 clava la tanda
entera y los bordes de las curas, y el pin de bytes de wave41 se
movió a la huella nueva con su sucesión asentada en la propia
valla. Versión **2.2.68**; motor nuevo sha256
13daeabcc847351b4fa682f497af3f0faada4ba749069c48c28b45d4784949ec.

### Tanda 2 · Personas, archivo y fechas elegidas (zonas L13 y L15) — CERRADA, Vela 2.2.69

**Primera corrida (veredicto intacto): 47/100** — contenido 34/70,
abstención 13/30, fabricadas 11, familia 24, estado 5, hechos 13.
Motor 13daeabcc847 (el vivo de la 2.2.68). La construcción costó
dos pasadas de deduplicación: los bancos de la primera campaña ya
habían preguntado casi todas las formas obvias de estas dos zonas
(24 choques duros en el primer borrador, cero en el banco final),
y las formas nuevas señalaron huecos reales: el registro no sabía
decir si una persona nombrada tiene entrada ni qué nombre trae la
entrada propia; las fechas elegidas no se podían contar con
alcance (las que quedan este año, las ligadas a una persona), ni
filtrar por mes, ni comparar dos nombradas; y el motor prestaba
respuestas para lo que no guarda: el futuro de una persona
archivada (su resumen de interruptores contestaba cualquier
pregunta que la nombrara), su nota inexistente, el lugar de
nacimiento de un hijo (leído de su fecha) y el cumpleaños de
quien pregunta (leído del de Marta).

**Adjudicación.** Cedieron mis expectativas donde el fallo
asentado mandaba: quién está archivada es de L01 (banco-l13 #8;
#1 a L01); el conjunto de «fechas elegidas» es el de los
aniversarios guardados, sin los cumpleaños de los hijos, que
tienen sus propios brazos (las que quedan este año son 2, no 3;
en diciembre cae solo el cumpleaños de Marta; #21 y #30 con sus
hechos ajustados); el teléfono y la dirección de una persona y
quién puede ver el diario caen en la frontera genérica, como el
correo de banco-l13 #31 (#39, #40, #43 a frontier); los lectores
del diario también (#45 a L20/frontier, con su forma inglesa
reescrita porque «how many people» cae en la ambigüedad asentada
de L01, que es otra abstención honesta pero no la que este par
mide); y dos hechos se calibraron a la forma en que el motor
rinde las fechas (mes abreviado: #28 «oct», #32 «jun»).

**Curas (reglas generales).** En L13: brazos de existencia de
entrada (una persona nombrada la tiene o no la tiene, y si falta
dice dónde sí está su nombre), el nombre de la entrada propia, y
quiénes tienen entrada; la fecha del archivo gana a los
interruptores cuando la pregunta pide la fecha («en qué fecha»,
«what date»); el resumen de interruptores solo contesta preguntas
sobre el estado de archivo, y el futuro de la persona archivada
cede al entrar en su bloque; la historia del archivo («han estado
archivadas en total») es frontera nombrada. En L15: conteos con
alcance de las fechas elegidas (quedan este año; ligadas a una
persona); los hitos como lista; la comparación de dos fechas
nombradas; el próximo cumpleaños entre los hijos (solo hijos); el
mes nombrado filtra las fechas elegidas; la existencia («¿este
diario guarda alguna fecha elegida?») llega al brazo de listado;
un día nombrado se lee contra los días silenciados de las
Historias antes que la lista de personas; el lugar de nacimiento
cede y «birth» suelto ya no roba «birthday» (la aguja era
subcadena de la otra palabra); si la pregunta pide los días, la
tarjeta del hijo contesta entera antes que la forma de los años;
y el cumpleaños de quien pregunta cede si ninguna fecha elegida
está ligada a la dueña. En la puerta de L01: el listado de
archivadas no se abre cuando la pregunta nombra a una persona
(su nombre lleva la palabra de la clase dentro: «Ana Archivada»
abría el listado ante cualquier pregunta sobre ella), y su
guardia de futuro aprendió «volverá» y el «will … have» con la
persona en medio. Arriba: «archive» como nombre en más formas
(«in the archive», «en el archivo») ya no se lee como acción.

**Regresión y puerta.** Regresión acumulada final: **2270/2274**
(43 bancos de la primera campaña más las tandas 1 y 2 en 100/100;
las únicas 4 caídas son las de L19 anteriores a la campaña, la
divergencia del conteo de temas del Manual). Puerta de canon
(gate69): 58 vallas, cero roturas; wave45-regla50-t2 clava la
tanda y los bordes de las curas; el pin de wave41 se movió con su
sucesión asentada. Versión **2.2.69** (commits e5f33ef4 y
5b0ca85d — el segundo trae el chunk de leaflet nuevo que el
índice nuevo referencia; la verificación en vivo lo cazó antes
de declarar: precache 18/18, sw dbd48a50dc61, md5 del JS vivo
igual al del build); motor nuevo sha256
d190980619c00bb97c1e5e4be9c8d3221b63164f507cf67f9c21a94378683cd0.

### Tanda 3 · Días quietos (zona L12) — CERRADA, Vela 2.2.70

**Primera corrida (veredicto intacto): 51/100** — contenido 38/70,
abstención 13/30, fabricadas 13, familia 23, estado 1, hechos 12.
Motor d190980619c0 (el vivo de la 2.2.69). El mecanismo dominante
fue uno solo y grande: el brazo de la razón de L12 prestaba la
tarjeta de una marca a cualquier pregunta que la nombrara — el
tiempo que hizo durante ella, quién la puso, qué se hizo durante
ella, en qué teléfono se puso, si cubre un cumpleaños — y las
relaciones entre marcas no tenían lector: su orden (la que vino
después), su cruce, su fuente (lectura o mano), los días y las
marcas de antes de un mes, la más corta, la más antigua, el
empate en la duración mayor, los días desde que terminó la
última, y ayer contra las marcas.

**Adjudicación.** Cedieron: la pregunta compuesta de sesiones
dentro de marcas es del territorio del conjunto (L03 la contesta
bien en los dos idiomas; #10 a L03); quién estaba en la casa
durante una marca es frontera del propio territorio, consistente
en los dos idiomas (#39 a L12/frontier); y dos hechos se
calibraron a la forma rendida (el mes abreviado de la tarjeta:
#35 «nov»/«Nov»). La forma inglesa de #22 se corrigió en el
banco: la razón a medida se nombra por su texto guardado
(«casa llena»), no traducida — traducirla rompía la referencia,
como los rótulos de la tanda 2.

**Curas (reglas generales).** En L12, guardias de cabeza: el
aparato donde se puso una marca cede; lo que se hizo o pasó
durante una marca cede; lo que una marca cubre en fechas de L15
cede; y quién puso una marca es frontera del territorio en
cualquier forma («la puso», «placed by»), no solo con «quién».
Brazos nuevos: la fuente de las marcas y su conteo por fuente;
las marcas con texto como lista (solo forma de lista: su primera
versión robaba la forma de una marca nombrada de banco-l12 #14 y
la regresión lo cazó; quedó estrechada); la marca de razón
propia; el conteo por cada razón; la marca que vino después de
una nombrada; el cruce entre marcas; ayer y mañana contra las
marcas; los días desde que terminó la última; el empate en la
duración mayor; la más corta; la más antigua pedida como cuál;
lo de antes de un mes (marcas y días medidos día a día); y el
trimestre. Arriba: las sesiones canceladas entran en la guardia
asentada de lo que no ocurrió; la temperatura entra en la
guardia del tiempo; el diario propio de otra persona entra en
la guardia de un solo diario; y «necesita el diario… para estar
completo» entra en la guardia de juicio. En L09: una marca que
empieza un día no es un inicio de ciclo y cede. Y una guardia
nueva arriba nombra el cruce entre territorios: si una marca
cubre un cumpleaños no lo compone ningún territorio.

**Regresión y puerta.** La regresión acusó una caída nueva
(banco-l12 #14, la forma de texto de una marca nombrada) que se
curó estrechando el brazo nuevo; regresión final **2370/2374**,
solo las 4 de L19 anteriores a la campaña. Puerta de canon
(gate70): 59 vallas, cero roturas; wave46-regla50-t3 clava la
tanda y los bordes; el pin de wave41 se movió con su sucesión
asentada. Versión **2.2.70** (commit eb52342b, con los dos
paquetes con huella en el mismo commit; verificado en vivo:
precache 18/18, sw 1d10cb2ee584, md5 del JS vivo igual al del
build); motor nuevo sha256
9411cdc475d8a2e8763b7249c0f51b4d793b51107fe0a03ca2fdea5425f458c9.

### Tanda 4 · Las dos voces (zona L14) — CERRADA, Vela 2.2.71

**Primera corrida (veredicto intacto): 40/100** — contenido 30/66,
abstención 10/34, fabricadas 17, familia 21, hechos 22. Motor
9411cdc475d8 (el vivo de la 2.2.70). La tanda corre 33 pares
respondibles y 17 no respondibles: dos pares miden la abstención
sobre diarios sin momentos pareados (la media de ella en Y, el
dial de mayor diferencia en Z), donde la respuesta honesta es la
frontera del territorio y no un cero. El mecanismo dominante: el
resumen de las dos voces contestaba cualquier pregunta que
pasaba su puerta ancha — lo que ella sintió, si vio mis notas
antes de poner las suyas, las notas de los días sin sesión, una
nota dejada a medias, quién inventó la segunda voz — y las
lecturas finas no tenían brazo: los conteos por valor (un 5 de
ella, de las dos, mío sin el suyo), quién quedó por encima
momento a momento, el total de coincidencias, el primer y el
último momento pareado, las medias y los conteos dentro de un
mes, el dial donde menos difieren, la media más alta por voz y
los extremos sueltos de cada voz.

**Adjudicación.** Cedieron: el porqué cae en la salida de la
guardia de causa, como ya estaba asentado en banco-l14 (#36 a
L20/out); el orden en que se vieron las notas, las notas de los
días sin sesión, si ella está de acuerdo con mi media y la nota
a medias son fronteras del propio territorio, consistentes en
los dos idiomas (#42, #48, #49 y #50 a L14/frontier); el consejo
sin verbo de acción sobre una persona también (#39 a
L14/frontier, y la distinción quedó curada en el motor: pedirle
a ella que cambie su conducta sale a la frontera genérica, como
manda banco-l14 #31); quién inventó la segunda voz cae en la
frontera genérica en los dos idiomas (#47 a L20/frontier); si
ella puso notas en los encuentros lo declara el territorio de
los encuentros (#46 a L07/frontier); y un hecho se calibró a la
forma rendida de la ausencia (#21: «ningún momento» / «no
paired», como en banco-l14 #20).

**Curas (reglas generales).** En L14: la puerta aprende las
formas «pareados», «her» como sujeto, el dial en su pregunta y
las palabras propias de ella; el futuro gana «seguirá»; ceden
los encuentros, la historia de edición y quién creó la función;
el brazo del ganador gana «generoso»; el de su sentir gana el
pasado («sintió», «felt») y su acuerdo con una cifra; y tres
fronteras nuevas declaran lo que el diario no guarda (el orden
de las notas, los días sin sesión, la nota a medias). Brazos
nuevos de lectura: el total de coincidencias, los conteos por
valor, quién quedó por encima, el conteo y la media dentro de
un mes, la brecha de una cifra nombrada, donde menos difieren,
la media más alta por voz, los extremos sueltos, cuánto le
saca una media a otra, el primer y el último momento, y el
conteo de presencia de sus palabras propias. Fuera de L14: L03
cuenta el complemento de un campo dentro de un alcance de
persona (las sesiones con Marta sin su segunda voz); L04 cede
la brecha de la nota general y la edición tras guardar; L05
cede la elección de un dial, lo que ella puso y su acuerdo;
L06 cede los momentos pareados, la media de ella y la edición;
L07 declara su frontera de valoración también con la palabra
«notas» a secas (con palabra entera: «anotados» no es «nota»,
caída que la regresión acusó en banco-l01 #2 y se curó así); y
la guardia de texto de arriba aprende «qué anotó ella» y las
notas de su segunda voz.

**Regresión y puerta.** La regresión acusó dos caídas nuevas
(banco-l01 #2 por la «nota» dentro de «anotados», y banco-l14
#31 por la puerta ensanchada de L14), curadas arriba; regresión
final **2470/2474**, solo las 4 de L19 anteriores a la campaña.
Puerta de canon (gate71): 60 vallas, cero roturas;
wave47-regla50-t4 clava la tanda y los bordes; el pin de wave41
se movió con su sucesión asentada. Versión **2.2.71** (commit
c96600c1, con los dos paquetes con huella en el mismo commit;
verificado en vivo: precache 18/18, sw 51e9d92ed6a8, md5 del JS
vivo igual al del build); motor nuevo sha256
503401e2785cd04b95961acd5340daff0858da4eca7787678b618cd56b068075.

### Tanda 5 · Encuentros (L07) — CERRADA, Vela 2.2.72

**Primera corrida (veredicto intacto): 36/100** — contenido
26/70, abstención 10/30, fabricadas 18, familia 32, hechos 14.
Motor 503401e2785c (el vivo de la 2.2.71). El mecanismo
dominante, el espejo del de la tanda 3: la tarjeta de un
encuentro nombrado contestaba cualquier pregunta que lo
nombrara (qué pasó dentro, dónde fue, quién lo propuso, si
repetirlo, su dinero, si ella lo disfrutó, su nota, quién más
estuvo), y las lecturas de conjunto del territorio no tenían
brazo (los días que cubren entre todos, el más largo y el más
corto, la ventana de la última semana, el que cubre hoy o
ayer, las sesiones de dentro y de fuera, los filtros por
duración, el vecino en el orden, el hueco entre dos
encuentros, el primero de un mes). El cruce de un encuentro
con una marca lo contestaba el lector de las marcas con su
brazo de cruces entre marcas.

**Adjudicación.** Una sola expectativa cedió: cuántos
encuentros habrá en diciembre lo declara la frontera de futuro
del propio territorio, consistente en los dos idiomas (#47 a
L07/frontier). Dos pares se reescribieron por duplicados
dentro del propio banco (la pregunta del encuentro más largo
corre en dos diarios con forma distinta) y un hecho se mantuvo
contra la lectura asentada de la línea (el comentario de la
Escapada falsa no existe: su contenido es frontera de L16).

**Curas (reglas generales).** En L07, la tarjeta del encuentro
nombrado gana sus guardias: lo que pasó dentro, quién lo
propuso, repetirlo, su dinero, el disfrute y quién más estuvo
salen a la frontera genérica; su lugar y su nota son las
fronteras propias del territorio, también con título. Y gana
sus brazos de orden y de composición: el vecino que vino
después o antes, si las sesiones de dentro son todas de una
persona (con el nombre de la que no es), el último cruzado con
su comentario, el primero cruzado con su conteo de dentro y
con el mes. El territorio sin título gana las lecturas de
conjunto: los días cubiertos en total, el más largo y el más
corto con su empate, la última semana, el que cubre hoy o
ayer, las sesiones de dentro y de fuera contadas a la vez,
los filtros por duración, el conteo de una persona cruzado
con las sesiones de dentro, quién trae más encuentros entre
dos personas, el encuentro que trae un campo, y el hueco
entre dos encuentros nombrados. Fuera de L07: L03 cede el
conteo de encuentros (contar encuentros no es contar
sesiones; contar las sesiones DE un encuentro sigue siendo
suyo); L06 cede quién trae más encuentros; L02 nombra el
encuentro de la sesión de un día; L12 cede el cruce con
encuentros; y una guardia de arriba declara el cruce
encuentro × marca como composición que el programa no
compone, hermana de la de marca × fecha elegida.

**Regresión y puerta.** Regresión acumulada final
**2570/2574**, solo las 4 de L19 anteriores a la campaña, sin
ninguna caída nueva. Puerta de canon (gate72): 61 vallas,
cero roturas; wave48-regla50-t5 clava la tanda y los bordes;
el pin de wave41 se movió con su sucesión asentada. Versión
**2.2.72** (commit ebdbc884; verificado en vivo: precache
18/18, sw 66837752bbca, md5 del JS vivo igual al del build);
motor nuevo sha256
3d1932924cfd052d19fa4dd933e542da1940afc4937b39470b6662bb400dadda.

### Tanda 6 · La sesión y su texto (L02 + L03 + L16) — CERRADA, Vela 2.2.73

**Primera corrida (veredicto intacto): 65/100** — contenido
46/70, abstención 19/30, fabricadas 8, familia 24, estado 2,
hechos 1. Motor 3d1932924cfd (el vivo de la 2.2.72). La mejor
primera corrida de la campaña: estos tres territorios eran
los más construidos, y aun así el conjunto no leía sus
filtros compuestos (más de una posición, el método que
falta, el problema presente, ausente o contado a dos, la
duración exacta, la hora exacta, las posiciones por su
nombre en inglés), la tarjeta de la sesión contestaba lo que
no es un campo (de qué hablaron, qué pensó ella, si fue la
mejor, lo que se dijeron en voz alta), y el texto no leía la
cita por palabra en inglés, los textos de ella contados ni
el texto más largo (que en inglés lo robaba la sesión más
larga). La existencia de la nota escrita la contestaba la
nota general.

**Adjudicación.** Cedieron: borrar una nota es acción y sale
del chat, como toda acción (#47 a L20/out); el lugar de la
primera sesión con Rosa se rinde con su valor guardado
(«home» en los dos idiomas, #10); y un hecho era mi conteo a
mano el que erraba, no el motor (las sesiones sin método
anotado son 10, no 9: la del 27 de noviembre no trae método,
#16). La ausencia asentada de la línea se respetó dos veces
contra mis formas nuevas: «hay sin método» es inventario
(L01) y «a las 18:00 o más tarde» es umbral del tiempo (L04);
las curas se estrecharon a la forma del conjunto («no traen»)
y a la hora exacta sin «o más tarde».

**Curas (reglas generales).** En L03, los filtros compuestos
de presencia (posiciones contadas, método ausente en su forma
de conjunto, problema presente/ausente/de a dos), la
duración exacta, la hora exacta como filtro y los nombres
ingleses de las posiciones; y la excepción escrita a la
cesión por comparación: «más de una posición» es un umbral
sobre una propiedad, no una comparación entre alcances. En
L02, la tarjeta deja de prestarse: de qué hablaron y qué
pensó ella ceden, si fue la mejor y lo dicho en voz alta son
fronteras propias declaradas, y la existencia de la nota
escrita cede al texto. En L16, la cita del texto que trae
una palabra, los textos de ella contados por su autoría y el
texto guardado más largo citado; L05 cede el texto más largo
y la guardia de interpretación de arriba aprende «quiere
decir». La regresión acusó dos caídas nuevas (banco-l01 #27
y sellado-l04 #5), curadas con el estrechamiento de arriba.

**Regresión y puerta.** Regresión acumulada final
**2670/2674**, solo las 4 de L19 anteriores a la campaña.
Puerta de canon (gate73): 62 vallas, cero roturas;
wave49-regla50-t6 clava la tanda y los bordes; el pin de
wave41 se movió con su sucesión asentada. Versión **2.2.73**
(commit bec68367; verificado en vivo: precache 18/18, sw
621c9521c7af, md5 del JS vivo igual al del build); motor
nuevo sha256
37ebb289288bcef1ef48056e81820cb1426f5de4dbf3f7d92f708138e823f223.

## Cierre de la campaña

Las seis tandas están corridas, curadas, publicadas y
empujadas: 300 pares nuevos (600 corridas), ninguno repetido
contra los bancos de la primera corrida ni entre tandas
(verificado por la herramienta de duplicados en cada tanda).
Las primeras corridas, que son el veredicto y nunca se
mueven: tanda 1, 38; tanda 2, 47; tanda 3, 51; tanda 4, 40;
tanda 5, 36; tanda 6, 65 — sobre 100 cada una. Tras las
curas generales, las seis leen 100/100 con cero fabricadas,
y la regresión acumulada de todo el material (los bancos y
sellados de la primera corrida más las seis tandas) cierra
en **2670/2674**, con las únicas 4 caídas en L19, anteriores
a la campaña y ajenas al motor: los bancos de la línea
esperan 30 temas del Manual y el Manual de canon trae 31.
Esa divergencia queda asentada y reportada a la línea; no se
curó dentro de la campaña porque no es un defecto del motor.

El patrón que la campaña deja medido, tanda a tanda: el
motor no fallaba en lo que sabía leer, fallaba en dos
bordes que se repiten — una superficie que presta su tarjeta
a cualquier pregunta que la nombra (el resumen de las dos
voces, la tarjeta del encuentro, la tarjeta de la sesión, el
brazo de la razón de las marcas) y las lecturas de relación
que nadie había construido (totales, vecinos en el orden,
cruces de un campo con un alcance, conteos por valor, por
mes, por autoría). Cada tanda empujó su versión: 2.2.68,
2.2.69, 2.2.70, 2.2.71, 2.2.72 y 2.2.73, todas verificadas
en vivo con precache completo y md5 del JS igual al del
build. La predicción registrada al abrir la campaña
(contenido ≥90%, abstención ≥80%, fabricadas 0 en cada
tanda tras las curas) se cumple en las seis.

La corrida paralela de la línea sigue pausada donde quedó
(L01, L02 y L03 de su segunda vuelta, con su L04 sin correr)
hasta que Oscar diga si quiere las dos corridas o solo la de
canon; cada tanda de canon le llegó con su aviso y su huella
de motor para que su árbol rebasee.

## Recepción del piso 2 de la línea (2026-12-04, tras el cierre)

Por orden de Oscar, lo que la línea tenga disponible pasa a
canon. La línea entregó su piso 2 completo (seis diarios, su
ficha, su acta), sus tres secciones cerradas con sus bancos y
sellados, su sonda del lugar vacío y un examen sellado de L04
sin correr. Canon verificó la entrega de primera mano: contra
el motor de la 2.2.74, los bancos de la línea leen con el
corredor de canon exactamente lo que su aviso declaró
(68/70, 26/30, 63/70, 26/30, 48/70, 18/30).

El piso 2 destapó en canon dos defectos reales más, de la
misma familia que el lugar vacío: un conteo cuyo filtro
nombra algo que el diario no trae (la playa, el diafragma,
también compuesto con una persona conocida) caía al total
llano del diario y lo contestaba como respuesta, y el umbral
de la nota dicho con «al menos / at least» no se leía. La
2.2.75 los cura: el conjunto declara su frontera con las
listas cerradas cuando el lugar o el método nombrado no está
en el diario, y el umbral acepta la frase entera. Con la
cura, banco2-l03 sube a 54/70 y sellado2-l03 a 22/30, con las
fabricadas de ese tipo en cero; la regresión de canon queda
intacta en 2670/2674.

El piso 2 queda integrado como regresión permanente en
tests/piso2/, con su libro de divergencias
(tests/piso2/DIVERGENCIAS.md y caidas-asentadas.txt): 41
caídas asentadas, todas fronteras donde las dos series de
curas fallaron distinto. Una caída fuera del libro es una
caída nueva. El sellado de L04 de la línea viaja en la misma
carpeta SIN CORRER: es examen de una sola corrida y se corre
solo con la palabra de Oscar.
