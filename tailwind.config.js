/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // ==================== Eva 色彩系统 ====================
      colors: {
        // 背景层级
        primary: {
          DEFAULT: '#0A0A0B',    // 主背景
          light: '#161618',      // 次级背景
          lighter: '#1C1C1F',    // 三级背景
        },
        // 香槟金
        accent: {
          DEFAULT: '#D4AF37',
          light: '#E8D5A6',
          dark: '#B8941F',
          hover: '#E5C158',
        },
        // 文本层级
        text: {
          primary: '#FAFAF9',
          secondary: '#B8B8B0',
          tertiary: '#78787A',
        },
        // 边框
        border: {
          subtle: 'rgba(212, 175, 55, 0.08)',
          normal: 'rgba(250, 250, 249, 0.1)',
          accent: 'rgba(212, 175, 55, 0.3)',
        },
      },

      // ==================== 字体系统 ====================
      fontFamily: {
        // 襯線 - 標題
        serif: ['Didot', 'Bodoni MT', 'Hoefler Text', 'Garamond', 'Georgia', 'serif'],
        // 無襯線 - 正文
        sans: ['Futura', 'Helvetica Neue', 'Arial', 'sans-serif'],
        // 中文
        chinese: ['Songti SC', 'STSong', 'SimSun', 'serif'],
        // 等寬 - 代碼
        mono: ['JetBrains Mono', 'Fira Code', 'SF Mono', 'Monaco', 'Courier New', 'monospace'],
      },

      // ==================== 字號系統（黃金比例）====================
      fontSize: {
        'xs': ['0.694rem', { lineHeight: '1.2' }],     // 11px
        'sm': ['0.833rem', { lineHeight: '1.4' }],     // 13px
        'base': ['1rem', { lineHeight: '1.618' }],     // 16px
        'lg': ['1.2rem', { lineHeight: '1.618' }],     // 19px
        'xl': ['1.44rem', { lineHeight: '1.618' }],    // 23px
        '2xl': ['1.728rem', { lineHeight: '1.4' }],    // 28px
        '3xl': ['2.074rem', { lineHeight: '1.2' }],    // 33px
        '4xl': ['2.488rem', { lineHeight: '1.2' }],    // 40px
        '5xl': ['3.157rem', { lineHeight: '1.2' }],    // 51px
      },

      // ==================== 間距系統（8px 網格）====================
      spacing: {
        '1': '8px',
        '2': '16px',
        '3': '24px',
        '4': '32px',
        '5': '40px',
        '6': '48px',
        '8': '64px',
        '10': '80px',
        '12': '96px',
        '16': '128px',
      },

      // ==================== 圓角 ====================
      borderRadius: {
        'none': '0',
        'sm': '2px',      // 極簡圓角
        'DEFAULT': '4px',
        'md': '6px',
        'lg': '8px',
        'xl': '12px',
        'full': '9999px',
      },

      // ==================== 陰影系統 ====================
      boxShadow: {
        'sm': '0 2px 8px rgba(0, 0, 0, 0.3)',
        'DEFAULT': '0 4px 16px rgba(0, 0, 0, 0.4)',
        'md': '0 4px 16px rgba(0, 0, 0, 0.4)',
        'lg': '0 8px 32px rgba(0, 0, 0, 0.5)',
        'xl': '0 12px 48px rgba(0, 0, 0, 0.6)',
        'glow': '0 0 20px rgba(212, 175, 55, 0.2)',
        'glow-lg': '0 0 40px rgba(212, 175, 55, 0.3)',
      },

      // ==================== 動畫系統 ====================
      transitionTimingFunction: {
        'elegant': 'cubic-bezier(0.23, 1, 0.32, 1)',
      },
      
      transitionDuration: {
        'fast': '200ms',
        'DEFAULT': '400ms',
        'slow': '600ms',
      },

      // ==================== 背景模糊 ====================
      backdropBlur: {
        'luxury': '20px',
      },

      // ==================== 字間距 ====================
      letterSpacing: {
        'tight': '-0.02em',
        'normal': '0',
        'wide': '0.05em',
        'wider': '0.08em',
        'luxury': '0.1em',
        'widest': '0.15em',
      },
    },
  },
  plugins: [],
}

