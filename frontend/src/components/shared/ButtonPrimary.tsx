import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

const BUTTON_PRIMARY_CLASSES =
  'inline-block cursor-pointer rounded-lg border border-green bg-green-light px-8 py-3 font-semibold text-black no-underline! transition-colors hover:bg-green';

/**
 * A call-to-action link styled as a button
 * @param {string} url The in-app route or URL to link to
 * @param {boolean} isExternal Render a plain anchor that opens in a new tab instead of react-router's Link
 * @param {string} className Extra classes, e.g. for spacing
 */
function ButtonPrimary({
  url,
  isExternal = false,
  className,
  children,
}: {
  url: string;
  isExternal?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const classes = className
    ? `${BUTTON_PRIMARY_CLASSES} ${className}`
    : BUTTON_PRIMARY_CLASSES;

  if (isExternal) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className={classes}
      >
        {children}
      </a>
    );
  }

  return (
    <Link to={url} className={classes}>
      {children}
    </Link>
  );
}

export default ButtonPrimary;
