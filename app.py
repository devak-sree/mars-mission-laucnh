"""Streamlit entry point. Run with `python -m streamlit run app.py`."""

from pathlib import Path
from time import monotonic

import streamlit as st

from mission_engine import Mission
from scenarios import SCENARIOS
from visualization import graph_snapshot

UI = Path(__file__).parent / "ui"
SESSION_KEY = "mission_mars_session"
REVISION_KEY = "mission_mars_revision"
SCREEN_KEY = "mission_screen"

st.set_page_config(
    page_title="Mission Mars | Flight Controller Training", page_icon="🚀",
    layout="wide", initial_sidebar_state="collapsed",
)
st.html("""<style>
    [data-testid="stHeader"], [data-testid="stToolbar"], footer {display: none;}
    [data-testid="stMainBlockContainer"] {max-width: none; padding: 0;}
    [data-testid="stAppViewContainer"] {background: #091320;}
</style>""")

component = st.components.v2.component(
    "mission_mars",
    html='<div id="mission-mars"></div>',
    css=(UI / "styles.css").read_text(encoding="utf-8"),
    js="\n".join((UI / name).read_text(encoding="utf-8")
                 for name in ("flight.js", "diagram.js", "mission.js")),
)

# Apply each browser action before Streamlit renders the next snapshot.
def handle_command():
    command = st.session_state.get(SCREEN_KEY, {}).get("command")
    if not isinstance(command, dict) or command.get("revision") != st.session_state[REVISION_KEY]:
        return
    mission = st.session_state[SESSION_KEY]
    now = monotonic()
    action = command.get("action")
    system = command.get("system")
    if action == "restart":
        scenario = system if isinstance(system, str) and system in SCENARIOS else mission.scenario
        st.session_state[SESSION_KEY] = Mission(scenario, now)
    elif isinstance(action, str):
        mission.act(now, action, system)
    st.session_state[REVISION_KEY] += 1


if SESSION_KEY not in st.session_state:
    st.session_state[SESSION_KEY] = Mission("demo", monotonic())
    st.session_state[REVISION_KEY] = 0

mission = st.session_state[SESSION_KEY]
now = monotonic()
mission.advance(now)
model = mission.snapshot(now)
model["graph"] = graph_snapshot(mission.machine)
model["revision"] = st.session_state[REVISION_KEY]

component(key=SCREEN_KEY, data=model, on_command_change=handle_command)
