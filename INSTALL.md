# Time Dots — install

A GNOME Shell extension. 24 dots (6×4) representing your waking day; they fill
white as time passes, like the reference image. Click the panel "%" to open the
grid view and settings.

## Install

```bash
unzip time-dots.zip -d ~/.local/share/gnome-shell/extensions/time-dots@local
```

The zip already contains a compiled `schemas/gschemas.compiled`, so no extra
step is needed. Then:

```bash
# Log out and back in (Wayland), OR on Xorg: Alt+F2, type "r", Enter.
gnome-extensions enable time-dots@local
```

If it doesn't show up, confirm your shell version is supported:

```bash
gnome-shell --version            # 45–48 supported
gnome-extensions list            # should list time-dots@local
```

## Configure

Click the panel indicator → **Settings…**, or:

```bash
gnome-extensions prefs time-dots@local
```

- **Full 24-hour day** — track midnight→midnight.
- **Waking hours** — set wake/sleep time (off mode). Schedules that cross
  midnight (e.g. wake 07:00, sleep 01:00) are handled.

## Notes / customization

- Grid size is `COLS`/`ROWS` at the top of `extension.js` (default 6×4 = 24).
  Change and reload.
- It updates once a minute.
- This lives in the **top panel**, which is the closest GNOME equivalent to a
  "home screen widget." GNOME has no desktop widgets natively; if you want it
  literally on the desktop wallpaper, that needs a different approach
  (e.g. a separate panel/conky-style tool) — ask and I can build that variant.
