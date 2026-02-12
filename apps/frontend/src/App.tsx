import { BrowserRouter } from 'react-router-dom';

function App() {
  return (
    <BrowserRouter>
      <div style={{ padding: '2rem', fontFamily: 'system-ui' }}>
        <h1>🚀 API Mocks Platform</h1>
        <p>Frontend configurado correctamente.</p>
        <ul>
          <li>✅ React 18</li>
          <li>✅ Vite</li>
          <li>✅ TypeScript</li>
          <li>✅ React Router</li>
          <li>✅ Shared package conectado</li>
        </ul>
        <p style={{ marginTop: '2rem', color: '#666' }}>
          El proyecto está listo para empezar a desarrollar.
        </p>
      </div>
    </BrowserRouter>
  );
}

export default App;
