#!/bin/sh
# Starts the aemmah GitHub Actions jobs on time, because GitHub's own schedule is hours late (or skipped) on
# this repo. The jobs still run on GitHub with the secrets kept there; this only asks GitHub to start them
# (workflow_dispatch). Nothing depends on it: without it the jobs fall back to GitHub's schedule and the
# «Run workflow» button.
#
#   GITHUB_TOKEN  token allowed to start workflows on the repo (fine-grained: Actions read & write)
#   REPO          default hichamion/aemmah
#   JOBS          "<workflow file>:<every N minutes> …"
#                 default "email-feedback.yml:10 welcome-new-imams.yml:60"
set -u
: "${GITHUB_TOKEN:?GITHUB_TOKEN is missing, put it in the env file}"
REPO="${REPO:-hichamion/aemmah}"
JOBS="${JOBS:-email-feedback.yml:10 welcome-new-imams.yml:60}"

log() { echo "$(date -u '+%Y-%m-%d %H:%M:%S UTC') $*"; }

dispatch() {
  # Response body, then the HTTP status on the last line.
  out=$(curl -sS --max-time 30 -w '\n%{http_code}' -X POST \
    -H "Authorization: Bearer $GITHUB_TOKEN" \
    -H 'Accept: application/vnd.github+json' \
    -H 'X-GitHub-Api-Version: 2022-11-28' \
    -d '{"ref":"main"}' \
    "https://api.github.com/repos/$REPO/actions/workflows/$1/dispatches" 2>&1) || true
  code=$(printf '%s' "$out" | tail -n 1)
  if [ "$code" = 204 ]; then
    log "started $1"
  else
    log "could not start $1 (HTTP $code): $(printf '%s' "$out" | sed '$d' | tr -d '\n' | cut -c 1-300)"
  fi
}

# Stop at once on «docker stop» instead of waiting out the sleep.
trap 'log "stopping"; exit 0' TERM INT

log "starting $JOBS on $REPO"
minute=0
while :; do
  for job in $JOBS; do
    every=${job##*:}
    if [ $((minute % every)) -eq 0 ]; then dispatch "${job%%:*}"; fi
  done
  minute=$((minute + 1))
  sleep 60 &
  wait $!
done
