from django.conf import settings
from rest_framework import viewsets
from rest_framework.decorators import action, api_view
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView

from .filters import SubmissionFilter, UniversityFilter
from .google_auth import (
    GoogleTokenError,
    GoogleUnavailableError,
    get_or_create_google_user,
    verify_google_id_token,
)
from .models import Application, Favorite, Program, Submission, University
from .serializers import (
    ApplicationSerializer,
    EmailTokenObtainPairSerializer,
    FavoriteCreateSerializer,
    FavoriteSerializer,
    FavoriteSyncSerializer,
    GoogleLoginSerializer,
    SendApplicationSerializer,
    SignupSerializer,
    SubmissionSerializer,
    UniversityDetailSerializer,
    UniversityListSerializer,
    UserSerializer,
)
from .services import refresh_statuses, send_application


@api_view(["GET"])
def health(request):
    return Response({"status": "ok", "message": "Kazakhstan Applications Hub API"})


# ---------- Auth ----------


class SignupView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = SignupSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "user": UserSerializer(user).data,
                "access": str(refresh.access_token),
                "refresh": str(refresh),
            },
            status=201,
        )


class LoginView(TokenObtainPairView):
    serializer_class = EmailTokenObtainPairSerializer


class GoogleLoginView(APIView):
    """
    POST {"id_token": "<Firebase ID token>"} -> same answer as signup/login.
    Creates the account on the first Google sign-in (201), signs in after (200).
    """

    permission_classes = [AllowAny]

    def post(self, request):
        if not settings.FIREBASE_PROJECT_ID:
            return Response(
                {"detail": "Google sign-in is not set up on this server."}, status=503
            )

        serializer = GoogleLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            profile = verify_google_id_token(serializer.validated_data["id_token"])
        except GoogleUnavailableError as exc:
            return Response({"detail": str(exc)}, status=503)
        except GoogleTokenError as exc:
            return Response({"detail": str(exc)}, status=401)

        user, created = get_or_create_google_user(profile["email"], profile["name"])
        if not user.is_active:
            return Response({"detail": "This account is disabled."}, status=403)

        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "user": UserSerializer(user).data,
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "created": created,
            },
            status=201 if created else 200,
        )


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)


# ---------- Universities ----------


class UniversityViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    queryset = University.objects.all()
    filterset_class = UniversityFilter
    search_fields = ["name", "city"]
    ordering_fields = ["rank", "name", "tuition_per_year", "students_count", "founded_year"]
    # Most famous first, then A-Z
    ordering = ["rank", "name"]

    def get_serializer_class(self):
        if self.action == "retrieve":
            return UniversityDetailSerializer
        return UniversityListSerializer

    def get_queryset(self):
        queryset = University.objects.all()
        if self.action == "retrieve":
            queryset = queryset.prefetch_related("programs")
        return queryset


@api_view(["GET"])
def filter_options(request):
    cities = (
        University.objects.order_by("city").values_list("city", flat=True).distinct()
    )
    languages = set()
    for value in University.objects.values_list("languages", flat=True).distinct():
        languages.update(value.split(","))

    return Response(
        {
            "cities": list(cities),
            "types": [value for value, _ in University.TYPE_CHOICES],
            "languages": sorted(languages),
            "degree_levels": [value for value, _ in Program.DEGREE_CHOICES],
        }
    )


# ---------- Applications (private, full CRUD + send) ----------


class ApplicationViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = ApplicationSerializer
    ordering_fields = ["created_at", "full_name"]
    ordering = ["-created_at"]

    def get_queryset(self):
        # IMPORTANT: users only see their own applications
        return Application.objects.filter(owner=self.request.user)

    def perform_create(self, serializer):
        # One application per user: it is edited, not created again
        if Application.objects.filter(owner=self.request.user).exists():
            raise ValidationError(
                {"detail": "You already have an application. Edit it instead."}
            )
        serializer.save(owner=self.request.user)

    @action(detail=True, methods=["post"])
    def send(self, request, pk=None):
        # get_object() only finds the user's own application (else 404)
        application = self.get_object()

        serializer = SendApplicationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        result = send_application(application, serializer.validated_data["items"])
        sent_count = len(result["created"])

        if sent_count:
            noun = "university" if sent_count == 1 else "universities"
            message = f"Sent to {sent_count} {noun}"
        else:
            message = "Nothing was sent"

        return Response(
            {
                "message": message,
                "sent_count": sent_count,
                "skipped_count": len(result["skipped"]),
                "skipped": result["skipped"],
                "invalid": result["invalid"],
                "submissions": SubmissionSerializer(result["created"], many=True).data,
            },
            status=201 if sent_count else 200,
        )


# ---------- Submissions (private, read only) ----------


class SubmissionViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = SubmissionSerializer
    filterset_class = SubmissionFilter
    search_fields = ["university__name", "university__city"]
    ordering_fields = ["submitted_at", "status"]
    ordering = ["-submitted_at"]

    def get_queryset(self):
        # Move statuses forward first, then return only this user's submissions
        refresh_statuses(self.request.user)
        return Submission.objects.filter(
            application__owner=self.request.user
        ).select_related("university", "program", "application")


# ---------- Favorites (private) ----------


class FavoriteListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        favorites = Favorite.objects.filter(user=request.user).select_related(
            "university"
        )
        return Response(FavoriteSerializer(favorites, many=True).data)

    def post(self, request):
        serializer = FavoriteCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        favorite, created = Favorite.objects.get_or_create(
            user=request.user, university=serializer.validated_data["university"]
        )
        return Response(
            FavoriteSerializer(favorite).data, status=201 if created else 200
        )


class FavoriteDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, university_id):
        deleted, _ = Favorite.objects.filter(
            user=request.user, university_id=university_id
        ).delete()
        if not deleted:
            return Response({"detail": "Not found."}, status=404)
        return Response(status=204)


class FavoriteSyncView(APIView):
    """Used after login to save the guest's local favorites to the account."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = FavoriteSyncSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        ids = serializer.validated_data["university_ids"]

        valid_ids = University.objects.filter(pk__in=ids).values_list("pk", flat=True)
        for university_id in valid_ids:
            Favorite.objects.get_or_create(
                user=request.user, university_id=university_id
            )

        favorites = Favorite.objects.filter(user=request.user).select_related(
            "university"
        )
        return Response(FavoriteSerializer(favorites, many=True).data)