# Paso a Paso — TP Seguridad (Frontend de autenticación)

> Documento de estudio para exponer el trabajo. Explica **qué** se hizo, **dónde** y **por qué** cada decisión.
> TP de Seguridad — App NASA (React 19 + Vite).

## Índice de issues

- **Parte 1 — `AuthContext.jsx`** (contexto global de autenticación). Secciones 1 a 9.
- **Parte 2 — `authService.js`** (capa HTTP de autenticación).
- **Parte 3 — `Pages/Register/index.jsx`** (página de registro). Al final del documento.

---

# Parte 1 — `AuthContext` (Contexto global de autenticación)

## 1. El issue (qué pidió el PM)

Crear `src/context/AuthContext.jsx`: un **contexto global** con

- **Estado:** `user` (datos del usuario) y `token` (JWT).
- **Al montar:** leer el `token` de `localStorage`; si existe, llamar a `GET /auth/me` para recuperar el usuario.
- **Funciones:** `login(token, user)` guarda en estado y `localStorage`; `logout()` limpia todo.
- **Wiring:** envolver la app con `<AuthProvider>`.

Punto de partida: **no existía nada de autenticación** en el proyecto (se verificó con una búsqueda de `auth/token/login/context/Bearer` → 0 resultados). Este issue es el **cimiento** sobre el que después se montan login, rutas protegidas, etc.

---

## 2. ¿Qué es un "Context" en React y por qué se usa acá?

El **Context API** de React permite compartir estado entre muchos componentes **sin pasar props manualmente nivel por nivel** (evita el "prop drilling").

El patrón tiene 3 piezas:
1. **`createContext()`** → crea el "canal" de datos.
2. **`<AuthProvider>`** → componente que envuelve la app y **provee** el valor (estado + funciones).
3. **`useAuth()`** → hook para que cualquier componente **consuma** ese valor.

La autenticación es el caso de uso clásico de Context: el `user` y el `token` los necesitan el Header (mostrar nombre / botón logout), las páginas, las rutas protegidas, el servicio de API… todos desde lugares distintos del árbol.

---

## 3. Archivos tocados

| Acción | Archivo | Motivo |
|--------|---------|--------|
| **Creado** | `src/context/AuthContext.jsx` | El contexto de autenticación (lo que pide el issue). |
| **Modificado** | `src/main.jsx` | Envolver `<App/>` con `<AuthProvider>` (wiring). |
| **Creado** | `pasoAPaso.md` | Este documento. |

No se modificó ningún otro archivo del proyecto.

---

## 4. `src/context/AuthContext.jsx` explicado

### 4.1 Constantes

```js
const AuthContext = createContext(null);
const TOKEN_KEY = 'nasa_app_token';
const API_AUTH = 'https://app-nasa-express.vercel.app/api/auth';
```

- **`AuthContext`**: el canal del contexto. Empieza en `null` (valor por defecto si alguien lo consume sin Provider).
- **`TOKEN_KEY`**: la clave bajo la que se guarda el JWT en `localStorage`. Se eligió `nasa_app_token` para **seguir la convención** que ya usaba el proyecto en `utils/favoritesStorage.js` (`nasa_app_favorites`).
- **`API_AUTH`**: la base de los endpoints de auth. Se **dedujo** de `services/apodService.js`, que apunta a `.../api/apod`; por lo tanto auth vive en `.../api/auth`, y `GET /auth/me` es `.../api/auth/me`.

### 4.2 El estado del Provider

```js
const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
const [user, setUser] = useState(null);
const [loading, setLoading] = useState(() => !!localStorage.getItem(TOKEN_KEY));
```

- **`token`** se inicializa de forma **"lazy"** (con una función `() => ...`). Así `localStorage` se lee **una sola vez** al montar, no en cada render. Si no hay token, queda `null`.
- **`user`** arranca en `null`: su **fuente de verdad es el backend**, no `localStorage`. Se rellena recién cuando `GET /auth/me` responde.
- **`loading`** indica que la sesión todavía se está hidratando. Arranca en `true` **solo si hay token que validar**; si no hay token, no hay nada que cargar y arranca en `false`. Sirve para que más adelante una ruta protegida no redirija al login **antes** de saber si la sesión es válida (evita el "parpadeo").

### 4.3 Hidratación al montar (`useEffect`)

```js
useEffect(() => {
  const storedToken = localStorage.getItem(TOKEN_KEY);
  if (!storedToken) return;                  // sin token, nada que hacer

  fetch(`${API_AUTH}/me`, {
    headers: { Authorization: `Bearer ${storedToken}` },
  })
    .then((res) => {
      if (!res.ok) throw new Error('Token inválido o expirado');
      return res.json();
    })
    .then((data) => setUser(data))
    .catch(() => {                            // token vencido/manipulado
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
      setUser(null);
    })
    .finally(() => setLoading(false));
}, []);
```

- El array de dependencias **vacío `[]`** significa "ejecutar **una sola vez** al montar".
- Si hay token, se pide el usuario al backend mandando el header **`Authorization: Bearer <token>`** (forma estándar de autenticar un JWT).
- **`if (!res.ok) throw ...`**: `fetch` NO lanza error con respuestas 401/500; solo con fallos de red. Por eso revisamos `res.ok` a mano y forzamos el `catch`.
- **`catch` = punto de seguridad clave**: si el token es inválido o expiró, se **limpia todo** (`localStorage` + estado). Así nunca queda una sesión "a medias" con un token muerto.
- **`finally`**: pase lo que pase, marcamos `loading = false`.

> **Nota sobre `StrictMode`:** en desarrollo este efecto corre **dos veces** (React 19 lo hace a propósito para detectar bugs). En producción corre una sola vez. Por eso en la pestaña Network del navegador vas a ver dos llamadas a `/auth/me` en dev — es esperado, no es un bug.

### 4.4 `login` y `logout`

```js
const login = (newToken, newUser) => {
  localStorage.setItem(TOKEN_KEY, newToken);  // persiste el JWT
  setToken(newToken);
  setUser(newUser);
};

const logout = () => {
  localStorage.removeItem(TOKEN_KEY);          // borra el JWT
  setToken(null);
  setUser(null);
};
```

- **`login`** la llamará después la página de Login cuando el backend devuelva el token + datos del usuario.
- **`logout`** la llamará un botón "Cerrar sesión".
- Ambas mantienen **sincronizados** el estado de React y `localStorage`: si solo se actualizara el estado, al recargar la página se perdería la sesión.

### 4.5 El valor expuesto y el hook

```js
return (
  <AuthContext.Provider value={{ user, token, loading, login, logout }}>
    {children}
  </AuthContext.Provider>
);
// ...
export const useAuth = () => useContext(AuthContext);
```

Cualquier componente podrá hacer:

```js
const { user, token, loading, login, logout } = useAuth();
```

---

## 5. `src/main.jsx` — el wiring

**Antes:**
```jsx
<StrictMode>
  <App />
</StrictMode>
```

**Después:**
```jsx
<StrictMode>
  <AuthProvider>
    <App />
  </AuthProvider>
</StrictMode>
```

- Se envuelve **toda** la app con `<AuthProvider>` para que el contexto esté disponible en cualquier componente.
- Se colocó en `main.jsx` (y no dentro de `App.jsx`) porque este contexto **no usa hooks de React Router** (no navega). Si en el futuro `logout()` necesitara redirigir con `useNavigate`, habría que moverlo **dentro** del `<BrowserRouter>` de `App.jsx`.

---

## 6. Decisiones de diseño (para defender en la exposición)

1. **Persistir solo el `token`, no el `user`.** El issue dice que al montar se lee el token y el usuario se recupera de `/auth/me`. Entonces el backend es la **única fuente de verdad** del `user`. Ventaja extra de seguridad: menos datos sensibles en `localStorage`.
2. **Estado `loading`** (no lo pedía el issue explícitamente): necesario para no tomar decisiones de UI antes de saber si la sesión es válida. Es lo que va a usar la futura ruta protegida.
3. **Hook `useAuth()`**: simplifica el consumo y evita repetir `useContext(AuthContext)` en cada componente.
4. **Limpieza en el `catch`**: invalida automáticamente tokens vencidos/manipulados.

---

## 7. Seguridad (lo relevante para este TP)

- **El JWT se guarda en `localStorage`.** Es lo que pide el issue y es la práctica habitual para mandar el token en el header `Authorization: Bearer`. **Riesgo conocido:** `localStorage` es accesible por JavaScript, así que un ataque **XSS** podría leer y robar el token.
- **Mitigación ideal (a discutir en el TP):** usar una **cookie `httpOnly` + `Secure` + `SameSite`**, que el JavaScript del navegador **no puede leer**. A cambio, hay que manejar **CSRF**. Es el trade-off clásico `localStorage` (vulnerable a XSS) vs cookie httpOnly (vulnerable a CSRF si no se protege).
- **Defensa ya implementada:** ante un token inválido/expirado (`/auth/me` responde 401), la app **limpia la sesión sola**, sin dejar credenciales muertas dando vueltas.

---

## 8. Verificación (Definition of Done)

| Chequeo | Resultado |
|--------|-----------|
| `npx eslint src/context/AuthContext.jsx src/main.jsx` | ✅ Sin errores. |
| `npm run test:run` | ✅ 56 tests pasan (10 archivos). Nada existente se rompió. |
| La app sigue funcionando igual | ✅ El contexto es "transparente" mientras ningún componente lo consuma todavía. |

> Nota: `npm run lint` sobre **todo** el proyecto reporta errores **preexistentes** (componentes con `import React` sin usar, tests con `vi`/`it` "no definidos" por config de ESLint, `set-state-in-effect` en Home/Favorites, etc.). **No fueron introducidos por este cambio** y quedan fuera del alcance del issue.

---

## 9. Fuera de alcance (próximos issues)

Este issue construye **solo el contexto**. Quedan para más adelante:

- Página de **Login / Register** que llame a `login()`.
- **`<ProtectedRoute>`** que use `user` + `loading` para proteger rutas.
- Inyectar el **`Bearer <token>`** en `services/apodService.js` para las llamadas autenticadas.
- Botón de **logout** en el `Header`.

---

# Parte 2 — `authService.js` (Capa HTTP de autenticación)

## 1. El issue (qué pidió el PM)

Crear `src/services/authService.js` con **4 funciones**:

- `register({ name, email, password })` → `POST /auth/register`
- `login({ email, password })` → `POST /auth/login` → devuelve `{ token, user }`
- `logout(token)` → `POST /auth/logout` con token en header
- `getMe(token)` → `GET /auth/me` con token en header

## 2. La idea: arquitectura en dos capas

Este service es la pieza que **separa responsabilidades** respecto del contexto de la Parte 1:

| Capa | Archivo | Responsabilidad |
|------|---------|-----------------|
| **HTTP / servicio** | `authService.js` (este issue) | Hablar con el backend: `fetch`, métodos, headers, body. **No sabe nada de React.** |
| **Estado / contexto** | `AuthContext.jsx` (Parte 1) | Guardar `user`/`token` en estado + `localStorage`. **No debería saber de `fetch`.** |

**Choque de nombres a tener claro:** `authService.login` y `AuthContext.login` se llaman igual pero hacen cosas distintas y se **encadenan**:

1. `authService.login({ email, password })` → hace el POST y **devuelve** `{ token, user }`.
2. `AuthContext.login(token, user)` → **persiste** ese resultado en estado + `localStorage`.

El futuro flujo de la página de Login será: `authService.login(...)` → recibo `{token, user}` → `AuthContext.login(token, user)`.

## 3. Archivos tocados

| Acción | Archivo | Motivo |
|--------|---------|--------|
| **Creado** | `src/services/authService.js` | Las 4 funciones HTTP de auth (lo que pide el issue). |
| **Editado** | `pasoAPaso.md` | Esta Parte 2. |

No se modificó ningún otro archivo. El service es **independiente**: todavía nadie lo importa, así que no cambia el comportamiento de la app.

## 4. `src/services/authService.js` explicado

### 4.1 Base y helper interno

```js
const API_AUTH = 'https://app-nasa-express.vercel.app/api/auth';

const request = async (path, { method = 'GET', token, body } = {}) => {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_AUTH}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || 'Error de autenticación');
  }
  return res.json();
};
```

- **`API_AUTH`**: misma base deducida en la Parte 1 (de `apodService.js`).
- **¿Por qué un helper `request`?** Las 4 funciones comparten casi toda la lógica (armar headers, parsear, manejar error). Centralizarla evita repetir código y deja cada función en **una sola línea**.
- **`Content-Type` condicional**: solo se manda en los POST con body. `fetch` no lo pone solo; sin esto el backend no parsea el JSON (error típico).
- **`Authorization: Bearer` condicional**: solo cuando hay token (`logout` y `getMe`). `register` y `login` no lo llevan porque todavía no existe token.
- **`JSON.stringify(body)`**: el body de `fetch` debe ser un string, no un objeto.

### 4.2 Manejo de errores (decisión de seguridad)

```js
if (!res.ok) {
  const data = await res.json().catch(() => ({}));
  throw new Error(data.message || 'Error de autenticación');
}
```

- `fetch` **no lanza** error ante un 401/500 (solo ante fallos de red). Por eso revisamos `res.ok` a mano.
- A diferencia de `apodService.js` (que devuelve `[]`/`null` y **pierde** el motivo del fallo), acá **lanzamos un `Error` con el mensaje del backend**. Esto permite que la futura página de Login muestre "Credenciales inválidas" en vez de fallar en silencio.
- El `.catch(() => ({}))` evita que el propio parseo del error tire una excepción si el backend no devolvió JSON.

### 4.3 Las 4 funciones

```js
export const register = ({ name, email, password }) =>
  request('/register', { method: 'POST', body: { name, email, password } });

export const login = ({ email, password }) =>
  request('/login', { method: 'POST', body: { email, password } }); // => { token, user }

export const logout = (token) =>
  request('/logout', { method: 'POST', token });

export const getMe = (token) =>
  request('/me', { token }); // GET por defecto
```

| Función | Método + endpoint | Header auth | Body |
|---------|-------------------|-------------|------|
| `register` | `POST /auth/register` | no | `{ name, email, password }` |
| `login` | `POST /auth/login` | no | `{ email, password }` |
| `logout` | `POST /auth/logout` | `Bearer` | — |
| `getMe` | `GET /auth/me` | `Bearer` | — |

## 5. Seguridad (lo relevante para el TP)

- **`logout` hace POST al backend** (no solo borra el token local): invalida la sesión **del lado servidor**. Es la diferencia entre "cierro sesión de verdad" y "me olvido el token, pero sigue siendo válido si alguien lo robó". El `AuthContext.logout()` (limpia localStorage) y `authService.logout(token)` (avisa al backend) se usarán **juntos**.
- **Nunca loguear `password` ni `token`** con `console.log`.
- **Credenciales siempre por HTTPS** (la base es `https://…vercel.app`, ✅).
- **Enumeración de usuarios:** en login conviene mostrar un error genérico ("credenciales inválidas") y no distinguir "email no existe" de "password incorrecta", para no ayudar a un atacante a descubrir qué emails están registrados. El service propaga el mensaje; la UI decide qué muestra.

## 6. Verificación (Definition of Done)

| Chequeo | Resultado |
|--------|-----------|
| `npx eslint src/services/authService.js` | ✅ Sin errores. |
| `npm run test:run` | ✅ 56 tests pasan (10 archivos). Nada existente se rompió. |
| La app sigue funcionando igual | ✅ El service es independiente; ningún componente lo importa todavía. |

## 7. Fuera de alcance (próximos issues)

- **Refactor del `AuthContext`** para que su `useEffect` use `getMe(token)` en lugar del `fetch` inline → elimina la duplicación al endpoint `/auth/me`. (Recomendable avisarle al PM.)
- Páginas **Login / Register** que consuman `register()` y `login()`.
- **`<ProtectedRoute>`** y botón de **logout** en el `Header`.

---

# Parte 3 — `Pages/Register/index.jsx` (Página de registro)

## 1. El issue (qué pidió el PM)

Crear `src/Pages/Register/index.jsx`:

- Formulario con inputs: **nombre, email, contraseña**.
- **Validar** los campos antes de enviar.
- **Mostrar errores del backend** (email repetido → "El email ya está registrado").
- Si el registro es exitoso → **redirigir a `/login`** con mensaje de éxito.
- **Loading** mientras espera la respuesta.

Es la **primera página que consume** la arquitectura de auth: usa `register()` de la Parte 2. No toca el `AuthContext` (el registro no hace auto-login: manda a `/login`).

## 2. Archivos tocados

| Acción | Archivo | Motivo |
|--------|---------|--------|
| **Creado** | `src/Pages/Register/index.jsx` | La página de registro (lo que pide el issue). |
| **Editado** | `src/App.jsx` | Registrar la ruta `/register` (si no, la página es inalcanzable). |
| **Editado** | `pasoAPaso.md` | Esta Parte 3. |

## 3. Decisiones de diseño (para defender en la exposición)

1. **`<input>` nativo en vez del componente `Input` compartido.** El `Components/Input/Input.jsx` solo reenvía `type/placeholder/value/onChange` (no hace `{...props}`), así que **no** soporta `name`, `id`, `autoComplete`, etc., que un formulario necesita. Para no modificar un componente compartido y ya testeado, usé `<input>` nativo en esta página. El `<Button>` sí se reutiliza (acepta `type="submit"` y `disabled`).
2. **Un solo `useState` objeto** para los 3 campos (`form`), con un `handleChange` genérico que usa `e.target.name`. Más limpio que tres estados separados.
3. **Errores del backend vía `catch`.** Como `authService.register` **lanza `Error`** con el mensaje del backend (decisión de la Parte 2), el `catch` solo necesita `setServerError(err.message)`. El mensaje "El email ya está registrado" viene del servidor.
4. **Redirect con estado:** `navigate('/login', { state: { message } })`. La página de Login (issue siguiente) leerá ese mensaje con `useLocation`.
5. **Ruta agregada en `App.jsx`:** sin `<Route path="/register">` la página no es accesible; por eso entra en el alcance de este issue.

## 4. Cómo funciona el componente

### 4.1 Estado

```js
const [form, setForm] = useState({ name: '', email: '', password: '' });
const [errors, setErrors] = useState({});        // errores de validación por campo
const [serverError, setServerError] = useState(''); // error del backend
const [loading, setLoading] = useState(false);
```

### 4.2 Validación antes de enviar

```js
const validate = () => {
  const next = {};
  if (!form.name.trim()) next.name = 'El nombre es obligatorio';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Email inválido';
  if (form.password.length < 8) next.password = 'La contraseña debe tener al menos 8 caracteres';
  setErrors(next);
  return Object.keys(next).length === 0;   // true si no hay errores
};
```

- Nombre no vacío, email con formato válido (regex), y **contraseña de mínimo 8 caracteres** (la regla de seguridad de este issue).
- Si `validate()` devuelve `false`, **no se llama al backend**.

### 4.3 Envío (`handleSubmit`)

```js
const handleSubmit = async (e) => {
  e.preventDefault();
  setServerError('');
  if (!validate()) return;                 // 1. valida primero

  setLoading(true);                          // 2. loading on
  try {
    await register(form);                    // 3. POST /auth/register
    navigate('/login', { state: { message: 'Cuenta creada con éxito. Iniciá sesión.' } });
  } catch (err) {
    setServerError(err.message);             // 4. error del backend (email repetido, etc.)
  } finally {
    setLoading(false);                       // 5. loading off pase lo que pase
  }
};
```

- Patrón **`try / catch / finally`**: éxito → redirige; error → muestra mensaje; `finally` siempre apaga el loading.
- El botón usa `disabled={loading}` y cambia su texto a "Creando cuenta..." mientras espera (cubre el requisito de loading y evita doble submit).

### 4.4 Render

- `<form noValidate>`: desactivamos la validación nativa del navegador para usar **la nuestra** (mensajes controlados, en español).
- Cada campo: `<label>` + `<input>` + (si hay) `<span>` rojo con el error.
- El error del backend se muestra en un bloque con **`role="alert"`** (accesibilidad: los lectores de pantalla lo anuncian).
- Link a `/login` para quien ya tiene cuenta.

## 5. Seguridad (lo relevante para el TP)

- **La validación client-side es solo UX:** el backend **debe** revalidar. El front nunca es fuente de confianza; un atacante puede saltearse el formulario y pegarle directo al endpoint.
- **`type="password"`** (no se ve en pantalla) + **`autoComplete="new-password"`** (le dice al navegador que es una contraseña nueva, no autocompletar con otra).
- **Fuerza mínima de contraseña** (8+ caracteres) validada antes de enviar.
- **No se loguea el `form`** con `console.log` (contiene la contraseña).
- **Enumeración de usuarios:** mostrar "El email ya está registrado" es lo que pide el issue y es estándar, pero **revela** qué emails existen en el sistema. Mitigación real (fuera de alcance): un flujo de confirmación por email que responde igual exista o no la cuenta. Buen trade-off para mencionar.

## 6. Verificación (Definition of Done)

| Chequeo | Resultado |
|--------|-----------|
| `npx eslint src/Pages/Register/index.jsx src/App.jsx` | ✅ Sin errores. |
| `npm run test:run` | ✅ 56 tests pasan (10 archivos). Nada existente se rompió. |
| Ruta `/register` accesible | ✅ Registrada en `App.jsx`. |

## 7. Fuera de alcance (próximos issues)

- **Página `/login`** que lea `location.state.message` y muestre el aviso de éxito. ⚠️ Hasta que exista, el redirect del registro apunta a una ruta inexistente y —como no hay catch-all `*`— se ve una pantalla en blanco.
- **`<ProtectedRoute>`** y botón de **logout** en el `Header`.
- Migrar los textos del formulario a **i18n** (`locales/*/traslation.json`) para mantener la consistencia multi-idioma del resto de la app.
