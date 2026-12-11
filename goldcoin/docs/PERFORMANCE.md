# Tap performance notes

- Energy validation checks the actual tap cost (4), not a short input lock.
- Counter and daily-progress paints are coalesced with `requestAnimationFrame`.
- Haptic and sound feedback are rate-limited during rapid tap bursts.
- Tap clicks no longer force a synchronous layout read to restart the floating coin animation.
- Repeated tap actions do not add one identical history record per click.
- The mascot uses a light active-state transform without blur/drop-shadow filters.
