# Example: a taste profile after a few rounds

This is what `taste/profile.md` looks like once the loop has run for a while. It's made up (Fernway is a fictional
plant-care app), so you can see the shape without copying anyone's taste. Yours will be written from your own votes.

## Building

Fernway: a plant-care app for people with lots of houseplants. Watering schedules, a plant list, care notes,
reminders. Phone first, a simple web dashboard second.

## System

`tokens.json` in the app repo (colours, type, radius). Kept components move into `src/components/` once settled.

## Brand

Moss green accent (#4f7a4a, read from the site), warm off-white ground (read), dark theme derived. Body font Inter
(read), numbers in IBM Plex Mono (stand-in, their mono isn't on Google Fonts).

## References

Loves: a seed catalogue's calm layouts, a weather app's big clear numbers, a good paper notebook. Doesn't: busy
dashboards with a chart on every card. Shared: lots of space, one accent, numbers you can read at a glance.

## Decisions

- One accent colour only (moss). Everything else is ink and greys. (Calibration: colour = restrained)
- Rounded corners, but not pills: 12px on cards, 8px on controls. (Calibration: buttons = soft, R2 note)
- Plant names in the body font, watering dates in mono. (Calibration: numbers = mono)
- Reminders say what to do, not what's late: "Water the fern today", never "Overdue". (R2 #4 note)
- No red unless something is really wrong (a dying plant). Late watering is amber. (R3 #2 note)
- Swipe a plant row to mark it watered, with Undo. (R3 #7 keep)

## Open questions

- List or grid for the plant collection? (R3 kept both; R4 tests them side by side.)
- How much motion on "watered": a small check, or a little leaf animation?
