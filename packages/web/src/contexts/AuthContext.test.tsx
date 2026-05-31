import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { theme } from '../theme';
import { AuthProvider, useAuth } from './AuthContext';

vi.mock('../api/client', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
  },
  setAuthToken: vi.fn(),
}));

function LogoutButton() {
  const { logout, user, token } = useAuth();
  return (
    <div>
      <span data-testid="user">{user?.email ?? 'null'}</span>
      <span data-testid="token">{token ?? 'null'}</span>
      <button onClick={logout}>Logout</button>
    </div>
  );
}

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('logout clears token from localStorage and context', async () => {
    localStorage.setItem('auth', JSON.stringify({
      token: 'test-token',
      user: { id: '1', email: 'test@test.com', role: 'user' },
    }));

    render(
      <ThemeProvider theme={theme}>
        <AuthProvider>
          <LogoutButton />
        </AuthProvider>
      </ThemeProvider>,
    );

    const logoutButton = screen.getByRole('button', { name: /logout/i });
    fireEvent.click(logoutButton);

    await waitFor(() => {
      expect(localStorage.getItem('auth')).toBeNull();
    });

    expect(screen.getByTestId('user').textContent).toBe('null');
    expect(screen.getByTestId('token').textContent).toBe('null');
  });
});