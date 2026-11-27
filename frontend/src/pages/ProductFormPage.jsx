import React from 'react';
import { useParams } from 'react-router-dom';
import ProductForm from '../components/ProductForm';

export default function ProductFormPage() {
  const { id } = useParams();
  return <ProductForm productId={id} />;
}
