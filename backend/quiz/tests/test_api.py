"""HTTP-level checks for lab 08 services."""
from rest_framework import status
from rest_framework.test import APITestCase

from quiz.models import Exam, Option, Question


class QuizAPITests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        cls.exam = Exam.objects.create(title="Python basics", description="Intro")
        cls.other_exam = Exam.objects.create(title="Django basics", description="DRF")

    def create_question(self, exam_id, text, options=None):
        payload = {
            "exam": exam_id,
            "text": text,
            "options": options
            or [
                {"text": "Right", "is_correct": True},
                {"text": "Wrong", "is_correct": False},
            ],
        }
        return self.client.post("/api/questions/", payload, format="json")

    def test_exam_crud_status_codes(self):
        listed = self.client.get("/api/exams/")
        self.assertEqual(listed.status_code, status.HTTP_200_OK)
        self.assertEqual(listed.data["count"], 2)

        created = self.client.post(
            "/api/exams/", {"title": "New exam", "description": "x"}, format="json"
        )
        self.assertEqual(created.status_code, status.HTTP_201_CREATED)
        exam_id = created.data["id"]

        self.assertEqual(self.client.get(f"/api/exams/{exam_id}/").status_code, 200)
        patched = self.client.patch(
            f"/api/exams/{exam_id}/", {"title": "Renamed"}, format="json"
        )
        self.assertEqual(patched.status_code, 200)
        self.assertEqual(self.client.delete(f"/api/exams/{exam_id}/").status_code, 204)

    def test_question_creation_with_nested_options(self):
        response = self.create_question(self.exam.id, "Which is correct?")
        self.assertEqual(response.status_code, 201, response.data)
        self.assertEqual(len(response.data["options"]), 2)
        self.assertEqual(response.data["options"][0]["is_correct"], True)
        self.assertEqual(Option.objects.count(), 2)

    def test_validation_requires_exactly_one_correct_option(self):
        no_correct = self.create_question(
            self.exam.id,
            "No correct option",
            [
                {"text": "A", "is_correct": False},
                {"text": "B", "is_correct": False},
            ],
        )
        self.assertEqual(no_correct.status_code, 400)
        self.assertIn("exactly one correct", str(no_correct.data["options"][0]))

        two_correct = self.create_question(
            self.exam.id,
            "Two correct options",
            [
                {"text": "A", "is_correct": True},
                {"text": "B", "is_correct": True},
            ],
        )
        self.assertEqual(two_correct.status_code, 400)

    def test_missing_field_and_wrong_type(self):
        missing = self.client.post(
            "/api/questions/", {"exam": self.exam.id}, format="json"
        )
        self.assertEqual(missing.status_code, 400)
        self.assertIn("text", missing.data)

        wrong_type = self.create_question(
            self.exam.id,
            "Wrong type",
            [
                {"text": "A", "is_correct": "maybe"},
                {"text": "B", "is_correct": False},
            ],
        )
        self.assertEqual(wrong_type.status_code, 400)

    def test_filter_search_and_pagination(self):
        for index in range(7):
            self.create_question(self.exam.id, f"Python question {index}")
        self.create_question(self.other_exam.id, "Django question")

        filtered = self.client.get(f"/api/questions/?exam={self.exam.id}")
        self.assertEqual(filtered.data["count"], 7)
        self.assertEqual(len(filtered.data["results"]), 5)
        self.assertIsNotNone(filtered.data["next"])

        searched = self.client.get("/api/questions/?search=Django")
        self.assertEqual(searched.data["count"], 1)

        second_page = self.client.get(filtered.data["next"])
        self.assertEqual(second_page.status_code, 200)
        self.assertEqual(len(second_page.data["results"]), 2)

    def test_question_update_and_delete(self):
        created = self.create_question(self.exam.id, "Original")
        question_id = created.data["id"]
        patched = self.client.patch(
            f"/api/questions/{question_id}/", {"text": "Updated"}, format="json"
        )
        self.assertEqual(patched.status_code, 200)
        self.assertEqual(self.client.delete(f"/api/questions/{question_id}/").status_code, 204)
        self.assertFalse(Question.objects.filter(pk=question_id).exists())
