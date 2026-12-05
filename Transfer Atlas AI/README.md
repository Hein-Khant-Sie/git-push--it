# Transfer Atlas

## Run locally

Install Python 3.9 or newer. The website and its SQLite databases are included in `dist/`, so no build step is required.

On macOS, double-click `Start Transfer Atlas.command` in Finder, or run this command from the project folder:

```sh
python3 start_transfer_atlas.py
```

On Windows, run:

```powershell
py -3 start_transfer_atlas.py
```

The site opens at [http://127.0.0.1:8765/](http://127.0.0.1:8765/). Keep the terminal open while you use the site. Press Ctrl+C to stop the server.

Open **Transfer Match**, select a major, and click **Find matches**. The basic matcher, rankings, and school details work without an API key. The local copy uses its own browser storage. Opening an external link, such as a college website or program catalog, requires internet access.

## Enable the AI Transfer Assistant

1. Copy `.env.example` to `.env.local` in the project folder.
2. Set `OPENAI_API_KEY` in `.env.local` using your own OpenAI API key. The optional `OPENAI_MODEL` setting defaults to `gpt-5-mini`.
3. Restart the local website.

The same settings can be supplied as environment variables. Environment variables take precedence over `.env.local`.

Commit `.env.example` and `.gitignore` when sharing the project on GitHub. Each teammate keeps their own key in `.env.local` or in their environment. Git ignores `.env.local`, and the file sits outside the directory served to the browser.

## Use the assistant

Run a basic match first. The **AI Transfer Assistant** then appears in your results.

- Choose **Public data only** to build a shortlist using school and program data.
- Choose **Include my preferences** to use relevant student details and answer up to three follow-up questions. You can skip the questions. If you confirm a new hard constraint, Transfer Atlas recalculates your matches using its existing matching engine.
- Open **Look up a matched program** to review published transfer requirements, applicable terms, and sources for a school or program.

Public data is the default. If you opt in, the assistant can use relevant GPA, budget, preferred states, and structured coursework, credits, grades, or exam scores. ZIP codes, home addresses, tuition residency status, personal cost or distance estimates, match scores, and the full questionnaire stay local.

The local server listens on the loopback address. The assistant calls the OpenAI Responses API for structured output, and school facts come from the bundled SQLite data. The existing matcher calculates match scores and evaluates personal constraints. The assistant uses no MCP tools.

## Project files

- `dist/` contains the ready-to-run website, images, and SQLite databases. The bundled website is based on hosted version 39.
- `quiz-source/` contains the source code for the interests quiz.
