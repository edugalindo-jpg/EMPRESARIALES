import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import CatalogPage from './pages/CatalogPage';
import ExamsPage from './pages/ExamsPage';
import NewExamPage from './pages/NewExamPage';
import ProductFormPage from './pages/ProductFormPage';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <nav className="topbar">
        <Link to="/catalog">Catálogo</Link>
        <Link to="/products/new">Nuevo producto</Link>
        <Link to="/">Exámenes</Link>
        <Link to="/new">Nuevo examen</Link>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<ExamsPage />} />
          <Route path="/new" element={<NewExamPage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/products/new" element={<ProductFormPage />} />
          <Route path="/products/:id/edit" element={<ProductFormPage />} />
        </Routes>
      </main>
    </BrowserRouter>
  </React.StrictMode>,
);
