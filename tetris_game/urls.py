from django.urls import path
from django.views.generic.base import TemplateView

from views import find_game, get_attempt, post_attempt

urlpatterns = [
    path("game/<str:date>/", find_game, name="game"),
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