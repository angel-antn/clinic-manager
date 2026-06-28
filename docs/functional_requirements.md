# Requisitos Funcionales — Sistema de Gestión de Historias Médicas

## Convenciones

- **RF-XX** — identificador único del requisito.
- **Prioridad**: Alta / Media / Baja.
- **HU** — historias de usuario relacionadas (`docs/user_histories.md`).
- "El sistema debe" indica un requisito obligatorio.

---

## Módulo 1: Autenticación

### RF-01 — Inicio de sesión
**Prioridad:** Alta | **HU:** HU-01

El sistema debe permitir a cualquier usuario activo iniciar sesión mediante correo electrónico y contraseña, usando autenticación basada en JWT. Ante credenciales incorrectas, el mensaje de error no debe indicar cuál de los dos campos falló.

---

### RF-02 — Eliminado

> **Eliminado — fuera de alcance.** El bloqueo temporal por intentos fallidos se retira para mantener un login simple. El identificador RF-02 se conserva vacío para no renumerar el resto.

---

### RF-03 — Cierre de sesión
**Prioridad:** Alta | **HU:** HU-02

El sistema debe permitir al usuario cerrar su sesión en cualquier momento. El cierre de sesión es *stateless*: el cliente descarta el token JWT y es redirigido al login (no hay invalidación en servidor ni expiración forzada por inactividad). Cualquier intento de acceder a una ruta protegida sin un token válido debe redirigir al login.

---

### RF-04 — Cambio / recuperación de contraseña
**Prioridad:** Alta | **HU:** HU-03

El sistema debe permitir restablecer la contraseña mediante un código de un solo uso (OTP) enviado al correo del usuario. El flujo es: el usuario solicita un OTP indicando su correo → el sistema envía el OTP por email → en la interfaz el usuario ingresa el **OTP + la nueva contraseña**. La nueva contraseña debe tener al menos 8 caracteres. **No** se solicita la contraseña actual. El OTP es de un solo uso y expira (10 minutos); al usarse o expirar queda invalidado.

Este mismo flujo sirve para dos casos: un usuario **autenticado** que cambia su contraseña desde su perfil, y un usuario **no autenticado** que la recupera desde la pantalla de login ("olvidé mi contraseña"). Por seguridad, la respuesta a la solicitud de OTP es neutra y no revela si el correo existe.

---

### RF-05 — Control de acceso por rol
**Prioridad:** Alta | **HU:** HU-01 al HU-17

El sistema debe restringir el acceso a funciones y datos según el rol del usuario autenticado (`admin` o `receptionist`). Cualquier intento de acceder a una operación no permitida para el rol debe ser rechazado con un error de autorización.

---

## Módulo 2: Gestión de Usuarios

### RF-06 — Creación de usuarios
**Prioridad:** Alta | **HU:** HU-04

Solo un usuario con rol `admin` puede crear nuevos usuarios. El formulario de creación debe solicitar: nombre, apellido, correo electrónico y rol. El sistema genera una contraseña temporal y la muestra una única vez al momento de la creación.

---

### RF-07 — Unicidad e inmutabilidad del correo
**Prioridad:** Alta | **HU:** HU-04

No pueden existir dos usuarios con el mismo correo electrónico. El correo no puede ser editado una vez creado el usuario.

---

### RF-08 — Listado y búsqueda de usuarios
**Prioridad:** Media | **HU:** HU-05

El sistema debe mostrar la lista de todos los usuarios con su nombre, apellido, correo, rol y estado (activo/inactivo). La lista debe poder filtrarse por nombre o correo con coincidencia parcial. Si la lista supera 20 registros, debe paginarse.

---

### RF-09 — Edición de usuarios
**Prioridad:** Media | **HU:** HU-06

Un `admin` puede modificar el nombre, apellido y rol de cualquier usuario. El sistema debe registrar quién y cuándo realizó la última modificación (`updated_by_id`, `updated_at`).

---

### RF-10 — Desactivación de usuarios
**Prioridad:** Alta | **HU:** HU-07

Un `admin` puede desactivar la cuenta de otro usuario. Un usuario desactivado no puede iniciar sesión. El acceso de un usuario desactivado se revoca de inmediato: cada petición valida el estado `is_active` del usuario referenciado en el token, por lo que un token previo deja de ser válido sin necesidad de una blacklist. Un usuario desactivado puede ser reactivado. Un `admin` no puede desactivar su propia cuenta.

---

## Módulo 3: Gestión de Pacientes

### RF-11 — Registro de pacientes
**Prioridad:** Alta | **HU:** HU-08

Tanto `admin` como `receptionist` pueden registrar un nuevo paciente. Los campos obligatorios son: nombre, apellido, número de identificación, fecha de nacimiento, sexo y teléfono. La dirección es opcional.

---

### RF-12 — Unicidad e inmutabilidad del número de identificación
**Prioridad:** Alta | **HU:** HU-08

No pueden existir dos pacientes con el mismo número de identificación. El número de identificación no puede ser editado una vez registrado el paciente.

---

### RF-13 — Cálculo de edad
**Prioridad:** Media | **HU:** HU-08, HU-10

El sistema debe calcular y mostrar la edad del paciente en tiempo de consulta a partir de su fecha de nacimiento. No se almacena la edad como campo.

---

### RF-14 — Búsqueda de pacientes
**Prioridad:** Alta | **HU:** HU-09

El sistema debe permitir buscar pacientes por nombre o apellido (coincidencia parcial) o por número de identificación (coincidencia exacta). Los resultados deben actualizarse mientras el usuario escribe. Al seleccionar un resultado, se navega al perfil del paciente.

---

### RF-15 — Perfil del paciente
**Prioridad:** Alta | **HU:** HU-10

El sistema debe mostrar todos los datos personales del paciente (incluyendo edad calculada), el acceso a su historia médica completa y la navegación a sus estadísticas de visitas.

---

### RF-16 — Edición de datos del paciente
**Prioridad:** Media | **HU:** HU-11

Tanto `admin` como `receptionist` pueden editar los datos de un paciente, excepto el número de identificación. El sistema debe registrar la fecha de la última modificación.

---

## Módulo 4: Historias Médicas

### RF-17 — Creación de entradas clínicas
**Prioridad:** Alta | **HU:** HU-12

Solo un `admin` puede crear entradas en la historia médica de un paciente. Los campos obligatorios son: fecha de consulta (por defecto la fecha actual), motivo de consulta, diagnóstico y tratamiento. Los campos opcionales son: código ICD-10 y observaciones.

---

### RF-18 — Visualización de la historia médica
**Prioridad:** Alta | **HU:** HU-13

Tanto `admin` como `receptionist` pueden ver el listado de entradas clínicas de un paciente. Las entradas se presentan en orden cronológico descendente (más reciente primero) mostrando: fecha, motivo, diagnóstico y quién la registró. El detalle completo de cada entrada debe ser accesible.

---

### RF-19 — Filtrado de entradas clínicas
**Prioridad:** Media | **HU:** HU-14

Un `admin` puede filtrar las entradas de la historia médica de un paciente por rango de fechas (inicio, fin o ambos) y por texto en el campo diagnóstico (coincidencia parcial). Los filtros son combinables.

---

### RF-20 — Edición de entradas clínicas
**Prioridad:** Media | **HU:** HU-12

Un `admin` puede editar cualquier campo de una entrada clínica existente. El sistema debe registrar quién y cuándo fue la última modificación.

---

### RF-21 — Eliminación de entradas clínicas
**Prioridad:** Baja | **HU:** HU-12

Un `admin` puede eliminar una entrada clínica. La eliminación es permanente.

---

## Módulo 5: Estadísticas

### RF-22 — Acceso restringido a estadísticas
**Prioridad:** Alta | **HU:** HU-15, HU-16, HU-17

Solo usuarios con rol `admin` pueden acceder a las secciones de estadísticas.

---

### RF-23 — Estadísticas de visitas por paciente
**Prioridad:** Alta | **HU:** HU-15

El sistema debe mostrar, para un paciente dado:
- Número total de consultas.
- Fecha de la primera y de la última consulta.
- Distribución de visitas por mes en los últimos 12 meses.
- Promedio de visitas por mes.

---

### RF-24 — Ranking de diagnósticos frecuentes
**Prioridad:** Alta | **HU:** HU-16

El sistema debe mostrar los 10 diagnósticos más frecuentes registrados en la clínica, indicando el conteo de apariciones y el porcentaje sobre el total de entradas en el período. Debe poder filtrarse por rango de fechas.

---

### RF-25 — Estadísticas globales de visitas
**Prioridad:** Media | **HU:** HU-17

El sistema debe mostrar el total de consultas atendidas agrupadas por período seleccionable (día, semana o mes). Debe indicar el período con mayor cantidad de consultas. El rango de fechas por defecto es el mes en curso y puede ajustarse libremente.
