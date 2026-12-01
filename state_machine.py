"""Operational state names and progressive discovery."""

from dataclasses import dataclass, field

CONTROL = "control"
HOLD = "hold"
AUTHORIZED = "authorized"
COUNTDOWN = "countdown"
FLIGHT = "flight"
ABORT = "abort"
SUCCESS = "success"
FAILURE = "failure"
CHECKS = {system: f"check_{system}" for system in ("weather", "fuel", "comms", "site")}

STATE_NAMES = {
    CONTROL: "Mission Control",
    CHECKS["weather"]: "Checking Weather",
    CHECKS["fuel"]: "Checking Fuel",
    CHECKS["comms"]: "Checking Communication",
    CHECKS["site"]: "Checking Launch Site",
    HOLD: "Mission Hold",
    AUTHORIZED: "Launch Authorized",
    COUNTDOWN: "Countdown",
    FLIGHT: "Flight",
    ABORT: "Emergency Abort",
    SUCCESS: "Mission Success",
    FAILURE: "Mission Failure",
}


@dataclass(frozen=True)
class Transition:
    origin: str
    target: str
    label: str
    tone: str


@dataclass
class StateMachine:
    active: str = CONTROL
    states: set[str] = field(default_factory=lambda: {CONTROL})
    transitions: dict[Transition, None] = field(default_factory=dict)

    def move(self, target: str, label: str, tone: str) -> Transition:
        transition = Transition(self.active, target, label, tone)
        self.active = target
        self.states.add(target)
        self.transitions.setdefault(transition, None)
        return transition
