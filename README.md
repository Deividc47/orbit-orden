# Orbit Orden

[English](README.en.md) · [Permisos por rol](docs/permisos.md) · [Resultados locales](docs/aceptacion.md) · [Diseño del piloto](docs/superpowers/specs/2026-12-20-orbit-orden-design.md)

**¿Cuándo vuelven por la orden OT-0042?** En Norte, el técnico tiene una visita programada para el 15 de marzo. En Sur, el mismo código corresponde a una orden pendiente sin fecha. Orbit Orden consulta únicamente los datos de la empresa activa y devuelve dos campos, el estado y la próxima visita.

Módulo local de la suite Orbit para integraciones de servicio técnico. Un asistente compatible con MCP puede usar `consultar_orden` por `stdio`. Esta demo usa el cliente oficial MCP Inspector, datos ficticios y permisos simulados. Funciona sin claves de IA.

![Consulta real de OT-0042 en MCP Inspector con el técnico de Norte](docs/inspector.png)

## Primera consulta

Desde la raíz del repositorio, con Git, npm y Node.js 22.23.4, ejecuta estos comandos. La instalación inicial puede necesitar Internet.

```sh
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

## Qué se evalúa

```sh
npm test
npm run check
```

- La [consulta directa](src/query.mjs) y el [cliente MCP](scripts/client.mjs) resuelven los mismos [24 casos](eval/questions.json). Se exige **12/12** consultas exactas y **12/12** rechazos correctos por vía, **24/24** coincidencias y cero campos adicionales.
- El [evaluador](src/gate.mjs) compara cada vía con una clave independiente. Si ambas dan la misma fecha equivocada, la evaluación falla. Las pruebas también inspeccionan las respuestas originales del servidor antes de la validación del SDK.
- `runs/orden.json` registra aciertos, denegaciones, falsos bloqueos, tiempos y coste de API externa. La salida del comando es `0` al aprobar, `1` por regresión o fuga y `2` por ejecución incompleta. Un diagnóstico inesperado puede impedir que se genere el informe.

## Límites

El operador selecciona la empresa y el usuario al iniciar el proceso. Quien controle el equipo puede cambiar el perfil al reiniciarlo. La demo no autentica usuarios reales, consulta un ERP, lista clientes ni modifica órdenes. Los resultados miden la integración local con datos sintéticos. El uso con un modelo y la autenticación de producción quedan fuera del piloto.
