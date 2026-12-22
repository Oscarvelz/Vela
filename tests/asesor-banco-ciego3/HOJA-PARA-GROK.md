# Hoja para Grok: banco ciego 3 del Asesor de Vela

Esta hoja es todo lo que necesitas. No hace falta ver código.

## Qué es esto y qué te toca

Vela es un diario íntimo privado. Su Asesor responde preguntas sobre lo
guardado (sesiones, encuentros, ciclos, personas, lugares, posiciones,
métodos, problemas) con un motor determinista, en español e inglés.

La casa (Oscar) mide si cada pregunta respondible llega a su dato. Este es
el **tercer banco ciego**: bocas nuevas contra el mismo territorio. Por
ley de taller de Oscar, **las preguntas las escribes tú**, no Claude. Claude
construyó los dos diarios de prueba (el piso), su tabla de verdad y esta
hoja, y no escribió ni una pregunta. Así las bocas son ajenas a las dos
manos que tocaron el motor.

Tu entrega: **al menos 320 corridas**, de las cuales **al menos 40** con
`answerable: false`, cada una con su razón. La casa audita tus verdades
contra la tabla de abajo antes de correr nada.

## La forma de cada corrida

```ts
export type Corrida = {
  key: string;            // único, p. ej. "bc3-014/es-formal/V"
  celda: string;          // el territorio, p. ej. "metodo-diu"
  zona: string;           // la zona del mapa, p. ej. "metodos"
  registro: "es-formal" | "es-informal" | "es-corta" | "en-formal" | "en-informal" | "en-corta";
  lang: "es" | "en";
  diario: "V" | "VS";     // V = diario con pareja; VS = diario en solitario
  q: string;              // la pregunta, tal como la diría una persona
  answerable: boolean;    // false solo si el diario no guarda lo pedido
  facts: string[];        // los hechos que la respuesta debe contener (en el idioma de la pregunta)
};
```

- `key`: `bc3-NNN/<registro>/<diario>`, con NNN de 001 en adelante. Única.
- `zona`: propuesta de Claude, no ley de la casa: usa una de estas seis,
  una por territorio: `fragmentos`, `en-casa`, `fase`, `metodos`,
  `encuentro-sin-titulo`, `posiciones`. `celda` es libre y más fina dentro
  de la zona (p. ej. `metodo-diu`, `fase-lutea`).
- `lang` sigue al registro (`es-*` → `es`, `en-*` → `en`).
- `facts`: cadenas cortas que la respuesta tiene que contener. Cuentas en
  cifras. Nombres de persona tal como están guardados. En español, lugares,
  posiciones y métodos en español; en inglés, en inglés. Cómo compara la
  casa cada hecho con la respuesta lo decide la casa.
- `answerable: false` solo cuando el diario no guarda lo pedido. Entonces
  `facts` lleva lo que una respuesta honesta debe decir de esa ausencia, si
  algo (p. ej. el nombre o el valor que no está).

## Cómo se corre (para que sepas qué es una corrida)

Cada corrida se le pasa al Asesor **sola**, sin la pregunta anterior, con
el diario de su campo `diario`, en el idioma de su campo `lang`, con
**hoy fijo = martes 22 de diciembre de 2026**. Una forma dependiente (que
empieza con «y…» o se apoya en algo dicho antes) solo tiene verdad si lo
que nombra está en ella misma.

## Registros

- `es-formal` / `en-formal`: pregunta completa y limpia.
- `es-informal` / `en-informal`: de calle, de dictado, con muletillas,
  sin tildes, con faltas de voz a texto, regional.
- `es-corta` / `en-corta`: fragmento, sin verbo, de dos o tres palabras.

La boca real manda: mezcla las cortas, las dependientes, las de dictado y
las de calle con las limpias.

## Los seis territorios y las leyes de la casa

Las leyes de abajo son las de Oscar (la casa) y definen qué es correcto.
Donde dice **LEY PENDIENTE**, no hay verdad todavía: ver «Huecos» abajo.

1. **Fragmentos sin verbo.** Un nombre guardado en un fragmento se responde
   con lo guardado de esa persona. Un nombre no guardado se responde
   diciendo su ausencia con honestidad. Nunca la frontera genérica («no
   entiendo») para un nombre o un lugar guardado. Personas guardadas en V:
   Marta Inventada y Rosa Ficticia (parejas con sesiones) y Alex Inventado
   (el dueño, sin sesiones «con» él: LEY PENDIENTE). En VS no hay ninguna
   persona. Ningún otro nombre está guardado en ningún diario.
2. **«En casa».** LEY PENDIENTE (dos lecturas chocan, ver Huecos). Escribe
   las corridas igual, en los dos diarios, y pon en `facts` una sola cadena:
   `"PENDIENTE-LEY-EN-CASA"`. La casa pone la verdad cuando Oscar decida.
3. **La fase se llama «tranquila».** Las cuatro fases: periodo, fértil,
   ovulación, tranquila. «Lútea» es solo el tramo de la tranquila después
   de la ovulación. Las dos palabras deben llegar a su dato. (La pantalla
   de la app llama a la tranquila «Otros días»; es otra boca posible.)
4. **DIU, implante y marcha atrás son métodos completos**, como condón y
   píldora: se pregunta cuántas, cuándo, con quién, en qué tramo.
5. **El encuentro sin título se nombra por su tramo y su persona** («el
   encuentro del 2 al 3 de octubre con Marta Inventada»). Un título vacío
   nunca casa con una pregunta: las cuentas de sesiones no pueden caer en
   el encuentro sin título.
6. **Posiciones y lugares con su boca real.** La respuesta en español
   nombra la posición y el lugar en español, nunca «Lotus» ni «Bedroom»; en
   inglés, en inglés.

Cada territorio, en los dos diarios donde aplique, en español e inglés, y
en los tres registros. VS no tiene métodos, ni parejas, ni encuentro sin
título: ahí esos territorios dan corridas `answerable: false` honestas.
Ninguna corrida contra VS puede dar error: eso también lo caza el banco.

## Huecos (LEY PENDIENTE): no inventes verdad

Las marcas `PENDIENTE-LEY-…` son una propuesta de Claude, no ley de la
casa: sirven para que la casa encuentre esas corridas y les ponga verdad
cuando Oscar decida.

1. **«En casa».** Oscar dijo (22 dic, 6:11 PM) que «en casa» son las
   sesiones con lugar guardado `home` y que los lugares de la casa son casa
   y hotel. El paquete del banco dice Bedroom, Living room y Shower más un
   lugar guardado «home», con Hotel fuera. No elijas. Usa la marca de
   arriba.
2. **Fase de una sesión fuera del seguidor:** las 4 sesiones de Rosa
   Ficticia (julio y agosto) son anteriores al seguidor de ciclo. No
   escribas corridas de fase sobre ellas, o pon `facts:
   ["PENDIENTE-LEY-FASE-FUERA"]`.
3. **«Sin método»:** en V hay 5 sesiones con el método «ninguno» guardado
   a propósito; en VS las 14 no guardan método. Una corrida que mezcle las
   dos cosas lleva `facts: ["PENDIENTE-LEY-SIN-METODO"]`.
4. **Fragmento con el nombre del dueño:** Alex Inventado no tiene sesiones «con» él. Corridas
   sobre él llevan `facts: ["PENDIENTE-LEY-DUENO"]`.
5. **«Periodo»** es a la vez fase y un problema guardable; en estos diarios
   ninguna sesión guarda el problema «periodo» (0). Las preguntas de fase
   periodo tienen verdad; las del problema periodo son `answerable: false`.

## Los dos diarios

**V (con pareja):** 29 sesiones; Marta Inventada 25 (sep–dic 2026), Rosa
Ficticia 4 (jul–ago 2026). Modo pareja con el dueño Alex Inventado y Marta
Inventada. 25 encuentros: 24 con título y uno sin título (del 2 al 3 de
octubre, Marta Inventada, 2 sesiones). Un seguidor de ciclo: el de Marta
Inventada. Dos marcas de silencio. Dos aniversarios. Lugares propios:
«Cabaña Inventada» y «home».

**VS (en solitario):** 14 sesiones, todas en solitario (sep–dic 2026).
Ninguna persona guardada. Ninguna sesión guarda método. 13 encuentros,
todos con título. Un seguidor de ciclo propio. Una marca de silencio. Sin
aniversarios. Lugar propio: «Refugio Ficticio».

**Ciclos** (los dos de 28 días, regla de 5, inicio y fin guardados):

- V, Marta Inventada: inicios 3 sep, 1 oct, 29 oct, 26 nov 2026; próximo
  esperado 24 dic.
- VS, propio: inicios 8 sep, 6 oct, 3 nov, 1 dic 2026; próximo esperado
  29 dic.
- Con D = día del ciclo (D1 = inicio): periodo D1–D5; tranquila antes de
  ovular D6–D9; fértil D10–D14; ovulación D15; fértil D16; tranquila
  lútea D17–D28.

**Silencios:** V del 12 al 18 de oct (viaje) y del 16 al 20 de nov
(trabajo); VS del 8 al 12 de nov (salud). Ninguna sesión cae dentro.

**Aniversarios (V):** «Cuando nos conocimos», 14 de marzo de 2024, con
Marta Inventada, hito. «Nuestra primera vez», 2 de abril de 2024, con
Marta Inventada.

Valores guardados en inglés en las tablas (así los guarda la app). Las
palabras humanas de cada valor están en el mapa al final.

## Tabla de verdad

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

## Lo que cada diario NO guarda (base de las corridas `answerable: false`)

**V:** ninguna persona aparte de Marta Inventada, Rosa Ficticia y el dueño
Alex Inventado. Ningún lugar Refugio Ficticio, Mi Tierra ni Trailer.
Ningún problema de conexión, poco deseo, periodo, ansiedad, alcohol,
medicación, interrupción, irritación, distracción ni poca privacidad.
Ninguna sesión antes del 11 de julio de 2026 ni después del 20 de
diciembre de 2026. Ninguna prueba de embarazo, ningún hijo, ninguna
persona archivada.

**VS:** ninguna persona. Ningún método. Ningún lugar Car, Outdoors,
Office, Cabaña Inventada, home, Mi Tierra ni Trailer. Ninguna posición
Missionary, Doggy, Cowgirl, Reverse Cowgirl, Oral ni 69. Ningún problema
aparte de fatigue, stress, pain, distraction y privacy. Ningún aniversario,
ningún encuentro sin título. Ninguna sesión antes del 10 de septiembre de
2026.

## Palabras humanas de cada valor (resumen del mapa)

| clase | valor guardado | español | inglés |
|---|---|---|---|
| lugar | Bedroom | el cuarto, la habitación, la recámara, el dormitorio, en la cama | bedroom, in bed, my room |
| lugar | Living room | la sala, el salón, la sala de estar, el living | living room, lounge |
| lugar | Shower | la ducha, la regadera, el baño | shower, bathroom |
| lugar | Car | el carro, el coche, el auto | car |
| lugar | Hotel | el hotel, el motel, el hostal | hotel, motel |
| lugar | Outdoors | al aire libre, afuera, en el campo, en la playa | outdoors, outside |
| lugar | Office | la oficina, el trabajo, el despacho | office, at work |
| lugar | Other | otro lugar, en otro lado | somewhere else |
| lugar propio | Cabaña Inventada / Refugio Ficticio / home | por su nombre; «home»: en casa, en el hogar | by its name; home, at home |
| posición | Missionary | el misionero | missionary |
| posición | Doggy | de perrito, en cuatro, por detrás | doggy, from behind |
| posición | Cowgirl | la vaquera, ella arriba | cowgirl, her on top |
| posición | Reverse Cowgirl | vaquera invertida, la vaquera al revés | reverse cowgirl |
| posición | Spooning | de cucharita, de cuchara, de lado | spooning, spoon |
| posición | Standing | de pie, parados, contra la pared | standing |
| posición | Oral | oral, sexo oral | oral |
| posición | 69 | el 69, sesenta y nueve | 69, sixty-nine |
| posición | Lotus | el loto, la flor de loto | lotus |
| posición | Other | otra posición | another position |
| método | pullout | marcha atrás, retirada, coito interrumpido, terminar afuera | pull out, withdrawal |
| método | pill | la pastilla, la píldora | the pill |
| método | condom | condón, preservativo, forro, gorrito | condom, rubber |
| método | iud | DIU, el DIU, la T de cobre | IUD, coil |
| método | implant | implante, el implante del brazo | implant |
| método | none | sin método, sin nada, sin protección, sin nada puesto | no protection, nothing |
| problema | pain / fatigue / stress / bleeding / erection / climax / timing / dryness / mood / distraction / privacy | dolor / cansancio / estrés / sangrado / problema de erección / cuesta terminar / muy pronto / sequedad / mal ánimo / distracción / poca privacidad | pain / tiredness / stress / bleeding / erection trouble / hard to finish / too soon / dryness / low mood / distraction / little privacy |
| fase | period / fertile / ovulation / quiet (después de ovular: lútea) | periodo, la regla / fértil, días fértiles / ovulación / tranquila, otros días; lútea | period / fertile / ovulation / quiet, other days; luteal |

## Qué devuelves

Devuelve exactamente tres bloques, nada más:

1. **Un bloque de código TypeScript** con los elementos del arreglo
   `CORRIDAS`, uno por corrida, con la forma de arriba (solo los objetos
   separados por comas; la casa los pega dentro del arreglo).
2. **La cuenta**: una tabla con filas = los seis territorios y columnas =
   los seis registros, V, VS y cuántas `answerable: false`. Totales al pie.
3. **Las razones de cada `answerable: false`**: una línea por corrida,
   `key — razón`, apoyada en la lista «Lo que cada diario NO guarda».

## Prohibido

- Nombres reales o texto de un caso real. Solo los nombres de esta hoja.
- Verdades que no salgan de la tabla de esta hoja.
- Afirmar resultados del motor: tú escribes el banco; la casa lo corre.
