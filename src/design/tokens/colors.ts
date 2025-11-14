export const colors = {
  primary: {
    50: '#fff5f0',
    100: '#ffe8db',
    500: '#ff5100',
    600: '#e64900',
    700: '#cc4000',
  },
  neutral: {
    50: '#f5f5f5',
    100: '#e0e0e0',
    200: '#cccccc',
    300: '#b3b3b3',
    400: '#999999',
    500: '#808080',
    600: '#666666',
    700: '#4d4d4d',
    800: '#272727',
    900: '#1a1a1a',
  },
  success: {
    50: '#f0fdf4',
    100: '#dcfce7',
    500: '#10b981',
    600: '#059669',
    700: '#047857',
  },
  error: {
    50: '#fef2f2',
    100: '#fee2e2',
    500: '#ef4444',
    600: '#dc2626',
    700: '#b91c1c',
  },
  warning: {
    50: '#fffbeb',
    100: '#fef3c7',
    500: '#f59e0b',
    600: '#d97706',
    700: '#b45309',
  },
  info: {
    50: '#eff6ff',
    100: '#dbeafe',
    500: '#3b82f6',
    600: '#2563eb',
    700: '#1d4ed8',
  },
} as const;

export type ColorPalette = typeof colors;
export type ColorName = keyof ColorPalette;
export type ColorShade = keyof ColorPalette[ColorName];
