"""Extended state machine. All decisions and deadlines are owned by Python."""

from dataclasses import dataclass, field

from scenarios import SCENARIOS, SYSTEMS, Report, initial_faults
from state_machine import (
    ABORT, AUTHORIZED, CHECKS, CONTROL, COUNTDOWN, FAILURE, FLIGHT, HOLD,
    STATE_NAMES, SUCCESS, StateMachine,
)

DIAGNOSTIC_SECONDS = 3
RECOVERY_SECONDS = 3
FLIGHT_SECONDS = {"site": 5, "default": 8}
FAILURE_ORDER = ("site", "warning", "weather", "fuel", "comms")
WARNING = "Ground Control reports a critical wind-shear warning."
WARNING_FAILURE = {
    "id": "warning",
    "system": "Countdown warning",
    "title": "Trajectory deviation",
    "cause": "Launch continued after Ground Control reported critical wind shear.",
    "prevention": "Hold the countdown for clearance or abort the launch.",
    "readings": (("Ground Control", "Critical wind shear"), ("Decision", "Continue launch")),
}


@dataclass
class Mission:
    scenario: str
    started: float
    machine: StateMachine = field(default_factory=StateMachine)
    approvals: dict[str, Report] = field(default_factory=dict)
    latest: dict[str, Report] = field(default_factory=dict)
    attempts: dict[str, int] = field(default_factory=lambda: dict.fromkeys(SYSTEMS, 0))
    events: list[dict] = field(default_factory=list)
    faults: set[str] = field(init=False)
    system: str | None = None
    deadline: float | None = None
    phase_started: float | None = None
    notice: str = ""
    countdown_mark: int = 0
    paused_count: int = 0
    warning: bool = False
    ignored_warning: bool = False
    advanced_events: set[str] = field(default_factory=set)
    causes: tuple[str, ...] = ()

    def __post_init__(self):
        self.faults = initial_faults(self.scenario)
        self.log(self.started, "Mission initialized.", detail=SCENARIOS[self.scenario])

    @property
    def state(self) -> str:
        return self.machine.active

    def log(self, now: float, title: str, kind: str = "operation", **details):
        self.events.append({
            "at": max(0, int(now - self.started)), "title": title,
            "kind": kind, **details,
        })

    def move(self, now: float, target: str, label: str, tone: str = "normal"):
        edge = self.machine.move(target, label, tone)
        self.log(now, f"{STATE_NAMES[edge.origin]} → {STATE_NAMES[target]}",
                 "transition", detail=label, tone=tone)

    def timer(self, now: float, seconds: float):
        self.phase_started, self.deadline = now, now + seconds

    def start_check(self, now: float, system: str, recheck: bool = False):
        self.system = system
        self.notice = ""
        self.attempts[system] += 1
        self.move(now, CHECKS[system], "Recheck" if recheck else "Start check",
                  "hold" if recheck else "normal")
        self.timer(now, DIAGNOSTIC_SECONDS)

    def advance(self, now: float):
        """Catch up from absolute deadlines, including after a hidden browser tab."""
        while self.deadline is not None:
            if self.state == COUNTDOWN:
                self.advance_countdown(min(now, self.deadline))
            if now < self.deadline:
                return

            due = self.deadline
            self.deadline = None
            if self.state in CHECKS.values():
                system = self.system
                report = SYSTEMS[system].reports[int(system in self.faults)]
                self.latest[system] = report
                self.log(due, f"{SYSTEMS[system].name} diagnostic report received.",
                         "report", readings=report.readings)
            elif self.state == HOLD:
                if self.system is None:
                    self.log(due, "Ground Control cleared the warning.", "recovery")
                    self.start_countdown(due, self.paused_count)
                else:
                    self.faults.discard(self.system)
                    self.log(due, f"{SYSTEMS[self.system].name} recovery complete.", "recovery")
            elif self.state == COUNTDOWN:
                self.handle_countdown_deadline(due)
            elif self.state == FLIGHT:
                if self.causes:
                    self.move(due, FAILURE, "Flight anomaly", "failure")
                    self.log(due, "Mission failed.", "result",
                             detail=self.investigation()[0]["title"], tone="failure")
                else:
                    self.move(due, SUCCESS, "Nominal flight", "success")
                    self.log(due, "Mission successful.", "result",
                             detail="Planned Mars departure trajectory confirmed.", tone="success")

    def advance_countdown(self, now: float):
        while self.countdown_mark > 1:
            next_mark = self.countdown_mark - 1
            mark_time = self.phase_started + 1
            if now < mark_time:
                break
            self.phase_started = mark_time
            self.countdown_mark = next_mark
            self.log(mark_time, f"T−{next_mark}", "countdown")

    def start_countdown(self, now: float, seconds: int = 5):
        resumed = self.state == HOLD
        self.move(now, COUNTDOWN, "Resume countdown" if resumed else "Initiate countdown",
                  "hold" if resumed else "normal")
        self.countdown_mark = seconds
        duration = seconds
        if self.scenario == "advanced" and "warning" not in self.advanced_events:
            duration = seconds - 3
        self.timer(now, duration)
        self.log(now, f"T−{seconds}", "countdown")

    def handle_countdown_deadline(self, due: float):
        if self.scenario == "advanced" and "warning" not in self.advanced_events:
            self.warning = True
            self.advanced_events.add("warning")
            self.log(due, WARNING, "warning")
            return

        unsafe = {key for key, report in self.approvals.items() if not report.favorable}
        if self.ignored_warning:
            unsafe.add("warning")
        self.causes = tuple(cause for cause in FAILURE_ORDER if cause in unsafe)
        self.move(due, FLIGHT, "Liftoff")
        self.log(due, "LIFTOFF", "countdown",
                 detail="Launch sequence commanded.")
        duration = FLIGHT_SECONDS["site"] if self.causes and self.causes[0] == "site" else FLIGHT_SECONDS["default"]
        self.timer(due, duration)

    def authorize(self, now: float):
        self.move(now, AUTHORIZED, "All approvals received", "success")
        if self.scenario != "advanced":
            return
        if "withdrawal" not in self.advanced_events:
            self.advanced_events.add("withdrawal")
            self.faults.add("weather")
            del self.approvals["weather"]
            self.notice = "Ground Control detected strong winds and withdrew the weather clearance. Check Weather again."
            self.log(now, self.notice, "warning")
            self.move(now, CONTROL, "Clearance withdrawn", "hold")
        elif "interrupt" not in self.advanced_events:
            self.advanced_events.add("interrupt")
            del self.approvals["comms"]
            self.faults.add("comms")
            self.system = "comms"
            self.notice = "Ground Control lost the telemetry link. Communication approval has been withdrawn."
            self.log(now, self.notice, "warning")
            self.move(now, HOLD, "Signal interrupted", "hold")
            self.timer(now, RECOVERY_SECONDS)

    def decision(self, now: float, action: str):
        system = self.system
        if action == "approve":
            self.approvals[system] = self.latest[system]
            self.log(now, f"{SYSTEMS[system].name} approval recorded.", "decision")
            self.move(now, CONTROL, "Approve", "success")
            self.system = None
            if len(self.approvals) == len(SYSTEMS):
                self.authorize(now)
        else:
            self.log(now, f"{SYSTEMS[system].name} placed on hold.", "decision")
            self.move(now, HOLD, "Hold", "hold")
            self.timer(now, RECOVERY_SECONDS)

    def act(self, now: float, action: str, system: str | None = None):
        self.advance(now)
        if action == "check" and isinstance(system, str) and system in SYSTEMS:
            if self.state == CONTROL and system not in self.approvals:
                self.start_check(now, system)
            elif self.state == AUTHORIZED and system in self.approvals:
                del self.approvals[system]
                self.log(now, f"{SYSTEMS[system].name} approval withdrawn for review.", "decision")
                self.move(now, CONTROL, "Review approvals", "hold")
                self.start_check(now, system)
        elif action in ("approve", "hold") and self.state in CHECKS.values() and self.deadline is None:
            self.decision(now, action)
        elif action == "recheck" and self.state == HOLD and self.deadline is None and self.system:
            self.start_check(now, self.system, recheck=True)
        elif action == "launch" and self.state == AUTHORIZED:
            self.notice = ""
            self.start_countdown(now)
        elif action == "abort" and self.state == COUNTDOWN:
            self.log(now, "Commander aborted launch.", "decision")
            self.move(now, ABORT, "Emergency abort", "failure")
            self.deadline = self.phase_started = None
            self.warning = False
        elif action in ("pause", "continue") and self.state == COUNTDOWN and self.warning:
            self.warning = False
            if action == "pause":
                self.paused_count = self.countdown_mark
                self.log(now, "Commander held countdown for Ground Control clearance.", "decision")
                self.move(now, HOLD, "Hold countdown", "hold")
                self.timer(now, RECOVERY_SECONDS)
            else:
                self.ignored_warning = True
                self.log(now, "Commander continued launch after the warning.", "decision")
                self.timer(now, self.countdown_mark)
        elif action == "return" and self.state == ABORT:
            self.approvals.clear()
            self.ignored_warning = False
            self.notice = "Launch aborted. Collect four new approvals for the next countdown."
            self.log(now, "Approvals reset after the abort.", "operation")
            self.move(now, CONTROL, "Resume operations", "hold")

    def investigation(self) -> list[dict]:
        findings = []
        for cause in self.causes:
            if cause == "warning":
                findings.append(WARNING_FAILURE)
                continue
            system = SYSTEMS[cause]
            findings.append({
                "id": cause, "system": system.name, "title": system.failure,
                "cause": system.cause, "prevention": system.prevention,
                "readings": self.approvals[cause].readings,
            })
        return findings

    def next_tick(self, now: float) -> float | None:
        if self.deadline is None:
            return None
        upcoming = self.deadline
        if self.state == COUNTDOWN and self.countdown_mark > 1:
            upcoming = min(upcoming, self.phase_started + 1)
        return max(0, upcoming - now)

    def snapshot(self, now: float) -> dict:
        phase = self.phase_started if self.phase_started is not None else now
        due = self.deadline if self.deadline is not None else now
        statuses = {}
        for key in SYSTEMS:
            status = "Approved" if key in self.approvals else "Pending"
            if key == self.system:
                if self.state == HOLD:
                    status = "On hold"
                elif self.state in CHECKS.values():
                    status = "Checking"
            statuses[key] = status
        report = None
        if self.state in CHECKS.values() and self.deadline is None:
            report = self.latest[self.system].readings
        return {
            "state": self.state, "stateName": STATE_NAMES[self.state],
            "scenario": self.scenario, "scenarios": SCENARIOS, "system": self.system,
            "systems": {key: {"name": info.name, "description": info.description,
                              "recovery": info.recovery, "status": statuses[key]}
                        for key, info in SYSTEMS.items()},
            "approved": len(self.approvals), "notice": self.notice,
            "report": report, "attempt": self.attempts.get(self.system, 0),
            "approvedReports": {key: report.readings for key, report in self.approvals.items()}
            if self.state == AUTHORIZED else {},
            "elapsedPhase": max(0, now - phase),
            "duration": max(0, due - phase),
            "tick": self.next_tick(now),
            "count": self.countdown_mark,
            "warning": WARNING if self.warning else "",
            "primary": self.causes[0] if self.causes else "",
            "investigation": self.investigation() if self.state == FAILURE else [],
            "log": self.events,
        }
