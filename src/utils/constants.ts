import { getPropertyFromCss, convertRemToPixels } from './styling';

const LINE_HEIGHT = 1;

const SCALE_MAX_MILES = 15;

const FONT = getPropertyFromCss('--font-sans');

const COLORS = {
  BLACK: getPropertyFromCss('--color-black'),
  PURPLE_DARK: getPropertyFromCss('--color-purple-dark'),
  PURPLE_LIGHT: getPropertyFromCss('--color-purple-light'),
  GREEN: getPropertyFromCss('--color-green'),
  BLUE: getPropertyFromCss('--color-blue'),
  GRAY_LIGHT: getPropertyFromCss('--color-gray-light'),
  GRAY_DARK: getPropertyFromCss('--color-gray-dark'),
  ORANGE: getPropertyFromCss('--color-orange'),
  RED: getPropertyFromCss('--color-red'),
};

const BREAKPOINTS = {
  SM: convertRemToPixels(
    Number(getPropertyFromCss('--breakpoint-sm').trim().replace('rem', '')),
  ),
  MD: convertRemToPixels(
    Number(getPropertyFromCss('--breakpoint-md').trim().replace('rem', '')),
  ),
};

export { LINE_HEIGHT, SCALE_MAX_MILES, FONT, COLORS, BREAKPOINTS };
