"""Load repeatable demo data for the browsable API."""
from django.core.management.base import BaseCommand

from quiz.models import Exam, Option, Question


class Command(BaseCommand):
    help = "Create demo exams, questions and options"

    def handle(self, *args, **options):
        python, django = self.ensure_exam("Python basics", "Intro to Python")
        self.ensure_question(python, "What is a list?", "A collection", "A function")
        self.ensure_question(python, "Which keyword defines a function?", "def", "func")
        self.ensure_question(python, "What does len() return?", "Length", "Type")
        self.ensure_question(python, "Which type is 3.5?", "float", "int")
        self.ensure_question(python, "How do you comment in Python?", "#", "//")
        self.ensure_question(python, "Which loop is infinite by default?", "while", "for")
        self.ensure_question(python, "What is True in Python?", "bool", "str")
        self.ensure_question(django, "Which framework powers this Django API?", "Django REST Framework", "Flask")
        self.stdout.write(self.style.SUCCESS("Quiz demo data ready."))

    def ensure_exam(self, title, description):
        exam, _ = Exam.objects.get_or_create(title=title, defaults={"description": description})
        return exam, Exam.objects.get_or_create(title="Django basics", defaults={"description": "REST framework"})[0]

    def ensure_question(self, exam, text, right, wrong):
        question, created = Question.objects.get_or_create(exam=exam, text=text)
        if created:
            Option.objects.create(question=question, text=right, is_correct=True)
            Option.objects.create(question=question, text=wrong, is_correct=False)
