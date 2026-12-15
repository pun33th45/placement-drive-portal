import { useEffect, useState } from 'react';
import axios from 'axios';

function App() {
  const [result, setResult] = useState('Checking...');

  useEffect(() => {
    axios
      .get('/api/health')
      .then((res) => setResult(`Backend status: ${res.data.status}`))
      .catch((err) => setResult(`Backend unreachable: ${err.message}`));
  }, []);

  return (
    <main style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>Placement Drive Portal</h1>
      <p>{result}</p>
    </main>
  );
}

export default App;
