from django.urls import path
from django.views.generic.base import TemplateView

from .views import find_game, get_attempt, post_attempt

urlpatterns = [
    path("<str:date>/", find_game, name="game"),
]