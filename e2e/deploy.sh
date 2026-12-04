(
set -Eeuo pipefail
umask 022; MAIN=$BASHPID
BE=/root/floatrium/Flowtrium_Backend;  BE_OLD=6e66a68ff31130d1dd406c58388d8450439e1e27; BE_NEW=a03bee0e2ce342eae8271f2eca289ac3cd8fdb8a
FE=/root/floatrium/Flowtrium_Frontend; FE_OLD=4900b0f167d27d4de8bd2855b51a58973151d0a3; FE_NEW=c1f007d3cf4612bd51bb24fa6b8c5a5f7a70c84a
BRANCH=feature/same-subtask-revisions
KEEP=/root/flowtrium-revisions-$(date -u +%Y%m%d-%H%M%S); BUILD=/root/floatrium/.build-revisions; SWITCHED=0

code() { curl -s -o /dev/null -m 8 -w '%{http_code}' "$1" || true; }
healthy() { for _ in $(seq 40); do [ "$(code "$1")" = "$2" ] && { echo "ok   $1 -> $2"; return 0; }; sleep 2; done; echo "FAIL $1 (wanted $2)"; return 1; }
restarts() { pm2 jlist | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const l=JSON.parse(s.slice(s.indexOf("[{")));for(const n of ["flowtrium-backend","flowtrium-frontend"]){const p=l.filter(x=>x.name===n);if(p.length!==1||p[0].pm2_env.status!=="online")process.exit(1);console.log(n,p[0].pid,p[0].pm2_env.restart_time)}})'; }
validates() { tr '\0' '\n' < "/proc/$(pm2 pid flowtrium-backend)/environ" | grep -qx 'DB_SCHEMA_MODE=validate' || grep -qE "^DB_SCHEMA_MODE=[\"']?validate[\"']?[[:space:]]*$" "$BE/.env"; }
cleanup() { git -C "$BE" worktree remove --force "$BUILD/be" 2>/dev/null || true; git -C "$FE" worktree remove --force "$BUILD/fe" 2>/dev/null || true; rm -rf "$BUILD" "$BE/.dist-new" "$FE/.next-new"; }
failed() {
  local at=$BASH_COMMAND; [ "$BASHPID" = "$MAIN" ] || exit 1
  trap - ERR INT TERM HUP; set +e; echo "Failed at: $at"
  if [ "$SWITCHED" = 1 ]; then
    echo "FAILED after the switch: putting the previous version back"
    pm2 stop flowtrium-frontend flowtrium-backend >/dev/null
    [ -e "$KEEP/dist" ] || [ -L "$KEEP/dist" ] && { rm -rf "$BE/dist"; mv "$KEEP/dist" "$BE/dist"; }
    [ -e "$KEEP/next" ] && { rm -rf "$FE/.next"; mv "$KEEP/next" "$FE/.next"; }
    git -C "$BE" checkout -q --detach "$BE_OLD"; git -C "$FE" checkout -q --detach "$FE_OLD"
    pm2 restart flowtrium-backend >/dev/null; healthy http://127.0.0.1:4000/api/auth/me 401
    pm2 restart flowtrium-frontend >/dev/null; healthy https://flowtrium.io/tasks 200
    echo "PREVIOUS VERSION RESTORED. Logs and backup: $KEEP"
  else
    echo "STOPPED before the switch: production was not touched. Logs: $KEEP"
  fi
  cleanup; exit 1
}
trap failed ERR INT TERM HUP

echo "== 1. Checks"
mkdir -m 700 "$KEEP"; cleanup
[ "$(git -C "$BE" rev-parse HEAD)" = "$BE_OLD" ]; [ "$(git -C "$FE" rev-parse HEAD)" = "$FE_OLD" ]
[ -z "$(git -C "$BE" status --porcelain -uno)" ]; [ -z "$(git -C "$FE" status --porcelain -uno)" ]
restarts; validates
[ "$(df -Pk /root | awk 'NR==2{print $4}')" -gt 6000000 ]

echo "== 2. Backup"
sudo -u postgres pg_dump -Fc flowtrium > "$KEEP/flowtrium.dump"
pg_restore --list "$KEEP/flowtrium.dump" > "$KEEP/flowtrium.dump.list"; [ -s "$KEEP/flowtrium.dump.list" ]
cp -p "$BE/.env" "$KEEP/backend.env"
pm2 jlist > "$KEEP/pm2-before.json"

echo "== 3. Fetch and build both, beside the running version"
git -C "$BE" fetch -q origin "$BRANCH"; git -C "$FE" fetch -q origin "$BRANCH"
mkdir -p "$BUILD"
git -C "$BE" worktree add -q --detach "$BUILD/be" "$BE_NEW"
git -C "$FE" worktree add -q --detach "$BUILD/fe" "$FE_NEW"
for f in "$FE"/.env*; do if [ -f "$f" ]; then cp -p "$f" "$BUILD/fe/"; fi; done
(cd "$BUILD/be"; npm ci --include=dev --no-audit --no-fund; npm run build) > "$KEEP/backend-build.log" 2>&1
(cd "$BUILD/fe"; npm ci --include=dev --no-audit --no-fund; npm run build) > "$KEEP/frontend-build.log" 2>&1

echo "== 4. Both must be ready before anything is switched"
cp -a "$BUILD/be/dist" "$BE/.dist-new"; cp -a "$BUILD/fe/.next" "$FE/.next-new"
[ -f "$BE/.dist-new/services/task-revision.service.js" ]; [ -s "$FE/.next-new/BUILD_ID" ]
(cd "$BE"; NODE_ENV=production DB_SCHEMA_MODE=validate node .dist-new/scripts/check-schema.js)
apis() { grep -rhoE 'https?://[A-Za-z0-9.:-]+/api' "$1/static" | sort -u; }
API=$(apis "$FE/.next"); [ -n "$API" ]; [ "$(apis "$FE/.next-new")" = "$API" ]
echo "backend and frontend ready"

echo "== 5. Switch both"
SWITCHED=1
pm2 stop flowtrium-frontend flowtrium-backend >/dev/null
git -C "$BE" checkout -q --detach "$BE_NEW"; git -C "$FE" checkout -q --detach "$FE_NEW"
mv "$BE/dist" "$KEEP/dist"; mv "$BE/.dist-new" "$BE/dist"
mv "$FE/.next" "$KEEP/next"; mv "$FE/.next-new" "$FE/.next"
pm2 restart flowtrium-backend >/dev/null
healthy http://127.0.0.1:4000/api/auth/me 401
pm2 restart flowtrium-frontend >/dev/null
healthy https://api.flowtrium.io/api/auth/me 401
for page in tasks approvals projects dashboard; do healthy "https://flowtrium.io/$page" 200; done

echo "== 6. Confirm"
validates
BEFORE=$(restarts); sleep 15; [ "$(restarts)" = "$BEFORE" ]
pm2 save >/dev/null
trap - ERR INT TERM HUP
cleanup
echo "DEPLOYED backend $(git -C "$BE" rev-parse HEAD) frontend $(git -C "$FE" rev-parse HEAD)"
echo "Backup and previous builds: $KEEP"
) </dev/null
