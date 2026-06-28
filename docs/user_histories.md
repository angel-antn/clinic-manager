# Historias de Usuario — Sistema de Gestión de Historias Médicas

## Roles

| Rol | Descripción |
|---|---|
| **Administrador** | El médico principal. Acceso completo: gestiona usuarios, pacientes e historias médicas. |
| **Recepcionista** | Registra y busca pacientes. No puede crear ni modificar entradas clínicas. |

---

## Epic 1: Autenticación

### HU-01 — Iniciar sesión

**Como** usuario del sistema (administrador o recepcionista),  
**quiero** iniciar sesión con mi correo y contraseña,  
**para** acceder a las funciones que corresponden a mi rol.

**Criterios de aceptación:**
- El sistema muestra un formulario con campos de correo electrónico y contraseña.
- Si las credenciales son correctas, el usuario es redirigido a su pantalla principal.
- Si las credenciales son incorrectas, se muestra un mensaje de error sin indicar cuál campo falló.

---

### HU-02 — Cerrar sesión

**Como** usuario autenticado,  
**quiero** cerrar mi sesión,  
**para** proteger el acceso a la información clínica cuando termino de usar el sistema.

**Criterios de aceptación:**
- Existe una opción de cierre de sesión visible en la interfaz.
- Al cerrar sesión, el cliente descarta el token JWT y el usuario es redirigido al login (logout stateless, sin invalidación en servidor).
- Si el usuario intenta acceder a una ruta protegida sin un token válido, es redirigido al login.

---

### HU-03 — Cambiar / recuperar contraseña

**Como** usuario (autenticado o que olvidó su contraseña),  
**quiero** restablecer mi contraseña mediante un código enviado a mi correo,  
**para** mantener seguro mi acceso sin depender de recordar la contraseña anterior.

**Criterios de aceptación:**
- El usuario solicita un código de un solo uso (OTP) indicando su correo; el sistema lo envía por email.
- En la interfaz, el usuario ingresa el OTP junto con la nueva contraseña (no se pide la contraseña actual).
- La nueva contraseña debe tener al menos 8 caracteres.
- El OTP expira (10 minutos) y queda invalidado al usarse.
- El flujo está disponible tanto desde el perfil (usuario autenticado) como desde la pantalla de login ("olvidé mi contraseña").
- El sistema muestra confirmación al guardar exitosamente.

---

## Epic 2: Gestión de Usuarios

### HU-04 — Crear usuario

**Como** administrador,  
**quiero** crear nuevos usuarios del sistema y asignarles un rol,  
**para** que el personal de la clínica pueda acceder al sistema con los permisos adecuados.

**Criterios de aceptación:**
- El formulario solicita nombre completo, correo electrónico y rol (Administrador o Recepcionista).
- El sistema genera una contraseña temporal y la muestra una sola vez al momento de la creación.
- No es posible crear dos usuarios con el mismo correo electrónico.
- El usuario puede cambiar su contraseña temporal cuando lo desee mediante el flujo de OTP (HU-03); no se fuerza el cambio en el primer inicio de sesión.

---

### HU-05 — Listar y buscar usuarios

**Como** administrador,  
**quiero** ver la lista de usuarios registrados y buscar por nombre o correo,  
**para** tener visibilidad sobre quién tiene acceso al sistema.

**Criterios de aceptación:**
- La lista muestra nombre, correo, rol y estado (activo/inactivo) de cada usuario.
- Se puede filtrar la lista por nombre o correo en tiempo real.
- La lista está paginada si supera 20 registros.

---

### HU-06 — Editar usuario

**Como** administrador,  
**quiero** editar el nombre y el rol de un usuario existente,  
**para** corregir datos o ajustar permisos cuando cambian las responsabilidades del personal.

**Criterios de aceptación:**
- Se puede modificar el nombre completo y el rol del usuario.
- El correo electrónico no es editable (es el identificador único).
- El sistema registra quién y cuándo realizó la última modificación.

---

### HU-07 — Desactivar usuario

**Como** administrador,  
**quiero** desactivar la cuenta de un usuario,  
**para** revocar su acceso sin eliminar su historial de actividad.

**Criterios de aceptación:**
- Un usuario desactivado no puede iniciar sesión.
- Si el usuario tiene una sesión activa al momento de desactivarlo, esta queda invalidada inmediatamente.
- Un usuario desactivado puede ser reactivado posteriormente.
- No es posible desactivar la propia cuenta del administrador que está en sesión.

---

## Epic 3: Gestión de Pacientes

### HU-08 — Registrar paciente

**Como** recepcionista o administrador,  
**quiero** registrar un nuevo paciente con sus datos personales,  
**para** que pueda tener una historia médica asociada en el sistema.

**Criterios de aceptación:**
- El formulario solicita: nombre completo, fecha de nacimiento, sexo, número de identificación, teléfono de contacto y dirección (opcional).
- El número de identificación debe ser único en el sistema.
- El sistema calcula y muestra la edad del paciente automáticamente a partir de la fecha de nacimiento.
- Al guardar, se crea un expediente vacío listo para recibir entradas clínicas.

---

### HU-09 — Buscar paciente

**Como** recepcionista o administrador,  
**quiero** buscar un paciente por nombre o número de identificación,  
**para** acceder rápidamente a su expediente.

**Criterios de aceptación:**
- La búsqueda funciona con coincidencia parcial en nombre y exacta en número de identificación.
- Los resultados se muestran en tiempo real mientras se escribe.
- Si no se encuentran resultados, el sistema lo indica con un mensaje claro.
- Al seleccionar un resultado, se navega al perfil del paciente.

---

### HU-10 — Ver perfil del paciente

**Como** recepcionista o administrador,  
**quiero** ver el perfil completo de un paciente,  
**para** conocer sus datos personales y acceder a su historia médica.

**Criterios de aceptación:**
- El perfil muestra todos los datos personales del paciente y su edad calculada.
- Desde el perfil se puede acceder al listado completo de entradas de la historia médica.
- Desde el perfil se puede navegar a las estadísticas de visitas del paciente.

---

### HU-11 — Editar datos del paciente

**Como** recepcionista o administrador,  
**quiero** editar los datos personales de un paciente,  
**para** mantener la información actualizada.

**Criterios de aceptación:**
- Se pueden editar todos los campos excepto el número de identificación.
- El sistema muestra la fecha de la última modificación en el perfil.

---

## Epic 4: Historias Médicas

### HU-12 — Crear entrada en la historia médica

**Como** administrador,  
**quiero** registrar una nueva entrada en la historia médica de un paciente,  
**para** documentar la consulta, diagnóstico y tratamiento indicado.

**Criterios de aceptación:**
- La entrada incluye: fecha de la consulta, motivo de consulta, diagnóstico (usando código CIE-10 o texto libre), tratamiento indicado y observaciones adicionales (opcional).
- La fecha de consulta es obligatoria y por defecto toma la fecha actual.
- La entrada queda asociada al paciente y al usuario que la creó.
- Un `admin` puede editar o eliminar una entrada existente; la eliminación es permanente (ver RF-20 y RF-21).

---

### HU-13 — Ver historia médica de un paciente

**Como** administrador o recepcionista,  
**quiero** ver el listado cronológico de todas las entradas de la historia médica de un paciente,  
**para** conocer el historial clínico completo.

**Criterios de aceptación:**
- Las entradas se muestran en orden cronológico descendente (más reciente primero).
- Cada entrada muestra: fecha, motivo de consulta, diagnóstico y médico que la registró.
- El detalle completo de una entrada se puede expandir o ver en pantalla separada.
- La recepcionista puede ver las entradas pero no puede crear ni editar ninguna.

---

### HU-14 — Buscar entradas en la historia médica

**Como** administrador,  
**quiero** filtrar las entradas de la historia médica de un paciente por rango de fechas o diagnóstico,  
**para** encontrar consultas específicas sin revisar todo el historial.

**Criterios de aceptación:**
- Se puede filtrar por fecha de inicio, fecha de fin, o ambas.
- Se puede filtrar por texto en el campo diagnóstico (coincidencia parcial).
- Los filtros pueden combinarse.
- Si no hay entradas que coincidan con el filtro, se muestra un mensaje informativo.

---

## Epic 5: Estadísticas

### HU-15 — Ver estadísticas de visitas de un paciente

**Como** administrador,  
**quiero** ver un resumen de las visitas de un paciente específico,  
**para** evaluar la frecuencia con la que acude a la clínica.

**Criterios de aceptación:**
- Se muestra el número total de consultas del paciente.
- Se muestra la fecha de la primera y de la última consulta.
- Se muestra un gráfico o tabla con la distribución de visitas por mes en los últimos 12 meses.
- Se indica el promedio de visitas por mes.

---

### HU-16 — Ver estadísticas de enfermedades frecuentes

**Como** administrador,  
**quiero** ver un ranking de los diagnósticos más frecuentes registrados en la clínica,  
**para** identificar las enfermedades más comunes entre los pacientes.

**Criterios de aceptación:**
- El ranking muestra los 10 diagnósticos más frecuentes con su conteo de apariciones.
- Se puede filtrar por rango de fechas para acotar el análisis a un período específico.
- Los datos incluyen el porcentaje que representa cada diagnóstico sobre el total de entradas en el período.

---

### HU-17 — Ver estadísticas globales de visitas

**Como** administrador,  
**quiero** ver el total de consultas atendidas agrupadas por período (día, semana, mes),  
**para** monitorear la actividad general de la clínica.

**Criterios de aceptación:**
- Se puede seleccionar la granularidad: diaria, semanal o mensual.
- Se muestra el período con mayor cantidad de consultas dentro del rango seleccionado.
- El rango de fechas por defecto es el mes actual; puede ajustarse libremente.
