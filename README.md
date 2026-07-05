# CareBridge Volunteer MVP

CareBridge is a static hackathon prototype for a volunteer workflow companion that helps VWOs onboard, match, train, supervise, and review volunteers serving elderlies or people in need.

## What The Prototype Shows

- Volunteer workflow pipeline: intake, match, train, serve, review
- Mobile-friendly volunteer dashboard
- Availability planner with preferred days and calendar sync mock
- Pseudo live AI roleplay call with sentiment states
- Tap-based replies and simulated voice transcription
- Language switching for English, Chinese, Malay, and Tamil
- Helpbot guidance with privacy and escalation guardrails
- Supervisor checks, handoff summary, and operational review loop

## How To Run

This project has no build step and no package install. It is plain HTML, CSS, and JavaScript.

Option 1: open `index.html` directly in a browser.

Option 2: serve the folder locally:

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Then open:

```text
http://127.0.0.1:8765/index.html
```

If the default Windows `python` alias is not installed, use the Codex bundled Python:

```powershell
C:\Users\JSW_User\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe -m http.server 8765 --bind 127.0.0.1
```

## File Map

- `index.html`: app structure and workflow screens
- `styles.css`: responsive layout, mobile bottom nav, video-call simulation, and UI polish
- `script.js`: navigation, scheduling recommendations, roleplay state, transcription mock, helpbot responses, and supervisor summary logic

## Notes For Future Agents

- Keep the app static unless the user explicitly asks for a framework.
- Preserve the VWO workflow story: every feature should feed intake, matching, training, service, review, or escalation.
- The AI roleplay is intentionally simulated. Do not imply real model, audio, or video calls are implemented unless an API is added.
- The calendar integration is a mock affordance. A production version should add Google/Outlook OAuth, supervisor approval, and audit logging.
- Privacy guardrails are product-facing placeholders. A production version should add role-based access, consent logs, redaction, encryption, retention rules, and PDPA-aligned policies.

## Suggested GitHub Repo

Recommended repo name:

```text
carebridge-volunteer-mvp
```

