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

export { getPropertyFromCss, convertRemToPixels };
