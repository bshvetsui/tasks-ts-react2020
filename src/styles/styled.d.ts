import 'styled-components';

declare module 'styled-components' {
  export interface DefaultTheme {
    colors: {
      background: string;
      surface: string;
      surfaceAlt: string;
      border: string;
      textPrimary: string;
      textMuted: string;
      accent: string;
      accentMuted: string;
      danger: string;
      success: string;
    };
  }
}
