# Deploying on the Hostinger VPS (KVM 2) with the GoDaddy domain

Everything runs on the VPS in Docker: the website, the API + admin panel (`/data-admin`) and Caddy (HTTPS).
The database is MongoDB Atlas. The old site keeps running until step 5, so there is no downtime.

```
visitors ──https──> Caddy ──> website (Next.js, port 3000)
                         └──> /data-admin → API + admin (Express, port 4000) ──> MongoDB Atlas
```

## 1. MongoDB Atlas (free)
1. Create a free **M0** cluster at <https://cloud.mongodb.com>, and a database user with a strong password.
2. **Network Access → Add IP address**: your VPS IP (hPanel → VPS → **Overview**).
3. **Connect → Drivers**: copy the connection string; add the database name, e.g. `.../raoandsapru?retryWrites=true&w=majority`.

## 2. Prepare the VPS (Hostinger hPanel)
1. Log in to **hPanel** (hpanel.hostinger.com) → **VPS** → your **KVM 2** server → **Overview**. Note the **IP address**.
2. **Operating system:** VPS menu → **OS & Panel → Operating System**. Choose plain **Ubuntu 24.04 or newer** (26.04 is fine), or the
   **Ubuntu with Docker** template. Changing the OS **erases the server**, so do it before anything else.
   While changing it, hPanel asks you to set the **root password**; keep it safe. (To reset it later: **Settings → Root password**.)
3. **hPanel firewall:** if you've added firewall rules for this VPS in hPanel (**Security → Firewall**), allow
   ports **22, 80 and 443**. With no hPanel rules, nothing is blocked there.
4. Log in: on your PC run `ssh root@YOUR_VPS_IP`, or use the **Browser terminal** button on the hPanel Overview page.
```bash
apt update && apt upgrade -y
curl -fsSL https://get.docker.com | sh                 # skip if Docker is already installed (hPanel Docker Manager / Docker template)
# if that line fails on a very new Ubuntu (e.g. 26.04), use Ubuntu's own packages instead:
# apt install -y docker.io docker-compose-v2
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw --force enable
git clone https://github.com/priyankaraoandsapru/raoandsapruwebsite.git /opt/rao_and_sapru
```
(If the GitHub repo is private, clone with a GitHub personal access token or add the VPS's SSH key as a deploy key.)

## 3. Settings (two files)
Generate secrets with `openssl rand -base64 48` (one per secret).

**`/opt/rao_and_sapru/server/.env`** (copy from `server/.env.example`):
```
MONGODB_URI=mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/raoandsapru?retryWrites=true&w=majority
JWT_SECRET=<long random>
ADMIN_ACCESS_KEY=<long random: needed to sign up as an admin; keep private>
SITE_API_KEY=<long random: the same value goes in .env.production>
SITE_URL=https://www.raoandsapru.com
NODE_ENV=production
```

**`/opt/rao_and_sapru/.env.production`** (the website):
```
SITE_API_KEY=<same as above>
AI_GATEWAY_API_KEY=<Vercel AI Gateway key: for "Chat with Rao & Sapru AI">
```

## 4. Start everything
```bash
cd /opt/rao_and_sapru/deploy
mkdir -p publish && chown 1000:1000 publish           # the admin's Publish button writes here
docker compose up -d --build api                      # API + admin first
docker compose exec api npm run seed                  # loads the website's current content into Atlas
docker compose up -d --build web caddy                # website (pulls content from the API) + HTTPS
```
Check before switching the domain: `curl -s localhost:4000/api/health` → `{"ok":true}`, and
`docker compose exec web wget -qO- localhost:3000 | head -c 300` → the site's HTML.

**Automatic updates from GitHub:** add the auto-deploy job to cron once (`crontab -e`):
```
* * * * * flock -n /tmp/rsf-deploy.lock /opt/rao_and_sapru/deploy/auto-deploy.sh >> /var/log/rsf-deploy.log 2>&1
```
Every push to `main` then goes live within a few minutes (pull, rebuild `api` and `web`, seed new admin sections).
Edits made directly on the server are discarded. Log: `tail -50 /var/log/rsf-deploy.log`; deploy now:
`/opt/rao_and_sapru/deploy/auto-deploy.sh force`.

**Publish button:** works out of the box: `WEBSITE_URL=http://web:3000` (in `docker-compose.yml`) lets the API tell the
website to show the latest admin content at once, and the admin shows a progress bar while every page is refreshed
(a few seconds; no rebuild). If it says the website didn't respond, check `docker compose ps` and
`docker compose logs --tail 50 web`. The website and the API must share the same `SITE_API_KEY` (`.env.production`
and `server/.env`).

Code changes (a `git pull`) still need `docker compose up -d --build web api`.

*Old rebuild-on-publish (only if `WEBSITE_URL` is removed from docker-compose.yml):* add the watcher to cron (`crontab -e`):
```
* * * * * flock -n /tmp/rsf-publish.lock /opt/rao_and_sapru/deploy/publish-watcher.sh >> /var/log/rsf-publish.log 2>&1
```
and `chmod +x /opt/rao_and_sapru/deploy/publish-watcher.sh`. Pressing Publish rebuilds the website in about 3 minutes
(the old version stays live until the new one is ready).

The admin shows what happened under the button: *waiting*, *building*, *Website updated <time>* or *failed*. If it says
the watcher isn't running, cron isn't set up (above). If it says *failed*, read `tail -50 /var/log/rsf-publish.log`: the
build refuses to go live without the admin content (`CMS_STRICT`), so the usual cause is the API not answering on
`127.0.0.1:4000` (`docker compose ps`, `curl -s 127.0.0.1:4000/api/health`).

## 5. Point the GoDaddy domain at the VPS
1. **Write down the current DNS records first** (screenshot): GoDaddy → My Products → raoandsapru.com → **DNS**.
2. Check **Nameservers**: if they are GoDaddy's (`ns##.domaincontrol.com`), edit the records here. If they point to the old
   host, either edit the records at that host, or set the nameservers back to GoDaddy defaults (then re-add any email records).
3. Edit the records:

   | Type | Name | Value | Note |
   | --- | --- | --- | --- |
   | A | `@` | `YOUR_VPS_IP` | replace the old site's IP |
   | CNAME | `www` | `@` | or an A record `www` → `YOUR_VPS_IP` |

   - **Delete** any other `A`/`AAAA` records for `@` or `www` (old host, IPv6), and turn **off Domain Forwarding** if set.
   - **Do not touch MX / TXT records**: they run email and verifications.
4. Wait for DNS to update (minutes to a few hours): `nslookup www.raoandsapru.com` should show the VPS IP.
   Caddy then issues the HTTPS certificates by itself (no action needed).
5. Open <https://www.raoandsapru.com> and <https://www.raoandsapru.com/data-admin>, sign up with your `ADMIN_ACCESS_KEY`.

Old-site URLs (`/bio`, `/team-3`, …) already redirect to the new pages.

## Updating the site after code changes
```bash
cd /opt/rao_and_sapru && git pull && cd deploy && docker compose up -d --build
docker compose exec api npm run seed     # only adds fields new code introduced; never overwrites edits
```

## Notes
- Logs: `docker compose logs -f web` (or `api`, `caddy`); publishing: `tail -f /var/log/rsf-publish.log`.
- Atlas backups aren't included on the free tier: export important content occasionally (Atlas → Collections → Export),
  or move to a paid tier.
- Before big changes (OS updates, code updates), take a **Hostinger snapshot** in hPanel (VPS → **Backups / Snapshots**),
  so the whole server can be restored in one click.
- After the switch the Vercel projects are no longer needed; disconnect them from GitHub so pushes don't build there too.
