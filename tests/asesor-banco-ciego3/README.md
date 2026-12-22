# Banco ciego 3 del Asesor de Vela: piso, mapa y plantilla

Carpeta nueva `tests/asesor-banco-ciego3/`, hecha desde `main` en Vela 2.2.298
(commit `9f3a8ca`). No toca ningún archivo existente ni la rama
`asesor/ontologia-v1`. No se integra a nada: la casa audita este piso fila
por fila antes de correr el banco.

Lugar elegido: el paquete pide la carpeta `asesor-banco-ciego3/` sin decir
dónde. La puse bajo `tests/`, junto a los otros bancos, para que quede fuera
del build (`tsconfig.json` incluye solo `src`). Si la casa la quiere en la
raíz, se mueve sin cambiar nada más que las rutas de importación.

## Qué hay aquí

| archivo | qué es | quién lo escribe |
|---|---|---|
| `piso-ciego3.ts` | los dos diarios, V y VS, pasados por la puerta de carga (`journalFromUnknown`) | Claude |
| `comprobar-piso.ts` | comprueba la forma del piso y cruza la fase a mano con la de la app; con `--tabla` imprime la tabla de verdad de abajo | Claude |
| `banco-ciego3.ts` | el tipo `Corrida` y `corridasCiegas3(): Corrida[]`, **vacío** | Grok llena las corridas |
| `MAPA-VOCABULARIO.md` | cada valor guardado con sus palabras humanas en español e inglés | Claude |
| `HOJA-PARA-GROK.md` | la hoja autocontenida que se pega en Grok | Claude |
| `README.md` | este archivo | Claude |

Ninguna pregunta de este banco la escribió Claude. Por ley de taller de
Oscar, las bocas las escribe Grok desde estos tipos y reglas.

## Cómo se corre

```
bun tests/asesor-banco-ciego3/comprobar-piso.ts x            # forma del piso
bun tests/asesor-banco-ciego3/comprobar-piso.ts x --tabla    # y la tabla de verdad
```

La corrida del banco contra el motor la arma la casa: para cada corrida,
`askVelaLogic(c.q, journalFor(c.diario, c.lang), c.lang, TODAY)` con
`TODAY = "2026-12-22"` (exportado por `piso-ciego3.ts`).

Medido aquí, una vez: `452/452 comprobaciones de forma pasan, 0 fallan`.
Cómo lo corrí: este contenedor no tiene `node_modules` instalado, y no
instalé nada. Corrí una copia de `src/` en una carpeta aparte, fuera del
repositorio, con tres sustitutos vacíos míos para `zustand`, `react` y
`@supabase/supabase-js` (la puerta de carga y `cycle.ts` no usan ninguno
de los tres al cargar). La casa debe repetirlo con sus dependencias
reales; esa corrida no está hecha.

## El piso

**Hoy fijo:** martes 2026-12-22. Todas las fases caen dentro de ciclos de
28 días con inicio y fin guardados. El seguidor de V espera su próximo
inicio el 2026-12-24 y el de VS el 2026-12-29, así que ninguno está
atrasado en el hoy fijo.

**Diario V (con pareja):** 29 sesiones. Marta Inventada 25 (sep–dic 2026),
Rosa Ficticia 4 (jul–ago 2026). Modo pareja encendido desde 2026-09-01, con
`people` = Alex Inventado (dueño, `speakAs` neutral) y Marta Inventada
(pareja). Roster `partners` = Marta Inventada, Rosa Ficticia. 25
encuentros: 24 con título y **uno sin título** (`v3e-u`, del 2 al 3 de
octubre, Marta Inventada, 2 sesiones). Un seguidor de ciclo: el de Marta
Inventada (perspectiva pareja). Dos marcas de silencio. Dos aniversarios.
Lugares propios guardados: «Cabaña Inventada» y «home».

**Diario VS (en solitario):** 14 sesiones, todas sin pareja
(`partnerName` vacío). `partners` vacío. **La llave `people` no existe en el
objeto** (ni antes ni después de la puerta; la comprobación lo verifica con
`!("people" in VS)`). Ninguna sesión guarda método. 13 encuentros, todos
con título. Un seguidor de ciclo propio (perspectiva `self`). Una marca de
silencio. Sin aniversarios. Lugar propio guardado: «Refugio Ficticio».

Cada sesión vive en un encuentro explícito. Si no, la puerta de carga
(`attachOrphans`, store.ts) le crea a cada sesión huérfana un encuentro
sin título, y V tendría 29 sin título en vez de uno. La comprobación
verifica que la puerta no creó ninguno (V 25, VS 13).

### Seguidores de ciclo

| diario | seguidor | perspectiva | inicios guardados | fin de cada regla | duración | lútea | ventana fértil |
|---|---|---|---|---|---|---|---|
| V | `v3c-marta`, Marta Inventada | pareja | 2026-09-03, 2026-10-01, 2026-10-29, 2026-11-26 | +4 días (5 días de regla) | 28 | 14 | 5 |
| VS | `vs3c-propio` | propio | 2026-09-08, 2026-10-06, 2026-11-03, 2026-12-01 | +4 días | 28 | 14 | 5 |

Regla a mano, con día del ciclo D (D = 1 el día de inicio): periodo D1–D5;
tranquila antes de ovular D6–D9; fértil D10–D14; ovulación D15; fértil D16;
tranquila lútea D17–D28. Es la misma cuenta que hace `cycleMarks` en
`cycle.ts` (ovulación = próximo inicio − 14; fértil = los 5 días antes y
el día después). La comprobación cruza, sesión por sesión, esta regla con
`phaseOn` y con la etapa de `dayInfo` (`follicular` / `luteal`): 39 de 39
sesiones dentro de un seguidor coinciden; las 4 de Rosa Ficticia quedan
fuera (ver huecos).

### Marcas de silencio y aniversarios

| diario | id | desde | hasta | razón guardada | sesiones dentro |
|---|---|---|---|---|---|
| V | v3q-1 | 2026-10-12 | 2026-10-18 | `travel` | 0 |
| V | v3q-2 | 2026-11-16 | 2026-11-20 | `work` | 0 |
| VS | vs3q-1 | 2026-11-08 | 2026-11-12 | `health` | 0 |

| diario | id | etiqueta | fecha | año | persona | tipo | hito |
|---|---|---|---|---|---|---|---|
| V | v3a-1 | Cuando nos conocimos | 14 de marzo | 2024 | Marta Inventada | `met` | sí |
| V | v3a-2 | Nuestra primera vez | 2 de abril | 2024 | Marta Inventada | `first` | no |

## Tabla de verdad del piso

Generada por `comprobar-piso.ts x --tabla` desde los diarios ya pasados
por la puerta de carga. Cada cifra que el banco dé por hecha sale de aquí.

#### Sesión por sesión, diario V

| # | id | fecha | hora | persona | lugar | posiciones | métodos | problemas | encuentro | día del ciclo | fase | tramo |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | v3-01 | 2026-07-11 | 22:00 | Rosa Ficticia | Bedroom | Missionary | condom | — | v3e-r1 «Tarde de julio» | — | fuera del seguidor |  |
| 2 | v3-02 | 2026-07-25 | 18:30 | Rosa Ficticia | Outdoors | Doggy | pill | pain | v3e-r2 «Paseo de verano» | — | fuera del seguidor |  |
| 3 | v3-03 | 2026-08-09 | 23:00 | Rosa Ficticia | Hotel | Spooning | condom | — | v3e-r3 «Viaje a la costa» | — | fuera del seguidor |  |
| 4 | v3-04 | 2026-08-10 | 09:30 | Rosa Ficticia | Hotel | Lotus | none | fatigue | v3e-r3 «Viaje a la costa» | — | fuera del seguidor |  |
| 5 | v3-05 | 2026-09-07 | 22:00 | Marta Inventada | Bedroom | Missionary | condom | — | v3e-01 «Primeros días de septiembre» | 5 | periodo |  |
| 6 | v3-06 | 2026-09-12 | 17:00 | Marta Inventada | Living room | Spooning | pill | fatigue | v3e-02 «Tarde lenta» | 10 | fértil |  |
| 7 | v3-07 | 2026-09-17 | 07:30 | Marta Inventada | Shower | Standing | condom | — | v3e-03 «Después del gimnasio» | 15 | ovulación |  |
| 8 | v3-08 | 2026-09-24 | 23:00 | Marta Inventada | Hotel | Lotus, Cowgirl | iud | — | v3e-04 «Escapada a la sierra» | 22 | tranquila | lútea |
| 9 | v3-09 | 2026-09-25 | 10:00 | Marta Inventada | Hotel | Spooning | iud | stress | v3e-04 «Escapada a la sierra» | 23 | tranquila | lútea |
| 10 | v3-10 | 2026-10-02 | 22:30 | Marta Inventada | Bedroom | Spooning | none | bleeding | v3e-u (sin título) | 2 | periodo |  |
| 11 | v3-11 | 2026-10-03 | 21:00 | Marta Inventada | Bedroom | Oral | none | pain | v3e-u (sin título) | 3 | periodo |  |
| 12 | v3-12 | 2026-10-07 | 23:30 | Marta Inventada | Car | Missionary | pullout | timing | v3e-05 «Vuelta del cine» | 7 | tranquila | antes de ovular |
| 13 | v3-13 | 2026-10-11 | 16:00 | Marta Inventada | Outdoors | Doggy | condom | — | v3e-06 «Día largo» | 11 | fértil |  |
| 14 | v3-14 | 2026-10-22 | 19:00 | Marta Inventada | Office | Standing | implant | stress | v3e-07 «Cierre de proyecto» | 22 | tranquila | lútea |
| 15 | v3-15 | 2026-10-24 | 22:00 | Marta Inventada | Cabaña Inventada | 69 | implant | dryness | v3e-08 «Fin de semana de octubre» | 24 | tranquila | lútea |
| 16 | v3-16 | 2026-10-26 | 08:00 | Marta Inventada | Cabaña Inventada | Lotus | implant | — | v3e-08 «Fin de semana de octubre» | 26 | tranquila | lútea |
| 17 | v3-17 | 2026-11-01 | 22:00 | Marta Inventada | home | Missionary | pill | mood | v3e-09 «Inicio de noviembre» | 4 | periodo |  |
| 18 | v3-18 | 2026-11-05 | 21:30 | Marta Inventada | Living room | Cowgirl | pill, condom | — | v3e-10 «Noche de té» | 8 | tranquila | antes de ovular |
| 19 | v3-19 | 2026-11-08 | 23:00 | Marta Inventada | Bedroom | Reverse Cowgirl | condom | climax | v3e-11 «Día sin planes» | 11 | fértil |  |
| 20 | v3-20 | 2026-11-12 | 22:00 | Marta Inventada | Bedroom | Doggy, Missionary | condom | — | v3e-12 «Luna llena» | 15 | ovulación |  |
| 21 | v3-21 | 2026-11-14 | 20:00 | Marta Inventada | Other | Other | none | erection | v3e-13 «Antes del viaje» | 17 | tranquila | lútea |
| 22 | v3-22 | 2026-11-23 | 07:00 | Marta Inventada | Shower | Standing | iud | — | v3e-14 «Regreso» | 26 | tranquila | lútea |
| 23 | v3-23 | 2026-11-28 | 22:00 | Marta Inventada | Bedroom | Spooning | none | fatigue | v3e-15 «Fin de mes» | 3 | periodo |  |
| 24 | v3-24 | 2026-12-03 | 23:00 | Marta Inventada | Car | Oral | pullout | — | v3e-16 «Primer frío» | 8 | tranquila | antes de ovular |
| 25 | v3-25 | 2026-12-06 | 21:00 | Marta Inventada | home | Lotus | condom | — | v3e-17 «Música baja» | 11 | fértil |  |
| 26 | v3-26 | 2026-12-10 | 23:30 | Marta Inventada | Hotel | Cowgirl | iud | — | v3e-18 «Cena larga» | 15 | ovulación |  |
| 27 | v3-27 | 2026-12-11 | 19:30 | Marta Inventada | Office | Doggy | pill | — | v3e-19 «Mitad de diciembre» | 16 | fértil |  |
| 28 | v3-28 | 2026-12-18 | 22:00 | Marta Inventada | Living room | 69 | implant | stress | v3e-20 «Preparando las fiestas» | 23 | tranquila | lútea |
| 29 | v3-29 | 2026-12-20 | 22:30 | Marta Inventada | Bedroom | Missionary | pullout | — | v3e-21 «Antes de Navidad» | 25 | tranquila | lútea |

#### Sesión por sesión, diario VS

| # | id | fecha | hora | persona | lugar | posiciones | métodos | problemas | encuentro | día del ciclo | fase | tramo |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | vs3-01 | 2026-09-10 | 23:00 | (solo) | Bedroom | Other | (nada guardado) | fatigue | vs3e-01 «Después del trabajo» | 3 | periodo |  |
| 2 | vs3-02 | 2026-09-16 | 07:00 | (solo) | Shower | Standing | (nada guardado) | — | vs3e-02 «Mañana temprano» | 9 | tranquila | antes de ovular |
| 3 | vs3-03 | 2026-09-21 | 22:30 | (solo) | Bedroom | Other | (nada guardado) | stress | vs3e-03 «Dos noches seguidas» | 14 | fértil |  |
| 4 | vs3-04 | 2026-09-22 | 21:00 | (solo) | Living room | Other | (nada guardado) | — | vs3e-03 «Dos noches seguidas» | 15 | ovulación |  |
| 5 | vs3-05 | 2026-10-02 | 23:30 | (solo) | Hotel | Lotus | (nada guardado) | — | vs3e-04 «Viaje de trabajo» | 25 | tranquila | lútea |
| 6 | vs3-06 | 2026-10-09 | 22:00 | (solo) | Bedroom | Spooning | (nada guardado) | pain | vs3e-05 «Noche de lluvia» | 4 | periodo |  |
| 7 | vs3-07 | 2026-10-19 | 16:00 | (solo) | Refugio Ficticio | Other | (nada guardado) | — | vs3e-06 «Tarde libre» | 14 | fértil |  |
| 8 | vs3-08 | 2026-10-28 | 07:30 | (solo) | Shower | Other | (nada guardado) | distraction | vs3e-07 «Antes de salir» | 23 | tranquila | lútea |
| 9 | vs3-09 | 2026-11-05 | 23:00 | (solo) | Bedroom | Other | (nada guardado) | — | vs3e-08 «Libro y té» | 3 | periodo |  |
| 10 | vs3-10 | 2026-11-17 | 22:00 | (solo) | Living room | Standing | (nada guardado) | privacy | vs3e-09 «Noche cualquiera» | 15 | ovulación |  |
| 11 | vs3-11 | 2026-11-25 | 17:00 | (solo) | Refugio Ficticio | Lotus | (nada guardado) | — | vs3e-10 «Escapada de otoño» | 23 | tranquila | lútea |
| 12 | vs3-12 | 2026-12-04 | 23:30 | (solo) | Bedroom | Other | (nada guardado) | fatigue | vs3e-11 «Primeros días de diciembre» | 4 | periodo |  |
| 13 | vs3-13 | 2026-12-11 | 21:00 | (solo) | Other | Other | (nada guardado) | — | vs3e-12 «Noche corta» | 11 | fértil |  |
| 14 | vs3-14 | 2026-12-19 | 22:00 | (solo) | Bedroom | Spooning | (nada guardado) | stress | vs3e-13 «Cierre del año» | 19 | tranquila | lútea |

#### Sesiones por lugar

| valor guardado | V | VS |
|---|---|---|
| Bedroom | 8 | 6 |
| Living room | 3 | 2 |
| Shower | 2 | 2 |
| Car | 2 | 0 |
| Hotel | 5 | 1 |
| Outdoors | 2 | 0 |
| Office | 2 | 0 |
| Other | 1 | 1 |
| Cabaña Inventada | 2 | 0 |
| home | 2 | 0 |
| Refugio Ficticio | 0 | 2 |
| Mi Tierra | 0 | 0 |
| Trailer | 0 | 0 |

#### Sesiones por posición (una sesión cuenta en cada posición que guarda)

| valor guardado | V | VS |
|---|---|---|
| Missionary | 6 | 0 |
| Doggy | 4 | 0 |
| Cowgirl | 3 | 0 |
| Reverse Cowgirl | 1 | 0 |
| Spooning | 5 | 2 |
| Standing | 3 | 2 |
| Oral | 2 | 0 |
| 69 | 2 | 0 |
| Lotus | 4 | 2 |
| Other | 1 | 8 |

#### Sesiones por método (una sesión cuenta en cada método que guarda)

| valor guardado | V | VS |
|---|---|---|
| pullout | 3 | 0 |
| pill | 5 | 0 |
| condom | 9 | 0 |
| iud | 4 | 0 |
| implant | 4 | 0 |
| none | 5 | 0 |
| (nada guardado) | 0 | 14 |

#### Sesiones por problema (los ids del catálogo que el piso usa; los demás valen 0)

| valor guardado | V | VS |
|---|---|---|
| erection | 1 | 0 |
| climax | 1 | 0 |
| timing | 1 | 0 |
| pain | 2 | 1 |
| dryness | 1 | 0 |
| fatigue | 3 | 2 |
| mood | 1 | 0 |
| stress | 3 | 2 |
| distraction | 0 | 1 |
| privacy | 0 | 1 |
| bleeding | 1 | 0 |
| (ninguno) | 15 | 7 |

#### Sesiones por persona

| persona | diario | sesiones | primera | última | encuentros | lugares |
|---|---|---|---|---|---|---|
| Rosa Ficticia | V | 4 | 2026-07-11 | 2026-08-10 | 3 | Bedroom 1, Outdoors 1, Hotel 2 |
| Marta Inventada | V | 25 | 2026-09-07 | 2026-12-20 | 22 | Bedroom 7, Living room 3, Shower 2, Hotel 3, Car 2, Outdoors 1, Office 2, Cabaña Inventada 2, home 2, Other 1 |
| (solo) | VS | 14 | 2026-09-10 | 2026-12-19 | 13 | Bedroom 6, Shower 2, Living room 2, Hotel 1, Refugio Ficticio 2, Other 1 |

#### Métodos por persona y por mes, diario V (sesiones que guardan el método)

| método | Marta Inventada | Rosa Ficticia | 2026-07 | 2026-08 | 2026-09 | 2026-10 | 2026-11 | 2026-12 |
|---|---|---|---|---|---|---|---|---|
| pullout | 3 | 0 | 0 | 0 | 0 | 1 | 0 | 2 |
| pill | 4 | 1 | 1 | 0 | 1 | 0 | 2 | 1 |
| condom | 7 | 2 | 1 | 1 | 2 | 1 | 3 | 1 |
| iud | 4 | 0 | 0 | 0 | 2 | 0 | 1 | 1 |
| implant | 4 | 0 | 0 | 0 | 0 | 3 | 0 | 1 |
| none | 4 | 1 | 0 | 1 | 0 | 2 | 2 | 0 |

#### Sesiones por mes

| diario | 2026-07 | 2026-08 | 2026-09 | 2026-10 | 2026-11 | 2026-12 | total |
|---|---|---|---|---|---|---|---|
| V | 2 | 2 | 5 | 7 | 7 | 6 | 29 |
| VS | 0 | 0 | 4 | 4 | 3 | 3 | 14 |

#### Sesiones por fase y tramo

| diario | periodo | fértil | ovulación | tranquila (total) | tranquila antes de ovular | tranquila lútea | fuera del seguidor |
|---|---|---|---|---|---|---|---|
| V | 5 | 5 | 3 | 12 | 3 | 9 | 4 |
| VS | 4 | 3 | 2 | 5 | 1 | 4 | 0 |

#### Encuentros

| diario | id | título | desde | hasta | persona | sesiones |
|---|---|---|---|---|---|---|
| V | v3e-r1 | «Tarde de julio» | 2026-07-11 | 2026-07-11 | Rosa Ficticia | 1 |
| V | v3e-r2 | «Paseo de verano» | 2026-07-25 | 2026-07-25 | Rosa Ficticia | 1 |
| V | v3e-r3 | «Viaje a la costa» | 2026-08-09 | 2026-08-10 | Rosa Ficticia | 2 |
| V | v3e-01 | «Primeros días de septiembre» | 2026-09-07 | 2026-09-07 | Marta Inventada | 1 |
| V | v3e-02 | «Tarde lenta» | 2026-09-12 | 2026-09-12 | Marta Inventada | 1 |
| V | v3e-03 | «Después del gimnasio» | 2026-09-17 | 2026-09-17 | Marta Inventada | 1 |
| V | v3e-04 | «Escapada a la sierra» | 2026-09-24 | 2026-09-25 | Marta Inventada | 2 |
| V | v3e-u | (sin título) | 2026-10-02 | 2026-10-03 | Marta Inventada | 2 |
| V | v3e-05 | «Vuelta del cine» | 2026-10-07 | 2026-10-07 | Marta Inventada | 1 |
| V | v3e-06 | «Día largo» | 2026-10-11 | 2026-10-11 | Marta Inventada | 1 |
| V | v3e-07 | «Cierre de proyecto» | 2026-10-22 | 2026-10-22 | Marta Inventada | 1 |
| V | v3e-08 | «Fin de semana de octubre» | 2026-10-24 | 2026-10-26 | Marta Inventada | 2 |
| V | v3e-09 | «Inicio de noviembre» | 2026-11-01 | 2026-11-01 | Marta Inventada | 1 |
| V | v3e-10 | «Noche de té» | 2026-11-05 | 2026-11-05 | Marta Inventada | 1 |
| V | v3e-11 | «Día sin planes» | 2026-11-08 | 2026-11-08 | Marta Inventada | 1 |
| V | v3e-12 | «Luna llena» | 2026-11-12 | 2026-11-12 | Marta Inventada | 1 |
| V | v3e-13 | «Antes del viaje» | 2026-11-14 | 2026-11-14 | Marta Inventada | 1 |
| V | v3e-14 | «Regreso» | 2026-11-23 | 2026-11-23 | Marta Inventada | 1 |
| V | v3e-15 | «Fin de mes» | 2026-11-28 | 2026-11-28 | Marta Inventada | 1 |
| V | v3e-16 | «Primer frío» | 2026-12-03 | 2026-12-03 | Marta Inventada | 1 |
| V | v3e-17 | «Música baja» | 2026-12-06 | 2026-12-06 | Marta Inventada | 1 |
| V | v3e-18 | «Cena larga» | 2026-12-10 | 2026-12-10 | Marta Inventada | 1 |
| V | v3e-19 | «Mitad de diciembre» | 2026-12-11 | 2026-12-11 | Marta Inventada | 1 |
| V | v3e-20 | «Preparando las fiestas» | 2026-12-18 | 2026-12-18 | Marta Inventada | 1 |
| V | v3e-21 | «Antes de Navidad» | 2026-12-20 | 2026-12-20 | Marta Inventada | 1 |
| VS | vs3e-01 | «Después del trabajo» | 2026-09-10 | 2026-09-10 | (solo) | 1 |
| VS | vs3e-02 | «Mañana temprano» | 2026-09-16 | 2026-09-16 | (solo) | 1 |
| VS | vs3e-03 | «Dos noches seguidas» | 2026-09-21 | 2026-09-22 | (solo) | 2 |
| VS | vs3e-04 | «Viaje de trabajo» | 2026-10-02 | 2026-10-02 | (solo) | 1 |
| VS | vs3e-05 | «Noche de lluvia» | 2026-10-09 | 2026-10-09 | (solo) | 1 |
| VS | vs3e-06 | «Tarde libre» | 2026-10-19 | 2026-10-19 | (solo) | 1 |
| VS | vs3e-07 | «Antes de salir» | 2026-10-28 | 2026-10-28 | (solo) | 1 |
| VS | vs3e-08 | «Libro y té» | 2026-11-05 | 2026-11-05 | (solo) | 1 |
| VS | vs3e-09 | «Noche cualquiera» | 2026-11-17 | 2026-11-17 | (solo) | 1 |
| VS | vs3e-10 | «Escapada de otoño» | 2026-11-25 | 2026-11-25 | (solo) | 1 |
| VS | vs3e-11 | «Primeros días de diciembre» | 2026-12-04 | 2026-12-04 | (solo) | 1 |
| VS | vs3e-12 | «Noche corta» | 2026-12-11 | 2026-12-11 | (solo) | 1 |
| VS | vs3e-13 | «Cierre del año» | 2026-12-19 | 2026-12-19 | (solo) | 1 |

### «En casa»: ley pendiente de Oscar

Dos leyes chocan y este piso no elige ninguna:

- **Oscar, 22 de diciembre, 6:11 PM:** «en casa» = sesiones con lugar
  guardado `home`; los lugares de la casa son casa y hotel.
- **El paquete del banco ciego 3:** «en casa» = Bedroom, Living room y
  Shower, más un lugar guardado que se llame «home»; Hotel queda fuera.

El catálogo (`PLACES`) no tiene `home`. Aquí `home` existe solo como lugar
propio de V, que es como la app lo guardaría si la persona lo escribe.
Para que cualquiera de las lecturas se pueda contar, estas son las sumas
desde la tabla por lugar:

| lectura | lugares que cuenta | V en casa | V fuera | VS en casa | VS fuera |
|---|---|---|---|---|---|
| paquete | Bedroom, Living room, Shower, home | 15 | 14 | 10 | 4 |
| 6:11 PM, solo `home` | home | 2 | 27 | 0 | 14 |
| 6:11 PM, `home` y Hotel | home, Hotel | 7 | 22 | 1 | 13 |

La tercera fila es una forma de leer «casa y hotel»; no sé si es la que
Oscar quiso. Hasta su palabra, ninguna corrida de «en casa» tiene verdad.

## Lo que cada diario NO guarda (base para las corridas `answerable: false`)

**V:** ninguna persona aparte de Marta Inventada, Rosa Ficticia y el dueño
Alex Inventado (en particular, **Noa no está guardada en este piso**, a
diferencia del piso de la rama de ontología, que guardaba a «Noa Prueba»).
Ningún lugar Refugio Ficticio, Mi Tierra ni Trailer. Ningún problema
`connection`, `desire`, `period`, `anxiety`, `alcohol`, `medication`,
`interruption`, `irritation`, `distraction`, `privacy`. Ninguna sesión antes
de 2026-07-11 ni después de 2026-12-20. Ninguna prueba de embarazo, ningún
hijo, ninguna persona archivada, ninguna segunda voz, ningún problema de
encuentro, ningún lugar ni posición propios aparte de los dos lugares
nombrados.

**VS:** ninguna persona (todo en solitario, sin `people`, roster vacío).
Ningún método en ninguna sesión. Ningún lugar Car, Outdoors, Office,
Cabaña Inventada, home, Mi Tierra ni Trailer. Ninguna posición Missionary,
Doggy, Cowgirl, Reverse Cowgirl, Oral ni 69. Ningún problema aparte de
`fatigue`, `stress`, `pain`, `distraction`, `privacy`. Ningún aniversario,
ningún modo pareja, ningún encuentro sin título. Ninguna sesión antes de
2026-09-10.

Las razones de cada corrida `answerable: false` las entrega Grok con sus
corridas, y deben apoyarse en esta lista.

## La cuenta del banco

Pendiente: llega con las corridas de Grok. La casa (o quien la audite)
la llena desde `corridasCiegas3()` antes de correr.

| territorio | es-formal | es-informal | es-corta | en-formal | en-informal | en-corta | V | VS | answerable false |
|---|---|---|---|---|---|---|---|---|---|
| 1 fragmentos | | | | | | | | | |
| 2 «en casa» (sin verdad hasta la ley) | | | | | | | | | |
| 3 fase tranquila / lútea | | | | | | | | | |
| 4 métodos (DIU, implante, marcha atrás…) | | | | | | | | | |
| 5 encuentro sin título | | | | | | | | | |
| 6 posiciones y lugares en su idioma | | | | | | | | | |

## Qué dejé fuera, qué cambié, y por qué

1. **Problema `none`:** el paquete lo nombra, pero `PROBLEMS` en catalog.ts
   no lo tiene. Sigo el código: una sesión sin problema guarda `[]`. El
   catálogo tiene 19 ids; el piso usa los 9 que el paquete nombra y existen
   (`pain`, `fatigue`, `stress`, `bleeding`, `erection`, `climax`, `timing`,
   `dryness`, `mood`) más `distraction` y `privacy` en VS.
2. **Lugares con nombre que la app reconoce sola:** catalog.ts tiene
   `NAMED_PLACES` («Mi Tierra», «Trailer»), que la app guarda cuando los
   oye al salvar. El paquete no los nombra. El piso no les da sesiones;
   quedan como lugares guardables con 0.
3. **Etiquetas en español de la app:** Lotus se muestra «Flor de loto»
   (el paquete dice «el loto»), Bedroom «Dormitorio», Living room «Sala de
   estar», Car «Coche», pill «Pastilla». Están en el mapa.
4. **Un seguidor por diario:** el paquete dice «seguidores de ciclo». Con
   dos seguidores en V, cada pregunta de fase tendría dos verdades y no hay
   ley de cuál responde. Dejé uno en V (Marta Inventada) y uno en VS
   (propio).
5. **Encuentros:** sin problemas de encuentro (`Encounter.problems` vacío)
   para que «cuántas veces con dolor» tenga una sola verdad. Los títulos
   evitan palabras de fase, de lugar, de posición, de método y días de la
   semana, para que ningún título case por accidente con una pregunta.
6. **Segunda voz (`partnerVoice`), pruebas de embarazo, hijos, archivo:**
   fuera; no son territorio de este banco.

## Huecos de ley (no los rellené)

1. **«En casa»:** arriba. Ley pendiente de Oscar.
2. **Fase de una sesión fuera del seguidor:** las 4 sesiones de Rosa
   Ficticia (jul–ago) son anteriores al primer inicio del único seguidor.
   `phaseOn` de la app devuelve `quiet` para esas fechas y `dayInfo` no
   devuelve nada. La tabla las marca «fuera del seguidor». Falta la ley:
   ¿son «tranquila», o «sin dato»?
3. **«Sin método»:** `none` guardado a propósito (V: 5 sesiones) contra
   ningún método guardado (VS: las 14). ¿«Sin nada puesto» cuenta las dos?
4. **Fragmento con el nombre del dueño:** Alex Inventado está en `people`
   como dueño, no como pareja, y no tiene sesiones «con» él. Falta la ley
   de qué responde un fragmento con su nombre.
5. **Palabra «periodo»:** es a la vez la fase (`period`) y un problema
   del catálogo (`period`, «Periodo»). El piso no usa el problema; la
   colisión queda anotada en el mapa.
6. **Nombre de la fase tranquila en la app:** la pantalla de ciclo la
   llama «Otros días» / «Other days». La ley de Oscar dice «tranquila».
   No es choque de ley, es una tercera palabra que el banco puede usar.

## No verificado

- La corrida de `comprobar-piso.ts` con las dependencias reales del
  proyecto (yo usé sustitutos fuera del repo).
- Nada del motor: no le hice al Asesor ninguna pregunta. Eso lo mide la
  casa.
- Que la tabla sea correcta como intención: la generé del mismo piso que
  describe. La única verificación independiente es la fase (regla a mano
  contra `phaseOn` y `dayInfo`).
