# La ontología del Asesor de Vela — mapa leído del programa

Rama `asesor/ontologia-v1`. Escrito leyendo el motor (`src/lib/vela/logic-chat.ts`,
`askVelaLogic`) del centro hacia afuera y los tipos del diario (`types.ts`,
`catalog.ts`, `store.ts`). Cada fila dice lo que el programa GUARDA, en la forma
en que lo guarda, y qué territorio del motor lo lee.

## 1. Entidades y atributos (formas reales)

| Entidad | Atributos guardados | Forma real en el diario | Territorio |
|---|---|---|---|
| Sesión | fecha, hora, persona, lugar, duración, posiciones, métodos, problemas, 5 diales (intensidad, conexión, satisfacción, energía, general), nota escrita por el programa, palabras propias, número de la noche, encuentro | lugar y posición: etiquetas del catálogo en inglés (`Bedroom`, `Living room`, `Shower`, `Car`, `Hotel`, `Outdoors`, `Office`, `Map`, `Other`; `Missionary`, `Doggy`, `Cowgirl`, `Reverse Cowgirl`, `Spooning`, `Standing`, `Oral`, `69`, `Lotus`, `Other`); método y problema: ids (`condom`, `pill`, `iud`, `implant`, `pullout`, `none`; `fatigue`, `pain`, `stress`…) | L01–L06, L16 |
| Segunda voz (modo pareja) | sus 5 diales, sus palabras, su nota, quién | `partnerVoice` en la sesión | L14 |
| Encuentro | título, desde–hasta, persona, comentario, problemas | **la puerta de carga crea uno SIN título por cada sesión suelta** (`eo-<id>`) | L07 |
| Persona | nombre, papel (dueño / pareja), cómo se le habla, PIN | **solo en modo pareja**: el diario en solitario no trae lista | L13 |
| Archivo | nombre, en historial sí/no, en estadísticas sí/no, resurge sí/no | `settings.archivedPeople` | L13 |
| Seguidor de ciclo | persona, inicios, finales, días anotados (flujo, síntomas, ánimo, nota), razones de un ciclo cambiado | `settings.cycles[]` | L08–L10 |
| Fase del ciclo | el Asesor usa 4 fases (`phaseOn`: periodo, fértil, ovulación, **tranquila**); la tarjeta del ciclo usa otras (`cyStage*`: folicular, **lútea**…) | dos nombres para el mismo día | L08 |
| Embarazo y pruebas | embarazo anotado (razón del ciclo), pruebas dichas con resultado y conteo | `pregnancyTests`, razón `pregnant` | L11 |
| Días quietos | desde–hasta, razón, texto | `quietDays[]` | L12 |
| Fechas elegidas | aniversarios (día-mes, año, persona, tipo), hijos (nombre, nacimiento) | `settings.anniversaries`, `settings.children` | L15 |
| Ajustes y catálogos | tema, modo, semana, discreto, bloqueo, estilo, idioma, lugares/posiciones/problemas propios | `settings` | L18 |
| Manual y reglas | capítulos y temas | `MANUAL_CHAPTERS` | L19 |

## 2. Operaciones que la gente pide

existencia · cuenta · lista · fecha (cuándo, última, primera) · campo de una sesión ·
promedio · máximo y mínimo · lo más frecuente (lugar, posición, persona, día, franja) ·
frecuencia y ritmo · días desde · racha · comparación · lo que NO se guarda (causa,
futuro, salud, orgasmo, lo que otra persona piensa o hace fuera).

## 3. Modificadores (alcance)

persona · lugar · posición · método · ventana de tiempo (mes nombrado, este mes, mes
pasado, esta semana, últimos N meses) · día de la semana · franja horaria.

## 4. Registros de la misma pregunta

formal · informal · sinónimo · corta · larga, en español y en inglés. Sinónimos que el
banco prueba: polvo, hacerlo, tener relaciones, acostarse, tener intimidad, hacer el
amor; cama, cuarto, habitación, recámara, alcoba, dormitorio; carro, coche, auto,
camioneta; preservativo, condón; pastilla, píldora, anticonceptiva; loto, sentados
frente a frente; perrito, en cuatro; menstruación, regla, periodo; «le baja», «le
viene», «le llega», «le toca».

## 5. Huecos que la rama deja marcados (ley de Oscar desconocida)

1. **El fragmento sin verbo ni medida** («¿con Noa?», «¿y en octubre?», «¿Lía este
   mes?»): el chat no guarda conversación, así que la rama lo deja en la frontera.
   ¿Debe contar sesiones por defecto?
2. **«En casa»**: el programa no guarda «casa»; puede ser dormitorio o sala de estar.
   La rama no lo adivina.
3. **La fase del día**: el Asesor dice «fase tranquila»; la tarjeta del ciclo dice
   «fase lútea». ¿Cuál nombre es el de la casa?
4. **«La mejor sesión»** sin medidor sigue en la frontera (doctrina asentada); «la
   mejor calificada» y «la nota más alta» contestan por la nota general.
5. **«Días quietos»**: la casa los cuenta como marcas; la rama añade los días que
   cubren, sin cambiar esa ley.
6. **Motel, hostal y airbnb** se oyen como `Hotel`.
7. **El encuentro sin título** se nombra «sin nombre del <fecha>».
8. **DIU, implante y marcha atrás** existen en el catálogo pero el lector de métodos
   del Asesor solo conoce condón y píldora. Sin celda en el banco; sin cura.
