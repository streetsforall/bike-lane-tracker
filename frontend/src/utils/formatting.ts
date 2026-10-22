function formatDate(rawDate: string | Date) {
  let date;

  // Timezone offset if prop is string
  if (typeof rawDate === 'string') {
    date = new Date(`${rawDate}T00:00:00-08:00`);
  } else {
    date = rawDate;
  }

  // Define format
  const dateOptions: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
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

// Abbreviates thousands to "k" and millions to "M" (rounded to one decimal), e.g. 24000 -> "24k", 7500 -> "7.5k", 3213555 -> "3.2M"
function formatNumber(value: number) {
  if (Math.abs(value) >= 1000000) {
    return `${Math.round(value / 100000) / 10}M`;
  }

  if (Math.abs(value) >= 1000) {
    return `${Math.round(value / 100) / 10}k`;
  }

  return value.toLocaleString();
}

export { formatDate, formatNumber, toTitleCase, pluralizeIsOrAreResolver };
