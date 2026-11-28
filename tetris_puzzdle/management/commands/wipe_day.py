from datetime import date

from django.core.management import BaseCommand, CommandError
from django.db import transaction

from tetris_puzzdle.models import DailyPuzzle, PuzzleAttempt


class Command(BaseCommand):
    help = "Show or delete puzzle attempts for a given date, keeping the puzzle."

    def add_arguments(self, parser):
        parser.add_argument(
            "date",
            help="Date to clear, in YYYY-MM-DD format.",
        )
        parser.add_argument(
            "--execute",
            action="store_true",
            help="Perform the deletion. Without this flag, only show what would be deleted.",
        )

    def handle(self, *args, **options):
        try:
            puzzle_date = date.fromisoformat(options["date"])
        except ValueError as error:
            raise CommandError("Date must use YYYY-MM-DD format.") from error

        puzzle = DailyPuzzle.objects.filter(date=puzzle_date).first()

        if puzzle is None:
            self.stdout.write(
                self.style.WARNING(f"No puzzle found for {puzzle_date}.")
            )
            return

        attempts = PuzzleAttempt.objects.filter(puzzle=puzzle)
        attempt_count = attempts.count()

        if not options["execute"]:
            self.stdout.write(
                f"Dry run: would delete {attempt_count} attempt(s) for {puzzle_date}. "
                "The DailyPuzzle entry will be kept."
            )
            self.stdout.write("Run again with --execute to perform the deletion.")
            return

        with transaction.atomic():
            deleted_count, _ = attempts.delete()

        self.stdout.write(
            self.style.SUCCESS(
                f"Deleted {deleted_count} database record(s) for {puzzle_date}. "
                "The DailyPuzzle entry was kept."
            )
        )
