# Cutover runbook — and how to get the site working again at every step

The live site keeps working on Firestore until step C. Supabase is only a copy until then.
Recovery commands run on this machine (WSL, user `osama`), where the Firebase CLI is already signed in.

Shortcut used below:

```bash
FIREBASE=~/.npm/_npx/7750544ccf494d8b/node_modules/.bin/firebase   # or: npx firebase-tools
```

---------------------------------------------------------------------------------------------------------------

## A. Before anything (no effect on the site)
You add the GitHub secret `SUPABASE_SECRET_KEY`; I commit the branch (not pushed to main).

**If something goes wrong here:** nothing to do — the live site is untouched.

---------------------------------------------------------------------------------------------------------------

## B. `node scripts/migration/cutover.mjs --go` (about 5–10 minutes; Firestore frozen meanwhile)
Freezes Firestore (browsing works, saving refused), copies the last changes to Supabase, verifies everything.
On ANY error, difference or interruption the script itself publishes the original rules again (unfreeze).

**If the site is still frozen afterwards** (saving says «ليست لديك صلاحية…», e.g. my session ended in the middle):

Option 1 — one command:
```bash
cd /home/osama/aemmah.worktrees/supabase-full
node scripts/migration/cutover.mjs --unfreeze
```

Option 2 — without the script:
```bash
D=$(mktemp -d) && cp ~/aemmah-migration-work/firestore.rules.ORIGINAL $D/firestore.rules
printf '{"firestore":[{"database":"ai-studio-mihrab-c46bc70f-faae-41ff-93c4-7abfe9c33fc3","rules":"firestore.rules"}]}' > $D/firebase.json
cd $D && $FIREBASE deploy --only firestore:rules --project applied-sunspot-701dl
```

Check: on aemmah.com, sign in and save something (e.g. «المساجد الجديدة بالبريد» switch) — it must work.
Nothing else is needed: the site was never switched; Supabase is only a copy.

---------------------------------------------------------------------------------------------------------------

## C. Push the branch to `main` (GitHub Pages deploys the new site in ~2 minutes)
From here the site writes to Supabase, and Firestore stays frozen (read-only).

**If the new site misbehaves (within the same day):**

1. Put the old site back — a revert commit on main (GitHub Pages redeploys it in ~2 minutes):
   ```bash
   rm -rf /tmp/aemmah-revert && git clone git@github.com:hichamion/aemmah.git /tmp/aemmah-revert
   cd /tmp/aemmah-revert && git rm -rqf . && git checkout 5f7f8c7 -- . && git -c user.name=osama -c user.email=33330181+Osama131@users.noreply.github.com commit -m "Back to the Firestore version" && git push origin main
   ```
   (or on GitHub: Actions → «Deploy Aemmah to GitHub Pages» can only redeploy main, so the revert is needed.)
2. Unfreeze Firestore: section B, option 1 or 2.
   The «Deploy Firestore rules» workflow may also publish the original rules by itself after the revert.
3. Only if people already wrote on the new site (messages, profiles…) and you want to keep that: copy Supabase
   back into Firestore BEFORE step 2 (otherwise later):
   ```bash
   cd /home/osama/aemmah.worktrees/supabase-full
   export SUPABASE_URL=https://pzpluhzagtfzjeuxmcgl.supabase.co SUPABASE_SECRET_KEY=$(~/aemmah-migration-work/sbkey secret) \
          ACCESS_TOKEN=$(~/aemmah-migration-work/gtoken)
   node scripts/maintenance.mjs on                                       # no writes in Supabase while copying
   node scripts/migration/rollback-to-firestore.mjs --dry-run --force    # shows what would be written
   node scripts/migration/rollback-to-firestore.mjs --force              # writes and verifies
   ```
   Skipping this loses only what was written on the new site after the switch.

Check: aemmah.com shows the previous version (Firestore) and saving works.

---------------------------------------------------------------------------------------------------------------

## D. Checks on the live site, then Cloudflare worker removal (you) and deletion of the private exports
**If something goes wrong here:** same as C.

---------------------------------------------------------------------------------------------------------------

## Private files on this machine (not in git)
`~/aemmah-migration-work/` (mode 700, only user osama):
- `export-20261217T092218Z/`, `export-20261217T103244Z/` (24 MB each): full Firestore exports — accounts, contacts,
  messages, visa/certificate documents. Delete after the cutover is confirmed: `rm -rf ~/aemmah-migration-work/export-*`
- `firestore.rules.ORIGINAL`: the rules to unfreeze with (keep until the migration is finished).
- small helper scripts (`gtoken`, `sbkey`, `sbq`…): they read the existing CLI logins, they store no secret.
