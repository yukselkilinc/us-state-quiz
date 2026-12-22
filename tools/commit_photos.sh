# Commits and pushes whatever the photo script has produced so far (used by the GitHub Action).
set -e
for p in photos photos.js PHOTO_CREDITS.md tools/photo_report.json tools/photo_matches.json; do
  [ -e "$p" ] && git add -A "$p"
done
git diff --cached --quiet || git commit -q -m 'Add landmark photos'
git pull -q --rebase --autostash
git push -q
