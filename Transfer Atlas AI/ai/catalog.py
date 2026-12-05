"""Read only the public data bundled with the browser matcher."""
import json
import sqlite3
from urllib.parse import urlsplit


def public_url(value):
    if not isinstance(value, str):
        return None
    try:
        url = urlsplit(value)
        return value if url.scheme in {"https", "http"} and url.hostname and not url.username and not url.password else None
    except ValueError:
        return None


class PublicCatalog:
    def __init__(self, path):
        self.db = sqlite3.connect(path.as_uri() + "?mode=ro", uri=True)
        self.db.row_factory = sqlite3.Row

    def __enter__(self):
        return self

    def __exit__(self, *error):
        self.db.close()

    def record(self, table, identifier, value):
        # Only called with fixed table and column strings below.
        row = self.db.execute(
            f"SELECT record_json FROM matching_{table} WHERE {identifier} = ?", (value,),
        ).fetchone()
        return json.loads(row[0]) if row else None

    def conflicted(self, table, identifier, field):
        return self.db.execute(
            """SELECT 1 FROM matching_evidence WHERE record_type=? AND record_key=?
               AND status='conflict' AND field_name IN (?, '*') LIMIT 1""",
            (table, identifier, field),
        ).fetchone() is not None

    def sources(self, table, identifier, fields=()):
        rows = self.db.execute(
            """SELECT evidence_id, source_url, checked_on, status, field_name
               FROM matching_evidence WHERE record_type=? AND record_key=?
               ORDER BY (status='conflict') DESC, checked_on DESC, evidence_id""", (table, identifier),
        )
        found = {}
        for item in rows:
            if fields and item["field_name"] not in (*fields, "*"):
                continue
            url = public_url(item["source_url"])
            if url and url not in found:
                found[url] = {"url": url, "checked_on": item["checked_on"], "status": item["status"]}
            if len(found) == 3:
                break
        return list(found.values())

    def context(self, school_id, program_id, term, *, explain=False):
        school = self.record("schools", "school_id", school_id)
        program = self.record("programs", "program_id", program_id) if program_id else None
        if not school or (program_id and (
            not program or program["school_id"] != school_id or program["credential_level"] != 3
        )):
            raise ValueError("Invalid candidate")

        card = {
            "id": program_id or school_id, "school_id": school_id, "school": school["school_name"],
            "major": None, "award": None, "pathway": None, "availability": None,
            "state": None if self.conflicted("schools", school_id, "state") else school.get("state"),
            "tuition_in_state": None if self.conflicted("schools", school_id, "tuition_fees_in_state") else school.get("tuition_fees_in_state"),
            "tuition_out_of_state": None if self.conflicted("schools", school_id, "tuition_fees_out_of_state") else school.get("tuition_fees_out_of_state"),
            "cost_year": school.get("cost_academic_year"),
            "sources": self.sources("schools", school_id, ("school_name", "state", "tuition_fees_in_state", "tuition_fees_out_of_state")),
        }
        if not card["sources"] and (url := public_url(school.get("website_url"))):
            card["sources"] = [{"url": url, "checked_on": None, "status": "school_site"}]
        if program:
            for key, field in (("major", "catalog_major_name"), ("award", "award"),
                               ("pathway", "pathway"), ("availability", "transfer_availability")):
                if not self.conflicted("programs", program_id, field):
                    card[key] = program.get(field)
            sources = self.sources("programs", program_id, ("catalog_major_name", "pathway", "transfer_availability", "catalog_url"))
            if (url := public_url(program.get("catalog_url"))) and not any(item["url"] == url for item in sources):
                sources.insert(0, {"url": url, "checked_on": None, "status": "catalog"})
            card["sources"] = sources + card["sources"]

        records = []
        for table, field, term_field, body_field, kind in (
            ("requirements", "rule_id", "effective_term", "published_rule", "requirement"),
            ("deadlines", "deadline_id", "entry_term", "published_wording", "deadline"),
        ):
            rows = self.db.execute(
                f"""SELECT record_json FROM matching_{table}
                    WHERE school_id=? AND (program_id IS NULL OR program_id=?) ORDER BY {field}""",
                (school_id, program_id),
            )
            relevant = []
            for row in rows:
                item = json.loads(row[0])
                if not explain and term and item.get(term_field) not in (None, term):
                    continue
                rid = item[field]
                relevant.append({
                    "id": rid, "kind": kind, "scope": "program" if item.get("program_id") else "school",
                    "stage": item.get("stage") or item.get("deadline_type"),
                    "term": item.get(term_field), "date": item.get("date") if kind == "deadline" else None,
                    "text": (item.get(body_field) or item.get("subject") or "")[:1100],
                    "applies_to": item.get("applies_to"), "condition": item.get("condition"),
                    "applicant_condition": item.get("applicant_condition"),
                    "conflict": self.db.execute(
                        """SELECT 1 FROM matching_evidence
                           WHERE record_type=? AND record_key=? AND status='conflict' LIMIT 1""", (table, rid),
                    ).fetchone() is not None,
                    "sources": self.sources(table, rid),
                })
            relevant.sort(key=lambda item: (item["term"] != term if term else False,
                                            item["scope"] != "program", not bool(item["sources"])))
            records.extend(relevant[:(24 if kind == "requirement" else 8) if explain else
                                    (5 if kind == "requirement" else 2)])
        return {**card, "records": records}
