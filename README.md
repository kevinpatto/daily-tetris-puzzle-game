# Daily Game, by Kevin Patto

## Description

This is a website for a daily game in which players are given a unique start in tetris and 50 pieces to try to get the highest score. The website will have a login system where users can track their scores, view previous days' games, and view a leaderboard.

## Technologies Used

Django, bcrypt, django-vite

## Prerequisites

Django 6.1.3, npm, Python 3.14.5 (or latest version)

## Installation

1. Download .zip from GitHub project.
2. Extract files into directory ```~/daily-tetris-puzzle-game-main```.
3. Open CLI in project directory ```~/daily-tetris-puzzle-game-main/daily-tetris-puzzle-game-main```. (this guide will only include instructions for Windows)
4. Run command ```py manage.py migrate``` to initialize database.
5. Run command ```py manage.py runserver```
6. Open a new shell, navigate to ```daily-tetris-puzzle-game-main/frontend/``` then run ```npm install```
7. Run command ```npm run dev``` to launch frontend.

## Configuration

To create an admin user, type ```py manage.py createsuperuser```. Ensure password meets specifications listed if you entered an insufficient one. When successful, ignore the syntax warnings, your account will be completed.

## Running the application

Type ```py manage.py runserver``` while in the project's directory in your CLI. Open an additional CLI in project directory, navigate to ```./frontend```. Run command ```npm run dev``` to launch frontend. Style and assets will take a second to load on pages sometimes, that is to be expected.

## Known limitations

Frontend not developed yet, will have to decide what to use next sprint. This sprint only implemented the log in system, models are incomplete. The frontend will most likely not be from Django, and the Django server itself will be converted into an API.