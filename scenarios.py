"""Fictional diagnostic values, scenario presets, and investigation copy."""

from dataclasses import dataclass
from random import Random


@dataclass(frozen=True)
class Report:
    favorable: bool
    readings: tuple[tuple[str, str], ...]


@dataclass(frozen=True)
class System:
    name: str
    description: str
    recovery: str
    reports: tuple[Report, Report]
    failure: str
    cause: str
    prevention: str


SYSTEMS = {
    "weather": System(
        "Weather", "Atmospheric conditions",
        "Waiting for atmospheric conditions to improve.",
        (Report(True, (("Wind speed", "12 km/h"), ("Lightning risk", "Low"),
                       ("Visibility", "Clear"), ("Storm activity", "None"))),
         Report(False, (("Wind speed", "78 km/h"), ("Lightning risk", "High"),
                        ("Visibility", "Poor"), ("Storm activity", "Detected")))),
        "Trajectory deviation", "Strong winds and storm activity were approved.",
        "Hold for improved conditions and recheck the wind and storm readings."),
    "fuel": System(
        "Fuel", "Fuel level and tank pressure",
        "Engineering team is restoring fuel pressure.",
        (Report(True, (("Fuel level", "100%"), ("Tank pressure", "Normal"),
                       ("Fuel system", "Operational"))),
         Report(False, (("Fuel level", "42%"), ("Tank pressure", "Low"),
                        ("Fuel system", "Unstable")))),
        "Insufficient propulsion", "Low fuel and unstable tank pressure were approved.",
        "Hold for engineering to restore fuel and pressure, then repeat the check."),
    "comms": System(
        "Communication", "Signal and telemetry",
        "Communication team is establishing a stable connection.",
        (Report(True, (("Signal strength", "98%"), ("Connection", "Stable"),
                       ("Telemetry", "Operational"))),
         Report(False, (("Signal strength", "18%"), ("Connection", "Intermittent"),
                        ("Telemetry", "Unstable")))),
        "Communication failure", "An intermittent connection and unstable telemetry were approved.",
        "Hold for reconnection and confirm stable telemetry with a new diagnostic."),
    "site": System(
        "Launch Site", "Pad and safety zone",
        "Ground crew is clearing the safety zone.",
        (Report(True, (("Safety zone", "Clear"), ("Launch platform", "Ready"),
                       ("Obstructions", "None"))),
         Report(False, (("Safety zone", "Obstructed"), ("Launch platform", "Not ready"),
                        ("Obstructions", "Detected")))),
        "Launch operation failure", "An obstructed safety zone and an unready platform were approved.",
        "Hold for the ground crew to clear the safety zone, then recheck the pad."),
}

SCENARIOS = {
    "demo": "Demonstration",
    "beginner": "Beginner",
    "random": "Randomized",
    "clear": "All systems favorable",
    "multiple": "Multiple system failures",
    "advanced": "Advanced emergency",
}
PRESETS = {
    "demo": ("weather", "fuel", "comms"),
    "beginner": ("weather",),
    "clear": (),
    "multiple": tuple(SYSTEMS),
    "advanced": ("fuel",),
}


def initial_faults(scenario: str, rng: Random | None = None) -> set[str]:
    if scenario == "random":
        rng = rng or Random()
        return {system for system in SYSTEMS if rng.random() < 0.5}
    return set(PRESETS[scenario])
