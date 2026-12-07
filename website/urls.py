from django.urls import path
from django.views.generic.base import TemplateView

from website.views import find_leaderboard, get_leaderboard
from tetris_game.views import find_game, get_attempt, post_attempt

urlpatterns = [
    path("leaderboard/<str:date>/", find_leaderboard, name="leaderboard"),
    path("game/<str:date>/", find_game, name="game"),
    path("", TemplateView.as_view(template_name="home.html"), name="home"),
    path(
        "api/leaderboard/<str:date>/",
        get_leaderboard,
        name="get_leaderboard",
    ),
    path(
        "api/game/<str:date>/",
        get_attempt,
        name="get_attempt",
    ),
    path(
        "api/game/<str:date>/",
        post_attempt,
        name="post_attempt",
    )
]
