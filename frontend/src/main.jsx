import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import ExamsPage from './pages/ExamsPage';
import NewExamPage from './pages/NewExamPage';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <nav className="topbar">
        <Link to="/">Exámenes</Link>
        <Link to="/new">Nuevo examen</Link>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<ExamsPage />} />
          <Route path="/new" element={<NewExamPage />} />
        </Routes>
      </main>
    </BrowserRouter>
  </React.StrictMode>,
);
