from datetime import datetime, date

from django.test import TestCase
from django.utils import timezone
from .models import DailyPuzzle, PuzzleAttempt

# Create your tests here.

class DailyPuzzleTestCase(TestCase):
    def setUp(self):
        self.puzzle = DailyPuzzle()

    def test_puzzle(self):
        puzzle = DailyPuzzle.objects.create(date=timezone.localdate())
        self.assertEqual(f"Puzzdle for {timezone.localdate()}", str(puzzle))