# Mission Mars — Flight Controller Training

Mission Mars is a Python and Streamlit training game for learning how finite state machines respond to events and remember decisions. Every participant runs an independent mission in their browser.

## Run locally

Use Python 3.11. Open a terminal in the folder containing `app.py`.

```bash
python -m pip install -r requirements.txt
python -m streamlit run app.py
```

Open `http://localhost:8501`. The app uses locally bundled HTML, CSS, JavaScript, and SVG. The simulation requires no API keys or external data.

## Deploy from GitHub

1. Extract the download and upload the **contents** of the `mission_mars` folder into your GitHub repository. Keep `app.py`, `requirements.txt`, and the entire `ui/` directory together. Include the hidden `.streamlit` folder for the supplied theme settings.
2. Sign in to Streamlit Community Cloud and connect your GitHub account. Choose **Create app**, select your repository and branch, and enter `app.py` as the main file path.
3. Use Python 3.11 under **Advanced settings** if you want to match the tested environment. Deploy the app and copy its `streamlit.app` URL.
4. Make the deployed app public for an account-free activity. Share the URL or turn it into a QR code with your browser’s sharing controls or a QR tool. Open the link in a private browser window to verify participant access.

[Streamlit Community Cloud deployment guide](https://docs.streamlit.io/deploy/streamlit-community-cloud/deploy-your-app/deploy)

## Host on a local network

```bash
python -m streamlit run app.py --server.address 0.0.0.0
```

Put the presenter’s computer and participants’ phones on the same Wi-Fi network. Find the computer’s LAN IP address. On Windows, run `ipconfig` and look for the Wi-Fi adapter’s IPv4 address. If the address is `192.168.1.23`, share `http://192.168.1.23:8501` or make a QR code for that address. Use the actual IP of the host and allow incoming connections on port 8501 on the private network if the firewall prompts. Keep the presenter’s terminal running throughout the activity. If the venue’s Wi-Fi isolates connected devices, use the public Streamlit URL.

## Run the activity

- Start in **Demonstration** mode. The first Weather, Fuel, and Communication reports show issues. The Launch Site report starts clear. Holding and resolving an issue produces improved readings on the next check.
- Ask participants to complete checks in any order, decide on the reports, and revisit **State Diagram** and **Mission Log** during the attempt. Diagnostics, recovery, countdown, and flight continue while participants explore those views.
- Compare the paths participants discovered and the approval records that drove their outcomes. Success represents departure onto the planned Mars trajectory.
- Open **Mission settings** to choose Demonstration, Beginner, Randomized, All systems favorable, Multiple system failures, or Advanced emergency. **Restart Mission** applies the selection and clears the current run.

Each active browser connection has its own mission. Switching the app’s three navigation tabs preserves progress. Reloading the browser starts a new session.

## Code and tests

| File | Responsibility |
| --- | --- |
| `app.py` | Streamlit entry point and session wiring |
| `mission_engine.py` | Approvals, scheduled phases, recovery, launch rules, and log |
| `state_machine.py` | Operational states and discovered transitions |
| `scenarios.py` | Scenario presets and fictional diagnostic readings |
| `visualization.py` | Stable node positions and directional edge geometry |
| `ui/` | Streamlit component, responsive styles, graph interaction, and animated flight |

```bash
python -m unittest discover -s tests -v
```

The diagram represents an extended finite state machine. Its operational nodes are reused while Python stores separate mission information, including approvals and their report readings.
