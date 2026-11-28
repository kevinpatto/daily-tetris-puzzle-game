import random
from datetime import timedelta, date
from random import randint

from django.contrib.auth import get_user_model
from django.core.management import BaseCommand, CommandParser, CommandError
from django.utils import timezone
from tetris_puzzdle.models import DailyPuzzle, PuzzleAttempt


class Command(BaseCommand):
    help = "Create a daily puzzle and dummy attempts for an existing user."

    def add_arguments(self, parser: CommandParser):
        parser.add_argument(
            "--username",
            required=True,
            help="Username to attach the dummy attempts to.",
        )
        parser.add_argument(
            "--count",
            required=True,
            help="Number of attempts to create.",
        )
        parser.add_argument(
            "--date",
            required=True,
            help="Number of attempts to create.",
        )

    def handle(self, *args, **options):
        print(timezone.localdate())
        try:
            puzzle_date = date.fromisoformat(options["date"])
        except:
            raise CommandError(f'Invalid format {options["date"]}.')
        next_day = puzzle_date + timedelta(days=1)
        dates = [puzzle_date, next_day]
        puzzle, created = DailyPuzzle.objects.get_or_create(
            date=puzzle_date,
            defaults={
                "starting_board": [],
                "piece_sequence": [],
            },
        )
        self.stdout.write(f"Puzzle: {puzzle} (created: {created})")

        User = get_user_model()
        count = options["count"]
        try:
            user = User.objects.get(username=options["username"])
        except User.DoesNotExist:
            raise CommandError(f'No user found with username "{options["username"]}".')

        is_first_attempt = not PuzzleAttempt.objects.filter(
            puzzle=puzzle,
            user=user,
        ).exists()

        ## note: it is possible for a first attempt to be on the next day if it is the first one generated
        ## don't really feel like fixing that
        for x in range(int(count)):
            attempt_date = random.choice(dates)
            attempt = PuzzleAttempt.objects.create(
                puzzle=puzzle,
                user=user,
                score=randint(0, 1000),
                lines_cleared=randint(0,10),
                first_attempt=is_first_attempt,
                day_of=(puzzle.date == attempt_date),
                submitted_at=attempt_date,
            )
            print("Added attempt: ", attempt)
            is_first_attempt = False
