import * as Tabs from '@radix-ui/react-tabs';
import './App.css';
import bikerIcon from './assets/biker-icon.png';
import networkIcon from './assets/network-icon.png';

function App() {
  return (
    <div className="container mx-auto">
      <h1 className="mb-12 font-bold text-3xl">
        San Francisco: Protected Bike Network Tracker
      </h1>

      <Tabs.Root className="flex flex-col" defaultValue="tab1">
        <Tabs.List
          className="flex gap-2 shrink-0 justify-start border-b border-[#D9D9D9]"
          aria-label="Manage your account"
        >
          <Tabs.Trigger
            className="group flex cursor-pointer select-none items-center gap-4 bg-white px-4 py-2 outline-none rounded-t-lg border border-b-0 border-[#D9D9D9] data-[state=active]:border-[3px] data-[state=active]:bg-[#fef1eb] data-[state=active]:border-[#F97A43] data-[state=active]:px-3.5 data-[state=active]:pt-1.5 data-[state=active]:pb-[5px]"
            value="tab1"
          >
            <img
              src={bikerIcon}
              className="grayscale group-data-[state=active]:grayscale-0 h-20"
            />

            <div className="flex flex-col items-start">
              <span className="leading-tight text-lg">
                Protected Bike Lanes
              </span>
              <span className="leading-tight font-bold text-3xl">4.3 mi</span>
              <span className="leading-tight text-lg text-[#757575]">
                completed in 2025
              </span>
            </div>
          </Tabs.Trigger>
          <Tabs.Trigger
            className="group flex cursor-pointer select-none items-center gap-4 bg-white px-4 py-2 outline-none rounded-t-lg border border-b-0 border-[#D9D9D9] data-[state=active]:border-[3px] data-[state=active]:bg-[#fef1eb] data-[state=active]:border-[#F97A43] data-[state=active]:px-3.5 data-[state=active]:pt-1.5 data-[state=active]:pb-[5px]"
            value="tab2"
          >
            <img
              src={networkIcon}
              className="grayscale group-data-[state=active]:grayscale-0 h-20"
            />

            <div className="flex flex-col items-start">
              <span className="leading-tight text-lg">
                Bike Network Coverage
              </span>
              <span className="leading-tight font-bold text-3xl">27%</span>
              <span className="leading-tight text-lg text-[#757575]">
                as of August 2025
              </span>
            </div>
          </Tabs.Trigger>
        </Tabs.List>

        <Tabs.Content className="grow pt-12" value="tab1">
          Protected Bike Lanes tab
        </Tabs.Content>
        <Tabs.Content className="grow pt-12" value="tab2">
          Bike Network Coverage tab
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
}

export default App;
