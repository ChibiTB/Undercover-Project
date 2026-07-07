import type { Role } from '../types/game';

export interface ThemePalette {
  background: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  danger: string;
  onDanger: string;
  success: string;
  warning: string;
  cardBack: string;
  cardBackAccent: string;
  cardFace: string;
  inputBackground: string;
  overlay: string;
}

export const lightPalette: ThemePalette = {
  background: '#F1F5F9',
  surface: '#FFFFFF',
  surfaceAlt: '#E2E8F0',
  border: '#CBD5E1',
  text: '#0F172A',
  textMuted: '#64748B',
  primary: '#2563EB',
  onPrimary: '#FFFFFF',
  danger: '#DC2626',
  onDanger: '#FFFFFF',
  success: '#16A34A',
  warning: '#D97706',
  cardBack: '#1E293B',
  cardBackAccent: '#334155',
  cardFace: '#FFFFFF',
  inputBackground: '#FFFFFF',
  overlay: 'rgba(15, 23, 42, 0.55)',
};

export const darkPalette: ThemePalette = {
  background: '#0F172A',
  surface: '#1E293B',
  surfaceAlt: '#334155',
  border: '#475569',
  text: '#F8FAFC',
  textMuted: '#94A3B8',
  primary: '#3B82F6',
  onPrimary: '#FFFFFF',
  danger: '#EF4444',
  onDanger: '#FFFFFF',
  success: '#22C55E',
  warning: '#F59E0B',
  cardBack: '#0B1120',
  cardBackAccent: '#1E293B',
  cardFace: '#1E293B',
  inputBackground: '#0F172A',
  overlay: 'rgba(2, 6, 23, 0.7)',
};

export interface RoleStyle {
  color: string;
  /** Readable text color when rendered on top of `color`. */
  onColor: string;
  icon: string;
}

/** Role-specific theming: color + icon, used for elimination and post-game reveals. */
export const ROLE_STYLES: Record<Role, RoleStyle> = {
  civilian: { color: '#2563EB', onColor: '#FFFFFF', icon: '👤' },
  undercover: { color: '#DC2626', onColor: '#FFFFFF', icon: '🕵️' },
  mrWhite: { color: '#E2E8F0', onColor: '#0F172A', icon: '❓' },
  detective: { color: '#D97706', onColor: '#FFFFFF', icon: '🔎' },
  doubleAgent: { color: '#7C3AED', onColor: '#FFFFFF', icon: '🎭' },
};
