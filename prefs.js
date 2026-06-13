import Adw from 'gi://Adw';
import Gtk from 'gi://Gtk';
import Gio from 'gi://Gio';

import {ExtensionPreferences} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

export default class TimeDotsPreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();

        const page = new Adw.PreferencesPage({title: 'Time Dots'});
        window.add(page);

        // --- Mode group ---
        const modeGroup = new Adw.PreferencesGroup({
            title: 'Schedule',
            description: 'Track a full 24-hour day, or just your waking hours.',
        });
        page.add(modeGroup);

        const fullDayRow = new Adw.SwitchRow({
            title: 'Full 24-hour day',
            subtitle: 'When on, the dots track midnight to midnight.',
        });
        modeGroup.add(fullDayRow);
        settings.bind('full-day', fullDayRow, 'active',
            Gio.SettingsBindFlags.DEFAULT);

        // --- Waking hours group ---
        const wakeGroup = new Adw.PreferencesGroup({
            title: 'Waking hours',
            description: 'Used when full-day mode is off. Schedules may cross midnight.',
        });
        page.add(wakeGroup);

        const mkSpin = (lower, upper) => Gtk.SpinButton.new_with_range(lower, upper, 1);

        const wakeHour = new Adw.SpinRow({
            title: 'Wake hour',
            subtitle: '0–23',
            adjustment: new Gtk.Adjustment({lower: 0, upper: 23, step_increment: 1}),
        });
        wakeGroup.add(wakeHour);
        settings.bind('wake-hour', wakeHour, 'value', Gio.SettingsBindFlags.DEFAULT);

        const wakeMin = new Adw.SpinRow({
            title: 'Wake minute',
            subtitle: '0–59',
            adjustment: new Gtk.Adjustment({lower: 0, upper: 59, step_increment: 1}),
        });
        wakeGroup.add(wakeMin);
        settings.bind('wake-minute', wakeMin, 'value', Gio.SettingsBindFlags.DEFAULT);

        const sleepHour = new Adw.SpinRow({
            title: 'Sleep hour',
            subtitle: '0–23',
            adjustment: new Gtk.Adjustment({lower: 0, upper: 23, step_increment: 1}),
        });
        wakeGroup.add(sleepHour);
        settings.bind('sleep-hour', sleepHour, 'value', Gio.SettingsBindFlags.DEFAULT);

        const sleepMin = new Adw.SpinRow({
            title: 'Sleep minute',
            subtitle: '0–59',
            adjustment: new Gtk.Adjustment({lower: 0, upper: 59, step_increment: 1}),
        });
        wakeGroup.add(sleepMin);
        settings.bind('sleep-minute', sleepMin, 'value', Gio.SettingsBindFlags.DEFAULT);
    }
}
