# Deploy Ansuljhi on your VPS

For the Hostinger VPS that already runs your other projects. Nothing here stops Nginx, touches another site or changes the firewall.

| What | Value |
|---|---|
| VPS | `prahlad@50.6.44.245` |
| Site | `https://ansuljhi.prahladsingh.in` |
| GitHub repo | `https://github.com/PrahladWebDev/ansuljhi` |
| Code on VPS | `/var/www/projects/ansuljhi` |
| Port | `127.0.0.1:3060` (private, behind Nginx, so ufw needs no change) |
| Database | MongoDB, database `ansuljhi` |
| PM2 name | `ansuljhi` (one process: the rate limiter lives in memory) |
| Pictures | `storage/images` on the VPS (not in Git, back it up with MongoDB) |

Steps 1–8 are one-time. After step 9, every `git push` to `main` deploys by itself.

> **Laptop** = your Windows PC, in PowerShell (one command per line, no `&&`).
> **VPS** = after `ssh prahlad@50.6.44.245`.

---

## 1. DNS (Hostinger hPanel), do this first

Certificates in step 7 only work once DNS points at the VPS (5–30 minutes).

hPanel → **Domains** → `prahladsingh.in` → **DNS / Nameservers** → **Add record**:

| Type | Name | Points to |
|---|---|---|
| A | `ansuljhi` | `50.6.44.245` |

Check on the laptop. It must show `50.6.44.245`:

```powershell
nslookup ansuljhi.prahladsingh.in
```

## 2. Pre-flight checks (VPS)

```bash
ssh prahlad@50.6.44.245
```

```bash
node -v          # must be v20.9 or newer
pm2 -v
nginx -v

# Port 3060 must be free. No output = good.
sudo ss -ltnp | grep ':3060\b'

# Is MongoDB running on this VPS?
systemctl status mongod --no-pager | head -3
```

- **`node -v` says command not found?** Node is probably installed with nvm. Run `source ~/.nvm/nvm.sh`.
- **3060 is taken?** Pick another free port and change it in 3 places: `package.json` (`dev` and `start`), `deploy/ecosystem.config.cjs`, `deploy/nginx.conf`. Also change it in the `curl` line at the end of `.github/workflows/deploy.yml`.
- **MongoDB:** your other apps already use one. Copy the `MONGODB_URI` from one of their `.env` files and only change the database name at the end to `ansuljhi`. For example:

  ```bash
  grep -h MONGO /var/www/projects/*/.env /var/www/projects/*/*/.env 2>/dev/null
  ```

  If it has a username and password, the line looks like:
  `mongodb://USER:PASSWORD@127.0.0.1:27017/ansuljhi?authSource=admin`

## 3. Free memory check (VPS)

`npm run build` (Next.js) needs about 1 GB of free memory for a minute. Your VPS runs many apps, so check first:

```bash
free -h
```

If "available" is below about 1.2 GB, add a swap file once. It is safe and only used when memory runs short:

```bash
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

(If `swapon --show` already lists a swap file, skip this.)

## 4. Clone and configure (VPS)

```bash
cd /var/www/projects
git clone https://github.com/PrahladWebDev/ansuljhi.git
cd ansuljhi
cp .env.example .env
openssl rand -hex 32        # copy this; it is your JWT_SECRET
nano .env
```

Fill it in:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/ansuljhi
JWT_SECRET=PASTE_THE_OPENSSL_VALUE_HERE
SITE_URL=https://ansuljhi.prahladsingh.in
COMMONS_CONTACT=your-real-email@gmail.com
```

- Use your MongoDB URI from step 2 if it has a password.
- `COMMONS_CONTACT` must be your real email: Wikimedia asks scripts that download pictures to say who they are.
- Save with `Ctrl+O`, `Enter`, then exit with `Ctrl+X`.

```bash
chmod 600 .env
```

## 5. Install, build, add the cases (VPS)

```bash
cd /var/www/projects/ansuljhi
npm ci
npm run build
npm run seed        # adds and publishes the 10 case files and downloads their pictures
npm run admin       # asks for your admin name and password
```

`seed` never overwrites a file that is already in the database, so running it again is safe.

After this first setup you don't need to run it by hand. Every push to `main` runs `seed` and `images` on the VPS after the new build is up. A file you delete in `/admin` stays deleted.

## 6. Start with PM2 (VPS)

```bash
pm2 start deploy/ecosystem.config.cjs
pm2 save
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3060/      # 200
pm2 list                                                              # your other apps must still be "online"
```

PM2 startup on boot is already set up for your other apps, so `pm2 save` is enough.

## 7. Nginx and SSL (VPS)

```bash
cd /var/www/projects/ansuljhi
sudo cp deploy/nginx.conf /etc/nginx/sites-available/ansuljhi.prahladsingh.in
sudo ln -s /etc/nginx/sites-available/ansuljhi.prahladsingh.in /etc/nginx/sites-enabled/
sudo nginx -t
```

`nginx -t` **must** print `syntax is ok` and `test is successful`. Only then:

```bash
sudo systemctl reload nginx
sudo certbot --nginx -d ansuljhi.prahladsingh.in
```

Certbot adds HTTPS to that Nginx file and sets up renewal. **Don't copy `deploy/nginx.conf` over it again later**, or you lose the HTTPS part.

If `nginx -t` fails, do not reload. Remove the link and send me the error:

```bash
sudo rm /etc/nginx/sites-enabled/ansuljhi.prahladsingh.in
```

## 8. Check it

- Open `https://ansuljhi.prahladsingh.in`. The 10 case files should be there.
- Open `https://ansuljhi.prahladsingh.in/admin` and log in with the admin from step 5.
- Open one case and share it on WhatsApp. The preview card should show the case picture.

## 9. Automatic deploy (GitHub Actions)

The repo has `.github/workflows/deploy.yml`. On every push to `main` it:

1. **On GitHub:** installs, checks every case file in `content/cases`, and builds the site. If any of this fails, nothing is deployed.
2. **On the VPS:** `git pull`, `npm ci`, `npm run build`, `pm2 reload ansuljhi`, then checks that the site answers.

It needs the same secrets as your other repos. GitHub → **ansuljhi** repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**:

| Secret | Value |
|---|---|
| `VPS_HOST` | `50.6.44.245` |
| `VPS_USER` | `prahlad` |
| `VPS_SSH_KEY` | the same private deploy key you use for Dabba Mail / GathaLok |
| `VPS_PORT` | only if SSH is not on port 22 |

- **Without the secrets,** the workflow still tests every push and shows a note that nothing was deployed. It does not fail.
- **Before steps 1–8 are done,** the deploy step stops with "First-time setup is not done", and nothing changes on the server.

To run a deploy by hand: GitHub → **Actions** → **Test and deploy** → **Run workflow**.

## Updating by hand (if you ever need to)

```bash
cd /var/www/projects/ansuljhi
git pull
npm ci
npm run build
pm2 reload ansuljhi
```

During `npm run build` (about a minute) the live site can briefly show errors for pages that change. Push when traffic is low.

## Add a new case

1. **Admin panel:** `/admin` → "Add a case file" → drop the `.json` in.
2. **Folder:** put the `.json` in `content/inbox` on the VPS and run `npm run inbox`.

Both save a **draft**. Review it in `/admin` and press Publish. `content/PROMPT.md` has the instructions for having Claude write a case.

Optional, check the inbox every hour (use the path that `which npm` prints):

```bash
crontab -e
```

```
7 * * * * cd /var/www/projects/ansuljhi && /usr/bin/npm run -s inbox >> /tmp/ansuljhi-inbox.log 2>&1
```

## Backups

Two things are not in Git: the MongoDB database and `storage/images`.

```bash
mongodump --uri="YOUR_MONGODB_URI" --out ~/backups/ansuljhi-$(date +%F)
tar czf ~/backups/ansuljhi-images-$(date +%F).tgz -C /var/www/projects/ansuljhi storage/images
```

## Day-to-day commands (VPS)

```bash
pm2 logs ansuljhi                 # live logs
pm2 restart ansuljhi              # restart
sudo certbot renew --dry-run      # check certificate renewal
```

## Troubleshooting

| Problem | Cause / fix |
|---|---|
| 502 Bad Gateway | The app is not running. Run `pm2 logs ansuljhi` and `curl -I http://127.0.0.1:3060/`. |
| "MONGODB_URI is missing" | `.env` is missing or not filled in (step 4). |
| Pages error with "MongooseServerSelectionError" | Wrong `MONGODB_URI` or password, or MongoDB is not running. Test with `mongosh "YOUR_URI"`. |
| `npm run build` killed / "JavaScript heap out of memory" | Not enough free memory. Add swap (step 3). |
| Admin login fails | Create the admin again with `npm run admin`. |
| Case pictures missing | Run `npm run images`. Check that `COMMONS_CONTACT` is set in `.env`. |
| `certbot` DNS / NXDOMAIN error | DNS from step 1 is not live yet. Wait 15 minutes and check with `nslookup`. |
| GitHub Action: "First-time setup is not done" | Do steps 1–8 once on the VPS. |
| GitHub Action: `npm` / `pm2: command not found` | Node comes from nvm. The workflow loads nvm already; check that `~/.nvm/nvm.sh` exists. |
| Another site broke after step 7 | `sudo rm /etc/nginx/sites-enabled/ansuljhi.prahladsingh.in` and `sudo systemctl reload nginx`, then send me `sudo nginx -t`. |
