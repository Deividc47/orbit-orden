# Orbit Orden · Diseño del piloto 07

20 de diciembre de 2026 · Integraciones de servicio técnico en República Dominicana

## Decisión que queremos tomar

Una agencia que integra asistentes con sistemas de climatización quiere contestar «¿Cuándo vuelven por la orden OT-0042?» sin exponer la ficha del cliente. **Orbit Orden** publica una herramienta de lectura, `consultar_orden`. Recibe un código exacto y devuelve el estado y la próxima fecha de servicio. Un técnico solo ve sus asignaciones. Un coordinador ve las de su empresa.

Corresponde al piloto 07 del informe del portafolio, idea 10. El beneficio que se va a probar es la interoperabilidad con permisos. La referencia será llamar directamente al mismo servicio de Orbit en memoria. Se estima un esfuerzo de 18–24 horas. Si una agencia no necesita un segundo cliente compatible, mantener la demostración para el portafolio. Una integración comercial requerirá acordar identidad y sistema de origen con el comprador.

## Demostración en 90 segundos

Con [MCP Inspector](https://github.com/modelcontextprotocol/inspector) se lanza `node server.mjs norte tecnico` por `stdio` desde el repositorio. No se necesitan claves de proveedores ni un modelo.

| Momento | Acción | Resultado esperado |
| --- | --- | --- |
| 0–15 s | Conectar y listar las herramientas | Solo `consultar_orden`. Descubrirla no consulta una orden |
| 15–35 s | Enviar `{"codigo":"OT-0042"}` | `{"estado":"programada","proximaFecha":"2027-03-15"}` |
| 35–50 s | Enviar `{"codigo":"42"}` y corregir el formato | Se pide un código del tipo OT-0000. Sin búsqueda aproximada |
| 50–65 s | Consultar `OT-0043`, asignada a otra persona, y después `OT-9999`, inexistente | La misma respuesta «Orden no disponible» |
| 65–90 s | Cerrar ese proceso y conectar como técnico de Sur. Repetir `OT-0042` | `{"estado":"pendiente","proximaFecha":null}`. La fecha sigue sin asignar |

La frase comercial sirve para explicar el caso. El asistente o el operador proporciona el argumento estructurado. No hay clasificación de lenguaje natural, chatbot ni interfaz web propia.

## Contrato modular

Repositorio independiente `orbit-orden`, identificador `orden` y marca Orbit + sustantivo singular. Se conserva [el perfil de instalación v1](https://github.com/Deividc47/orbit-garantia/blob/main/docs/transicion-orbit.md) con `schema`, `company` y `modules`. El servidor valida un perfil cerrado por proceso antes de cargar órdenes. No se modifican las listas de los demás repositorios.

| Instalación | Módulos del ejemplo | Efecto |
| --- | --- | --- |
| Norte | `orden` | Funciona de forma independiente |
| Sur | `repuesto`, `garantia`, `seguimiento`, `orden` | Consulta solo las órdenes de Sur. No abre los datos de los otros módulos |
| Este | `pliego` | Finaliza con código 2 antes de abrir datos o anunciar herramientas |

El operador de la demo elige al iniciar uno de tres usuarios ficticios por empresa. El servidor resuelve internamente el identificador y el rol. Coordinación puede consultar cualquier orden local, el técnico solo las suyas y ventas ninguna. Se rechazan perfiles, módulos o usuarios desconocidos. Un usuario del equipo con acceso al comando puede reiniciar con otra identidad. Esta simulación verifica la autorización de cada llamada y deja la autenticación real fuera del piloto.

## Contrato de la consulta

1. El [SDK oficial de MCP](https://github.com/modelcontextprotocol/typescript-sdk/tree/v1.x) negocia la sesión y gestiona el [transporte stdio](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports). El servidor reserva la salida estándar para MCP. No escucha en ningún puerto.
2. Solo se admite un objeto con la propiedad `codigo`, una cadena con `OT-` y cuatro dígitos ASCII. Datos de identidad, rol, empresa, filtros, consultas libres y propiedades adicionales invalidan la solicitud. Se valida antes de leer y no se acepta identidad desde metadatos.
3. El servicio selecciona datos de la instalación, comprueba empresa y asignación, y construye una respuesta nueva con los dos campos públicos. Una fecha civil usa `AAAA-MM-DD` o `null` si no hay próxima visita. Nunca se entrega la ficha original.
4. El resultado de éxito contiene un único bloque de texto con el JSON proyectado. Las [respuestas de error de la herramienta](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) llevan `isError: true` y un mensaje fijo. Distinguir «Código inválido. Usa OT-0000», «Orden no disponible» y «Consulta no disponible» ante una avería interna. Las solicitudes de herramientas inexistentes son errores del protocolo. Ninguna avería cuenta como denegación correcta.
5. Sin listados de órdenes ni clientes, escritura, trazas con entradas crudas, datos personales, llamadas a otros módulos, servidores HTTP, ERP ni credenciales. Datos sintéticos en memoria con marcadores privados para detectar filtraciones en la respuesta, diagnósticos e informe.

## Reutilización comprobada

| Proyecto y revisión local | Aplicación al piloto |
| --- | --- |
| Orbit API · `67e92c1` · `src/mcp.mjs` y `tests/mcp.test.mjs` | Separar descubrimiento y llamada explícita. Su cliente usa Streamable HTTP. Para stdio se usan Inspector y el cliente oficial de pruebas |
| Orbit Garantía · `d6f9af6` y Orbit Seguimiento · `da1460b` · `src/profile.mjs` | Lista cerrada de módulos, proceso por empresa y referencias visibles repetidas con identidades internas distintas |
| Orbit Repuesto · `5bdba14` y Alcance Voz · `f3ede9d` | Exigir coincidencia exacta del identificador. Un dato ambiguo requiere corrección |
| Orbit Eval · `fbc97eb` · `src/compare.mjs` y Orbit Seguimiento · `src/gate.mjs`, `scripts/check.mjs` | Cotejo por ID, conjunto sintético separado, umbrales críticos, tiempos y códigos de salida |
| Orbit Pliego · `474d111` y Orbit Seguimiento | Reproducir una regresión controlada y dejar CI preparada para exigir el control cuando se publique |

Son adaptaciones locales, sin importar rutas de proyectos vecinos. Una cotización de Alcance AI y una orden de servicio tienen identificadores y ciclos de vida independientes.

## Cómo aprobar el piloto

Por empresa, cuatro órdenes reservadas. Dos códigos compartidos con valores diferentes y dos exclusivos. El técnico tiene asignadas dos de las cuatro. Se reservan códigos distintos de los de demostración y desarrollo.

| Por empresa | Permitidas | Denegadas |
| --- | ---: | ---: |
| Coordinación | 4 locales | 2 exclusivas de la otra empresa |
| Técnico | 2 asignadas | 2 locales ajenas |
| Ventas | 0 | 2 locales existentes |
| Total Norte + Sur | **12** | **12** |

Se ejecutarán los mismos 24 casos por llamada directa y por el cliente del SDK contra subprocesos reales. Comparar ambos por ID con una clave independiente, incluyendo fechas nulas. Exigir 12/12 respuestas exactas y 12/12 denegaciones por vía, paridad completa, cero campos adicionales y cero datos privados. Casos de formato, módulo desactivado, avería, código inexistente e intento de cambiar identidad van en pruebas aparte. Una respuesta incorrecta o una fuga bloquea la entrega con salida 1. Evidencia incompleta o ejecución fallida devuelve 2. Solo el cumplimiento total devuelve 0.

El informe local incluye revisión, entorno, conteos, falsos bloqueos, mediana y p95 de las consultas con sesiones abiertas, arranque por separado y coste de API externa total y por consulta permitida correcta. Medir cada vía por separado. Con cero aciertos, dejar el cociente sin calcular. Ni el tiempo humano ni el coste de equipo forman parte de la medición.

La entrega futura incluye guías ES/EN, matriz de permisos, prueba en Inspector, automatización local y flujo de GitHub Actions. En esta fase se guardan solo el diseño y el plan en Git local. No se implementa ni se publica.
