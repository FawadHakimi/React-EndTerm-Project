from datetime import timedelta

from django.conf import settings
from django.db import transaction
from django.utils import timezone

from .models import Program, Submission, University

MAX_UNIVERSITIES_PER_SEND = 50


def decide_outcome(submission):
    """Fixed rule: the same submission always gets the same result (about 60% accepted)."""
    score = (submission.id * 7 + submission.university_id) % 10
    return "accepted" if score < 6 else "rejected"


def refresh_statuses(user):
    """Move the user's pending submissions forward, based on time passed."""
    now = timezone.now()
    review_after = timedelta(seconds=settings.STATUS_REVIEW_AFTER_SECONDS)
    decision_after = timedelta(seconds=settings.STATUS_DECISION_AFTER_SECONDS)

    pending = Submission.objects.filter(
        application__owner=user, status__in=["submitted", "under_review"]
    )
    for submission in pending:
        age = now - submission.submitted_at
        if age >= decision_after:
            new_status = decide_outcome(submission)
        elif age >= review_after:
            new_status = "under_review"
        else:
            continue

        if new_status != submission.status:
            submission.status = new_status
            submission.save(update_fields=["status"])


@transaction.atomic
def send_application(application, items):
    """
    Send one application to many universities.
    items = [{"university": 1, "program": 5 or None}, ...]
    Returns a summary of what happened.
    """
    wanted_ids = [item["university"] for item in items]
    universities = University.objects.in_bulk(wanted_ids)
    already_sent = set(application.submissions.values_list("university_id", flat=True))

    created = []
    skipped = []
    invalid = []
    seen = set()

    for item in items:
        university_id = item["university"]
        if university_id in seen:
            continue  # the same university twice in one request
        seen.add(university_id)

        if university_id not in universities:
            invalid.append(university_id)
            continue

        if university_id in already_sent:
            skipped.append(university_id)
            continue

        program = None
        program_id = item.get("program")
        if program_id:
            # The program must belong to the chosen university
            program = Program.objects.filter(
                pk=program_id, university_id=university_id
            ).first()
            if program is None:
                invalid.append(university_id)
                continue

        created.append(
            Submission.objects.create(
                application=application,
                university=universities[university_id],
                program=program,
            )
        )

    return {"created": created, "skipped": skipped, "invalid": invalid}