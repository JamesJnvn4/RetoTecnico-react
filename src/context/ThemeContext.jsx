import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

// Genera un SVG favicon dinámico basado en el color de acento
function updateFavicon(color) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
    <rect width="64" height="64" rx="16" fill="${color}"/>
    <path d="M32 14L18 22v16l14 8 14-8V22L32 14z" fill="white" fill-opacity="0.2"/>
    <path d="M32 18L21 24v12l11 6 11-6V24L32 18z" stroke="white" stroke-width="2.5" fill="none"/>
    <rect x="27" y="28" width="10" height="7" rx="1.5" stroke="white" stroke-width="2" fill="none"/>
    <path d="M29 28v-3a3 3 0 016 0v3" stroke="white" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="32" cy="32" r="1.5" fill="white"/>
  </svg>`;

  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);

  let link = document.querySelector("link[rel*='icon']");
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  link.type = 'image/svg+xml';
  link.href = url;
}

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme-mode') === 'dark' || 
           (!localStorage.getItem('theme-mode') && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  const [accentColor, setAccentColor] = useState(() => {
    return localStorage.getItem('theme-accent') || '#ef4444';
  });

  // Aplicar modo claro/oscuro
  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
    localStorage.setItem('theme-mode', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  // Aplicar color de acento + actualizar favicon
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--primary-color', accentColor);
    root.style.setProperty('--primary-hover', adjustBrightness(accentColor, -10));
    root.style.setProperty('--primary-light', `${accentColor}1A`);
    localStorage.setItem('theme-accent', accentColor);

    // Actualizar el favicon dinámicamente
    updateFavicon(accentColor);
  }, [accentColor]);

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  function adjustBrightness(hex, percent) {
    // Validar que sea un hex válido
    if (!hex || hex.length < 7) return hex;
    let r = parseInt(hex.slice(1, 3), 16);
    let g = parseInt(hex.slice(3, 5), 16);
    let b = parseInt(hex.slice(5, 7), 16);

    r = Math.floor(r * (1 + percent / 100));
    g = Math.floor(g * (1 + percent / 100));
    b = Math.floor(b * (1 + percent / 100));

    r = Math.min(255, Math.max(0, r));
    g = Math.min(255, Math.max(0, g));
    b = Math.min(255, Math.max(0, b));

    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  }

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleDarkMode, accentColor, setAccentColor }}>
      {children}
    </ThemeContext.Provider>
  );
};
