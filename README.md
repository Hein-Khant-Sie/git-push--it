# Community College Transfer Ranking

A Python ranking module for CUNY and SUNY community college students exploring transfer options. The bundled catalog contains 134 school records across five destination groups.

## Files

| File | Purpose |
| --- | --- |
| `transfer_ranking.py` | Ranking function and missing-data lookup requests |
| `all_transfer_schools.json` | School, program, admissions, deadline, and evidence data |
| `zip-coordinates.json` | ZIP-area coordinates for approximate straight-line distances |

Keep these files in the same folder. The module uses Python's standard library.

## Quick start

From the project folder, start Python with `python3` and run:

```python
from transfer_ranking import rank_transfers

student = {
    "source_system": "CUNY",
    "entry_term": "Fall 2027",
    "zip": "10001",
    "major": {"mode": "required", "value": "Computer Science"},
    "budget": {"mode": "preferred", "value": 65000, "priority": "high"},
    "distance": {"mode": "preferred", "value": 150},
}

results = rank_transfers(student)
for school in results["verified_matches"][:5]:
    print(school["school_name"], school["fit"])

print(results["lookup_requests"][:3])
```

Use `required` for a hard constraint and `preferred` for a factor that affects ranking. Preferences can have `low`, `normal`, or `high` priority. The default budget comparison uses out-of-state tuition and fees.

## Results

- `verified_matches` lists schools whose evaluated required checks passed.
- `needs_verification` lists candidates with unresolved required checks.
- `exclusions` summarizes failed required checks.
- `lookup_requests` identifies missing facts your application can research.

The fit score measures alignment with the student's preferences. Evidence coverage measures how much of the requested preference weight could be scored. Program and admissions coverage varies by campus. Use results to guide research and confirm current requirements with the school.

To rerank after verifying new facts, pass the updated catalog to `rank_transfers(student, catalog=updated_catalog)`. The function runs locally and makes no network requests.

## Transfer Atlas website

The [Transfer Atlas site and local setup guide](transfer-atlas/README.md) include the browser-based college matcher, interests quiz, and bundled SQLite catalogs.
