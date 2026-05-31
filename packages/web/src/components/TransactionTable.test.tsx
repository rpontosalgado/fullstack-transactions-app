import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { theme } from '../theme';
import { AuthProvider } from '../contexts/AuthContext';
import TransactionTable from './TransactionTable';

vi.mock('../api/client', () => ({
  default: {
    get: vi.fn(),
  },
  setAuthToken: vi.fn(),
}));

import apiClient from '../api/client';
const mockedGet = vi.mocked(apiClient.get);

function renderWithProviders(ui: React.ReactElement) {
  return render(
    <ThemeProvider theme={theme}>
      <AuthProvider>{ui}</AuthProvider>
    </ThemeProvider>,
  );
}

describe('TransactionTable', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('re-fetches data when refreshKey changes', async () => {
    mockedGet.mockResolvedValue({
      data: { data: [], total: 0 },
    } as Awaited<ReturnType<typeof apiClient.get>>);

    const { rerender } = renderWithProviders(<TransactionTable filters={{}} refreshKey={0} />);

    await waitFor(() => {
      expect(mockedGet).toHaveBeenCalledTimes(1);
    });

    rerender(
      <ThemeProvider theme={theme}>
        <AuthProvider>
          <TransactionTable filters={{}} refreshKey={1} />
        </AuthProvider>
      </ThemeProvider>,
    );

    await waitFor(() => {
      expect(mockedGet).toHaveBeenCalledTimes(2);
    });
  });
});
