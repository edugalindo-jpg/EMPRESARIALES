import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createExam } from '../../services/examService';

export default function ExamForm() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await createExam({ title, description });
      navigate('/');
    } catch (requestError) {
      const data = requestError.response?.data || {};
      const message = Object.entries(data)
        .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
        .join(' | ');
      setError(message || 'No se pudo guardar el examen.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="form">
      <h2>Nuevo examen</h2>
      <label>
        Título
        <input value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>
      <label>
        Descripción
        <input
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit">Guardar</button>
    </form>
  );
}
