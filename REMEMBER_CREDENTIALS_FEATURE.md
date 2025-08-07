
# Funcionalidad de Recordar Credenciales

## Descripción
Se ha agregado un checkbox "Recordar mis credenciales" a la página de login que permite a los usuarios guardar su email y contraseña mediante cookies para facilitar futuros inicios de sesión.

## Características Implementadas

### ✅ Checkbox de Recordar Credenciales
- **Ubicación**: Después del campo de contraseña en el formulario de login
- **Texto**: "Recordar mis credenciales"
- **Funcionalidad**: Marca/desmarca para activar/desactivar el guardado de credenciales

### ✅ Gestión de Cookies
- **Duración**: 30 días por defecto
- **Seguridad**: Cookies con configuración `SameSite=Strict` para mayor seguridad
- **Nombres de cookies**:
  - `remembered_email`: Almacena el email del usuario
  - `remembered_password`: Almacena la contraseña del usuario

### ✅ Funciones Implementadas

#### Funciones Utilitarias de Cookies:
```javascript
// Crear cookie con fecha de expiración
setCookie(name: string, value: string, days: number = 30)

// Obtener valor de cookie
getCookie(name: string): string | null

// Eliminar cookie
deleteCookie(name: string)
```

#### Estados del Componente:
- `rememberCredentials`: Controla el estado del checkbox
- `email` y `password`: Se cargan automáticamente desde las cookies si existen

### ✅ Flujo de Funcionamiento

#### Al Cargar la Página:
1. El componente verifica si existen cookies guardadas
2. Si encuentra credenciales guardadas:
   - Rellena automáticamente los campos email y contraseña
   - Marca el checkbox como activado
3. Si no encuentra credenciales guardadas, los campos permanecen vacíos

#### Al Marcar/Desmarcar el Checkbox:
- **Marcado**: Activa el guardado de credenciales al hacer login exitoso
- **Desmarcado**: Borra inmediatamente las credenciales guardadas (si existen)

#### Al Hacer Login Exitoso:
- **Si el checkbox está marcado**: Guarda el email y contraseña en cookies
- **Si el checkbox no está marcado**: Elimina las cookies existentes (si las hay)

## Archivos Modificados

### `/components/auth/login-form.tsx`
- Agregado import de `useEffect` y `Checkbox`
- Implementadas funciones utilitarias para cookies
- Agregado estado `rememberCredentials`
- Agregado `useEffect` para cargar credenciales al montar el componente
- Modificado `handleSubmit` para manejar el guardado/eliminación de credenciales
- Agregado checkbox en la interfaz de usuario

## Consideraciones de Seguridad

### ⚠️ Advertencia de Seguridad
- **Las contraseñas se almacenan en texto plano en las cookies**
- Esto es una práctica no recomendada para aplicaciones de producción
- Solo debe usarse en entornos donde el nivel de seguridad requerido lo permita

### 🛡️ Medidas de Seguridad Implementadas
- Cookies con configuración `SameSite=Strict`
- Cookies limitadas al mismo dominio (`path=/`)
- Expiración automática después de 30 días
- Eliminación inmediata al desmarcar el checkbox

### 🔒 Mejores Prácticas (Para Consideración Futura)
- Encriptar las credenciales antes de almacenar
- Usar tokens de refresh en lugar de contraseñas
- Implementar autenticación biométrica o MFA
- Considerar usar localStorage con encriptación

## Uso

1. **Para Recordar Credenciales**:
   - Ingresa tu email y contraseña
   - Marca el checkbox "Recordar mis credenciales"
   - Haz clic en "Iniciar Sesión"
   - Las credenciales se guardarán automáticamente

2. **Para Usar Credenciales Recordadas**:
   - Al visitar la página de login, los campos se rellenarán automáticamente
   - El checkbox aparecerá marcado
   - Solo haz clic en "Iniciar Sesión"

3. **Para Olvidar Credenciales**:
   - Desmarca el checkbox "Recordar mis credenciales"
   - Las credenciales se borrarán inmediatamente

## Estado
✅ **IMPLEMENTADO Y FUNCIONANDO** - La funcionalidad está completamente operativa y lista para usar.
