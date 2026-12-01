"""Stable radial layout and directional SVG geometry for discovered states."""

from math import hypot

from state_machine import (
    ABORT, AUTHORIZED, CHECKS, CONTROL, COUNTDOWN, FAILURE, FLIGHT, HOLD,
    STATE_NAMES, SUCCESS, StateMachine, Transition,
)

POSITIONS = {
    CONTROL: (545, 385, "control", ("Mission", "Control")),
    CHECKS["weather"]: (320, 220, "weather", ("Checking", "Weather")),
    CHECKS["fuel"]: (770, 220, "fuel", ("Checking", "Fuel")),
    CHECKS["comms"]: (820, 420, "comms", ("Checking", "Communication")),
    CHECKS["site"]: (270, 420, "site", ("Checking", "Launch Site")),
    HOLD: (545, 80, "hold", ("Mission", "Hold")),
    AUTHORIZED: (565, 584, "authorized", ("Launch", "Authorized")),
    COUNTDOWN: (815, 635, "countdown", ("Countdown",)),
    FLIGHT: (620, 795, "flight", ("Flight",)),
    ABORT: (1050, 558, "abort", ("Emergency", "Abort")),
    SUCCESS: (365, 776, "success", ("Mission", "Success")),
    FAILURE: (860, 825, "failure", ("Mission", "Failure")),
}
NODE_RADIUS = 53

# Give long backward routes their own lanes around the shorter local loops.
ROUTES = {
    (ABORT, CONTROL): ((937, 515), (755, 541), (805, 524)),
    (COUNTDOWN, HOLD): ((1110, 435), (1010, 36), (816, 87)),
    (HOLD, COUNTDOWN): ((1050, -31), (1241, 466), (1083, 246)),
    (AUTHORIZED, HOLD): ((697, 444), (669, 150), (674, 313)),
    (CHECKS["site"], HOLD): ((111, 76), (430, 42), (279, 146)),
    (HOLD, CHECKS["site"]): ((493, 225), (365, 355), (428, 265)),
    (CHECKS["comms"], HOLD): ((981, 93), (668, 27), (853, 157)),
    (HOLD, CHECKS["comms"]): ((600, 225), (725, 355), (659, 265)),
    (CONTROL, AUTHORIZED): ((505, 489), (526, 524), (438, 491)),
    (AUTHORIZED, CONTROL): ((616, 526), (612, 428), (651, 491)),
}


def toward(point, direction, distance):
    dx, dy = direction[0] - point[0], direction[1] - point[1]
    length = hypot(dx, dy)
    return (round(point[0] + distance * dx / length, 1),
            round(point[1] + distance * dy / length, 1))


def edge_geometry(edge: Transition):
    origin = POSITIONS[edge.origin][:2]
    target = POSITIONS[edge.target][:2]
    if route := ROUTES.get((edge.origin, edge.target)):
        first, second, label = route
    else:
        dx, dy = target[0] - origin[0], target[1] - origin[1]
        length = hypot(dx, dy)
        bend = min(23, length * 0.13)
        ox, oy = -dy / length * bend, dx / length * bend
        first = (origin[0] + dx * 0.28 + ox, origin[1] + dy * 0.28 + oy)
        second = (origin[0] + dx * 0.72 + ox, origin[1] + dy * 0.72 + oy)
        label = ((origin[0] + target[0]) / 2 + ox * 1.12,
                 (origin[1] + target[1]) / 2 + oy * 1.12)
    start = toward(origin, first, NODE_RADIUS + 3)
    end = toward(target, second, NODE_RADIUS + 6)
    points = " ".join(f"{x:.1f},{y:.1f}" for x, y in (first, second, end))
    return {
        "origin": edge.origin, "target": edge.target,
        "originName": STATE_NAMES[edge.origin], "targetName": STATE_NAMES[edge.target],
        "path": f"M {start[0]},{start[1]} C {points}",
        "x": round(label[0]), "y": round(label[1]),
        "label": edge.label, "tone": edge.tone,
    }


def graph_snapshot(machine: StateMachine) -> dict:
    return {
        "nodes": [
            {"id": key, "x": x, "y": y, "icon": icon, "lines": lines,
             "name": STATE_NAMES[key], "radius": NODE_RADIUS}
            for key, (x, y, icon, lines) in POSITIONS.items() if key in machine.states
        ],
        "edges": [edge_geometry(edge) for edge in machine.transitions],
    }
