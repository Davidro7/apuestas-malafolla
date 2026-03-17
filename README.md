# 🔥 APUESTAS MALAFOLLA — Guía de instalación

## Lo que necesitas (todo gratis, sin tarjeta)
- Cuenta en supabase.com
- Cuenta en vercel.com
- Cuenta en github.com

---

## PASO 1 — Crear la base de datos en Supabase

1. Ve a **supabase.com** → "Start your project" → regístrate con Google
2. Crea un nuevo proyecto:
   - Name: `apuestas-malafolla`
   - Database password: pon una que recuerdes (no la necesitarás luego)
   - Region: `West EU (Ireland)` — la más cercana a España
3. Espera 1-2 minutos a que se cree el proyecto
4. Ve al menú izquierdo → **SQL Editor**
5. Copia y pega TODO el contenido del archivo `SUPABASE_SQL.sql` que hay en esta carpeta
6. Pulsa **Run** (botón verde)
7. Verás "Success. No rows returned" — ¡perfecto!

### Copia tus claves de Supabase:
- Ve a **Project Settings** (icono engranaje) → **API**
- Copia el **Project URL** (algo como `https://xxxx.supabase.co`)
- Copia el **anon public key** (empieza por `eyJ...`)
- Guárdalas, las necesitarás en el Paso 3

---

## PASO 2 — Subir el código a GitHub

1. Ve a **github.com** → regístrate o inicia sesión
2. Pulsa el **+** arriba a la derecha → "New repository"
3. Nombre: `apuestas-malafolla`
4. Deja todo por defecto → "Create repository"
5. En la página del repo vacío, pulsa "uploading an existing file"
6. Arrastra **todos los archivos y carpetas** de esta carpeta al navegador
   (arrastra la carpeta `pages/`, `lib/`, `package.json`, etc.)
7. Pulsa "Commit changes"

---

## PASO 3 — Publicar en Vercel

1. Ve a **vercel.com** → "Start Deploying" → conéctate con tu cuenta de GitHub
2. Pulsa "Add New Project"
3. Selecciona el repositorio `apuestas-malafolla`
4. Antes de pulsar Deploy, busca la sección **"Environment Variables"** y añade estas 3:

   | Nombre | Valor |
   |--------|-------|
   | `NEXT_PUBLIC_SUPABASE_URL` | tu Project URL de Supabase |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | tu anon key de Supabase |
   | `ADMIN_PASSWORD` | `malafolla2024` (o la que quieras) |

5. Pulsa **Deploy**
6. Espera 1-2 minutos...
7. ¡Ya tienes tu URL pública! Algo como `apuestas-malafolla.vercel.app`

---

## CÓMO USARLO

### Ver las apuestas (cualquiera):
- Entra a tu URL de Vercel
- Se ven todas las apuestas, estadísticas y ROI en tiempo real
- No pueden tocar nada

### Añadir / actualizar apuestas (solo tú):
- Entra a tu URL
- Arriba a la derecha escribe tu contraseña admin (`malafolla2024` o la que pusiste)
- Pulsa 🔐 Entrar
- Ahora puedes añadir nuevas apuestas y cambiar estados

### Compartir en X:
- Fija el enlace de Vercel en tu perfil
- Ponlo en tu bio
- ¡Listo! Cualquiera que entre verá el registro en tiempo real

---

## ❗ IMPORTANTE — Nadie puede borrar apuestas
El sistema solo permite añadir apuestas y cambiar su estado (pendiente/ganada/perdida/nula).
**No existe ningún botón de borrar**, ni siquiera para el admin.
Esto garantiza transparencia total ante tu audiencia.

---

## ¿Problemas?
- Si algo falla en Vercel, revisa que las 3 variables de entorno estén bien escritas
- Si la tabla no se crea, asegúrate de copiar TODO el SQL incluyendo las policies
