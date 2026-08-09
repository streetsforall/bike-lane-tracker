function getPropertyFromCss(variableName: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(
    variableName,
  );
}

function convertRemToPixels(remValue: number): number {
  // Get the computed font size of the root HTML element
  const rootFontSize = parseFloat(
    getComputedStyle(document.documentElement).fontSize,
  );

  // Multiply the rem value by the root font size to get the pixel value
  return remValue * rootFontSize;
}

function getRoundedScaleMaxMiles(
  maxValue: number,
  increment = 5,
  padding = 0,
): number {
  return Math.max(
    increment,
    Math.ceil((maxValue + padding) / increment) * increment,
  );
}

export { getPropertyFromCss, convertRemToPixels, getRoundedScaleMaxMiles };
