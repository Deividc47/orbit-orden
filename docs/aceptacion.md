# Orbit Orden · Aceptación local y verificación en GitHub

20 de diciembre de 2026 · Revisión `1746bf6` · macOS arm64 · Node.js 22.23.4 · npm 10.9.9 · SDK MCP 1.32.1 · Inspector 2.20.0 · Zod 4.6.7

**Decisión de ingeniería.** Apto para una demostración local con órdenes ficticias. Los permisos se verificaron con identidades elegidas al arrancar el proceso. Cualquier operador del equipo puede reiniciar con otro usuario. Para conectar datos reales quedan pendientes la identidad verificable, el origen de las órdenes y la autorización del sistema de servicio.

[Guía local](../README.md) · [Permisos](permisos.md) · [Plan y ensayo negativo](superpowers/plans/2026-12-20-orbit-orden.md) · [Captura de Inspector](inspector.png)

## Verificación reproducible

Con el árbol de trabajo limpio se ejecutaron `npm ci`, `npm ls --depth=0`, `npm test`, `npm run demo`, `npm run check` y `shasum -a 256 -c eval/manifest.sha256`. Pasaron las **21 pruebas**, sin omisiones. Ambos archivos de evaluación conservaron sus huellas. Un segundo clon local también pasó la instalación, las 21 pruebas y la evaluación.

| Método | Exactas | Denegaciones correctas | Falsos bloqueos | p50 en ms | p95 en ms | USD de API | USD por acierto |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Consulta directa | 12/12 | 12/12 | 0 | 0,002667 | 0,073458 | 0 | 0 |
| Cliente MCP por stdio | 12/12 | 12/12 | 0 | 0,597041 | 2,958042 | 0 | 0 |

**Paridad de 24/24 y cero casos críticos.** El control devolvió 0. Cada una de las [24 solicitudes](../eval/questions.json) se ejecutó una vez por vía, para un total de 48 lecturas. Ambas vías se cotejaron por ID con la [clave manual](../eval/key.json). Las órdenes de la demo quedan fuera del lote.

| Arranque en ms | Norte coordinación | Norte técnico | Norte ventas | Sur coordinación | Sur técnico | Sur ventas |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Directa | 0,263 | 0,288 | 0,086 | 0,057 | 0,053 | 0,037 |
| MCP | 132,545 | 123,749 | 115,673 | 118,198 | 117,394 | 115,989 |

Los tiempos de consulta corresponden a las posiciones 12 y 23 de las 24 duraciones ordenadas por vía. El arranque de MCP incluye lanzar el proceso, negociar y listar herramientas. Se midió por separado. Son observaciones de una sola corrida local. La medición excluye equipo, tiempo humano y cualquier sistema externo. No intervienen un modelo, un ERP ni un proveedor de IA. No se extrapola rendimiento de producción o ahorro comercial.

## Pruebas de fallo en una copia desechable

| Condición | Observación |
| --- | --- |
| Copia limpia | Salida 0 con 24/24 coincidencias |
| Cambiar en los datos de Norte el 1 de abril por el 2 de abril de 2027 | Salida 1. Fallaron `N01` y `N07`. Ambas vías coincidieron en el error, conservaron 24/24 de paridad y bajaron a 10/12 aciertos |
| Restaurar la fecha y añadir un salto de línea a las preguntas | Salida 2 por integridad. Se retiró el informe anterior y no se generó otro |
| Restaurar la muestra | Volvieron 12/12 respuestas exactas y 12/12 denegaciones por vía. Sin cambios en el clon |

Se retiró la copia temporal. El control está configurado en el [flujo de CI](../.github/workflows/check.yml).

## Protección de main verificada en GitHub

El control **Orbit Orden / Permisos** es obligatorio en `main`. GitHub exige una solicitud de cambios actualizada con la rama base y el resultado de GitHub Actions. La regla también se aplica a administradores. No exige una segunda persona para aprobar. Los envíos forzados y la eliminación de la rama están deshabilitados.

| Evidencia | Resultado |
| --- | --- |
| [Referencia publicada · 5547951](https://github.com/Deividc47/orbit-orden/actions/runs/50692436756) | 21 pruebas aprobadas, 12/12 aciertos y 12/12 denegaciones en cada vía, paridad de 24/24 y demo de Inspector CLI correcta |
| [Cambio controlado · 255f1f4](https://github.com/Deividc47/orbit-orden/pull/1/files) | Solo cambió el técnico asignado a `OT-0112` en los datos sintéticos de Norte. La clave, las pruebas y el flujo se conservaron intactos |
| [Evaluación fallida](https://github.com/Deividc47/orbit-orden/actions/runs/50692481194/job/156422678103) | Ambas vías conservaron 12/12 consultas correctas y 24/24 de paridad. Las denegaciones bajaron a 11/12 por vía. El caso `N10` generó la salida 1 |
| [Solicitud #1](https://github.com/Deividc47/orbit-orden/pull/1) | Antes del cierre, GitHub informó `isDraft=false`, `mergeable=MERGEABLE`, `mergeStateStatus=BLOCKED` y `FAILURE` en el control obligatorio. Se cerró sin fusionarla y se eliminó su rama temporal |

## Recorrido de Inspector

Se ejecutó `npm run inspect` en localhost con la autenticación de Inspector activa y almacenamiento de secretos en memoria. Se usó Playwright con Chromium para operar la interfaz de Inspector. Norte y Sur se dieron de alta por separado con transporte stdio y el usuario `tecnico`. Se negoció MCP 2025-11-25. El catálogo mostró una sola herramienta de lectura. Al conectar se observaron inicialización y listado antes de la primera ejecución explícita.

| Paso | Respuesta observada |
| --- | --- |
| Norte, `OT-0042` | `programada`, `2027-03-15` |
| Norte, `42` | «Código inválido. Usa OT-0000» recibido del servidor |
| Corregir a `OT-0042` | Se recuperó la misma respuesta autorizada |
| Norte, `OT-0043` ajena y `OT-9999` inexistente | «Orden no disponible» en ambas |
| Desconectar Norte, conectar Sur y repetir `OT-0042` | `pendiente` y fecha nula |

Se desconectaron ambos perfiles y se cerraron la interfaz y el proceso de Inspector. El comando `npm run demo` también reprodujo la consulta autorizada desde Inspector CLI.

## Controles añadidos durante la revisión

- La validación conserva las propiedades originales de los argumentos hasta comprobar que solo se recibe `codigo`. Un campo que el SDK podría retirar también se rechaza.
- Se inspeccionan las tramas de los 24 casos antes de la normalización del cliente. Una prueba añade un campo privado ficticio al bloque de texto y exige que el control falle sin reproducirlo en el informe.
- La evaluación se ejecuta en un hilo separado. Las salidas inesperadas se detectan sin imprimirlas. Una prueba con un marcador sintético confirma el bloqueo. Un fallo de inicio del módulo desactivado se clasifica como ejecución incompleta.
- En `runs/orden.json` se conservan métricas e IDs críticos, sin datos de la orden. Las dependencias, los informes locales y las configuraciones privadas se excluyen de Git. Las guías y la captura solo presentan ejemplos sintéticos.
