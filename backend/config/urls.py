"""Root URL configuration."""
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from quiz.views import ExamViewSet, QuestionViewSet, OptionViewSet

router = DefaultRouter()
router.register("exams", ExamViewSet, basename="exam")
router.register("questions", QuestionViewSet, basename="question")
router.register("options", OptionViewSet, basename="option")

urlpatterns = [path("api/", include(router.urls))]
