from django.contrib.auth import get_user_model
from django.core.management import BaseCommand, CommandParser, CommandError
from django.utils import timezone

from website.models import DailyPuzzle, PuzzleAttempt


class Command(BaseCommand):
    help = "Create an unfinished attempt for a user"
    def add_arguments(self, parser: CommandParser):
        parser.add_argument(
            "--username",
            required=True,
            help="Username to attach the unfinished attempt to.",
        )
        parser.add_argument(
            "--date",
            required=False,
            help="Date to create the dummy attempts (YYYY-MM-DD).",
            default=timezone.localdate(),
        )

    def handle(self, *args, **options):
        try:
            puzzle_date = options["date"]
        except:
            raise CommandError(f'Invalid format {options["date"]}.')

        User = get_user_model()
        try:
            user = User.objects.get(username=options["username"])
        except User.DoesNotExist:
            raise CommandError(f'No user found with username "{options["username"]}".')

        try:
            puzzle = DailyPuzzle.objects.get(date=puzzle_date)
        except DailyPuzzle.DoesNotExist:
            raise CommandError(f"No puzzle found for {puzzle_date}.")

        attempts = PuzzleAttempt.objects.filter(puzzle=puzzle, user=user)
        if attempts.filter(completed=False).exists():
            raise CommandError(
                f'An incomplete attempt already exists for user "{user}".'
            )

        attempt = PuzzleAttempt.objects.create(
            puzzle=puzzle,
            user=user,
            day_of=(puzzle.date == timezone.localdate()),
            first_attempt=not attempts.exists(),
            score=666,
            lines_cleared=4,
            completed=False,
            current_board=["0008000000"],
            sequence_count=49,
        )
        self.stdout.write(self.style.SUCCESS(f"Added attempt: {attempt}"))