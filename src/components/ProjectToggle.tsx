import * as Tabs from '@radix-ui/react-tabs';

function ProjectToggle() {
  return (
    <Tabs.Root className="flex flex-col" defaultValue="tab-1">
      <div className="flex gap-2 items-center">
        <span className="text-lg">View</span>

        <Tabs.List
          className="flex shrink-0 justify-start"
          aria-label="Manage your account"
        >
          <Tabs.Trigger
            className="group flex cursor-pointer select-none items-center gap-4 px-3 py-2 first:rounded-l-lg last:rounded-r-lg border not-first:border-l-0 border-gray-light leading-tight text-lg text-gray
                data-[state=active]:bg-orange-light data-[state=active]:not-first:border-l data-[state=active]:border-orange data-[state=active]:not-first:-ml-[1px] data-[state=active]:text-gray-dark"
            value="tab-1"
          >
            2025 Projects
          </Tabs.Trigger>
          <Tabs.Trigger
            className="group flex cursor-pointer select-none items-center gap-4 px-3 py-2 first:rounded-l-lg last:rounded-r-lg border not-first:border-l-0 border-gray-light leading-tight text-lg
                data-[state=active]:bg-orange-light data-[state=active]:not-first:border-l data-[state=active]:border-orange data-[state=active]:not-first:-ml-[1px] text-gray data-[state=active]:text-gray-dark"
            value="tab-2"
          >
            Completed All-Time
          </Tabs.Trigger>
        </Tabs.List>
      </div>

      <Tabs.Content className="grow pt-6" value="tab-1">
        2025 Projects content
      </Tabs.Content>
      <Tabs.Content className="grow pt-6" value="tab-2">
        Completed All-Time content
      </Tabs.Content>
    </Tabs.Root>
  );
}

export default ProjectToggle;
