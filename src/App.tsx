import * as Tabs from '@radix-ui/react-tabs';
import '@fontsource-variable/inter';
import './App.css';
import bikerIcon from './assets/biker-icon.png';
import networkIcon from './assets/network-icon.png';
import BikeNetworkCoverageTab from './components/BikeNetworkCoverageTab';
import ProtectedBikeLanesTab from './components/ProtectedBikeLanesTab';

function App() {
  // TODO: Insert actual data
  const tabs = [
    {
      id: 'bike-lanes',
      title: 'Protected Bike Lanes',
      stat: '4.3 mi',
      subtitle: 'completed in 2025',
      icon: bikerIcon,
      content: <ProtectedBikeLanesTab />,
    },
    {
      id: 'bike-network',
      title: 'Bike Network Coverage',
      stat: '27%',
      subtitle: 'as of August 2025',
      icon: networkIcon,
      content: <BikeNetworkCoverageTab />,
    },
  ];

  return (
    <div className="container mx-auto">
      <h1 className="mb-12 font-bold text-3xl">
        San Francisco: Protected Bike Network Tracker
      </h1>

      <Tabs.Root className="flex flex-col" defaultValue={tabs[0].id}>
        <Tabs.List
          className="flex gap-2 shrink-0 justify-start border-b border-gray-light"
          aria-label="View"
        >
          {
            // Tabs
            tabs.map((tab) => (
              <Tabs.Trigger
                className="group flex cursor-pointer select-none items-center gap-4 px-4 py-2 rounded-t-lg border border-b-0 border-gray-light
              data-[state=active]:bg-orange-light data-[state=active]:border-[3px] data-[state=active]:border-orange data-[state=active]:px-3.5 data-[state=active]:pt-1.5 data-[state=active]:pb-[5px]"
                value={tab.id}
                key={tab.id}
              >
                <img
                  src={tab.icon}
                  className="h-20 grayscale group-data-[state=active]:grayscale-0"
                />

                <div className="flex flex-col items-start">
                  <span className="leading-tight text-lg">{tab.title}</span>
                  <span className="leading-tight font-bold text-3xl">
                    {tab.stat}
                  </span>
                  <span className="leading-tight text-lg text-gray">
                    {tab.subtitle}
                  </span>
                </div>
              </Tabs.Trigger>
            ))
          }
        </Tabs.List>

        {
          // Tab contents
          tabs.map((tab) => (
            <Tabs.Content className="grow pt-12" value={tab.id} key={tab.id}>
              {tab.content}
            </Tabs.Content>
          ))
        }
      </Tabs.Root>
    </div>
  );
}

export default App;
