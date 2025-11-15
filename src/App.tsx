import './App.css';
import MilesCompletedSingleCity from './components/MilesCompletedSingleCity';

function App() {
  return (
    <>
      <div>
        <h1 className="mb-2">Bike Lane Tracker</h1>
        <div>
          <MilesCompletedSingleCity />
        </div>
      </div>
    </>
  );
}

export default App;
