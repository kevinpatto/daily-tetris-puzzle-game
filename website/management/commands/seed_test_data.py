import random
import json
from pathlib import Path
from datetime import timedelta
from random import randint

from django.contrib.auth import get_user_model
from django.core.management import BaseCommand, CommandParser, CommandError
from django.utils import timezone

from website.models import DailyPuzzle, PuzzleAttempt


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
            required=False,
            help="Number of attempts to create.",
            default=5,
        )
        parser.add_argument(
            "--date",
            required=False,
            help="Date to create the dummy attempts (YYYY-MM-DD).",
            default=timezone.localdate(),
        )
        parser.add_argument(
            "--gamefile",
            required=False,
            help="JSON file for game.",
            default="testgame.json",
        )

    def handle(self, *args, **options):
        try:
            puzzle_date = options["date"]
        except:
            raise CommandError(f'Invalid format {options["date"]}.')

        json_path = Path(__file__).parent / options["gamefile"]
        try:
            with json_path.open(encoding="utf-8") as file:
                data = json.load(file)
        except:
            raise FileNotFoundError(f'File {json_path} not found.')

        if data is None:
            data = []
        next_day = puzzle_date + timedelta(days=1)
        dates = [puzzle_date, next_day]
        puzzle, created = DailyPuzzle.objects.get_or_create(
            date=puzzle_date,
            defaults={
                "game_info": data,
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

        for x in range(int(count)):
            attempt_date = random.choice(dates)
            if x == 0:
                attempt_date = puzzle_date
            attempt = PuzzleAttempt.objects.create(
                puzzle=puzzle,
                user=user,
                score=randint(0, 1000),
                lines_cleared=randint(0, 10),
                first_attempt=is_first_attempt,
                day_of=(puzzle.date == attempt_date),
                submitted_at=attempt_date,
                completed=True,
            )
            print("Added attempt: ", attempt)
            is_first_attempt = False
