from django.contrib import admin
from django.urls import path, include
from django.views.generic.base import TemplateView
from accounts.views import get_user_profile
from website.views import find_leaderboard, get_leaderboard
from tetris_game.views import find_game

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

    )
]
