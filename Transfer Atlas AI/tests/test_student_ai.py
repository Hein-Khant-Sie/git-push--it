import tempfile
import unittest

from ai.provider import ProviderError
from ai.service import handle
from start_transfer_atlas import AiEndpoint


def request(task, **fields):
    return {
        "version": 1, "locale": "en", "term": "2027-spring", "mode": "public",
        "task": task, **fields,
    }


CANDIDATES = [
    {"school_id": "190512", "program_id": "cuny:P000001", "group": "review"},
    {"school_id": "190549", "program_id": "cuny:P000043", "group": "review"},
]


class StudentAiTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        cls.endpoint = AiEndpoint("", "", cls.temp.name)
        with cls.endpoint.catalog() as catalog:
            rows = catalog.db.execute(
                """SELECT school_id, program_id FROM matching_programs WHERE school_id=? ORDER BY program_id LIMIT 1""",
                ("190549",),
            )
            sid, pid = rows.fetchone()
            CANDIDATES[1].update(school_id=sid, program_id=pid)

    @classmethod
    def tearDownClass(cls):
        cls.temp.cleanup()

    def invoke(self, payload, provider):
        with self.endpoint.catalog() as catalog:
            return handle(payload, catalog, provider)

    def test_catalog_references_and_requirements_are_related(self):
        def fake(task, schema, instructions, context):
            for candidate in context["candidates"]:
                self.assertNotIn("score", candidate)
            candidate = context["candidates"][0]
            return {"shortlist": [{
                "candidate_id": candidate["id"], "reason_codes": ["catalog_major"],
                "verify_item_ids": [candidate["records"][0]["id"]],
            }]}
        response = self.invoke(request("recommend_shortlist", candidates=CANDIDATES,
                                       student={}, question_ids=[]), fake)
        selected = response["shortlist"][0]
        self.assertEqual(selected["card"]["school"], "Baruch College")
        self.assertTrue(selected["card"]["sources"])
        self.assertTrue(selected["records"][0]["stage"])
        self.assertTrue(selected["records"][0]["sources"])

    def test_model_schema_limits_verification_items_per_candidate(self):
        def fake(task, schema, instructions, context):
            shortlist = schema["properties"]["shortlist"]
            self.assertEqual((shortlist["minItems"], shortlist["maxItems"]), (1, 2))
            for entry in shortlist["items"]["anyOf"]:
                fields = entry["properties"]
                pid = fields["candidate_id"]["enum"][0]
                card = next(item for item in context["candidates"] if item["id"] == pid)
                verify_items = fields["verify_item_ids"]
                record_ids = [record["id"] for record in card["records"]]
                self.assertLessEqual(verify_items["maxItems"], 5)
                self.assertEqual(set(verify_items["items"]["enum"]), set(record_ids))
            return {"shortlist": [{
                "candidate_id": context["candidates"][0]["id"], "reason_codes": [], "verify_item_ids": [],
            }]}
        self.invoke(request("recommend_shortlist", candidates=CANDIDATES, student={}, question_ids=[]), fake)

    def test_disallowed_private_fields_are_rejected_before_api(self):
        for key in ("origin_zip", "tuition_status", "score", "hard_checks", "profile"):
            with self.subTest(key=key), self.assertRaises(ValueError):
                self.invoke(request("recommend_shortlist", candidates=CANDIDATES,
                                    student={key: "private-fixture"}, question_ids=[], mode="personalized"),
                            lambda *args: self.fail("Invalid inputs cannot reach the provider"))

    def test_personalized_followups_receive_only_needed_fields(self):
        def fake(task, schema, instructions, context):
            self.assertEqual(context["student"]["tuition_acceptable"], 10000)
            self.assertNotIn("gpa", context["student"])
            self.assertNotIn("courses", context["student"])
            return {"question_ids": ["budget_as_limit"]}
        outcome = self.invoke(request("select_followups", candidates=CANDIDATES, mode="personalized",
                                      student={"gpa": 3.2, "tuition_acceptable": 10000,
                                               "courses": [{"code": "ENG 101", "status": "completed",
                                                            "credits": 3, "grade": "A"}]},
                                      question_ids=["budget_as_limit"]), fake)
        self.assertEqual(outcome["question_ids"], ["budget_as_limit"])

    def test_provider_cannot_add_unknown_candidate_or_wrong_school_evidence(self):
        def wrong_source(task, schema, instructions, context):
            a, b = context["candidates"]
            return {"shortlist": [{"candidate_id": a["id"], "reason_codes": [],
                                   "verify_item_ids": [b["records"][0]["id"]]}]}
        for provider in (wrong_source, lambda *args: {
            "shortlist": [{"candidate_id": "fake-school", "reason_codes": [], "verify_item_ids": []}],
        }):
            with self.assertRaisesRegex(ProviderError, "invalid_output"):
                self.invoke(request("recommend_shortlist", candidates=CANDIDATES, student={},
                                    question_ids=[]), provider)

    def test_explain_school_scopes_records_and_keeps_sources(self):
        def fake(task, schema, instructions, context):
            self.assertNotIn("student", context)
            self.assertTrue(all(r["scope"] == "school" for r in context["school"]["records"]))
            return {"record_ids": [context["school"]["records"][0]["id"]]}
        data = self.invoke(request("explain_public_requirements", school_id="190512", program_id=None), fake)
        self.assertEqual(data["card"]["school"], "Baruch College")
        self.assertEqual(data["records"][0]["scope"], "school")

    def test_valid_program_must_belong_to_request_school(self):
        with self.assertRaises(ValueError):
            self.invoke(request("explain_public_requirements", school_id="190549", program_id="cuny:P000001"),
                        lambda *args: self.fail("Invalid candidate reached model"))


if __name__ == "__main__":
    unittest.main()
