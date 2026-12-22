# Mapa de vocabulario del Asesor de Vela (banco ciego 3)

Cada valor que la app guarda, con las palabras con que una persona lo
nombra. La columna «etiqueta de la app» es lo que la app misma escribe en
pantalla (catalog.ts `placeLabel` / `positionLabel`, copy.ts `STR`), leído
del canon 2.2.298. Las palabras humanas son vocabulario de calle, de
varias regiones; no son preguntas.

Este mapa **no dice qué oye el motor**. Eso lo mide la casa.

## Lugares

| valor guardado | etiqueta de la app (es / en) | palabras en español | palabras en inglés | nota |
|---|---|---|---|---|
| `Bedroom` | Dormitorio / Bedroom | el cuarto, la habitación, la recámara, el dormitorio, la alcoba, la pieza, en la cama | bedroom, in bed, my room, the room | «la habitación» también se dice de un hotel; «en la cama» no dice de quién es la cama. «En casa»: ley pendiente. |
| `Living room` | Sala de estar / Living room | la sala, la sala de estar, el salón, el living, el sofá, el sillón | living room, lounge, the couch, the sofa | «sala» contra «cuarto»: dos lugares distintos. «El sofá» es un mueble, no un lugar guardado. |
| `Shower` | Ducha / Shower | la ducha, la regadera, el baño, bañándonos | shower, in the shower, bathroom | «el baño» puede ser el cuarto entero o la bañera; la app guarda solo «Shower». |
| `Car` | Coche / Car | el carro, el coche, el auto, el carro de ella | car, in the car, backseat | el valor y la etiqueta en inglés coinciden. |
| `Hotel` | Hotel / Hotel | el hotel, el motel, el cuarto del hotel, el hostal | hotel, motel, hotel room | «motel = hotel» es ley pendiente desde la ronda de ontología. Dentro o fuera de «casa»: ley pendiente. |
| `Outdoors` | Al aire libre / Outdoors | al aire libre, afuera, en el campo, en la playa, en el monte | outdoors, outside, outside in nature | «fuera» y «fuera de casa» no son este valor: son una cuenta sobre todos los lugares de afuera de la casa (ley pendiente). |
| `Office` | Oficina / Office | la oficina, el trabajo, el despacho | office, at work | «el trabajo» también es una razón de silencio guardada (`work`). |
| `Other` | Otro / Other | otro lugar, en otro lado, en otra parte | somewhere else, other place | |
| lugar propio (`customPlaces`), p. ej. «Cabaña Inventada», «Refugio Ficticio» | el mismo texto | por su nombre: «la cabaña», «el refugio» | by its name | se guarda tal como la persona lo escribe. |
| lugar propio «home» (solo en V) | home | en casa, en la casa, en mi casa, en el hogar | at home, home | no está en el catálogo; existe solo si la persona lo escribe como lugar propio. «En casa»: ley pendiente. |
| `Mi Tierra`, `Trailer` (`NAMED_PLACES`) | Mi Tierra / Tráiler | mi tierra, el tráiler, la casa rodante | trailer, camper | la app los guarda sola cuando los oye al salvar. El piso no les da sesiones. |

## Posiciones

| valor guardado | etiqueta de la app (es / en) | palabras en español | palabras en inglés | nota |
|---|---|---|---|---|
| `Missionary` | Misionero / Missionary | el misionero, de misionero, ella abajo, yo arriba | missionary | «arriba / abajo» depende de quién habla. |
| `Doggy` | Perrito / Doggy | de perrito, a cuatro, en cuatro, por detrás | doggy, doggy style, from behind | «por detrás» puede leerse como otra práctica; la app guarda solo la posición. |
| `Cowgirl` | Vaquera / Cowgirl | la vaquera, ella arriba, de vaquera, montada | cowgirl, girl on top, her on top | |
| `Reverse Cowgirl` | Vaquera invertida / Reverse Cowgirl | vaquera invertida, la vaquera al revés, ella arriba de espaldas | reverse cowgirl | contiene la palabra «vaquera»: no debe contarse como `Cowgirl`. |
| `Spooning` | Cucharita / Spooning | de cucharita, de cuchara, de lado, acurrucados | spooning, spoon, on our sides | |
| `Standing` | De pie / Standing | de pie, parados, contra la pared | standing, standing up, against the wall | «parados» es de América; «de pie» de todas partes. |
| `Oral` | Oral / Oral | oral, sexo oral | oral, oral sex | |
| `69` | 69 / 69 | el 69, un 69, sesenta y nueve | 69, sixty-nine | un número: puede confundirse con una cuenta o una hora. |
| `Lotus` | Flor de loto / Lotus | el loto, la flor de loto, sentados frente a frente | lotus, lotus position | la app muestra «Flor de loto»; el paquete dice «el loto». Ninguna respuesta en español dice «Lotus». |
| `Other` | Otra / Other | otra posición, otra cosa | another position, other | mismo valor `Other` que el lugar «Otro»; clase distinta. |

## Métodos

| valor guardado | etiqueta de la app (es / en) | palabras en español | palabras en inglés | nota |
|---|---|---|---|---|
| `pullout` | Marcha atrás / Pull out | marcha atrás, la retirada, retirarse, coito interrumpido, terminar afuera, salirse a tiempo | pull out, pulling out, withdrawal | |
| `pill` | Pastilla / Pill | la pastilla, la píldora, anticonceptivas, las pastillas | the pill, birth control pills | la app dice «Pastilla»; el paquete dice «píldora». |
| `condom` | Condón / Condom | condón, preservativo, forro, gorrito, con protección | condom, rubber, protection | «con protección» no dice cuál método. |
| `iud` | DIU / IUD | el DIU, la T de cobre, el dispositivo | IUD, coil | «la T» o «el dispositivo» son formas cortas. |
| `implant` | Implante / Implant | el implante, el implante del brazo, el chip | implant, the arm implant | |
| `none` | Ninguno / None | sin método, sin nada, sin protección, sin nada puesto, a pelo | no protection, nothing, bareback | `none` guardado no es lo mismo que una sesión sin método guardado (`[]`, todas las de VS): ley pendiente. |

## Problemas

Ids de `PROBLEMS` (19). El catálogo no tiene `none`: una sesión sin
problema guarda `[]`.

| valor guardado | etiqueta de la app (es / en) | palabras en español | palabras en inglés | nota |
|---|---|---|---|---|
| `erection` | Problema de erección / Erection trouble | no se me paró, problema de erección, no se levantó | couldn't get hard, erection trouble | |
| `climax` | Cuesta terminar / Hard to finish | no pude terminar, me costó acabar, no llegué | couldn't finish, hard to come | |
| `timing` | Muy pronto / Too soon | terminé muy rápido, muy pronto, me vine rápido | came too soon, too fast | |
| `pain` | Dolor / Pain | dolor, me dolió, molestia | pain, it hurt | |
| `dryness` | Sequedad / Dryness | sequedad, estaba seca, poca lubricación | dryness, dry | |
| `fatigue` | Cansancio / Tiredness | cansancio, cansados, agotados, sin energía | tired, tiredness, exhausted | |
| `connection` | Poca conexión / Weak connection | poca conexión, desconectados | weak connection, disconnected | 0 en los dos diarios. |
| `mood` | Mal ánimo / Low mood | de malas, bajón, mal ánimo | low mood, down | |
| `stress` | Estrés / Stress | estrés, estresados, presión | stress, stressed | |
| `distraction` | Distracción / Distraction | distraídos, con la cabeza en otro lado | distracted, distraction | solo en VS. |
| `privacy` | Poca privacidad / Little privacy | poca privacidad, con gente cerca | no privacy, little privacy | solo en VS. |
| `desire` | Poco deseo / Low desire | sin ganas, poco deseo | low desire, not in the mood | 0 en los dos diarios. |
| `period` | Periodo / Period | con la regla, con el periodo | on her period | **choca con la fase `period`** («periodo»). 0 en los dos diarios. |
| `anxiety` | Ansiedad / Anxiety | ansiedad, nervios | anxiety, anxious | 0 en los dos diarios. |
| `alcohol` | Alcohol / Alcohol | tomados, borrachos, con tragos | drunk, alcohol | 0 en los dos diarios. |
| `medication` | Medicación / Medication | por la medicina, por las pastillas | medication | «las pastillas» también es el método `pill`. 0 en los dos diarios. |
| `interruption` | Interrupción / Interrupted | nos interrumpieron, tocaron la puerta | interrupted | 0 en los dos diarios. |
| `bleeding` | Sangrado / Bleeding | sangrado, sangré, manchado | bleeding, spotting | «manchado» es también un flujo del registro del ciclo (`spotting`), otra clase. |
| `irritation` | Irritación / Irritation | irritación, ardor | irritation, burning | 0 en los dos diarios. |

## Fases del ciclo

| valor de la app (`CyclePhase`) | etiqueta de la app (es / en) | nombre de la ley de Oscar | palabras en español | palabras en inglés | nota |
|---|---|---|---|---|---|
| `period` | Periodo / Period | periodo | la regla, el periodo, la menstruación, en sus días | period, on her period | ver el problema `period`. |
| `fertile` | Ventana fértil / Fertile window | fértil | días fértiles, la ventana fértil | fertile days, fertile window | incluye el día después de la ovulación. |
| `ovulation` | Ovulación / Ovulation | ovulación | el día de ovulación, ovulando | ovulation, ovulating | |
| `quiet` | Otros días / Other days | tranquila | la fase tranquila, días tranquilos, los otros días | quiet phase, quiet days, other days | la app y la ley usan nombres distintos. |
| tranquila después de ovular (`dayInfo` etapa `luteal`) | Fase lútea / Luteal phase | lútea (solo la mitad posterior a la ovulación) | la lútea, fase lútea | luteal phase | la tranquila antes de ovular es la etapa `follicular` («Fase folicular»), que la ley no nombra aparte. |
