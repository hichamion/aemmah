# Open issues

## Lists stop at 1,000 rows (fix before Ramadan 2027)
Supabase returns at most 1,000 rows per request, and the site's list queries do not load further pages, so a longer
list is cut off without an error. See limit 1 in `capacity-and-limits.md`.

## Automated backups of the Supabase data (to decide)
The Supabase Free plan has no downloadable backups. A nightly encrypted backup kept as a GitHub Actions artifact
was rejected: no backup may be stored in the public repository, even encrypted. Until this is solved:
- there is no automatic backup of the Supabase tables and files after the cutover;
- the frozen Firestore copy holds the data as of the cutover (rollback-to-firestore.mjs works the other way);
- `scripts/backup-supabase.mjs` / `scripts/restore-backup.mjs` work by hand to a private place (tested: restore drill OK);
- the storage clean-up keeps unused files a week before removing them.
Options to evaluate: Supabase Pro (daily backups, PITR add-on; paid), a private storage target (e.g. a private
bucket in another provider or a private repository) fed by the same script, or a scheduled job on a private server.
