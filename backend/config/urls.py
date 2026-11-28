from django.conf import settings
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("api.urls")),
]

# Browser login for testing the API (local only)
if settings.DEBUG:
    urlpatterns += [path("api-auth/", include("rest_framework.urls"))]