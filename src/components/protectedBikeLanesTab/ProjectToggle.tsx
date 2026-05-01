import * as Tabs from '@radix-ui/react-tabs';
import ProjectsCompletedAllTime from './projectsCompletedAllTime';
import ProjectsCurrentYear from './projectsCurrentYear';
import type { RawProjects } from '../../@types/rawProject';

function ProjectToggle({ projects }: { projects: RawProjects }) {
  const toggles = [
    {
      id: '2025',
      title: '2025 Projects',
      content: <ProjectsCurrentYear projects={projects} />,
    },
    {
      id: 'all-time',
      title: 'Completed All-Time',
      content: <ProjectsCompletedAllTime />,
    },
  ];

  return (
    <section>
      <h2 className="mb-6 font-bold text-2xl">
        SF Protected Bike Lane Projects
      </h2>

      <Tabs.Root className="flex flex-col" defaultValue={toggles[0].id}>
        <Tabs.List
          className="flex shrink-0 justify-start"
          aria-label="Projects"
        >
          {
            // Toggles
            toggles.map((toggle) => (
              <Tabs.Trigger
                className="group flex cursor-pointer select-none items-center gap-4 px-3 py-2 first:rounded-l-lg last:rounded-r-lg border not-first:border-l-0 border-gray-light leading-tight text-lg text-gray
                data-[state=active]:bg-orange-light data-[state=active]:not-first:border-l data-[state=active]:border-orange data-[state=active]:not-first:-ml-[1px] data-[state=active]:text-gray-dark"
                value={toggle.id}
                key={toggle.id}
              >
                {toggle.title}
              </Tabs.Trigger>
            ))
          }
        </Tabs.List>

        {
          // Toggle contents
          toggles.map((toggle) => (
            <Tabs.Content
              className="grow pt-6"
              value={toggle.id}
              key={toggle.id}
            >
              {toggle.content}
            </Tabs.Content>
          ))
        }
      </Tabs.Root>
    </section>
  );
}

export default ProjectToggle;
