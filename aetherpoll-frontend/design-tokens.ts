import crypto from 'crypto';

/**
 * AetherPoll Design Tokens
 * 基于确定性 seed 生成的独特设计系统
 * 去同质化 UI - 使每个项目都有独特的视觉风格
 */

// 计算确定性 seed
const projectName = "AetherPoll";
const network = "sepolia";
const yearMonth = "202510";
const contractName = "AetherPoll.sol";
const seedString = `${projectName}${network}${yearMonth}${contractName}`;
const seed = crypto.createHash('sha256').update(seedString).digest('hex');
const seedNum = parseInt(seed.substring(0, 8), 16);

console.log(`[Design Tokens] Seed: ${seed.substring(0, 16)}...`);
console.log(`[Design Tokens] Seed Number: ${seedNum}`);

// 根据 seed 选择设计维度
const designSystemIndex = seedNum % 5;
const colorSchemeIndex = seedNum % 8;

const designSystems = ['Material', 'Fluent', 'Neumorphism', 'Glassmorphism', 'Minimal'];
const colorSchemes = [
  { name: 'A', primary: '#4F46E5', secondary: '#9333EA', accent: '#EC4899', theme: 'Indigo/Purple/Pink' },
  { name: 'B', primary: '#3B82F6', secondary: '#06B6D4', accent: '#14B8A6', theme: 'Blue/Cyan/Teal' },
  { name: 'C', primary: '#10B981', secondary: '#84CC16', accent: '#EAB308', theme: 'Green/Lime/Yellow' },
  { name: 'D', primary: '#F97316', secondary: '#F59E0B', accent: '#EF4444', theme: 'Orange/Amber/Red' },
  { name: 'E', primary: '#A855F7', secondary: '#7C3AED', accent: '#6366F1', theme: 'Purple/Deep Purple/Indigo' },
  { name: 'F', primary: '#14B8A6', secondary: '#10B981', accent: '#06B6D4', theme: 'Teal/Green/Cyan' },
  { name: 'G', primary: '#EF4444', secondary: '#EC4899', accent: '#F97316', theme: 'Red/Pink/Orange' },
  { name: 'H', primary: '#06B6D4', secondary: '#3B82F6', accent: '#0EA5E9', theme: 'Cyan/Blue/Light Blue' },
];

const selectedDesignSystem = designSystems[designSystemIndex];
const selectedColorScheme = colorSchemes[colorSchemeIndex];

console.log(`[Design Tokens] Design System: ${selectedDesignSystem}`);
console.log(`[Design Tokens] Color Scheme: ${selectedColorScheme.name} (${selectedColorScheme.theme})`);

export const designTokens = {
  // Meta
  system: selectedDesignSystem,
  seed: seed,
  seedNum: seedNum,
  
  // Colors
  colors: {
    light: {
      primary: selectedColorScheme.primary,
      secondary: selectedColorScheme.secondary,
      accent: selectedColorScheme.accent,
      background: '#FFFFFF',
      surface: '#F8FAFC',
      surfaceAlt: '#F1F5F9',
      border: '#E2E8F0',
      text: '#0F172A',
      textSecondary: '#64748B',
      textMuted: '#94A3B8',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#3B82F6',
    },
    dark: {
      primary: lighten(selectedColorScheme.primary, 20),
      secondary: lighten(selectedColorScheme.secondary, 20),
      accent: lighten(selectedColorScheme.accent, 20),
      background: '#0F172A',
      surface: '#1E293B',
      surfaceAlt: '#334155',
      border: '#475569',
      text: '#F8FAFC',
      textSecondary: '#CBD5E1',
      textMuted: '#94A3B8',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#3B82F6',
    },
  },
  
  // Typography
  typography: {
    fontFamily: {
      sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      mono: ['JetBrains Mono', 'Fira Code', 'Monaco', 'Consolas', 'monospace'],
    },
    scale: 1.25, // Major Third
    sizes: {
      xs: '0.75rem',    // 12px
      sm: '0.875rem',   // 14px
      base: '1rem',     // 16px
      lg: '1.125rem',   // 18px
      xl: '1.25rem',    // 20px
      '2xl': '1.563rem',  // 25px
      '3xl': '1.953rem',  // 31px
      '4xl': '2.441rem',  // 39px
      '5xl': '3.052rem',  // 49px
    },
    weights: {
      light: 300,
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
      extrabold: 800,
    },
    lineHeights: {
      tight: 1.25,
      normal: 1.5,
      relaxed: 1.75,
      loose: 2,
    },
  },
  
  // Spacing (8px base unit)
  spacing: {
    unit: 8,
    xs: '0.5rem',   // 8px
    sm: '0.75rem',  // 12px
    md: '1rem',     // 16px
    lg: '1.5rem',   // 24px
    xl: '2rem',     // 32px
    '2xl': '3rem',  // 48px
    '3xl': '4rem',  // 64px
    '4xl': '6rem',  // 96px
    '5xl': '8rem',  // 128px
  },
  
  // Border Radius
  borderRadius: {
    none: '0',
    sm: '0.25rem',   // 4px
    md: '0.5rem',    // 8px
    lg: '0.75rem',   // 12px (selected for Glassmorphism)
    xl: '1rem',      // 16px
    '2xl': '1.5rem', // 24px
    full: '9999px',
  },
  
  // Shadows
  shadows: {
    none: 'none',
    sm: '0 1px 2px rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px rgba(0, 0, 0, 0.1)',
    lg: '0 10px 15px rgba(0, 0, 0, 0.15)', // selected
    xl: '0 20px 25px rgba(0, 0, 0, 0.2)',
    '2xl': '0 25px 50px rgba(0, 0, 0, 0.25)',
    inner: 'inset 0 2px 4px rgba(0, 0, 0, 0.06)',
    // Glassmorphism specific
    glass: '0 8px 32px rgba(0, 0, 0, 0.12)',
  },
  
  // Glassmorphism specific effects
  glass: {
    background: 'rgba(255, 255, 255, 0.1)',
    backgroundDark: 'rgba(15, 23, 42, 0.7)',
    blur: '12px',
    border: '1px solid rgba(255, 255, 255, 0.18)',
  },
  
  // Borders
  borders: {
    none: '0',
    thin: '0.5px',
    default: '1px', // selected
    medium: '1.5px',
    thick: '2px',
  },
  
  // Transitions
  transitions: {
    duration: {
      fast: '100ms',
      normal: '200ms', // selected
      slow: '300ms',
    },
    easing: {
      linear: 'linear',
      ease: 'ease',
      easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
      easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
      easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)', // selected
    },
  },
  
  // Layout
  layout: {
    mode: 'tabs', // Selected layout mode
    maxWidth: {
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1536px',
    },
    container: '1280px',
  },
  
  // Breakpoints (responsive design)
  breakpoints: {
    mobile: '0px',      // < 768px
    tablet: '768px',    // 768px - 1024px
    desktop: '1024px',  // > 1024px
  },
  
  // Density (compact vs comfortable)
  density: {
    compact: {
      padding: {
        sm: '0.25rem 0.5rem',  // 4px 8px
        md: '0.5rem 1rem',     // 8px 16px
        lg: '0.75rem 1.5rem',  // 12px 24px
      },
      gap: '0.5rem', // 8px
      height: {
        sm: '2rem',    // 32px
        md: '2.5rem',  // 40px
        lg: '3rem',    // 48px
      },
    },
    comfortable: {
      padding: {
        sm: '0.5rem 1rem',     // 8px 16px
        md: '1rem 1.5rem',     // 16px 24px
        lg: '1.25rem 2rem',    // 20px 32px
      },
      gap: '1rem', // 16px
      height: {
        sm: '2.5rem',  // 40px
        md: '3rem',    // 48px
        lg: '3.5rem',  // 56px
      },
    },
  },
  
  // Z-index layers
  zIndex: {
    base: 0,
    dropdown: 1000,
    sticky: 1020,
    fixed: 1030,
    modalBackdrop: 1040,
    modal: 1050,
    popover: 1060,
    tooltip: 1070,
  },
};

// Helper function to lighten colors (simple version)
function lighten(hex: string, percent: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = (num >> 16) + amt;
  const G = ((num >> 8) & 0x00FF) + amt;
  const B = (num & 0x0000FF) + amt;
  
  return '#' + (
    0x1000000 +
    (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
    (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
    (B < 255 ? (B < 1 ? 0 : B) : 255)
  ).toString(16).slice(1).toUpperCase();
}

export default designTokens;

