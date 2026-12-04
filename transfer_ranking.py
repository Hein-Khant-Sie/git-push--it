"""Rank transfer schools locally using the combined catalog."""
import json
import math
import re
from pathlib import Path

ROOT = Path(__file__).parent
WEIGHTS = {"low": 1, "normal": 2, "high": 3}


def key(row):
    return str(row["unitid"]) if row.get("unitid") is not None else row["school_id"]


def major_key(value):
    value = re.sub(r"[^a-z0-9]+", " ", value.casefold()).strip()
    return {"cs": "computer science", "comp sci": "computer science",
            "econ": "economics", "psych": "psychology"}.get(value, value)


def distance(a, b):
    if a is None or b is None:
        return None
    x, u, y, v = map(math.radians, (*a, *b))
    h = math.sin((y-x)/2)**2 + math.cos(x)*math.cos(y)*math.sin((v-u)/2)**2
    return 7917.5226 * math.asin(math.sqrt(min(1, max(0, h))))


def rank_transfers(student, *, catalog=None, coordinates=None):
    if catalog is None:
        catalog = json.loads((ROOT / "all_transfer_schools.json").read_text(encoding="utf-8"))
    if coordinates is None:
        coordinates = json.loads((ROOT / "zip-coordinates.json").read_text(encoding="utf-8"))
    criteria = {k: student[k] for k in ("major", "format", "budget", "distance")
                if student.get(k, {}).get("mode", "off") != "off"}
    term = student["entry_term"]
    gpa = student.get("gpa_4")
    origin = str(student.get("zip", ""))[:5]
    verified, pending, lookup = [], [], {}
    blockers = {}
    excluded = 0

    def order(row):
        return (row["status"] != "verified", -(row["fit"] if row["fit"] is not None else -1),
                -(row["coverage"] or 0), row["section"], str(row["unitid"] or row["school_id"]),
                str((row["program"] or {}).get("program_id", "")))

    for section, group in catalog.items():
        if not isinstance(group, dict) or "schools" not in group:
            continue
        for school in group["schools"]:
            identity = key(school)
            uid = int(school["unitid"]) if school.get("unitid") is not None else None
            dest = school.get("distance_zip") or {212577:"17603",130794:"06511",165015:"02453"}.get(uid) or school.get("zip", "")
            miles = distance(coordinates.get(origin), coordinates.get(str(dest)[:5]))
            programs = []
            if "major" in criteria or "format" in criteria:
                programs = [p for p in group.get("programs", []) if key(p) == identity]
            if "major" in criteria:
                wanted = major_key(criteria["major"]["value"])
                programs = [p for p in programs if major_key(p["catalog_major_name"]) == wanted]
            paths, failed = [], set()
            for program in programs or [None]:
                checks = []
                pid = program["program_id"] if program else None
                for name, spec in criteria.items():
                    value = spec["value"]
                    if name == "major":
                        observed = program["catalog_major_name"] if program else None
                        fit = 1 if observed else None
                    elif name == "format":
                        observed = program.get("instructional_format") if program else None
                        fit = int(bool(set(value) & set(observed.split(";")))) if observed else None
                    else:
                        observed = miles if name == "distance" else school.get(spec.get("field", "tuition_fees_out_of_state"))
                        fit = None if observed is None else 1 if observed <= value else value / observed
                    checks.append(dict(criterion=name, mode=spec["mode"], weight=WEIGHTS[spec.get("priority","normal")],
                                       fit=fit, observed=observed, status="unknown" if fit is None else "pass" if fit == 1 else "fail"))
                if program:
                    availability = program.get("transfer_availability")
                    status = {"open":"pass", "open_to_external_transfers":"pass", "closed":"fail"}.get(availability,"unknown")
                    checks.append(dict(criterion="external_transfer", mode="required", status=status))
                if gpa is not None:
                    rules = [r for r in group.get("requirements", []) if key(r) == identity
                             and r.get("program_id") in (None, pid) and "gpa" in r["rule_type"].lower()
                             and "graduate" not in r["rule_type"].lower()]
                    for rule in rules or [{}]:
                        threshold = rule.get("numeric_value")
                        strength = rule.get("policy_or_strength")
                        advisory = strength in ("competitive", "recommended", "not_required")
                        applies = (strength in ("minimum","required") and rule.get("effective_term") == term
                                   and rule.get("stage") == "application" and not rule.get("condition")
                                   and not rule.get("group_id") and rule.get("operator") in (">=","≥")
                                   and type(threshold) in (int,float) and "4.0" in (rule.get("unit_or_scale") or "")
                                   and re.fullmatch(r"(all |external )?transfer applicants",rule.get("applies_to") or "",re.I)
                                   and not re.search(r"prerequisite|science|engineering|math|portfolio",rule.get("subject") or "",re.I))
                        status = "info" if advisory else ("pass" if gpa >= threshold else "fail") if applies else "unknown"
                        checks.append(dict(criterion="gpa", mode="info" if advisory else "required", status=status,
                                           observed=rule.get("published_rule")))
                hard = [c for c in checks if c["mode"] == "required"]
                failures = {c["criterion"] for c in hard if c["status"] == "fail"}
                if failures:
                    failed.update(failures)
                    continue
                prefs = [c for c in checks if c["mode"] == "preferred"]
                known = [c for c in prefs if c["fit"] is not None]
                covered = sum(c["weight"] for c in known)
                total = sum(c["weight"] for c in prefs)
                deadlines = [d for d in group.get("deadlines", []) if key(d) == identity
                             and d.get("program_id") in (None,pid) and d.get("entry_term") == term]
                paths.append(dict(section=section, unitid=uid, school_id=school.get("school_id"),
                                  school_name=school["school_name"], program=program, checks=checks, deadlines=deadlines,
                                  status="pending" if any(c["status"] == "unknown" for c in hard) else "verified",
                                  fit=100*sum(c["weight"]*c["fit"] for c in known)/covered if covered else None,
                                  coverage=100*covered/total if total else None))
                for check in checks:
                    if check["status"] == "unknown":
                        name = check["criterion"]
                        lookup[section,identity,pid,name] = dict(section=section, unitid=uid,
                            school_id=school.get("school_id"), program_id=pid, criterion=name, entry_term=term,
                            source_system=student.get("source_system","CUNY"), requested=criteria.get(name),
                            origin_zip=origin if name=="distance" else None, destination_zip=dest if name=="distance" else None)
            if not paths:
                excluded += 1
                for name in sorted(failed):
                    blockers[name] = blockers.get(name,0)+1
                continue
            paths.sort(key=order)
            best = {**paths[0], "pathways":[p for p in paths if p["program"]]}
            (verified if best["status"] == "verified" else pending).append(best)
    return dict(verified_matches=sorted(verified,key=order), needs_verification=sorted(pending,key=order),
                exclusions=dict(schools=excluded,blockers=blockers),lookup_requests=list(lookup.values()))
