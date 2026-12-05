from pathlib import Path
import json
import tempfile
import unittest
from workflow_preflight import carry_forward, digest, github_refs, inventory, scope, select, verify, verify_remote

ROOT=Path(__file__).resolve().parents[1]
RULES=json.loads((ROOT/"REGRESSION-RULES.v1.json").read_text(encoding="utf-8-sig"))

class PreflightTests(unittest.TestCase):
    def test_protected_inputs_and_refs(self):
        snapshot=dict(head="a", tree="t", indexSHA256="b", statusSHA256="c", refs={"refs/heads/main":"d"})
        self.assertTrue(verify(snapshot, dict(snapshot))["passed"])
        for name in snapshot:
            self.assertEqual(verify(snapshot,{**snapshot,name:"other"})["differences"],[name])

    def test_remote_addition_exact_and_non_destructive(self):
        before={"refs/heads/main":"a"}
        addition={"refs/heads/docs/new":"b"}
        self.assertTrue(verify_remote(before,{**before,**addition},addition)["passed"])
        self.assertFalse(verify_remote(before,{"refs/heads/main":"c",**addition},addition)["passed"])
        self.assertFalse(verify_remote(before,{}, {})["passed"])
        self.assertFalse(verify_remote(before,before,before)["passed"])
        with self.assertRaises(ValueError):
            github_refs(("a"*40+" refs/heads/main\n")*2)

    def test_scope_locked_even_under_an_allowed_prefix(self):
        self.assertFalse(scope(["docs/planning/x.md","src/game.js"],["docs/planning/**"],[])["passed"])
        self.assertFalse(scope(["docs/planning/old.md"],["docs/**"],["docs/planning/old.md"])["passed"])
        self.assertTrue(scope(["docs/planning/new.md"],["docs/planning/**"],[])["passed"])
        with self.assertRaises(ValueError):
            scope(["docs/../src/a.js"],["**"],[])

    def test_focused_check_excludes_unrelated_checks_and_retains_director_gates(self):
        work=select(["src/routes/SiltPressureRouteSystem.js"],RULES,"focused",["director-verbatim"])
        self.assertIn("native-support-and-negative-controls",work["checks"])
        self.assertIn("director-verbatim",work["checks"])
        self.assertNotIn("native-energy-and-flow",work["checks"])
        self.assertEqual(work["executionStatus"],"planned")

    def test_integration_release_and_unknown_fail_closed(self):
        self.assertIn("applicable-full-integration-gate",select([],RULES,"integration")["checks"])
        self.assertIn("applicable-full-release-gate",select([],RULES,"release")["checks"])
        self.assertTrue(select(["unclassified.bin"],RULES,"focused")["requiresReview"])

    def test_receipt_reuse_cannot_turn_into_fresh_evidence(self):
        old={"dependencyKey":"exact","coverage":["pin-check"]}
        match=carry_forward(old,"exact",["pin-check"])
        self.assertTrue(match["eligible"])
        self.assertFalse(match["countsAsFresh"])
        self.assertFalse(carry_forward(old,"new",["pin-check"])["eligible"])
        self.assertFalse(carry_forward(old,"exact",["pin-check","more"])["eligible"])

    def test_evidence_sha256(self):
        with tempfile.TemporaryDirectory() as folder:
            blob=b"a\r\nb\n"
            (Path(folder)/"trace.txt").write_bytes(blob)
            row=inventory(folder,["trace.txt"])[0]
            self.assertEqual((row["bytes"],row["sha256"]),(len(blob),digest(blob)))

if __name__=="__main__":
    unittest.main()
