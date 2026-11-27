"""ViewSets for the three quiz resources."""
from rest_framework import viewsets

from .models import Exam, Option, Question
from .serializers import ExamSerializer, OptionSerializer, QuestionSerializer


class ExamViewSet(viewsets.ModelViewSet):
    queryset = Exam.objects.all()
    serializer_class = ExamSerializer


class QuestionViewSet(viewsets.ModelViewSet):
    serializer_class = QuestionSerializer

    def get_queryset(self):
        queryset = Question.objects.select_related("exam").prefetch_related("options")
        exam = self.request.query_params.get("exam")
        search = self.request.query_params.get("search")
        if exam:
            queryset = queryset.filter(exam_id=exam)
        if search:
            queryset = queryset.filter(text__icontains=search)
        return queryset


class OptionViewSet(viewsets.ModelViewSet):
    queryset = Option.objects.all()
    serializer_class = OptionSerializer
