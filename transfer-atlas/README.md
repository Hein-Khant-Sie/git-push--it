# Transfer Atlas

Transfer Atlas helps transfer students explore colleges, compare listed majors, and find schools that fit their location and tuition preferences.

## Run locally

From this directory, start a local web server with Python 3.

```sh
python3 -m http.server 8000 --directory dist
```

Open [Transfer Match](http://localhost:8000/#match), select a major, order your priorities, and click **Find matches**. Click again after changing preferences. Location first limits results to preferred states, with New York as the default. Tuition first favors lower tuition.

## Project files

- `dist/` contains the ready-to-serve website.
- `dist/assets/matching/` contains the browser matching engine and form.
- `dist/assets/` contains the bundled SQLite catalogs used by the website.
- `quiz-source/` contains the source for the interests quiz.

The browser matcher uses the bundled catalog snapshot. Check each school's linked sources for current costs and transfer requirements.
