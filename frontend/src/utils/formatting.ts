function formatDate(rawDate: string | Date) {
  let date;

  // Timezone offset if prop is string
  if (typeof rawDate === 'string') {
    date = new Date(`${rawDate}T00:00:00-08:00`);
  } else {
    date = rawDate;
  }

  // Define format, dates show in Pacific time for every viewer
  const dateOptions: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'America/Los_Angeles',
  };
  const dateFormat = new Intl.DateTimeFormat('en-US', dateOptions);

  // Format date
  return dateFormat.format(date);
}

// Returns 'is' for a count of 1, otherwise 'are'
function pluralizeIsOrAreResolver(count: number) {
  return count === 1 ? 'is' : 'are';
}

// Converts an all-caps street name to title case, e.g. "O'SHAUGHNESSY BLVD" -> "O'Shaughnessy Blvd"
function toTitleCase(streetName: string) {
  // capitalize the first letter of each word, including after hyphens,
  // a leading "O'" (O'Shaughnessy) and a leading "Mc" (McDowell)
  return streetName
    .toLowerCase()
    .replace(/(?<=^|[\s-]|\bo'|\bmc)\w/g, (char) => char.toUpperCase());
}

// Formats a year and optional month as "5/2020" or "2020"; null when the year is unknown
function formatMonthYear(
  year: number | null | undefined,
  month: number | null | undefined,
) {
  if (!year) return null;
  return month ? `${month}/${year}` : `${year}`;
}

// Abbreviates thousands to "K" and millions to "M" (rounded to one decimal)
function formatNumber(value: number) {
  if (Math.abs(value) >= 1000000) {
    return `${Math.round(value / 100000) / 10}M`;
  }

  if (Math.abs(value) >= 1000) {
    return `${Math.round(value / 100) / 10}K`;
  }

  return value.toLocaleString();
}

// Shows a dash in place of an empty table value (null, undefined or '')
function formatEmptyCell(value: string | number | null | undefined) {
  return value === null || value === undefined || value === '' ? '-' : value;
}

export {
  formatDate,
  formatEmptyCell,
  formatMonthYear,
  formatNumber,
  toTitleCase,
  pluralizeIsOrAreResolver,
};
