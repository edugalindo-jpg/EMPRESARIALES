/** Exam API calls used by every screen. */
import api from './apiClient';

export async function listExams() {
  const { data } = await api.get('/exams/');
  return data;
}

export async function getExam(id) {
  const { data } = await api.get(`/exams/${id}/`);
  return data;
}

export async function createExam(payload) {
  const { data } = await api.post('/exams/', payload);
  return data;
}

export async function deleteExam(id) {
  await api.delete(`/exams/${id}/`);
}

export default { listExams, getExam, createExam, deleteExam };
