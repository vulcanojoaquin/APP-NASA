import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { login as loginRequest } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import Button from '../../Components/Button/Button';
import Input from '../../Components/Input/Input';

const Login = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  // Un solo objeto para los 2 campos del formulario.
  const [form, setForm] = useState({ email: '', password: '' });
  // Errores de validación inline (por campo).
  const [errors, setErrors] = useState({});
  // Error devuelto por el backend (ej: "Credenciales inválidas").
  const [serverError, setServerError] = useState('');
  // Loading mientras esperamos la respuesta del backend.
  const [loading, setLoading] = useState(false);

  // Aviso de éxito cuando se llega desde Register.
  const justRegistered = location.state?.registered;

  // Validación client-side. Devuelve true si no hay errores.
  const validate = () => {
    const next = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = t('auth.errors.emailInvalid');
    if (!form.password) next.password = t('auth.errors.passwordRequired');
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  // Actualiza el campo según el atributo name del input.
  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    // 1. Validar antes de enviar: si falla, no llamamos al backend.
    if (!validate()) return;

    // 2. Enviar.
    setLoading(true);
    try {
      const { token, user } = await loginRequest(form);
      // 3. Éxito: guardamos la sesión en el contexto (estado + localStorage)...
      login(token, user);
      // ...y redirigimos al home.
      navigate('/');
    } catch (err) {
      // 4. Credenciales inválidas u otro error del backend.
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 bg-canvas flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md bg-surface border border-line rounded-lg shadow-soft p-8">
        <h1 className="text-2xl font-semibold tracking-tight text-ink mb-1 text-center">{t('auth.login.title')}</h1>
        <p className="text-muted text-sm text-center mb-6">{t('auth.login.subtitle')}</p>

        {/* Aviso de éxito tras registrarse */}
        {justRegistered && (
          <p className="text-green-400 text-sm bg-green-500/10 border border-green-500/30 rounded-md px-3 py-2 mb-4 text-center">
            {t('auth.login.success')}
          </p>
        )}

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-sm text-muted">{t('auth.fields.email')}</label>
            <Input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder={t('auth.fields.emailPlaceholder')}
            />
            {errors.email && <span className="text-red-400 text-sm">{errors.email}</span>}
          </div>

          {/* Contraseña */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-sm text-muted">{t('auth.fields.password')}</label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={handleChange}
              placeholder={t('auth.fields.passwordPlaceholderLogin')}
            />
            {errors.password && <span className="text-red-400 text-sm">{errors.password}</span>}
          </div>

          {/* Error del backend */}
          {serverError && (
            <p role="alert" className="text-red-400 text-sm bg-red-500/10 border border-red-500/30 rounded-md px-3 py-2">
              {serverError}
            </p>
          )}

          <Button type="submit" disabled={loading} className="mt-2 w-full">
            {loading ? t('auth.login.submitting') : t('auth.login.submit')}
          </Button>
        </form>

        <p className="text-muted text-sm text-center mt-6">
          {t('auth.login.noAccount')}{' '}
          <Link to="/register" className="text-blue-400 hover:underline">{t('auth.login.goRegister')}</Link>
        </p>
      </div>
    </main>
  );
};

export default Login;
