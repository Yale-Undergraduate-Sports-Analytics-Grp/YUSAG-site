# YUSAG website

The public website for the Yale Undergraduate Sports Analytics Group, plus the sign-in pages for partner teams.
**No team data lives in this repo.** It's stored privately in AWS and loaded only after a team signs in. See `START-HERE.md` (in the setup download) for first-time setup.

| Page | File | Who sees it |
|---|---|---|
| Home (with the scroll animation) | `index.html` | Everyone |
| Research | `research.html` (+ posts in `_posts/`) | Everyone |
| Consulting | `consulting.html` | Everyone |
| About | `about.html` | Everyone |
| Contact | `contact.html` | Everyone |
| Team analytics | `team.html` | Coach and player logins |
| Analytics projects | `projects.html` | Coach logins only |
| One analysis | `analysis.html?id=…` | Coach logins only |

## Editing the site

Anyone in the club with **Write** access can edit. On github.com, open a file, click the pencil icon, edit, then **Commit changes**. The live site updates about a minute later.
For bigger changes, use GitHub Desktop: clone, edit on your computer, preview (below), commit, push.

| To change… | Edit |
|---|---|
| **Post research** | Add a file to `_posts/`. See **POSTING-RESEARCH.md** |
| Team members and home-page stats | `assets/js/content.js` |
| Contact email, AWS settings, footer text | `assets/js/config.js` |
| Colors, fonts, spacing | `:root` block at the top of `assets/css/site.css` |
| Menu links | `NAV` list at the top of `assets/js/site.js` |
| Home page text and animation captions | `index.html` |
| Home scroll animation (court, data, model, report) | `assets/js/story.js` |
| Research page figure and index | `research.html`, `assets/js/research.js` |
| Services, partners, FAQ | `consulting.html` |
| Stats shown in Team analytics | `BASE_ROWS` in `assets/js/team.js`; extra stats per team in `yusag-private/teams/<team>/team.json` |

**Team data, analyses and logins are not edited here.** They're managed with the tools in `yusag-private`.

## Contact form

GitHub Pages can't send email, so forms go through [FormSubmit](https://formsubmit.co) (free, no account).
After the first message is sent from the live site, FormSubmit emails the address in `config.js` an activation link. Click it once.
To change the address, edit `contactEmail` in `assets/js/config.js` and activate again.

## Team sign-in

- Logins are handled by Amazon Cognito. Passwords are never stored in this repo or in the browser.
- After sign-in, the page holds a 1-hour token (renewed automatically) and requests data from the YUSAG API, which only returns the signed-in team's data. Player logins never receive coach-only stats or analytics projects.
- If `config.js` still says `PASTE_…`, the sign-in box shows "Team sign-in isn't switched on yet."

## Previewing on your computer

```bash
cd yusag-site
python -m http.server 8000
# open http://localhost:8000
```

Research posts only appear on the live site, because GitHub builds them from `_posts/` when you push. In a local preview the Research page says "Preview mode." Everything else works locally.

Sign-in works on localhost:8000 too: the AWS setup allows it for testing.
