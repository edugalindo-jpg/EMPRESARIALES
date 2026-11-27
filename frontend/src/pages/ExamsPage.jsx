import { useState } from 'react';
import ExamList from '../components/ExamList';
import useExams from '../hooks/useExams';
import { deleteExam } from '../services/examService';

export default function ExamsPage() {
  const { exams, loading, error, retry, reload } = useExams();
  const [actionError, setActionError] = useState('');

  const handleDelete = async (id) => {
    setActionError('');
    try {
      await deleteExam(id);
      reload();
    } catch {
      setActionError('No se pudo eliminar el examen.');
    }
  };

  return (
    <section>
      <h1>Exámenes</h1>
      <p>Listado consumido desde Django REST Framework con Axios.</p>
      {actionError && <p className="error">{actionError}</p>}
      <ExamList
        exams={exams}
        loading={loading}
        error={error}
        onRetry={retry}
        onDelete={handleDelete}
      />
    </section>
  );
}
