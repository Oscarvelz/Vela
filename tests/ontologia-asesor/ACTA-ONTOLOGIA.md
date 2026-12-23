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
