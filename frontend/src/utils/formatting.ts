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

export { formatDate, pluralizeIsOrAreResolver };
