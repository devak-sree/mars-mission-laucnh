import unittest
from random import Random

from mission_engine import Mission
from scenarios import SYSTEMS, initial_faults
from state_machine import ABORT, AUTHORIZED, CHECKS, CONTROL, COUNTDOWN, FAILURE, FLIGHT, HOLD, SUCCESS
from visualization import graph_snapshot


class MissionTests(unittest.TestCase):
    def setUp(self):
        self.time = 0
        self.mission = Mission("demo", self.time)

    def act(self, action, system=None):
        self.mission.act(self.time, action, system)

    def wait(self, seconds):
        self.time += seconds
        self.mission.advance(self.time)

    def check_and_approve(self, system, recover=False):
        self.act("check", system)
        self.wait(3)
        if recover:
            self.act("hold")
            self.wait(3)
            self.act("recheck")
            self.wait(3)
        self.act("approve")

    def test_initial_and_progressively_discovered_graph(self):
        initial = graph_snapshot(self.mission.machine)
        self.assertEqual([node["id"] for node in initial["nodes"]], [CONTROL])
        self.assertEqual(initial["edges"], [])
        self.act("check", "weather")
        graph = graph_snapshot(self.mission.machine)
        self.assertEqual([node["id"] for node in graph["nodes"]], [CONTROL, CHECKS["weather"]])
        self.assertEqual(graph["edges"][0]["label"], "Start check")
        self.wait(3)
        self.act("approve")
        self.act("check", "fuel")
        later = graph_snapshot(self.mission.machine)
        self.assertEqual(later["nodes"][:2], graph["nodes"])
        self.assertEqual({edge["label"] for edge in later["edges"]}, {"Start check", "Approve"})
        self.assertNotIn(HOLD, self.mission.machine.states)

    def test_diagnostics_wait_three_seconds_and_auto_deliver(self):
        self.act("check", "weather")
        self.wait(2.99)
        self.assertIsNone(self.mission.snapshot(self.time)["report"])
        self.wait(.01)
        self.assertEqual(self.mission.snapshot(self.time)["report"][0], ("Wind speed", "78 km/h"))

    def test_unsafe_approvals_count_and_hide_internal_flag(self):
        self.check_and_approve("weather")
        self.assertFalse(self.mission.approvals["weather"].favorable)
        self.assertEqual(self.mission.snapshot(self.time)["approved"], 1)
        self.assertIn("Weather approval recorded.", [event["title"] for event in self.mission.events])
        self.assertNotIn("'favorable':", str(self.mission.snapshot(self.time)))
        self.act("approve")
        self.act("check", "weather")
        self.assertEqual(len(self.mission.approvals), 1)
        self.assertEqual(self.mission.state, CONTROL)

    def test_repeated_recoveries_reuse_nodes_and_edges(self):
        self.act("check", "fuel")
        self.wait(3)
        for _ in range(2):
            self.act("hold")
            self.assertEqual(self.mission.state, HOLD)
            self.act("recheck")
            self.assertEqual(self.mission.state, HOLD)
            self.wait(3)
            self.act("recheck")
            self.wait(3)
        self.assertEqual(set(self.mission.machine.states), {CONTROL, CHECKS["fuel"], HOLD})
        self.assertEqual([edge.label for edge in self.mission.machine.transitions], ["Start check", "Hold", "Recheck"])
        self.assertEqual(self.mission.attempts["fuel"], 3)
        self.act("approve")
        self.assertTrue(self.mission.approvals["fuel"].favorable)

    def test_any_order_produces_success_after_recovery(self):
        for system in ("site", "comms", "weather", "fuel"):
            self.check_and_approve(system, recover=system != "site")
        self.assertEqual(self.mission.state, AUTHORIZED)
        self.act("launch")
        self.wait(4)
        self.assertEqual(self.mission.snapshot(self.time)["count"], 1)
        self.wait(1)
        self.assertEqual(self.mission.state, FLIGHT)
        self.wait(8)
        self.assertEqual(self.mission.state, SUCCESS)
        self.assertEqual([e["title"] for e in self.mission.events if e["kind"] == "countdown"],
                         ["T−5", "T−4", "T−3", "T−2", "T−1", "LIFTOFF"])

    def test_each_fault_produces_the_matching_mission_failure(self):
        for fault in SYSTEMS:
            with self.subTest(fault=fault):
                self.mission = Mission("multiple", self.time)
                for system in SYSTEMS:
                    self.check_and_approve(system, recover=system != fault)
                self.act("launch")
                self.wait(13)
                self.assertEqual(self.mission.state, FAILURE)
                self.assertEqual(self.mission.investigation()[0]["title"], SYSTEMS[fault].failure)

    def test_multiple_failures_preserve_actual_approved_readings(self):
        for system in SYSTEMS:
            self.check_and_approve(system)
        self.act("launch")
        self.wait(5)
        self.assertEqual(self.mission.snapshot(self.time)["investigation"], [])
        self.wait(8)
        findings = self.mission.investigation()
        self.assertEqual([item["id"] for item in findings], ["weather", "fuel", "comms"])
        for item in findings:
            self.assertEqual(item["readings"], self.mission.approvals[item["id"]].readings)

    def test_abort_stops_timer_and_reset_retains_discoveries(self):
        self.mission = Mission("clear", self.time)
        for system in SYSTEMS:
            self.check_and_approve(system)
        self.act("launch")
        self.wait(1)
        self.act("abort")
        events = len(self.mission.events)
        self.wait(50)
        self.assertEqual(self.mission.state, ABORT)
        self.assertEqual(len(self.mission.events), events)
        self.assertIsNone(self.mission.deadline)
        self.act("return")
        self.assertEqual(self.mission.state, CONTROL)
        self.assertFalse(self.mission.approvals)
        self.assertIn(ABORT, self.mission.machine.states)

    def test_review_withdraws_only_the_selected_approval_and_replaces_it(self):
        for system in SYSTEMS:
            self.check_and_approve(system)
        stored = dict(self.mission.approvals)
        self.act("check", "fuel")
        self.assertEqual(self.mission.approvals, {k: v for k, v in stored.items() if k != "fuel"})
        self.wait(3)
        self.act("hold")
        self.wait(3)
        self.act("recheck")
        self.wait(3)
        self.act("approve")
        self.assertEqual(len(self.mission.approvals), 4)
        self.assertTrue(self.mission.approvals["fuel"].favorable)

    def test_independent_sessions_and_fresh_restart(self):
        other = Mission("demo", 0)
        self.act("check", "fuel")
        fresh = Mission(self.mission.scenario, self.time)
        self.wait(3)
        self.assertEqual(other.state, CONTROL)
        self.assertEqual(fresh.machine.states, {CONTROL})
        self.assertEqual(len(fresh.events), 1)
        self.assertIsNone(fresh.deadline)
        self.assertEqual(sum(fresh.attempts.values()), 0)

    def test_presets_are_reproducible_and_randomized_mode_can_vary(self):
        self.assertEqual(initial_faults("demo"), {"weather", "fuel", "comms"})
        self.assertFalse(initial_faults("clear"))
        self.assertEqual(initial_faults("multiple"), set(SYSTEMS))
        variants = {frozenset(initial_faults("random", Random(seed))) for seed in range(12)}
        self.assertGreater(len(variants), 4)

    def prepare_advanced_countdown(self):
        self.mission = Mission("advanced", self.time)
        for system in SYSTEMS:
            self.check_and_approve(system, recover=system == "fuel")
        self.assertEqual(self.mission.state, CONTROL)
        self.assertEqual(set(self.mission.approvals), {"fuel", "comms", "site"})
        self.check_and_approve("weather", recover=True)
        self.assertEqual(self.mission.state, HOLD)
        self.assertEqual(set(self.mission.approvals), {"weather", "fuel", "site"})
        self.wait(3)
        self.act("recheck")
        self.wait(3)
        self.act("approve")
        self.act("launch")
        self.wait(20)
        self.assertEqual(self.mission.state, COUNTDOWN)
        self.assertTrue(self.mission.warning)

    def test_advanced_warning_hold_recovers_then_resumes(self):
        self.prepare_advanced_countdown()
        self.act("pause")
        self.assertEqual(self.mission.state, HOLD)
        self.wait(3)
        self.assertEqual(self.mission.state, COUNTDOWN)
        self.wait(11)
        self.assertEqual(self.mission.state, SUCCESS)

    def test_advanced_warning_can_be_ignored_or_aborted(self):
        self.prepare_advanced_countdown()
        self.act("continue")
        self.wait(11)
        self.assertEqual(self.mission.state, FAILURE)
        self.assertEqual(self.mission.causes, ("warning",))
        self.prepare_advanced_countdown()
        self.act("abort")
        self.wait(20)
        self.assertEqual(self.mission.state, ABORT)


if __name__ == "__main__":
    unittest.main()
