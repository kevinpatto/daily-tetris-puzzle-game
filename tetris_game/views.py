import json
from datetime import datetime, timedelta

from django.http import JsonResponse
from django.shortcuts import render
from django.utils import timezone
from django.utils.dateparse import parse_date
from django.views.decorators.http import require_GET, require_POST, require_http_methods

from website.models import DailyPuzzle, PuzzleAttempt
from website.views import check_puzzle_existence


def find_game(request, date):
    puzzle_date = parse_date(date)
    today = timezone.localdate()
    puzzle_check = check_puzzle_existence(request, puzzle_date, "game.html")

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


## format: /api/attempts/<date>/
@require_GET
def get_attempt(request, date):
    if not request.user.is_authenticated:
        return JsonResponse({"error": "Authentication required."}, status=401)

    try:
        puzzle_date = datetime.strptime(date, "%Y-%m-%d").date()
    except ValueError:
        return JsonResponse({"error": "Date must use YYYY-MM-DD format."}, status=400)

    attempt = (
        PuzzleAttempt.objects.filter(
            user=request.user,
            puzzle__date=puzzle_date,
            completed=False
        ).order_by("-started_at").first()
    )

    if attempt is None:
        return JsonResponse({"attempt": None}, status=200)

    return JsonResponse({
        "attempt": {
            "day_of": attempt.day_of,
            "first_attempt": attempt.first_attempt,
            "score": attempt.score,
            "lines_cleared": attempt.lines_cleared,
            "started_at": attempt.started_at,
            "current_board": attempt.current_board,
            "sequence_count": attempt.sequence_count,
        }
    }, status=200)


## format: /api/attempts/<str:date>
@require_POST
def post_attempt(request, date):
    if not request.user.is_authenticated:
        return JsonResponse({"error": "Authentication required."}, status=401)

    puzzle_date = parse_date(date)
    if puzzle_date is None:
        return JsonResponse(
            {"error": "Date must use YYYY-MM-DD format."},
            status=400,
        )

    ## get info as json payload
    try:
        payload = json.loads(request.body)
    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse({"error": "Request body must be valid JSON."}, status=400)

    if not isinstance(payload, dict):
        return JsonResponse({"error": "JSON body must be an object."}, status=400)

    ## check if puzzle exists
    puzzle = DailyPuzzle.objects.filter(date=puzzle_date).first()
    if puzzle is None:
        return JsonResponse({"error": "Puzzle does not exist."}, status=404)

    attempt = (
        PuzzleAttempt.objects.filter
            (
            user=request.user,
            puzzle=puzzle,
            completed=False
        ).order_by("-started_at").first()
    )

    is_new = attempt is None
    ## if an attempt does not exist, create a new one.
    ## starts with user, puzzle, day_of, and first_attempt values.
    if is_new:
        attempt = PuzzleAttempt(
            user=request.user,
            puzzle=puzzle,
            day_of=(timezone.localdate() == puzzle.date),
            first_attempt=not PuzzleAttempt.objects.filter(
                user=request.user,
                puzzle=puzzle,
            ).exists(),
        )

    ## board validation. if successful, set PuzzleAttempt.current_board
    if "current_board" in payload:
        board = payload["current_board"]
        valid_cells = "012345678"
        if (not isinstance(board, list)  ## if board is not a list
                or any(  ## or any of the following
                    not isinstance(row, str)  ## or if any row is not
                    or len(row) != 10  ## or if length of row is not 10
                    or any(cell not in valid_cells for cell in row)  ## or if invalid characters are in row
                    for row in board  ## for each array row in board
                )
        ):
            return JsonResponse(
                {
                    "error": (
                        "current_board must be a list of 10-character strings "
                        "containing only digits 0 through 8."
                    )
                },
                status=400,
            )
        attempt.current_board = board

    ## validates integer inputs as nonnegative integers
    ## if any of sequence_count, score, or lines_cleared are successful, set them to given value
    for field in ("sequence_count", "score", "lines_cleared"):
        if field in payload:
            value = payload[field]
            if type(value) is not int or value < 0:
                return JsonResponse(
                    {"error": f"{field} must be a non-negative integer."},
                    status=400,
                )
            setattr(attempt, field, value)

    ## validates boolean status of completed.
    ## if valid and completed is True, set submitted_at to current time
    if "completed" in payload:
        if not isinstance(payload["completed"], bool):
            return JsonResponse(
                {"error": "completed must be a boolean."},
                status=400,
            )
        attempt.completed = payload["completed"]

        if attempt.completed:
            attempt.submitted_at = timezone.now()

    ## save any modified
    attempt.save()

    ## return updated/new attempt values to sender with appropriate response code
    return JsonResponse(
        {
            "id": attempt.pk,
            "completed": attempt.completed,
            "score": attempt.score,
            "lines_cleared": attempt.lines_cleared,
            "sequence_count": attempt.sequence_count,
            "current_board": attempt.current_board,
        },
        status=201 if is_new else 200,
    )


## handles requests on same call string: /api/attempts/<date>
@require_http_methods(["GET", "POST"])
def attempt_api(request, date):
    if request.method == "GET":
        return get_attempt(request, date)
    return post_attempt(request, date)
