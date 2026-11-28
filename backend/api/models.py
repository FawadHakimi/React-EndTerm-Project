from django.conf import settings
from django.db import models


class University(models.Model):
    TYPE_CHOICES = [
        ("state", "State"),
        ("private", "Private"),
        ("national", "National"),
    ]

    name = models.CharField(max_length=200)
    city = models.CharField(max_length=100)
    type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    founded_year = models.PositiveIntegerField()
    # Example: "Kazakh,Russian,English"
    languages = models.CharField(max_length=100)
    tuition_per_year = models.PositiveIntegerField(help_text="Approximate, in USD")
    has_dormitory = models.BooleanField(default=False)
    has_scholarships = models.BooleanField(default=False)
    students_count = models.PositiveIntegerField()
    website = models.URLField(blank=True)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ["name"]
        verbose_name_plural = "universities"

    def __str__(self):
        return self.name


class Program(models.Model):
    DEGREE_CHOICES = [
        ("bachelor", "Bachelor"),
        ("master", "Master"),
    ]

    university = models.ForeignKey(
        University, on_delete=models.CASCADE, related_name="programs"
    )
    name = models.CharField(max_length=200)
    degree_level = models.CharField(max_length=20, choices=DEGREE_CHOICES)
    field_of_study = models.CharField(max_length=100)
    language = models.CharField(max_length=50)
    duration_years = models.PositiveSmallIntegerField()

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return f"{self.name} ({self.university.name})"


class Application(models.Model):
    EDUCATION_CHOICES = [
        ("high_school", "High school"),
        ("bachelor", "Bachelor"),
        ("other", "Other"),
    ]
    TEST_CHOICES = [
        ("ielts", "IELTS"),
        ("toefl", "TOEFL"),
    ]

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="applications",
    )
    full_name = models.CharField(max_length=150)
    nationality = models.CharField(max_length=100)
    date_of_birth = models.DateField()
    education_level = models.CharField(max_length=20, choices=EDUCATION_CHOICES)
    language_test = models.CharField(max_length=10, choices=TEST_CHOICES)
    language_score = models.DecimalField(max_digits=5, decimal_places=1)
    motivation_text = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.full_name} (by {self.owner})"


class Submission(models.Model):
    STATUS_CHOICES = [
        ("submitted", "Submitted"),
        ("under_review", "Under Review"),
        ("accepted", "Accepted"),
        ("rejected", "Rejected"),
    ]

    application = models.ForeignKey(
        Application, on_delete=models.CASCADE, related_name="submissions"
    )
    university = models.ForeignKey(
        University, on_delete=models.CASCADE, related_name="submissions"
    )
    program = models.ForeignKey(
        Program,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="submissions",
    )
    status = models.CharField(
        max_length=20, choices=STATUS_CHOICES, default="submitted"
    )
    submitted_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-submitted_at"]
        # One application cannot be sent to the same university twice
        constraints = [
            models.UniqueConstraint(
                fields=["application", "university"],
                name="unique_application_university",
            )
        ]

    def __str__(self):
        return f"{self.application.full_name} -> {self.university.name}"


class Favorite(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="favorites",
    )
    university = models.ForeignKey(
        University, on_delete=models.CASCADE, related_name="favorited_by"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["user", "university"], name="unique_user_university_favorite"
            )
        ]

    def __str__(self):
        return f"{self.user} likes {self.university.name}"