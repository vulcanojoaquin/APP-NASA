import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

vi.mock('../../context/AuthContext', () => ({ useAuth: vi.fn() }));
import { useAuth } from '../../context/AuthContext';

const renderAt = (path = '/favorites') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route
          path="/favorites"
          element={
            <ProtectedRoute>
              <div>contenido privado</div>
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<div>pantalla login</div>} />
      </Routes>
    </MemoryRouter>
  );

beforeEach(() => {
  vi.clearAllMocks();
});

describe('ProtectedRoute', () => {
  it('con sesión renderiza el contenido protegido', () => {
    useAuth.mockReturnValue({ user: { name: 'Joaco' }, loading: false });

    renderAt();

    expect(screen.getByText('contenido privado')).toBeInTheDocument();
  });

  it('sin sesión redirige al login', () => {
    useAuth.mockReturnValue({ user: null, loading: false });

    renderAt();

    expect(screen.getByText('pantalla login')).toBeInTheDocument();
    expect(screen.queryByText('contenido privado')).not.toBeInTheDocument();
  });

  it('mientras valida la sesión (loading) no muestra ni contenido ni redirige', () => {
    useAuth.mockReturnValue({ user: null, loading: true });

    renderAt();

    expect(screen.queryByText('contenido privado')).not.toBeInTheDocument();
    expect(screen.queryByText('pantalla login')).not.toBeInTheDocument();
  });
});
