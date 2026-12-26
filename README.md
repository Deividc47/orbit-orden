# Orbit Orden

## Piloto web 1.0

[Probar en español](https://orbit-orden-dc.vercel.app/?lang=es) · [English demo](https://orbit-orden-dc.vercel.app/?lang=en) · [Usar en el expediente de Orbi Suite](https://orbi-suite-dc.vercel.app/tools/orbit-orden/?lang=es)

Consulta OT-0042 en Norte y en Sur. Cambia al perfil de ventas para comprobar la restricción de la vista. Los registros de ejemplo son públicos y los roles se simulan en la web. Para comprobar permisos reales utiliza el servidor MCP local.

Usa datos ficticios. Cada dominio guarda sus propios resultados en el navegador. Para reunir los seis resúmenes y descargar el expediente JSON, abre la herramienta dentro de Orbi Suite.

Compila con Node.js 22.23.4, `npm ci` y `npm run build:web`. Publica únicamente `dist-web/`. Para comprobar las reglas, ejecuta `npm test`. La guía de abajo describe la instalación local completa.

![Piloto web de Orbit Orden](docs/web-1-es.png)

[![GitHub Actions](https://github.com/Deividc47/orbit-orden/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/Deividc47/orbit-orden/actions/workflows/check.yml) · [English](README.en.md) · [Demo](#primera-consulta) · [Permisos](docs/permisos.md) · [Resultados](docs/aceptacion.md)

**Servidor MCP de solo lectura para consultar órdenes de servicio técnico.** Expone una herramienta, `consultar_orden`, que devuelve el estado y la próxima visita. El servidor comprueba la empresa y los permisos del usuario en cada consulta.

**«¿Cuándo vuelven por la orden OT-0042?»** En Norte, el técnico tiene una visita programada para el 15 de marzo. En Sur, el mismo código corresponde a una orden pendiente sin fecha. Si el técnico pregunta por una orden ajena, recibe el mismo mensaje que si esa orden no existiera.

![Consulta real de OT-0042 en MCP Inspector con el técnico de Norte](docs/inspector.png)

## Resultados del piloto

| Prueba con datos ficticios | Servicio directo | Cliente MCP |
| --- | ---: | ---: |
| Estado y fecha exactos | 12/12 | 12/12 |
| Consultas denegadas correctamente | 12/12 | 12/12 |
| Consultas válidas bloqueadas por error | 0 | 0 |

Las dos vías coincidieron en **24/24 casos**. Cada respuesta también se cotejó con una [clave independiente](eval/key.json). Así se detecta una fecha equivocada incluso cuando las dos vías devuelven el mismo error.

### Un acceso indebido que ambas vías permitieron

En la [prueba controlada #1](https://github.com/Deividc47/orbit-orden/pull/1) simulamos una asignación incorrecta que dio al técnico de Norte acceso a la orden ficticia `OT-0112`. Las dos vías coincidieron en los 24 casos, pero solo denegaron 11 de las 12 consultas que debían rechazar. El [control obligatorio de GitHub Actions](https://github.com/Deividc47/orbit-orden/actions/runs/50692481194/job/156422678103) identificó el caso `N10` y GitHub bloqueó la fusión. Cerramos la propuesta sin afectar a [la versión aprobada](https://github.com/Deividc47/orbit-orden/actions/runs/50692436756).

## Primera consulta

Necesitas Git, npm y Node.js 22.23.4. La instalación inicial puede requerir conexión. La demo usa MCP Inspector y funciona sin claves de IA.

```sh
git clone https://github.com/Deividc47/orbit-orden.git
cd orbit-orden
npm ci
npm run demo
```

Inspector inicia `node server.mjs norte tecnico` y consulta `OT-0042`. La respuesta de MCP incluye `isError: false` y un bloque de texto cuyo contenido es el siguiente JSON.

```json
{"estado":"programada","proximaFecha":"2027-03-15"}
```

## Recorrido en el navegador

1. Ejecuta `npm run inspect`. En la página local elige **Add Servers → Add manually**. Usa el identificador `orbit-norte`, transporte **stdio** y comando `node`.
2. En **Arguments** escribe los tres argumentos, **uno por línea**, y pulsa **Add**. Si Inspector se ejecuta desde otra carpeta, usa la ruta absoluta a `server.mjs`.

   ```text
   server.mjs
   norte
   tecnico
   ```

3. Conecta el servidor con el interruptor. En **Tools** abre `consultar_orden`, escribe un código en `codigo` y pulsa **Execute Tool**.
4. Desconecta Norte. Repite con `orbit-sur` y sustituye `norte` por `sur` en la segunda línea. Al terminar, desconecta Sur y detén Inspector con Ctrl+C.

| Sesión | Entrada | Resultado esperado |
| --- | --- | --- |
| Norte | `OT-0042` | Programada para el 15 de marzo de 2027 |
| Norte | `42` | Código inválido. Usa OT-0000 |
| Norte | `OT-0043` y `OT-9999` | Orden no disponible en ambos casos |
| Sur | `OT-0042` | Pendiente, con `proximaFecha` en `null` |

El proceso de Orbit solo habla MCP por entrada y salida estándar. La interfaz web pertenece a Inspector. Para conectar otro cliente local usa el mismo comando y los mismos tres argumentos, sin envolver el servidor en `npm start`.

## Cómo se aplican los permisos

1. **Instalación.** El [perfil](src/profile.mjs) fija empresa y usuario al arrancar. Norte usa Orbit Orden por separado. Sur combina varios módulos de Orbit. Este tiene el módulo desactivado y termina antes de cargar órdenes.
2. **Autorización.** El [servicio](src/query.mjs) acepta únicamente `codigo`. Coordinación puede consultar todas las órdenes locales, el técnico solo las suyas y ventas ninguna. El cliente no puede concederse permisos pasando otro rol.
3. **Respuesta.** El [servidor MCP](server.mjs) utiliza el SDK oficial para el protocolo. Orbit construye una respuesta nueva con dos campos. Las [pruebas de mensajes](tests/wire.test.mjs) inspeccionan lo que sale del servidor antes de que el cliente pueda descartar campos adicionales.

## Pruebas y control de regresiones

```sh
npm test
npm run check
```

- [GitHub Actions](.github/workflows/check.yml) ejecuta la evaluación y las pruebas para cada solicitud de cambios a `main` y cada actualización de la rama.
- La protección de `main` exige una solicitud de cambios actualizada con la rama base y el control **Orbit Orden / Permisos** aprobado, incluso para administradores.
- El [evaluador](src/gate.mjs) exige los 24 resultados correctos en cada vía, paridad total y cero campos adicionales. Los [casos de prueba](eval/questions.json) incluyen dos empresas, tres roles y códigos repetidos.
- `runs/orden.json` registra aciertos, denegaciones, falsos bloqueos, tiempos y coste de API externa. La salida del comando es `0` al aprobar, `1` por regresión o fuga y `2` por ejecución incompleta. Un diagnóstico inesperado puede impedir que se genere el informe.

## Límites

El operador elige la identidad simulada y puede cambiarla reiniciando el proceso. El piloto no incluye autenticación de producción, conexión a un ERP, listado de clientes ni escritura de órdenes. Los resultados miden la integración local con datos sintéticos. El rendimiento con un modelo de IA o con clientes reales queda por evaluar.

[Diseño del módulo](docs/superpowers/specs/2026-12-20-orbit-orden-design.md) · [Plan de implementación](docs/superpowers/plans/2026-12-20-orbit-orden.md)
