import React, { useState }from 'react';
import './App.css'
import MainSection from './sections/MainSection/MainSection';
import Navbar from './assets/components/common/Navbar/Navbar';

export interface Item {
  id: string;
  name: string;
  image: string;
  color: string;
}

export interface ApiResponse {
  title: string;
  items: Item[];
}

const App: React.FC = () => {
  const [data, setData] = useState<ApiResponse | null>(null);

  return(
    <div>
      <Navbar onDataFetched={setData} />
      <MainSection data={data} />
    </div>
  );
}

export default App
