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

export const overlayBackdrop = {
  position: 'absolute',
  inset: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'rgba(20, 17, 15, 0.42)',
  backdropFilter: 'blur(4px)',
  padding: 16,
  zIndex: 20,
  overflowY: 'auto',
}

export const cardStyle = {
  width: '100%',
  maxWidth: 440,
  background: COLORS.paper,
  border: `2.5px solid ${COLORS.ink}`,
  borderRadius: 4,
  padding: '22px 24px',
  color: COLORS.ink,
  boxShadow: `6px 6px 0 ${COLORS.ink}`,
}

export const primaryBtn = {
  width: '100%',
  padding: '12px 16px',
  borderRadius: 3,
  border: `2px solid ${COLORS.ink}`,
  background: COLORS.rust,
  color: '#FFFFFF',
  fontWeight: 800,
  fontSize: 14,
  cursor: 'pointer',
  letterSpacing: 1,
  textTransform: 'uppercase',
  boxShadow: `3px 3px 0 ${COLORS.ink}`,
}

export const whiteBtn = {
  width: '100%',
  padding: '11px 16px',
  borderRadius: 3,
  border: `2px solid ${COLORS.ink}`,
  background: COLORS.white,
  color: COLORS.ink,
  fontWeight: 800,
  fontSize: 14,
  cursor: 'pointer',
  letterSpacing: 0.9,
  textTransform: 'uppercase',
  boxShadow: `3px 3px 0 ${COLORS.ink}`,
}

export const secondaryBtn = {
  padding: '9px 12px',
  borderRadius: 3,
  border: `2px solid ${COLORS.ink}`,
  background: COLORS.paper,
  color: COLORS.ink,
  fontWeight: 700,
  fontSize: 12.5,
  cursor: 'pointer',
  letterSpacing: 0.7,
  textTransform: 'uppercase',
  boxShadow: `2px 2px 0 ${COLORS.ink}`,
}

export const dangerBtn = {
  padding: '9px 14px',
  borderRadius: 3,
  border: `2px solid ${COLORS.ink}`,
  background: COLORS.danger,
  color: '#FFFFFF',
  fontWeight: 800,
  fontSize: 13,
  cursor: 'pointer',
  letterSpacing: 0.7,
  textTransform: 'uppercase',
  boxShadow: `2px 2px 0 ${COLORS.ink}`,
}

export const inputStyle = {
  width: '100%',
  padding: '9px 11px',
  borderRadius: 3,
  border: `2px solid ${COLORS.ink}`,
  background: '#F6F1E5',
  color: COLORS.ink,
  fontSize: 14,
  fontWeight: 600,
}

export const labelStyle = {
  display: 'block',
  fontSize: 11,
  fontWeight: 800,
  letterSpacing: 1.1,
  color: COLORS.ink,
  marginBottom: 5,
  textTransform: 'uppercase',
}

export const segmentedWrap = {
  display: 'flex',
  border: `2px solid ${COLORS.ink}`,
  borderRadius: 3,
  overflow: 'hidden',
  boxShadow: `2px 2px 0 ${COLORS.ink}`,
}
