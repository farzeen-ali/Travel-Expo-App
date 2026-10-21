import { createContext, useContext } from 'react';

export const FontsLoadedContext = createContext(false);

export function useFontClass(role: 'display' | 'italic' | 'body' | 'medium') {
  const ready = useContext(FontsLoadedContext);
  if (!ready) return '';

  switch (role) {
    case 'display':
      return 'font-display';
    case 'italic':
      return 'font-display-italic';
    case 'medium':
      return 'font-body-medium';
    default:
      return 'font-body';
  }
}
