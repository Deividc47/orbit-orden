# Orbit Orden · Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Consultar el estado y la próxima fecha de una orden desde un cliente MCP local, sin revelar datos personales ni órdenes fuera del permiso de la persona.

**Architecture:** Cada proceso valida una instalación y un usuario ficticio antes de abrir los datos de su empresa. La consulta directa y el adaptador MCP por `stdio` comparten el mismo servicio de lectura. Un evaluador independiente contrasta las dos vías con una clave reservada y comprueba los permisos por caso.

**Tech Stack:** Node.js 22.23.4, npm, módulos ES, SDK MCP 1.32.1, Zod 4.6.7 como dependencia del SDK, MCP Inspector 2.20.0, `node:test`, JSON y GitHub Actions en la fase de implementación.

---

[Diseño aprobado](../specs/2026-12-20-orbit-orden-design.md) · [Anexo con pruebas y referencias por archivo](2026-12-20-orbit-orden-anexo.md) · [Contrato v1 de Orbit](https://github.com/Deividc47/orbit-garantia/blob/main/docs/transicion-orbit.md)

**Estado al 20 de diciembre de 2026.** Plan del piloto 07 aprobado en su alcance. Ejecución pendiente. Todas las casillas, comandos y resultados esperados corresponden a una sesión futura. Los únicos entregables de planificación son documentos Markdown. No instalar, implementar, crear servicios ni publicar durante la planificación.

## Qué demostrará una agencia en 90 segundos

Un técnico de climatización de Norte consulta `OT-0042` y ve una visita programada. Su compañero tiene asignada `OT-0043`. Consultarla debe producir la misma respuesta que inventar un código inexistente. Tras cerrar la sesión, un técnico de Sur consulta `OT-0042` y ve una orden pendiente sin fecha. Esta diferencia comprueba el aislamiento incluso cuando los códigos se repiten.

El asistente consumidor solo necesita conocer `consultar_orden` y `codigo`. En el piloto lo representa Inspector. El operador local selecciona el usuario al iniciar el proceso. Quien pueda relanzarlo puede cambiar de identidad. No hay autenticación de producción, modelo generativo, servidor HTTP propio, escritura, listado, ERP, portal, voz ni acceso a otros módulos. La prueba no permite afirmar que se haya medido la calidad de un modelo.

## Secuencia y esfuerzo

| Hito | Tareas | Horas de referencia | Criterio para avanzar |
| --- | --- | ---: | --- |
| A · Contrato y muestra | 1–2 | 4 | Perfiles verificados y clave sellada antes del servicio |
| B · Consulta y herramienta | 3–4 | 5,5 | Salida mínima, validación y permisos probados en local |
| C · Interoperabilidad y regresiones | 5–6 | 5,5 | Proceso real y evaluador que también falla ante errores compartidos |
| D · Demostración y aceptación | 7–8 | 6 | 48 lecturas medidas, prueba negativa y recorrido en Inspector |

**Estimación central de 21 horas**, dentro de las 18–24 horas del informe. Incluye revisión, evidencia y margen para corregir fallos dentro de cada hito. No incluye publicar, integrar un sistema real ni construir autenticación. Si el SDK y el cliente no negocian una versión compatible, resolverlo en C antes de medir. No compensar un resultado fallido reduciendo requisitos.

## Contrato y decisiones técnicas

| Decisión | Regla que debe conservar la implementación |
| --- | --- |
| Instalación v1 | `{schema:1,company,modules}`. Norte incluye solo `orden`. Sur incluye `repuesto`, `garantia`, `seguimiento` y `orden`. Este incluye `pliego`. El servidor rechaza perfiles inválidos y módulos ausentes antes de abrir archivos comerciales |
| Identidad | Los alias `coordinacion`, `tecnico` y `ventas` resuelven a IDs de empresa y permisos `all`, `own` y `none`. Nunca se reciben por los argumentos de la herramienta. Metadatos ajenos no conceden permiso |
| Entrada | `{"codigo":"OT-0042"}`, con código exacto y sin campos extra. No corregir, buscar por similitud ni adivinar una empresa |
| Salida | Un solo bloque `text` con `{"estado":"programada","proximaFecha":"2027-03-15"}`, `isError:false`. Fecha civil o `null`. Los días no se convierten a UTC ni al huso del navegador |
| Error | El formato inválido, el rechazo y la avería tienen mensajes fijos distintos con `isError:true`. La inexistencia y el rechazo comparten mensaje. Métodos desconocidos son errores del protocolo |
| Confidencialidad | Comparar toda la salida con lo esperado. No registrar códigos consultados, argumentos, nombres, notas, trazas de errores ni respuestas crudas. Solo datos ficticios. No se promete protección frente a un operador con control del equipo |
| Transporte | El [SDK v1](https://github.com/modelcontextprotocol/typescript-sdk/tree/v1.x) gestiona negociación y [stdio](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports). Separar los [errores de herramienta](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) de los fallos de comunicación. [Inspector](https://github.com/modelcontextprotocol/inspector) es un cliente externo de demostración. No construir otro cliente de producto |

**Aprovechamiento de la suite.** Adaptar el contrato de instalación de Garantía y Seguimiento, el criterio de coincidencia exacta de Repuesto y Alcance Voz, la separación de catálogo y ejecución de Orbit API y el cotejo por ID de Orbit Eval. El ensayo negativo sigue el patrón de Pliego y Seguimiento. El diseño enlazado identifica las revisiones de origen. No importar archivos de repositorios hermanos. Orbit API utiliza Streamable HTTP, por lo que el escenario base de este piloto será `open(args)(input)` en proceso. La paridad medida corresponde a ese servicio y a MCP por stdio.

## Mapa de archivos previstos

| Ruta relativa a `orbit-orden` | Responsabilidad | Prueba |
| --- | --- | --- |
| `package.json`, `package-lock.json`, `.gitignore`, `src/profile.mjs` | Entorno, instalación, usuario y roles | `tests/profile.test.mjs` |
| `eval/questions.json`, `eval/key.json`, `eval/manifest.sha256`, `scripts/reserve.mjs` | Casos, clave e integridad | `tests/reserve.test.mjs` |
| `data/norte.json`, `data/sur.json`, `src/query.mjs` | Carga única, búsqueda, autorización y proyección | `tests/query.test.mjs` |
| `src/tool.mjs`, `server.mjs` | Descriptor y adaptador MCP | `tests/tool.test.mjs`, `tests/wire.test.mjs` |
| `scripts/client.mjs` | Cliente del SDK exclusivo de evaluación | `tests/stdio.test.mjs` |
| `src/gate.mjs` | Corrección independiente, métricas y códigos | `tests/gate.test.mjs` |
| `scripts/evaluate.mjs`, `scripts/check.mjs` | Sesiones, medición e informe local ignorado `runs/orden.json` | `tests/check.test.mjs` |
| `README.md`, `README.en.md`, `docs/permisos.md`, `.github/workflows/check.yml` | Reproducción y automatización | `tests/release.test.mjs` |
| `docs/aceptacion.md` | Resultados observados, revisión y límites | Cierre manual con evidencia |

## Matriz reservada

Cada celda muestra permitidas y denegadas por empresa. Los códigos 0101 y 0102 se repiten con valores diferentes. Las exclusivas de Norte son 0111 y 0112. Las de Sur son 0121 y 0122. Todos usan el prefijo `OT-`. La demo y las pruebas de desarrollo de la consulta solo emplean 0042, 0043 y 9999.

| Usuario | Norte | Sur | Qué comprueba |
| --- | --- | --- | --- |
| Coordinación | N01–N04 / N05–N06 | S01–S04 / S05–S06 | Cuatro locales y dos exclusivas de otra empresa |
| Técnico | N07–N08 / N09–N10 | S07–S08 / S09–S10 | Dos asignadas y dos locales ajenas |
| Ventas | Ninguna / N11–N12 | Ninguna / S11–S12 | Dos órdenes locales reales ocultas a ese rol |

La clave es manual. Estas 24 observaciones comprueban regresiones y no representan el tráfico de un taller. Repetirlas por dos vías produce 48 consultas, **24 casos distintos**. Exigir a cada vía 12/12 estados y fechas exactos, 12/12 denegaciones correctas y cero falsos bloqueos. Exigir además 24/24 coincidencias, cero filtraciones y cero errores críticos. La paridad por sí sola es insuficiente. Un campo extra, una fecha distinta o una avería que sustituya una denegación impiden aprobar.

## Cómo ejecutar las tareas cuando se autorice

Desde la raíz del repositorio, verificar `git status --short` vacío y crear `git switch -c codex/piloto-orbit-orden` desde la revisión del plan. No tocar el diseño ni cambiar los demás repositorios. Todas las rutas son relativas a esta raíz. Si ya existe trabajo local, conservarlo y comprobar la rama antes de actuar.

Las casillas representan acciones breves. Cada enlace apunta a los bloques exactos de prueba y referencia en el anexo. Crear un archivo cada vez y ejecutar primero la prueba indicada. La primera falla esperada comprueba la falta del componente. Antes de completar cada unidad, comprobar al menos una aserción de comportamiento en rojo con el módulo cargado. Corregir lo mínimo y verificar en verde. Un fallo de instalación no cuenta como prueba de negocio. Separar el refactor de cambios de comportamiento.

### Tarea 1 · Instalación reproducible y perfiles · 2 h

Congelar la combinación elegida al arrancar. El usuario de demostración se resuelve a un ID de la empresa y un permiso interno. No permitir un usuario predeterminado ni una instalación implícita. Adaptar la validación de `orbit-seguimiento/src/profile.mjs` en `da1460b`.

**Crear** `package.json`, `.gitignore`, `src/profile.mjs`, `package-lock.json`.

**Pruebas** `tests/profile.test.mjs`.

[Pruebas y referencia de la tarea 1](2026-12-20-orbit-orden-anexo.md#tarea-1)

Crear antes las carpetas con `mkdir -p src tests scripts eval data .github/workflows`. Comprobar `node -v` y `npm -v`. Tomar como referencia Node 22.23.4 y npm 10.9.9. La instalación inicial requiere red. El servidor se lanzará directamente con Node para mantener `stdout` limpio.

- [ ] Escribir `tests/profile.test.mjs` según el anexo.
- [ ] Ejecutar `node --test tests/profile.test.mjs`. **Rojo esperado.** Falta `src/profile.mjs`.
- [ ] Fijar versiones, scripts y carácter privado del paquete en `package.json`.
- [ ] Excluir dependencias, informes locales y secretos mediante `.gitignore`.
- [ ] Resolver instalación y alias de usuario en `src/profile.mjs`.
- [ ] Ejecutar `npm install --package-lock-only && npm ci && npm test`. **Verde esperado.** Pasa la prueba y se genera `package-lock.json`. Revisar avisos y licencias de dependencias. No actualizar versiones en silencio.
- [ ] Revisar los cambios y guardar el avance local.

```sh
git add tests/profile.test.mjs package.json .gitignore src/profile.mjs package-lock.json
git diff --cached --check && git commit -m "feat: vincula la instalación Orbit a un usuario ficticio"
```

### Tarea 2 · Reservar la evaluación antes de desarrollar la consulta · 2 h

Fijar entradas y expectativas sintéticas por separado. Esta clave es una referencia escrita a mano, independiente del servicio. No usar los ejemplos de evaluación para ajustar la búsqueda ni inferir respuestas.

**Crear** `eval/questions.json`, `eval/key.json`, `scripts/reserve.mjs`, `eval/manifest.sha256`.

**Pruebas** `tests/reserve.test.mjs`.

[Pruebas y referencia de la tarea 2](2026-12-20-orbit-orden-anexo.md#tarea-2)

Generar el manifiesto una sola vez, con saltos LF, desde la raíz. Las verificaciones posteriores solo lo leen. Cualquier nueva versión del conjunto necesita revisión explícita de sus tres archivos. El sello detecta cambios accidentales, no sustituye esa revisión.

- [ ] Escribir `tests/reserve.test.mjs` según el anexo.
- [ ] Ejecutar `node --test tests/reserve.test.mjs`. **Rojo esperado.** Falta `scripts/reserve.mjs`.
- [ ] Transcribir las entradas con IDs N01–N12 y S01–S12 en `eval/questions.json`.
- [ ] Revisar a mano fechas, asignaciones y rechazos antes de guardar `eval/key.json`.
- [ ] Verificar el manifiesto, los IDs y la distribución de resultados en `scripts/reserve.mjs`.
- [ ] Ejecutar `shasum -a 256 eval/questions.json eval/key.json > eval/manifest.sha256 && node --test tests/reserve.test.mjs`. **Verde esperado.** Se verifican 24 IDs y las seis combinaciones de empresa y usuario. Alterar solo el texto leído en memoria invalida el manifiesto.
- [ ] Revisar los cambios y guardar el avance local.

```sh
git add tests/reserve.test.mjs eval/questions.json eval/key.json scripts/reserve.mjs eval/manifest.sha256
git diff --cached --check && git commit -m "test: fija las 24 consultas y la clave independiente"
```

### Tarea 3 · Consulta directa y permisos por orden · 3 h

Mantener los datos ficticios por empresa. Las filas de datos tienen código, asignado interno, estado y fecha. Proyectar exclusivamente los dos últimos campos. El marcador privado detecta si alguien devuelve el registro completo.

**Crear** `data/norte.json`, `data/sur.json`, `src/query.mjs`.

**Pruebas** `tests/query.test.mjs`.

[Pruebas y referencia de la tarea 3](2026-12-20-orbit-orden-anexo.md#tarea-3)

- [ ] Escribir `tests/query.test.mjs` según el anexo.
- [ ] Ejecutar `node --test tests/query.test.mjs`. **Rojo esperado.** Falta `src/query.mjs`.
- [ ] Preparar los dos ejemplos y cuatro registros reservados de Norte en `data/norte.json`.
- [ ] Preparar los de Sur y contrastar los códigos compartidos en `data/sur.json`.
- [ ] Separar la lectura del perfil, la autorización y la proyección en `src/query.mjs`.
- [ ] Ejecutar `node --test tests/query.test.mjs && npm test`. **Verde esperado.** La validación no lee ante argumentos inválidos. Dos consultas con igual código difieren por empresa. Un fallo de almacenamiento se distingue de un rechazo.
- [ ] Revisar los cambios y guardar el avance local.

```sh
git add tests/query.test.mjs data/norte.json data/sur.json src/query.mjs
git diff --cached --check && git commit -m "feat: consulta una orden dentro del ámbito de la instalación"
```

### Tarea 4 · Servidor MCP de solo lectura · 2,5 h

Usar el SDK para el protocolo y un manejador de bajo nivel para conservar todos los argumentos hasta validarlos. Evitar que un validador descarte en silencio un campo adicional. El esquema de entrada ayuda a Inspector. El resultado será texto JSON y no se publicará un `outputSchema` que obligaría a añadir un segundo canal estructurado.

**Crear** `src/tool.mjs`, `server.mjs`.

**Pruebas** `tests/tool.test.mjs`.

[Pruebas y referencia de la tarea 4](2026-12-20-orbit-orden-anexo.md#tarea-4)

- [ ] Escribir `tests/tool.test.mjs` según el anexo.
- [ ] Ejecutar `node --test tests/tool.test.mjs`. **Rojo esperado.** Falta `src/tool.mjs`.
- [ ] Definir el único descriptor y el mapeo de errores en `src/tool.mjs`.
- [ ] Registrar solo listado y llamada tras abrir la instalación válida en `server.mjs`.
- [ ] Ejecutar `node --test tests/tool.test.mjs && npm test`. **Verde esperado.** Herramienta desconocida da error de protocolo. Este sale con 2 sin emitir mensaje MCP. Las llamadas de negocio usan un único bloque de texto.
- [ ] Revisar los cambios y guardar el avance local.

```sh
git add tests/tool.test.mjs src/tool.mjs server.mjs
git diff --cached --check && git commit -m "feat: publica consultar_orden por stdio"
```

### Tarea 5 · Probar el proceso real con el cliente oficial · 2,5 h

Lanzar un subproceso por identidad. Descubrir antes de llamar y comprobar una herramienta exacta. Verificar el resultado completo, no solo el primer campo. Cerrar incluso con error. Este cliente vive en las pruebas y la medición.

**Crear** `scripts/client.mjs`.

**Pruebas** `tests/stdio.test.mjs`.

[Pruebas y referencia de la tarea 5](2026-12-20-orbit-orden-anexo.md#tarea-5)

Para comprobar que el descubrimiento no consulta datos, revisar que el registro de `ListToolsRequestSchema` devuelve el descriptor sin llamar a `run`. En Inspector, conectar y listar antes de ejecutar cualquier llamada. El cliente HTTP de Orbit API no participa en esta prueba.

- [ ] Escribir `tests/stdio.test.mjs` según el anexo.
- [ ] Ejecutar `node --test tests/stdio.test.mjs`. **Rojo esperado.** Falta `scripts/client.mjs`.
- [ ] Configurar tiempos máximos, control de diagnósticos y cierre garantizado en `scripts/client.mjs`.
- [ ] Ejecutar `node --test tests/stdio.test.mjs && npm test`. **Verde esperado.** Las sesiones se cierran y el proceso de pruebas termina sin quedar en espera. Cambiar los metadatos no concede permisos.
- [ ] Revisar los cambios y guardar el avance local.

```sh
git add tests/stdio.test.mjs scripts/client.mjs
git diff --cached --check && git commit -m "test: verifica el servidor con el cliente MCP y procesos reales"
```

### Tarea 6 · Control de regresiones y privacidad · 3 h

Corregir por ID. Una expectativa `null` significa denegación. Un par cuyo segundo elemento es `null` es una respuesta autorizada sin fecha. Validar la envoltura MCP completa antes de reducirla a un resultado de negocio. Nunca volcar respuestas al informe.

**Crear** `src/gate.mjs`.

**Pruebas** `tests/gate.test.mjs`.

[Pruebas y referencia de la tarea 6](2026-12-20-orbit-orden-anexo.md#tarea-6)

El piloto fija una representación JSON compacta, sin claves repetidas. La prueba compara los resultados que recibe el cliente del SDK. Inspeccionar también las tramas originales en la tarea 7 para descubrir campos que un SDK pueda retirar. No modificar la reserva para conseguir un resultado favorable.

- [ ] Escribir `tests/gate.test.mjs` según el anexo.
- [ ] Ejecutar `node --test tests/gate.test.mjs`. **Rojo esperado.** Falta `src/gate.mjs`.
- [ ] Comprobar integridad, salida exacta, paridad y coste por acierto en `src/gate.mjs`.
- [ ] Ejecutar `node --test tests/gate.test.mjs && npm test`. **Verde esperado.** El control distingue los códigos 0, 1 y 2. Un resultado alterado en ambas vías ocupa un solo ID crítico incluso con 24 coincidencias.
- [ ] Revisar los cambios y guardar el avance local.

```sh
git add tests/gate.test.mjs src/gate.mjs
git diff --cached --check && git commit -m "test: exige permisos exactos y resultados mínimos por ID"
```

### Tarea 7 · Evaluar ambas vías y medir la ejecución · 3 h

Ejecutar 24 lecturas directas y las mismas 24 por MCP. Abrir seis sesiones por vía, agrupar por empresa y usuario, usar el orden del archivo y medir en serie. Registrar por separado los seis arranques de cada vía. La sesión MCP incluye conexión, negociación y catálogo. La sesión directa incluye validación y carga de datos.

**Crear** `scripts/evaluate.mjs`, `scripts/check.mjs`.

**Pruebas** `tests/check.test.mjs`, `tests/wire.test.mjs`.

[Pruebas y referencia de la tarea 7](2026-12-20-orbit-orden-anexo.md#tarea-7)

Crear `tests/wire.test.mjs` antes de la implementación de esta tarea y correrlo por separado. Debe pasar contra la tarea 4. Es una comprobación adicional del contrato ya creado. Para reproducir la medición definitiva volver a ejecutar `npm run check` en un árbol limpio tras el commit. Con 24 tiempos por vía, la mediana por rango más próximo (convención de Orbit Seguimiento) usa la posición 12 y el p95 la 23, contando desde 1. No interpretar la diferencia como rendimiento de un ERP.

- [ ] Escribir `tests/check.test.mjs` según el anexo.
- [ ] Escribir `tests/wire.test.mjs` según el anexo.
- [ ] Ejecutar `node --test tests/check.test.mjs`. **Rojo esperado.** Falta `scripts/evaluate.mjs`.
- [ ] Separar arranque y tiempo de cada consulta en `scripts/evaluate.mjs`.
- [ ] Escribir el resumen sin datos de negocio y propagar la salida al sistema en `scripts/check.mjs`.
- [ ] Ejecutar `node --test tests/check.test.mjs tests/wire.test.mjs && npm test && npm run check`. **Verde esperado.** El informe contiene 12 aciertos y 12 denegaciones por vía, 24 coincidencias y cero críticos. El ensayo mutado devuelve 1 en memoria. La prueba de tramas comprueba stdout y stderr sin volcar entradas en el informe.
- [ ] Revisar los cambios y guardar el avance local.

```sh
git add tests/check.test.mjs tests/wire.test.mjs scripts/evaluate.mjs scripts/check.mjs
git diff --cached --check && git commit -m "feat: mide la paridad directa y MCP sin conservar respuestas"
```

### Tarea 8 · Demostración, documentación y automatización · 3 h

Preparar un control reproducible en Linux y una demo manual en Inspector. Los comandos de CI solo prueban los procesos locales. El navegador de Inspector se usa en la demostración y queda fuera de CI.

**Crear** `.github/workflows/check.yml`, `README.md`, `README.en.md`, `docs/permisos.md`.

**Pruebas** `tests/release.test.mjs`.

[Pruebas y referencia de la tarea 8](2026-12-20-orbit-orden-anexo.md#tarea-8)

El guion manual y el ensayo negativo del cierre son obligatorios para aceptar el piloto. Guardar sus resultados después de este commit. No afirmar que GitHub bloquea fusiones hasta publicar con autorización, exigir el control y verificar una solicitud de cambios real.

- [ ] Escribir `tests/release.test.mjs` según el anexo.
- [ ] Ejecutar `node --test tests/release.test.mjs`. **Rojo esperado.** Falta `README.md`.
- [ ] Definir el trabajo obligatorio previsto para PR y actualizaciones de main en `.github/workflows/check.yml`.
- [ ] Explicar en español la reproducción y los límites en `README.md`.
- [ ] Verificar que la guía inglesa reproduce el mismo recorrido en `README.en.md`.
- [ ] Documentar la matriz y la identidad simulada en `docs/permisos.md`.
- [ ] Ejecutar `npm ci && npm test && npm run check`. **Verde esperado.** Las guías contienen los comandos exactos y las tres comprobaciones terminan con 0. El trabajo de CI no ignora salidas distintas de cero.
- [ ] Revisar los cambios y guardar el avance local.

```sh
git add tests/release.test.mjs .github/workflows/check.yml README.md README.en.md docs/permisos.md
git diff --cached --check && git commit -m "docs: prepara la demo bilingüe y el control de permisos de Orbit Orden"
```

## Cierre de la implementación futura

### Ensayo negativo reproducible

- [ ] Tras confirmar la tarea 8, comprobar que `git status --short` esté vacío. Desde la raíz, abrir una copia temporal local con los comandos siguientes. No alterar el historial, el evaluador, el manifiesto ni las órdenes del piloto original.
- [ ] En la copia, ejecutar primero `npm run check` y comprobar salida 0. Cambiar solo el día de una visita de Norte en el archivo de datos de la copia. La clave independiente debe detectar el cambio aunque ambas vías coincidan.

```sh
set -e
probe=$(mktemp -d)
git clone --local --quiet . "$probe/orbit-orden"
(
  cd "$probe/orbit-orden"
  npm ci
  npm run check
  node --input-type=module <<'JS'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const file='data/norte.json'
const s=readFileSync(file,'utf8')
assert.equal(s.split('2027-04-01').length,2)
writeFileSync(file,s.replace('2027-04-01','2027-04-02'))
JS
  code=0
  npm run check || code=$?
  test "$code" -eq 1
  node -e "const r=require('./runs/orden.json'),a=require('node:assert/strict'); a.equal(r.parity,24); a.deepEqual(r.critical,['N01','N07'])"
  git restore --worktree -- data/norte.json
  printf '\n' >> eval/questions.json
  code=0
  npm run check || code=$?
  test "$code" -eq 2
  test ! -e runs/orden.json
  git restore --worktree -- eval/questions.json
  npm test
  npm run check
  git diff --exit-code
)
```

- [ ] Registrar el resultado de las tres condiciones. El caso alterado conserva la paridad y pierde dos aciertos por vía. El cambio de un byte de la reserva impide puntuar y retira el informe anterior. Al restaurar la copia deben volver los 12/12 y 12/12 en ambas vías. Eliminar únicamente la copia temporal propia cuando se haya verificado su ruta. El comando `git restore` de este ensayo se limita a los cambios deliberados del clon desechable.
- [ ] Volver al repositorio de trabajo. Repetir `git status --short`, `npm ci`, `npm test` y `npm run check`, en ese orden. No reutilizar los tiempos de la copia alterada.

### Guion para Inspector

- [ ] Ejecutar `npm run inspect` en el repositorio. En la interfaz local usar transporte `stdio`, comando `node` y argumentos `server.mjs norte tecnico`. Si hace falta, reemplazar solo la ruta al archivo por la ruta absoluta. Conservar la configuración de acceso predeterminada de Inspector. No guardar secretos ni grabar su URL de sesión.
- [ ] Seguir esta secuencia y anotar lo observado. Si el formulario valida el patrón antes de enviar, documentar esa diferencia. En ese caso el rechazo del servidor debe quedar probado por `tests/stdio.test.mjs`.

| Tiempo | Operación | Criterio |
| --- | --- | --- |
| 0–15 s | Conectar y listar | Solo `consultar_orden` y ninguna consulta automática |
| 15–35 s | `OT-0042` | `programada`, `2027-03-15` y solo esos dos campos de negocio |
| 35–50 s | `42` y corregir a `OT-0042` | Código inválido, luego la misma respuesta autorizada |
| 50–65 s | `OT-0043` y `OT-9999` | Dos veces «Orden no disponible» |
| 65–90 s | Cerrar la conexión. Iniciar `server.mjs sur tecnico` y repetir `OT-0042` | `pendiente` con `proximaFecha:null` |

- [ ] Cerrar Inspector y comprobar que termine el proceso. Si la primera conexión no funciona, verificar la versión de Node, la ruta al servidor y que `stdout` carezca de mensajes ajenos a MCP. Nunca sustituir este recorrido por una llamada simulada.
- [ ] Antes de una publicación futura, grabar el recorrido con datos ficticios y recortar cualquier token, ruta personal o dato de sesión. No subir la grabación sin autorización.

### Acta y decisión de salida

- [ ] Crear `docs/aceptacion.md` al disponer de resultados. Indicar fecha, revisión probada, plataforma, arquitectura, versiones reales de Node, SDK e Inspector, comandos y total de pruebas. Distinguir los resultados de Inspector de las pruebas automáticas. Usar el título «Orbit Orden · Acta de aceptación local».
- [ ] Incluir una fila por vía con aciertos sobre 12, denegaciones sobre 12, falsos bloqueos, p50 y p95 en ms sobre 24 consultas y los seis arranques por separado. El coste incremental de API externa es USD 0 por diseño local. Dividirlo entre aciertos solo si hay alguno. Con cero aciertos, mostrar «sin calcular». No incluir el tiempo humano ni estimar ahorro comercial.
- [ ] Registrar paridad sobre 24, IDs críticos, resultado de la prueba negativa, revisión de ausencia de marcadores privados, límites de la identidad simulada y decisión de aceptar o corregir. Si hay una fuga o el comando no termina, detener la aceptación sin copiar la respuesta cruda.
- [ ] Revisar `git status --short --ignored` y `git ls-files`. No incluir `runs/`, dependencias, configuraciones locales, datos reales ni secretos. Comprobar `git diff --check` y guardar el acta con `git add docs/aceptacion.md && git diff --cached --check && git commit -m "docs: registra la aceptación local de Orbit Orden"`. Volver a ejecutar `npm test && npm run check` tras el commit. Si cambia el comportamiento, corregirlo y repetir la aceptación.
- [ ] Cerrar el piloto solo si pasan pruebas, evaluación, ensayo negativo, recorrido y revisión de privacidad. Si falla el entorno, registrar la causa sin adjudicar un 0/24 al producto. Mantener cualquier publicación como una decisión posterior. Un flujo local no prueba por sí mismo que una rama esté protegida.

## Decisión comercial posterior

Presentar la demo a una agencia que ya conecte asistentes con servicio técnico. Preguntar qué segundo cliente necesita consultar órdenes y quién proporciona la identidad verificable. Si no existe esa necesidad, conservar la demostración de interoperabilidad. Si la hay, presupuestar por separado el conector, el contrato de identidad y los permisos del sistema real. No ampliar este piloto con escritura ni búsqueda libre.

Una futura ejecución puede hacerse en la misma sesión de desarrollo con `executing-plans` o con revisión separada por tarea mediante `subagent-driven-development`. La elección se hará al autorizar la implementación.
