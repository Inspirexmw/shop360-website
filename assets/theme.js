// Apply a saved choice before the stylesheet paints. Without one, CSS follows the device.
try {
  const theme = localStorage.getItem('shop360-theme');
  if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
} catch {
  // The site still follows the device if storage is unavailable.
}
