# Graduation Progress Dashboard — Universidade Técnica do Porto

Responsive dashboard tracking **Erika Nirvana Duarte Neto Teixeira** on **Licenciatura em Gestão e Administração Hoteleira** (180 ECTS, 38 units, 6 semesters) at **Universidade Técnica do Porto (anteriormente Instituto Politécnico do Porto)**.

## Local Preview

```bash
cd UTPorto-Progress
python -m http.server 8080
# Open http://localhost:8080
```

## Logo Asset

Place the **UTPORTO** logo image at `assets/img/utporto_logo.png` (or update the `src` path in `index.html`).

## GitHub Pages Workflow

Suggested repository name: `utporto-hotelaria-progress` (or `utporto-progress`).

1. Push the contents of `UTPorto-Progress/` to `main`.
2. Go to **Settings → Pages**, select **Deploy from a branch** (`main`, `/ (root)`), and save.

## Updating Progress

Edit `assets/data/academic_progress.json` (and mirror in `fallbackData` inside `assets/js/config.js`) as grades, validation dates, and optional language choices (`Espanhol` or `Francês`) are confirmed.
