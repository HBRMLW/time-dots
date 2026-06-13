import St from 'gi://St';
import GObject from 'gi://GObject';
import GLib from 'gi://GLib';
import Clutter from 'gi://Clutter';

import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

const COLS = 6;
const ROWS = 4;
const TOTAL = COLS * ROWS; // 24 dots

const TimeDotsIndicator = GObject.registerClass(
class TimeDotsIndicator extends PanelMenu.Button {
    _init(settings) {
        super._init(0.0, 'Time Dots');
        this._settings = settings;

        // Top bar: a compact "X%" label so it lives in the panel like a widget.
        this._percentLabel = new St.Label({
            text: '0%',
            y_align: Clutter.ActorAlign.CENTER,
            style_class: 'time-dots-panel-label',
        });
        this.add_child(this._percentLabel);

        this._buildMenu();
        this._update();

        // Tick every minute.
        this._timeout = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 60, () => {
            this._update();
            return GLib.SOURCE_CONTINUE;
        });

        this._settingsChangedId = this._settings.connect('changed', () => {
            this._rebuildGrid();
            this._update();
        });
    }

    _buildMenu() {
        // Header row: "Today" + percent, mirroring the reference image.
        let header = new PopupMenu.PopupBaseMenuItem({reactive: false});
        let headerBox = new St.BoxLayout({
            x_expand: true,
            style_class: 'time-dots-header',
        });
        this._titleLabel = new St.Label({
            text: 'Today',
            x_expand: true,
            style_class: 'time-dots-title',
            y_align: Clutter.ActorAlign.CENTER,
        });
        this._headerPercent = new St.Label({
            text: '0%',
            style_class: 'time-dots-header-percent',
            y_align: Clutter.ActorAlign.CENTER,
        });
        headerBox.add_child(this._titleLabel);
        headerBox.add_child(this._headerPercent);
        header.add_child(headerBox);
        this.menu.addMenuItem(header);

        // Dot grid.
        this._gridItem = new PopupMenu.PopupBaseMenuItem({reactive: false});
        this._gridContainer = new St.BoxLayout({
            vertical: true,
            x_align: Clutter.ActorAlign.CENTER,
            style_class: 'time-dots-grid',
        });
        this._gridItem.add_child(this._gridContainer);
        this.menu.addMenuItem(this._gridItem);

        // Status line.
        this._statusItem = new PopupMenu.PopupBaseMenuItem({reactive: false});
        this._statusLabel = new St.Label({
            text: '',
            style_class: 'time-dots-status',
            x_align: Clutter.ActorAlign.CENTER,
            x_expand: true,
        });
        this._statusItem.add_child(this._statusLabel);
        this.menu.addMenuItem(this._statusItem);

        this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());

        // Settings entry.
        let settingsItem = new PopupMenu.PopupMenuItem('Settings…');
        settingsItem.connect('activate', () => {
            if (this._openPrefs)
                this._openPrefs();
        });
        this.menu.addMenuItem(settingsItem);

        this._rebuildGrid();
    }

    _rebuildGrid() {
        this._gridContainer.destroy_all_children();
        this._dots = [];
        for (let r = 0; r < ROWS; r++) {
            let rowBox = new St.BoxLayout({style_class: 'time-dots-row'});
            for (let c = 0; c < COLS; c++) {
                let dot = new St.Widget({
                    style_class: 'time-dot time-dot-empty',
                    width: 18,
                    height: 18,
                });
                rowBox.add_child(dot);
                this._dots.push(dot);
            }
            this._gridContainer.add_child(rowBox);
        }
    }

    // Returns fraction [0,1] of the configured waking window elapsed.
    _computeFraction() {
        let mode24 = this._settings.get_boolean('full-day');
        let now = new Date();
        let minutesNow = now.getHours() * 60 + now.getMinutes();

        if (mode24) {
            return {frac: minutesNow / 1440, before: false, after: false};
        }

        let wakeM = this._settings.get_int('wake-hour') * 60 +
                    this._settings.get_int('wake-minute');
        let sleepM = this._settings.get_int('sleep-hour') * 60 +
                     this._settings.get_int('sleep-minute');

        // Handle schedules crossing midnight (e.g., wake 07:00, sleep 01:00).
        let span = sleepM - wakeM;
        if (span <= 0)
            span += 1440;

        let elapsed = minutesNow - wakeM;
        if (elapsed < 0)
            elapsed += 1440;

        if (elapsed < 0)
            return {frac: 0, before: true, after: false};
        if (elapsed >= span)
            return {frac: 1, before: false, after: true};

        return {frac: elapsed / span, before: false, after: false, span, elapsed};
    }

    _update() {
        let {frac, after, span, elapsed} = this._computeFraction();
        frac = Math.max(0, Math.min(1, frac));

        let filled = Math.round(frac * TOTAL);
        let pct = Math.round(frac * 100);

        span = span / 60 || 24; // Avoid division by zero for 24h mode.
        elapsed = elapsed / 60 || (new Date().getHours() + new Date().getMinutes() / 60);

        for (let i = 0; i < this._dots.length; i++) {
            let isFilled = i < filled;
            this._dots[i].style_class =
                'time-dot ' + (isFilled ? 'time-dot-filled' : 'time-dot-empty');
        }

        this._headerPercent.text = `${pct}%`;

        let remaining = span - elapsed;
        if (after)
            this._statusLabel.text = 'The day is done.';
        else
            this._statusLabel.text = `${remaining.toFixed(1)} of ${Math.round(span)} hours left`;

        this._percentLabel.text = `${pct}% | ${remaining.toFixed(1)} of ${Math.round(span)} hours left`;

    }

    destroy() {
        if (this._timeout) {
            GLib.source_remove(this._timeout);
            this._timeout = null;
        }
        if (this._settingsChangedId) {
            this._settings.disconnect(this._settingsChangedId);
            this._settingsChangedId = null;
        }
        super.destroy();
    }
});

export default class TimeDotsExtension extends Extension {
    enable() {
        this._settings = this.getSettings();
        this._indicator = new TimeDotsIndicator(this._settings);
        this._indicator._openPrefs = () => this.openPreferences();
        Main.panel.addToStatusArea('time-dots', this._indicator);
    }

    disable() {
        this._indicator?.destroy();
        this._indicator = null;
        this._settings = null;
    }
}
