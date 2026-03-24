export const lightTheme = {
  primary: '#FF8A3D',
  primaryDark: '#E06E21',
  background: '#FFF9F3',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  text: '#2B1B0F',
  textSecondary: '#8A7A6A',
  border: '#F0F0F0',
  icon: '#000000',
  statusBar: 'dark-content' as const,
};

export const darkTheme = {
  primary: '#FF8A3D',       // Keep the brand orange
  primaryDark: '#E06E21',
  background: '#000000',    // Pure OLED black
  surface: '#0A0A0A',       // Deep obsidian
  card: '#141414',          // Slightly lighter for cards
  text: '#FFFFFF',
  textSecondary: '#8E8E93',
  border: '#222222',
  icon: '#FFFFFF',
  statusBar: 'light-content' as const,
};

const colors = lightTheme; // For backward compatibility during migration
export default colors;