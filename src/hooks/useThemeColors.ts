import { useMemo } from 'react';
import { useResolvedTheme } from '../lib/themeMode';

export interface ChartColors {
  grid: string;
  label: string;
  labelMuted: string;
  stroke: string;
  fill: string;
}

/**
 * Colours for SVG charts (Recharts props can't use Tailwind classes), read from
 * the --chart-* tokens in index.css. Recomputed whenever the theme changes.
 */
export function useThemeColors(): ChartColors {
  const theme = useResolvedTheme();
  return useMemo(() => {
    const css = getComputedStyle(document.documentElement);
    const color = (name: string) => `rgb(${css.getPropertyValue(name).trim()})`;
    return {
      grid: color('--chart-grid'),
      label: color('--chart-label'),
      labelMuted: color('--chart-label-muted'),
      stroke: color('--chart-stroke'),
      fill: color('--chart-fill'),
    };
    // theme is the trigger: the variables change with the <html> class
  }, [theme]); // eslint-disable-line react-hooks/exhaustive-deps
}
