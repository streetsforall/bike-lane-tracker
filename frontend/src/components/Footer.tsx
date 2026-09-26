function Footer() {
  return (
    <footer className="flex flex-col items-center gap-1 border-t border-gray-light px-8 py-6 text-sm text-gray">
      <p>
        Built with care by the{' '}
        <a
          href="https://data.streetsforall.org/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          Streets for All Data/Dev Team
        </a>
      </p>
      <p>
        © 2026{' '}
        <a
          href="https://streetsforall.org/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          Streets for All
        </a>
      </p>
    </footer>
  );
}

export default Footer;
