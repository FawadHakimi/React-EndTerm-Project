import re
from datetime import date

from django.contrib.auth import get_user_model
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import Application, Favorite, Program, Submission, University
from .rankings import UNRANKED

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "email", "first_name", "date_joined"]


class SignupSerializer(serializers.Serializer):
    email = serializers.EmailField()
    first_name = serializers.CharField(max_length=50, required=False, allow_blank=True)
    password = serializers.CharField(write_only=True)
    password_confirm = serializers.CharField(write_only=True)

    def validate_email(self, value):
        value = value.lower().strip()
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError(
                "An account with this email already exists."
            )
        return value

    def validate_password(self, value):
        errors = []
        if len(value) < 8:
            errors.append("Password must be at least 8 characters.")
        if not re.search(r"\d", value):
            errors.append("Password must contain at least one number.")
        if not re.search(r"[^A-Za-z0-9]", value):
            errors.append("Password must contain at least one special character.")
        if errors:
            raise serializers.ValidationError(errors)
        return value

    def validate(self, attrs):
        if attrs["password"] != attrs["password_confirm"]:
            raise serializers.ValidationError(
                {"password_confirm": "Passwords do not match."}
            )
        return attrs

    def create(self, validated_data):
        email = validated_data["email"]
        # We use the email as the username
        return User.objects.create_user(
            username=email,
            email=email,
            password=validated_data["password"],
            first_name=validated_data.get("first_name", ""),
        )


class GoogleLoginSerializer(serializers.Serializer):
    id_token = serializers.CharField(max_length=4096, trim_whitespace=True)


class EmailTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Login with email + password instead of username + password."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["email"] = serializers.EmailField(write_only=True)
        self.fields["username"].required = False

    def validate(self, attrs):
        attrs["username"] = attrs.pop("email").lower().strip()
        data = super().validate(attrs)
        data["user"] = UserSerializer(self.user).data
        return data

class ProgramSerializer(serializers.ModelSerializer):
    class Meta:
        model = Program
        fields = [
            "id",
            "name",
            "degree_level",
            "field_of_study",
            "language",
            "duration_years",
        ]


class UniversityListSerializer(serializers.ModelSerializer):
    languages = serializers.SerializerMethodField()
    rank = serializers.SerializerMethodField()

    class Meta:
        model = University
        fields = [
            "id",
            "name",
            "city",
            "type",
            "founded_year",
            "languages",
            "tuition_per_year",
            "has_dormitory",
            "has_scholarships",
            "students_count",
            "rank",
        ]

    def get_languages(self, obj):
        return obj.languages.split(",")

    def get_rank(self, obj):
        # null for universities that are not in the famous list
        return None if obj.rank >= UNRANKED else obj.rank


class UniversityDetailSerializer(UniversityListSerializer):
    programs = ProgramSerializer(many=True, read_only=True)

    class Meta(UniversityListSerializer.Meta):
        fields = UniversityListSerializer.Meta.fields + [
            "website",
            "description",
            "programs",
        ]

class ApplicationSerializer(serializers.ModelSerializer):
    submissions_count = serializers.IntegerField(
        source="submissions.count", read_only=True
    )

    class Meta:
        model = Application
        fields = [
            "id",
            "full_name",
            "nationality",
            "date_of_birth",
            "passport_number",
            "phone_number",
            "education_level",
            "school_name",
            "graduation_year",
            "gpa",
            "gpa_scale",
            "language_test",
            "language_score",
            "motivation_text",
            "extracurricular_activities",
            "submissions_count",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]
        # The database allows empty values only for old records; new data must have them
        extra_kwargs = {
            "graduation_year": {"required": True, "allow_null": False},
            "gpa": {"required": True, "allow_null": False},
            "passport_number": {"required": True, "allow_blank": False},
            "phone_number": {"required": True, "allow_blank": False},
            "school_name": {"required": True, "allow_blank": False},
        }

    def validate_passport_number(self, value):
        value = re.sub(r"\s", "", value).upper()
        if not re.fullmatch(r"[A-Z0-9]{6,12}", value):
            raise serializers.ValidationError(
                "Passport number must be 6-12 letters or digits."
            )
        return value

    def validate_phone_number(self, value):
        value = value.strip()
        digits = re.sub(r"\D", "", value)
        if not re.fullmatch(r"\+?[0-9 ()-]+", value) or not 7 <= len(digits) <= 15:
            raise serializers.ValidationError(
                "Enter a valid phone number, for example +7 701 123 4567."
            )
        return value

    def validate_school_name(self, value):
        value = value.strip()
        if len(value) < 2:
            raise serializers.ValidationError("School name is too short.")
        return value

    def validate_graduation_year(self, value):
        this_year = date.today().year
        if not 1950 <= value <= this_year + 1:
            raise serializers.ValidationError(
                f"Graduation year must be between 1950 and {this_year + 1}."
            )
        return value

    def validate_extracurricular_activities(self, value):
        value = value.strip()
        if len(value) > 2000:
            raise serializers.ValidationError("Please keep it under 2000 characters.")
        return value

    def validate_full_name(self, value):
        value = value.strip()
        if len(value) < 2:
            raise serializers.ValidationError("Full name is too short.")
        return value

    def validate_date_of_birth(self, value):
        today = date.today()
        if value >= today:
            raise serializers.ValidationError("Date of birth must be in the past.")
        age = today.year - value.year
        if age < 14 or age > 80:
            raise serializers.ValidationError("Age must be between 14 and 80.")
        return value

    def validate_motivation_text(self, value):
        value = value.strip()
        if len(value) < 30:
            raise serializers.ValidationError(
                "Motivation text must be at least 30 characters."
            )
        return value

    def validate(self, attrs):
        # On PATCH (partial update) some fields may be missing, so we
        # fall back to the saved values.
        test = attrs.get("language_test") or getattr(
            self.instance, "language_test", None
        )
        score = attrs.get("language_score")
        if score is None:
            score = getattr(self.instance, "language_score", None)

        scale = attrs.get("gpa_scale") or getattr(self.instance, "gpa_scale", "4")
        gpa = attrs.get("gpa")
        if gpa is None:
            gpa = getattr(self.instance, "gpa", None)
        if gpa is not None and not (0 <= gpa <= int(scale)):
            raise serializers.ValidationError(
                {"gpa": f"GPA must be between 0 and {scale} on this scale."}
            )

        if test and score is not None:
            if test == "ielts" and not (0 <= score <= 9):
                raise serializers.ValidationError(
                    {"language_score": "IELTS score must be between 0 and 9."}
                )
            if test == "toefl" and not (0 <= score <= 120):
                raise serializers.ValidationError(
                    {"language_score": "TOEFL score must be between 0 and 120."}
                )
        return attrs


class FavoriteSerializer(serializers.ModelSerializer):
    university = UniversityListSerializer(read_only=True)

    class Meta:
        model = Favorite
        fields = ["id", "university", "created_at"]


class FavoriteCreateSerializer(serializers.Serializer):
    university = serializers.PrimaryKeyRelatedField(queryset=University.objects.all())


class FavoriteSyncSerializer(serializers.Serializer):
    university_ids = serializers.ListField(
        child=serializers.IntegerField(), allow_empty=True, max_length=200
    )

class SubmissionSerializer(serializers.ModelSerializer):
    university_name = serializers.CharField(source="university.name", read_only=True)
    university_city = serializers.CharField(source="university.city", read_only=True)
    program_name = serializers.CharField(
        source="program.name", read_only=True, default=None
    )
    application_name = serializers.CharField(
        source="application.full_name", read_only=True
    )
    status_label = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = Submission
        fields = [
            "id",
            "application",
            "application_name",
            "university",
            "university_name",
            "university_city",
            "program",
            "program_name",
            "status",
            "status_label",
            "submitted_at",
        ]
        read_only_fields = fields


class SendItemSerializer(serializers.Serializer):
    university = serializers.IntegerField()
    program = serializers.IntegerField(required=False, allow_null=True)


class SendApplicationSerializer(serializers.Serializer):
    items = SendItemSerializer(many=True, allow_empty=False)

    def validate_items(self, value):
        if len(value) > 50:
            raise serializers.ValidationError(
                "You can send to at most 50 universities at once."
            )
        return value