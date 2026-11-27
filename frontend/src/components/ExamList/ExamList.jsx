import { Link } from 'react-router-dom';

export default function ExamList({ exams, loading, error, onRetry, onDelete }) {
  if (loading) {
    return (
      <div className="skeleton" aria-busy="true">
        <div className="skeleton-line" />
        <div className="skeleton-line" />
        <div className="skeleton-line" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-panel" role="alert">
        <p>{error}</p>
        <button type="button" onClick={onRetry}>
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <>
      <table>
        <thead>
          <tr>
            <th>Id</th>
            <th>Título</th>
            <th>Descripción</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {exams.map((exam) => (
            <tr key={exam.id}>
              <td>{exam.id}</td>
              <td>{exam.title}</td>
              <td>{exam.description || '—'}</td>
              <td>
                <button type="button" onClick={() => onDelete(exam.id)}>
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Link to="/new">Nuevo examen</Link>
    </>
  );
}
