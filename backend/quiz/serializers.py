"""ModelSerializers with explicit field exposure and nested relations."""
from rest_framework import serializers

from .models import Exam, Option, Question


class OptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Option
        fields = ["id", "text", "is_correct"]
        read_only_fields = ["id"]


class ExamSerializer(serializers.ModelSerializer):
    question_ids = serializers.PrimaryKeyRelatedField(
        source="questions", many=True, read_only=True
    )

    class Meta:
        model = Exam
        fields = ["id", "title", "description", "created_at", "question_ids"]
        read_only_fields = ["id", "created_at"]


class QuestionSerializer(serializers.ModelSerializer):
    # Options travel nested inside the question; the exam travels as an id.
    exam = serializers.PrimaryKeyRelatedField(queryset=Exam.objects.all())
    options = OptionSerializer(many=True)

    class Meta:
        model = Question
        fields = ["id", "exam", "text", "options"]
        read_only_fields = ["id"]

    def validate_options(self, value):
        if len(value) < 2:
            raise serializers.ValidationError("At least two options are required.")
        correct = sum(1 for option in value if option.get("is_correct"))
        if correct != 1:
            raise serializers.ValidationError(
                "A question must have exactly one correct option."
            )
        return value

    def create(self, validated_data):
        options = validated_data.pop("options")
        question = Question.objects.create(**validated_data)
        for option in options:
            Option.objects.create(question=question, **option)
        return question

    def update(self, instance, validated_data):
        options = validated_data.pop("options", None)
        for field, value in validated_data.items():
            setattr(instance, field, value)
        instance.save()
        if options is not None:
            instance.options.all().delete()
            for option in options:
                Option.objects.create(question=instance, **option)
        return instance
