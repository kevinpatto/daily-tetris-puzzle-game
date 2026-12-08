from django.urls import path
from django.views.generic.base import TemplateView

from .views import find_leaderboard, get_leaderboard
from tetris_game.views import get_attempt, post_attempt, attempt_api

urlpatterns = [
    path("", TemplateView.as_view(template_name="home.html"), name="home"),
    path("leaderboard/<str:date>/", find_leaderboard, name="leaderboard"),
    path(
        "api/leaderboard/<str:date>/",
        get_leaderboard,
        name="get_leaderboard",
    ),
    path(
        "api/attempts/<str:date>/",
        attempt_api,
        name="attempt_api",
    ),
]
