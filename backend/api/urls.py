from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from . import views

router = DefaultRouter()
router.register("universities", views.UniversityViewSet, basename="university")
router.register("applications", views.ApplicationViewSet, basename="application")
router.register("submissions", views.SubmissionViewSet, basename="submission")

urlpatterns = [
    path("health/", views.health),
    path("auth/signup/", views.SignupView.as_view()),
    path("auth/login/", views.LoginView.as_view()),
    path("auth/google/", views.GoogleLoginView.as_view()),
    path("auth/refresh/", TokenRefreshView.as_view()),
    path("auth/me/", views.MeView.as_view()),
    path("filter-options/", views.filter_options),
    path("favorites/", views.FavoriteListView.as_view()),
    path("favorites/sync/", views.FavoriteSyncView.as_view()),
    path("favorites/<int:university_id>/", views.FavoriteDetailView.as_view()),
    path("", include(router.urls)),
]