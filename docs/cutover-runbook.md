# Cutover runbook — and how to get the site working again at every step

The live site keeps working on Firestore until step C. Supabase is only a copy until then.
Recovery commands run on this machine (WSL, user `osama`), where the Firebase CLI is already signed in.

Shortcut used below:

```bash
FIREBASE=~/.npm/_npx/7750544ccf494d8b/node_modules/.bin/firebase   # or: npx firebase-tools
```

---------------------------------------------------------------------------------------------------------------

## A. Before anything (no effect on the site)
You add the GitHub secret `SUPABASE_SECRET_KEY`. The branch is committed locally (not pushed to main).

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

> Since 2027-01-01 (after the switch) `firestore.rules` is **closed** (no reads, no writes). Going back to the old
> site needs step 3, which publishes the rules as they were before the switch.

**If the new site misbehaves (within the same day):**

1. Only if people already wrote on the new site (messages, profiles…) and you want to keep that: copy Supabase
   back into Firestore FIRST, while Firestore is still frozen:
   ```bash
   source ~/aemmah-migration-work/env.sh
   node scripts/maintenance.mjs on                                       # no writes in Supabase while copying
   node scripts/migration/rollback-to-firestore.mjs --dry-run            # shows what would be written
   node scripts/migration/rollback-to-firestore.mjs                      # writes and verifies
   ```
   Skipping this (or if it fails) loses only what was written on the new site after the switch — it stays in Supabase.
2. Put the old site back — a revert commit on main (GitHub Pages redeploys it in ~2 minutes; the «Deploy Firestore
   rules» workflow may publish the writable rules by itself at this point, hence step 1 first):
   ```bash
   rm -rf /tmp/aemmah-revert && git clone git@github.com:hichamion/aemmah.git /tmp/aemmah-revert
   cd /tmp/aemmah-revert && git rm -rqf . && git checkout 5f7f8c7 -- . && git -c user.name=osama -c user.email=33330181+Osama131@users.noreply.github.com commit -m "Back to the Firestore version" && git push origin main
   ```
3. Unfreeze Firestore: section B, option 1 or 2.

Check: aemmah.com shows the previous version (Firestore) and saving works.

---------------------------------------------------------------------------------------------------------------

## D. Checks on the live site, then Cloudflare worker removal (you) and deletion of the private exports
**If something goes wrong here:** same as C.

---------------------------------------------------------------------------------------------------------------

## Private files on this machine (not in git)
`~/aemmah-migration-work/` (mode 700, only user osama):
- `export-*/` (about 25 MB each): full Firestore exports — accounts, contacts,
  messages, visa/certificate documents. Delete after the cutover is confirmed: `rm -rf ~/aemmah-migration-work/export-*`
- `firestore.rules.ORIGINAL`: the rules to unfreeze with (keep until the migration is finished).
- small helper scripts (`gtoken`, `sbkey`, `sbq`…): they read the existing CLI logins, they store no secret.
