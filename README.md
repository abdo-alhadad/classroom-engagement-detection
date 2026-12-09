# Classroom Engagement — session review

A review interface for one recorded classroom session: attention minute by minute, per-student averages, trends and the minutes a student dropped below the line.

**Live:** https://abdo-alhadad.github.io/classroom-engagement-detection/

## What it is, and what it is not
This build has no camera, no detector and no model. It reads a single sample session from `src/session.json` and gives teachers a way to look at it: chart, sortable table, per-student panel with every minute. The header says so plainly.

## What it does
- Class attention chart for all 42 minutes, with the lowest minute marked
- Student table sortable by average, hand raises or name, with a filter for anyone below 60%
- Student panel: average, minutes below the line, hand raises, and a minute-by-minute strip
- Session totals: average, lowest and peak minute, students at risk

## Tech
- React 18 + Vite
- SVG chart drawn from the data, no chart library
- Plain CSS with custom properties
