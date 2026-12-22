# Ansuljhi (अनसुलझी)

Unsolved files from India and around the world. Next.js 16, MongoDB, one app for the site, API and admin.

## Run it on your laptop

Needs Node 20.9 or newer and MongoDB. In PowerShell, run these one at a time:

```powershell
npm install
Copy-Item .env.example .env
```

Open `.env` and fill it in (use `SITE_URL=http://localhost:3060` on the laptop). JWT_SECRET must be 32 characters or longer. Then:

```powershell
npm run seed
npm run admin
npm run dev
```

- `seed` adds and publishes the case files in `content/cases`, and downloads their pictures. It never overwrites a file that is already there.
- `admin` asks for a name and password.
- Site: http://localhost:3060. Admin: http://localhost:3060/admin

## Put it on the VPS

Follow **[deploy/DEPLOY.md](deploy/DEPLOY.md)**: DNS, MongoDB, build, PM2, Nginx and SSL once, then GitHub Actions deploys every push to `main` by itself.

### Moving from the India-only version

Run `npm run seed` once after the new build. It sets the country on your existing files, adds the evidence boards and the four world cases and leaves your edits alone.

To update later: push to `main` and GitHub Actions deploys it (`.github/workflows/deploy.yml`). By hand: `git pull`, `npm ci`, `npm run build`, `pm2 reload ansuljhi`.

Pictures are saved in `storage/images`, which is not in Git. Include it in your backups together with MongoDB.

## Add a new case

1. **Admin panel:** open /admin, choose "Add a case file" and drop the .json in.
2. **Folder:** put the .json in `content/inbox` and run `npm run inbox`. Accepted files move to `content/done`.

Both save a **draft**. Review it in /admin and press Publish. `content/PROMPT.md` has the instructions for having Claude write one.

To check the inbox every hour on its own, run `crontab -e` and add (use the path from `which npm`):

```
7 * * * * cd /var/www/projects/ansuljhi && /usr/bin/npm run -s inbox >> /tmp/ansuljhi-inbox.log 2>&1
```

To publish without review, change the `inbox` script in `package.json` to end with `--publish`. Not advised: one wrong "fact" costs more trust than a day's delay.

## If something goes wrong

- **A picture is missing:** run `npm run images`. It retries only the missing ones.
- **"The record room is locked":** MongoDB can't be reached. Check `MONGODB_URI` and `pm2 logs ansuljhi`.
- **Login does nothing:** `SITE_URL` starts with https but you opened the site over http.
