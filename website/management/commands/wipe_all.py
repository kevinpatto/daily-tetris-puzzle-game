from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from website.models import DailyPuzzle, PuzzleAttempt


class Command(BaseCommand):
    help = "Delete all puzzle attempts and daily puzzles."

    def add_arguments(self, parser):
        parser.add_argument(
            "--yes",
            action="store_true",
            help="Confirm deletion without prompting.",
        )

    def handle(self, *args, **options):
        if not options["yes"]:
            raise CommandError(
                "This deletes all DailyPuzzle and PuzzleAttempt records. "
                "Run again with --yes to confirm."
            )

        with transaction.atomic():
            attempts_deleted, _ = PuzzleAttempt.objects.all().delete()
            puzzles_deleted, _ = DailyPuzzle.objects.all().delete()

        self.stdout.write(
            self.style.SUCCESS(
                f"Deleted {attempts_deleted} database record(s) associated "
                f"with attempts and {puzzles_deleted} associated with puzzles."
            )
        )