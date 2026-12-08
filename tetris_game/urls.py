from django.urls import path

from .views import find_game

urlpatterns = [
    path("<str:date>/", find_game, name="game"),
]