# HallBite
Mess menu, ratings, polls and feedback for IIT Kharagpur halls. Plain HTML, CSS and JavaScript; data in localStorage.

## Run
Open `index.html`, or run `python3 -m http.server` and visit http://localhost:8000.

## Admin demo login
`admin@hallbite.in` / `snvh@123` at `admin.html`.

## Files
`data.js` data model and helpers, `student.js` student portal, `admin.js` dashboard, `style.css` styles.

## Limitations
- Data stays in one browser; devices do not share it.
- Admin login and one-vote-per-roll-number are front-end checks only, not real security.
- Sample menu and ratings are made up. Upload real photos from the admin page.
