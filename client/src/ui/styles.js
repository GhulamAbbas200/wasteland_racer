// Preserved palette tokens used by the in-race Desktop HUD & Minimap
export const COLORS = {
  paper: '#EFE8D8',
  paperSoft: 'rgba(239, 232, 216, 0.92)',
  paperDark: '#E3DAC5',
  white: '#FFFFFF',
  ink: '#1A1715',
  inkMuted: '#4A433C',
  espresso: '#352219',
  rust: '#BA451E',
  sand: '#C2955D',
  sky: '#9DB7B5',
  nitro: '#0284C7',
  nitroBright: '#38BDF8',
  success: '#15803D',
  danger: '#B91C1C',
  border: '#1A1715',
}

// Unified Wasteland Dark UI theme across Home, Single Player, 1v1 Lobby, Pause, Results & Tutorial
export const THEME = {
  bgDeep: '#120F0D',
  surface: '#1A1614',
  surfaceSoft: 'rgba(26, 22, 20, 0.92)',
  surfaceElevated: '#241E1B',
  surfaceInset: '#13100E',
  border: 'rgba(212, 168, 106, 0.24)',
  borderStrong: 'rgba(212, 168, 106, 0.48)',
  rust: '#C84B20',
  rustBright: '#EA580C',
  rustDeep: '#8B3112',
  amber: '#F59E0B',
  amberSoft: '#FDE68A',
  sand: '#D4A86A',
  text: '#F5EFE6',
  textMuted: '#A89B8C',
  nitro: '#0284C7',
  nitroBright: '#38BDF8',
  success: '#22C55E',
  danger: '#DC2626',
  dangerSoft: '#FCA5A5',
}

export const overlayBackdrop = {
  position: 'absolute',
  inset: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background:
    'radial-gradient(circle at center, rgba(18, 15, 13, 0.56) 0%, rgba(12, 10, 9, 0.84) 100%)',
  backdropFilter: 'blur(6px)',
  WebkitBackdropFilter: 'blur(6px)',
  padding: 16,
  zIndex: 20,
  overflowY: 'auto',
}

export const cardStyle = {
  width: '100%',
  maxWidth: 540,
  margin: 'auto',
  background:
    'linear-gradient(165deg, rgba(33, 28, 24, 0.96) 0%, rgba(21, 18, 15, 0.98) 100%)',
  border: `1.5px solid ${THEME.borderStrong}`,
  borderTop: `3.5px solid ${THEME.rust}`,
  borderRadius: 8,
  padding: '28px 30px',
  color: THEME.text,
  boxShadow: '0 22px 54px rgba(0, 0, 0, 0.68)',
}

export const primaryBtn = {
  width: '100%',
  padding: '15px 22px',
  borderRadius: 5,
  border: '1px solid rgba(254, 215, 170, 0.48)',
  background: `linear-gradient(135deg, ${THEME.rustBright} 0%, ${THEME.rustDeep} 100%)`,
  color: '#FFFFFF',
  fontWeight: 800,
  fontSize: 15,
  cursor: 'pointer',
  letterSpacing: 1.3,
  textTransform: 'uppercase',
  boxShadow: '0 6px 20px rgba(200, 75, 32, 0.38)',
}

export const whiteBtn = {
  width: '100%',
  padding: '13px 20px',
  borderRadius: 5,
  border: `1.5px solid ${THEME.borderStrong}`,
  background: THEME.surfaceElevated,
  color: THEME.text,
  fontWeight: 800,
  fontSize: 14.5,
  cursor: 'pointer',
  letterSpacing: 1.1,
  textTransform: 'uppercase',
}

export const secondaryBtn = {
  padding: '10px 16px',
  borderRadius: 5,
  border: `1.5px solid ${THEME.border}`,
  background: 'rgba(36, 30, 27, 0.9)',
  color: THEME.text,
  fontWeight: 700,
  fontSize: 13.5,
  cursor: 'pointer',
  letterSpacing: 0.9,
  textTransform: 'uppercase',
}

export const dangerBtn = {
  padding: '13px 18px',
  borderRadius: 5,
  border: '1px solid rgba(252, 165, 165, 0.42)',
  background: 'linear-gradient(135deg, #DC2626 0%, #991B1B 100%)',
  color: '#FFFFFF',
  fontWeight: 800,
  fontSize: 14,
  cursor: 'pointer',
  letterSpacing: 1,
  textTransform: 'uppercase',
}

export const inputStyle = {
  width: '100%',
  padding: '12px 15px',
  borderRadius: 5,
  border: `1.5px solid ${THEME.borderStrong}`,
  background: THEME.surfaceInset,
  color: THEME.text,
  fontSize: 15.5,
  fontWeight: 700,
}

export const labelStyle = {
  display: 'block',
  fontSize: 12,
  fontWeight: 800,
  letterSpacing: 1.3,
  color: THEME.sand,
  marginBottom: 7,
  textTransform: 'uppercase',
}

export const segmentedWrap = {
  display: 'flex',
  border: `1.5px solid ${THEME.borderStrong}`,
  borderRadius: 5,
  overflow: 'hidden',
  background: THEME.surfaceInset,
}
