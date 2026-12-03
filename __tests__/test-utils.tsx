import { render, type RenderOptions, type RenderResult } from '@testing-library/react-native';
import type { ReactElement, ReactNode } from 'react';

import { FontsLoadedContext } from '@/hooks/use-font-class';

export function TestProviders({ children }: { children: ReactNode }) {
  return <FontsLoadedContext.Provider value>{children}</FontsLoadedContext.Provider>;
}

export async function renderWithProviders(
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>,
): Promise<RenderResult> {
  return render(ui, { wrapper: TestProviders, ...options });
}