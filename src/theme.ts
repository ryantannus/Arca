// Shared design tokens so every screen uses the same colors, spacing, corner radius and text sizes.

export const colors = {
  background: '#FAF6EE',
  surface: '#FFFFFF',
  border: '#EDE4D3',
  label: '#2B2118',
  secondary: '#6B5B4A',
  accent: '#B5835A', // the only filled-button color
  accentText: '#8A5F3C', // tinted buttons and text buttons
  danger: '#B3412F',
  track: '#EBE1CF',
  houseWall: '#C9A27E',
  roof: '#B98D68',
  baseboard: '#B89272',
};

export const space = {
  margin: 16, // screen edges
  card: 16, // padding inside cards
  section: 24, // between sections
  related: 12, // between related controls
};

export const radius = { house: 20, card: 16, button: 12, chip: 10, plaque: 8 };

export const type = { title: 34, section: 20, body: 17, subhead: 15, footnote: 13 };

// Shared card look: white, thin border, no shadow
export const card = {
  backgroundColor: colors.surface,
  borderRadius: radius.card,
  padding: space.card,
  borderWidth: 1,
  borderColor: colors.border,
} as const;
