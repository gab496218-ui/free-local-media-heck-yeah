<p align="center"><img src="branding/kit/flmhy-stacked-mono-f2542d.svg" width="320" alt="Free Local Media Heck Yeah logo"></p>

# Free Local Media Heck Yeah

A desktop app (Electron) that puts a trimmed copy of the [FMHY](https://fmhy.net) wiki and some fully offline tools on your PC.

- **Works without internet.** The wiki and tools are served from disk, and the app blocks every other network request. Clicking an outside link opens it in your normal browser.
- **Trimmed wiki.** Keeps: Adblock/Privacy, AI, Movies/TV, Music, Gaming, Downloading, Android/iOS, Linux/macOS, System Tools, Gaming Tools and Video Tools.
- **Offline tools.** [CyberChef](https://github.com/gchq/CyberChef) and [IT-Tools](https://github.com/CorentinTh/it-tools), downloaded by a script and not stored in this repo.

## Run it

```sh
pnpm install && pnpm docs:build      # build the wiki
cd app && pnpm install && pnpm fetch-tools
pnpm start
```

`pnpm exec electron selftest.js` (in `app/`) loads each page offline, saves screenshots to `app/selftest-out/`, and fails if anything 404s.

Logo files and usage guide: [`branding/`](branding/GUIDELINES.md).

## Credits

The wiki content and site come from [fmhy/edit](https://github.com/fmhy/edit) under the Apache 2.0 license (see `LICENSE`). This project removes some sections, adds an Offline Tools page, turns off the online feedback widget and adds the `app/` folder. CyberChef is Apache 2.0 (GCHQ). IT-Tools is GPL 3.0 (Corentin Thomasset).
