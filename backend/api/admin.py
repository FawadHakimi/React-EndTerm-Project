from django.contrib import admin
from .models import University, Program, Application, Submission, Favorite

admin.site.register(University)
admin.site.register(Program)
admin.site.register(Application)
admin.site.register(Submission)
admin.site.register(Favorite)