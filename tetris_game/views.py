from django.shortcuts import get_object_or_404, render
from django.utils import timezone
from django.utils.dateparse import parse_date

from datetime import datetime, timedelta
from website.models import DailyPuzzle, PuzzleAttempt
from website.views import check_puzzle_existence


def find_game(request, date):
    puzzle_date = parse_date(date)
    today = timezone.localdate()
    puzzle_check = check_puzzle_existence(request, puzzle_date)

    if puzzle_check is not None:
        return puzzle_check

    puzzle = DailyPuzzle.objects.get(date=puzzle_date)
    return render(
        request,
        "game.html",
        {
            "game_info": puzzle.game_info,
            "valid_input": True,
            "exists": True,
            "date": date,
            "previous_date": puzzle_date - timedelta(days=1),
            "next_date": puzzle_date + timedelta(days=1),
            "is_today": puzzle_date == today,
        },
    )
