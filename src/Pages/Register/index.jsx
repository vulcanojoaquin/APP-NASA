import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { register } from '../../services/authService';
import Button from '../../Components/Button/Button';
import Input from '../../Components/Input/Input';

const Register = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  // Un solo objeto para los 3 campos del formulario.
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  // Errores de validación inline (por campo).
  const [errors, setErrors] = useState({});
  // Error devuelto por el backend (ej: "El email ya está registrado").
  const [serverError, setServerError] = useState('');
  // Loading mientras esperamos la respuesta del backend.
  const [loading, setLoading] = useState(false);

  // Validación client-side. Devuelve true si no hay errores.
  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = t('auth.errors.nameRequired');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = t('auth.errors.emailInvalid');
    if (form.password.length < 8) next.password = t('auth.errors.passwordMin');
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
      await register(form);
      // 3. Éxito: redirigimos a /login con una bandera para mostrar el aviso allí.
      navigate('/login', { state: { registered: true } });
    } catch (err) {
      // 4. Error del backend (ej: email repetido): lo mostramos.
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 bg-canvas flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md bg-surface border border-line rounded-lg shadow-soft p-8">
        <h1 className="text-2xl font-semibold tracking-tight text-ink mb-1 text-center">{t('auth.register.title')}</h1>
        <p className="text-muted text-sm text-center mb-6">{t('auth.register.subtitle')}</p>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          {/* Nombre */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="name" className="text-sm text-muted">{t('auth.fields.name')}</label>
            <Input
              id="name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder={t('auth.fields.namePlaceholder')}
            />
            {errors.name && <span className="text-red-400 text-sm">{errors.name}</span>}
          </div>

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
              autoComplete="new-password"
              value={form.password}
              onChange={handleChange}
              placeholder={t('auth.fields.passwordPlaceholderRegister')}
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
            {loading ? t('auth.register.submitting') : t('auth.register.submit')}
          </Button>
        </form>

        <p className="text-muted text-sm text-center mt-6">
          {t('auth.register.haveAccount')}{' '}
          <Link to="/login" className="text-blue-400 hover:underline">{t('auth.register.goLogin')}</Link>
        </p>
      </div>
    </main>
  );
};

export default Register;
