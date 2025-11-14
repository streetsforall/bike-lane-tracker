import * as Tabs from '@radix-ui/react-tabs';
import './App.css';
import bikerIcon from './assets/biker-icon.png';
import networkIcon from './assets/network-icon.png';

function App() {
  const tabs = [
    {
      id: 'bike-lanes',
      title: 'Protected Bike Lanes',
      stat: '4.3 mi',
      subtitle: 'completed in 2025',
      icon: bikerIcon,
      content: 'Protected Bike Lanes tab',
    },
    {
      id: 'bike-network',
      title: 'Bike Network Coverage',
      stat: '27%',
      subtitle: 'as of August 2025',
      icon: networkIcon,
      content: 'Bike Network Coverage tab',
    },
  ];

  return (
    <div className="container mx-auto">
      <h1 className="mb-12 font-bold text-3xl">
        San Francisco: Protected Bike Network Tracker
      </h1>

      <Tabs.Root className="flex flex-col" defaultValue={tabs[0].id}>
        <Tabs.List
          className="flex gap-2 shrink-0 justify-start border-b border-[#D9D9D9]"
          aria-label="Manage your account"
        >
          {tabs.map((tab) => (
            <Tabs.Trigger
              className="group flex cursor-pointer select-none items-center gap-4 px-4 py-2 outline-none rounded-t-lg border border-b-0 border-[#D9D9D9] data-[state=active]:border-[3px] data-[state=active]:bg-[#fef1eb] data-[state=active]:border-[#F97A43] data-[state=active]:px-3.5 data-[state=active]:pt-1.5 data-[state=active]:pb-[5px]"
              value={tab.id}
            >
              <img
                src={tab.icon}
                className="grayscale group-data-[state=active]:grayscale-0 h-20"
              />

              <div className="flex flex-col items-start">
                <span className="leading-tight text-lg">{tab.title}</span>
                <span className="leading-tight font-bold text-3xl">
                  {tab.stat}
                </span>
                <span className="leading-tight text-lg text-[#757575]">
                  {tab.subtitle}
                </span>
              </div>
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        {tabs.map((tab) => (
          <Tabs.Content className="grow pt-12" value={tab.id}>
            {tab.content}
          </Tabs.Content>
        ))}
      </Tabs.Root>
    </div>
  );
}

export default App;
