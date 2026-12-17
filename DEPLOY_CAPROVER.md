# Despliegue de Aulink en CapRover

Aulink funciona en un **único contenedor** sin base de datos externa ni servicios de terceros:
- **Base de datos embebida**: SQLite (`better-sqlite3` en modo WAL) en `/app/data/aulink.db`.
- **Archivos y evidencias**: almacenados en `/app/data/uploads`.
- **Inicio de sesión local**: usuarios y sesiones en SQLite con contraseñas cifradas con `scrypt`.

## 1. Crear la app en CapRover
1. En el panel de CapRover ve a **Apps → Create A New App** (por ejemplo `aulink`).
2. Activa **Has Persistent Data** (muy importante para no perder la base de datos SQLite ni los archivos al redesplegar).

## 2. Configurar volumen persistente
En la pestaña **App Configs → Persistent Directories**:
- **Path in App**: `/app/data`
- **Label**: `aulink-data`

## 3. Variables de entorno recomendadas
En **App Configs → Environmental Variables**:
- `ADMIN_EMAIL` — correo del profesor inicial (por defecto `profesor@aulink.local`)
- `ADMIN_PASSWORD` — contraseña del profesor inicial (por defecto `profesor123`)
- `STUDENT_EMAIL` — correo del alumno inicial (por defecto `alumno@aulink.local`)
- `STUDENT_PASSWORD` — contraseña del alumno inicial (por defecto `alumno123`)

Para activar el envío de correos (verificación de cambio de correo, recuperación de contraseña y avisos de seguridad) con **Zoho ZeptoMail SMTP**, solo necesitas añadir:
- `SMTP_PASS` — contraseña SMTP / Send Mail Token de tu Mail Agent en Zoho ZeptoMail

*(Opcionales si cambias de región o dominio: `SMTP_HOST` por defecto `smtp.zeptomail.com`, `SMTP_PORT` por defecto `465` con respaldo en `587`, `SMTP_USER` por defecto `emailapikey`, y `SMTP_FROM` por defecto `Aulink <admin@fourone.com.do>`.)*

Para activar las notificaciones por **WhatsApp (Zoho CPaaS)**:
- `ZOHO_WHATSAPP_API_KEY` — API Key del agente de WhatsApp en Zoho CPaaS (`Zoho-enczapikey ...`)
- `ZOHO_WHATSAPP_FROM` — número remitente de WhatsApp Business con código de país (ej. `18095551234`)

*(Opcionales: `WHATSAPP_TEMPLATE_OTP`, `WHATSAPP_TEMPLATE_GRADED`, `WHATSAPP_TEMPLATE_SUBMITTED`, `WHATSAPP_TEMPLATE_REMINDER`; por defecto usan los alias `aulink_otp`, `aulink_entrega_calificada`, `aulink_nueva_entrega` y `aulink_recordatorio`.)*

> Estas variables se leen al arrancar por primera vez cuando la tabla de usuarios está vacía. Después puedes crear, editar o cambiar contraseñas directamente desde **Cuentas** dentro de la app.

## 4. Puerto y HTTPS
- **Container HTTP Port**: `80` (valor por defecto de CapRover y de la app).
- En **HTTP Settings**, activa **Enable HTTPS** y **Force HTTPS**.

## 5. Desplegar
Puedes desplegar conectando este repositorio Git en **Deployment → Method 3 (GitHub/GitLab)** o ejecutando desde tu equipo:

```bash
caprover deploy
```

CapRover detectará automáticamente `captain-definition` y construirá el `Dockerfile` multi-stage.
