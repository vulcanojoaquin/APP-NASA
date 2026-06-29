import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Login from './index';

// vi.hoisted: estos mocks se referencian dentro de factories de vi.mock (que se elevan).
const { navigateMock, loginCtxMock } = vi.hoisted(() => ({
  navigateMock: vi.fn(),
  loginCtxMock: vi.fn(),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

// Mock parcial de react-router-dom: dejamos MemoryRouter/useLocation reales, espiamos useNavigate.
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, useNavigate: () => navigateMock };
});

vi.mock('../../services/authService', () => ({ login: vi.fn() }));
vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({ login: loginCtxMock }) }));

import { login as loginRequest } from '../../services/authService';

const renderLogin = (initialEntries = ['/login']) =>
  render(
    <MemoryRouter initialEntries={initialEntries}>
      <Login />
    </MemoryRouter>
  );

beforeEach(() => {
  vi.clearAllMocks();
});

describe('Login', () => {
  it('renderiza los campos email y contraseña', () => {
    renderLogin();
    expect(screen.getByLabelText('auth.fields.email')).toBeInTheDocument();
    expect(screen.getByLabelText('auth.fields.password')).toBeInTheDocument();
  });

  it('con credenciales válidas guarda la sesión y redirige al home', async () => {
    const user = userEvent.setup();
    loginRequest.mockResolvedValue({ token: 'tok', user: { name: 'Joaco' } });

    renderLogin();
    await user.type(screen.getByLabelText('auth.fields.email'), 'a@b.com');
    await user.type(screen.getByLabelText('auth.fields.password'), 'secret123');
    await user.click(screen.getByRole('button', { name: 'auth.login.submit' }));

    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith('/'));
    expect(loginRequest).toHaveBeenCalledWith({ email: 'a@b.com', password: 'secret123' });
    expect(loginCtxMock).toHaveBeenCalledWith('tok', { name: 'Joaco' });
  });

  it('muestra el error del backend si las credenciales son inválidas', async () => {
    const user = userEvent.setup();
    loginRequest.mockRejectedValue(new Error('Credenciales inválidas'));

    renderLogin();
    await user.type(screen.getByLabelText('auth.fields.email'), 'a@b.com');
    await user.type(screen.getByLabelText('auth.fields.password'), 'wrong');
    await user.click(screen.getByRole('button', { name: 'auth.login.submit' }));

    expect(await screen.findByText('Credenciales inválidas')).toBeInTheDocument();
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it('muestra el aviso de éxito cuando se llega desde Register', () => {
    renderLogin([{ pathname: '/login', state: { registered: true } }]);
    expect(screen.getByText('auth.login.success')).toBeInTheDocument();
  });
});
