# Example: a taste profile after a few rounds

This is what `taste/profile.md` looks like once the loop has run for a while. It's made up (Halden is a fictional
trading app), so you can see the shape without copying anyone's taste. Yours will be written from your own votes.

## Building

Halden: a trading app for people who invest on their own. Watchlists, an order ticket, positions and P&L,
price alerts. Phone first, a desktop trading screen second.

## System

`tokens.json` in the app repo (colours, type, radius). Kept components move into `src/components/` once settled.

## Brand

Deep green accent (#2f7d5b, read from the site), near-black ground (read), light theme derived. Body font Inter
(read), numbers in IBM Plex Mono (stand-in, their mono isn't on Google Fonts).

## References

Loves: a broker's printed statement, a stopwatch's big clear numbers, a good fountain pen. Doesn't: dashboards
with a chart on every card. Shared: lots of space, one accent, numbers you can read at a glance.

## Decisions

- One accent colour only (green). Everything else is ink. (Calibration: colour = restrained)
- Rounded corners, but not pills: 12px on cards, 8px on controls. (Calibration: buttons = soft, R2 note)
- Ticker names in the body font, prices in mono. (Calibration: numbers = mono)
- Green and red mean gains and losses, nothing else. Errors are written in words, never red. (R2 #4 note)
- Buy and Sell share one text colour; only the fill differs. (R3 #2 note)
- Swipe a watchlist row to set a price alert, with Undo. (R3 #7 keep)

## Open questions

- List or chart for the watchlist? (R3 kept both; R4 tests them side by side.)
- How much motion on a fill: a small check, or the price rolling to the fill?
