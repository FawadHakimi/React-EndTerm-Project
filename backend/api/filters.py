from django_filters import rest_framework as filters

from .models import Submission, University


class UniversityFilter(filters.FilterSet):
    city = filters.CharFilter(field_name="city", lookup_expr="iexact")
    type = filters.ChoiceFilter(choices=University.TYPE_CHOICES)
    language = filters.CharFilter(method="filter_language")
    min_tuition = filters.NumberFilter(field_name="tuition_per_year", lookup_expr="gte")
    max_tuition = filters.NumberFilter(field_name="tuition_per_year", lookup_expr="lte")
    has_dormitory = filters.BooleanFilter(field_name="has_dormitory")
    has_scholarship = filters.BooleanFilter(field_name="has_scholarships")
    degree_level = filters.CharFilter(method="filter_degree_level")

    class Meta:
        model = University
        fields = []

    def filter_language(self, queryset, name, value):
        return queryset.filter(languages__icontains=value)

    def filter_degree_level(self, queryset, name, value):
        # A university matches if at least one of its programs has this degree level
        return queryset.filter(programs__degree_level=value).distinct()


class SubmissionFilter(filters.FilterSet):
    status = filters.ChoiceFilter(choices=Submission.STATUS_CHOICES)
    city = filters.CharFilter(field_name="university__city", lookup_expr="iexact")
    application = filters.NumberFilter(field_name="application_id")
    university = filters.NumberFilter(field_name="university_id")

    class Meta:
        model = Submission
        fields = []