import type { ReactNode } from 'react';

const SECTION_CLASSES = 'border-t border-gray-light pt-7';
const DESCRIPTION_CLASSES = 'mb-4 text-gray-dark';

/**
 * A page section with a top divider, heading, and optional intro text
 * @param {string} title The section heading
 * @param {ReactNode} description Intro text shown under the heading
 * @param {string} className Extra classes, e.g. for spacing
 * @param {string} descriptionClassName Extra classes for the intro text
 */
function ContentSection({
  title,
  description,
  className,
  descriptionClassName,
  children,
}: {
  title: string;
  description?: ReactNode;
  className?: string;
  descriptionClassName?: string;
  children?: ReactNode;
}) {
  const classes = className
    ? `${SECTION_CLASSES} ${className}`
    : SECTION_CLASSES;
  const descriptionClasses = descriptionClassName
    ? `${DESCRIPTION_CLASSES} ${descriptionClassName}`
    : DESCRIPTION_CLASSES;

  return (
    <section className={classes}>
      <h2 className="mb-2 font-bold text-xl sm:text-2xl">{title}</h2>
      {description && <p className={descriptionClasses}>{description}</p>}
      {children}
    </section>
  );
}

export default ContentSection;
