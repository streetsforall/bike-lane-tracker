import { Icon } from '@iconify/react';

/**
 * A centered icon link that opens a project's page in a new tab
 * @param {string} url The project page to link to
 * @param {string | null} projectName Used in the link's accessible label
 */
function MoreInfoLink({
  url,
  projectName,
}: {
  url: string;
  projectName: string | null;
}) {
  return (
    <div className="flex justify-center">
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="-m-1 p-1 text-blue"
        aria-label={`More info about ${projectName ?? 'this project'} (opens in new tab)`}
      >
        <Icon icon="material-symbols:open-in-new" className="text-xl" />
      </a>
    </div>
  );
}

export default MoreInfoLink;
