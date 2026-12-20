# Permisos de Orbit Orden

El operador abre un proceso por empresa y usuario. Solo Norte y Sur tienen el módulo activo. Este se detiene antes de cargar datos. Los perfiles de los otros productos Orbit no cambian.

| Alias | Orden local asignada | Otra orden local | Solo existe en otra empresa |
| --- | --- | --- | --- |
| coordinacion | Permite | Permite | Deniega |
| tecnico | Permite | Deniega | Deniega |
| ventas | Deniega | Deniega | Deniega |

El técnico de cada empresa es u2. Otra asignación usa u4, sin acceso de inicio. Los identificadores internos incluyen la empresa. El código visible se resuelve dentro de la empresa activa. La herramienta acepta únicamente codigo. Nunca devuelve la persona asignada, la empresa o las notas.

Una consulta permitida devuelve estado y proximaFecha. Una fecha nula indica que no hay visita programada. Se usa la misma denegación para una orden oculta o inexistente. La avería «Consulta no disponible» cuenta como fallo. Un operador con acceso al equipo puede cambiar de perfil reiniciando el programa.

El SDK gestiona MCP y el proceso local. Orbit aplica el permiso y proyecta los campos. La evaluación compara el servicio directo y el cliente del SDK con la clave reservada. El comando de evaluación devuelve 0 si cumple, 1 por regresión y 2 si falta evidencia. La medición de API externa excluye el coste de equipo y el tiempo del personal.
