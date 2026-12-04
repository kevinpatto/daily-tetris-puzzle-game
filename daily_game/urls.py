"""
URL configuration for daily_game project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from django.views.generic.base import TemplateView
from accounts.views import get_user_profile
from website.views import find_leaderboard, get_leaderboard
from tetris_game.views import find_game

urlpatterns = [
    path('admin/', admin.site.urls),
    path("accounts/", include("accounts.urls")),
    path("accounts/", include("django.contrib.auth.urls")),
    path("profile/<str:username>/", get_user_profile, name="profile"),
    path("leaderboard/<str:date>/", find_leaderboard, name="leaderboard"),
    path("game/<str:date>/", find_game, name="game"),
    path("", TemplateView.as_view(template_name="home.html"), name="home"),
    path(
        "api/leaderboard/<str:date>/",
        get_leaderboard,
        name="get_leaderboard",
    ),
]
