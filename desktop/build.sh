#!/usr/bin/env bash
# Builds the Windows installer on Linux: exports the app's web build, packages it with Electron
# (electron-builder, without its own installer, which needs Wine), then makes the installer with
# NSIS (sudo apt install nsis). The result is dist/Animal Almanac Setup <version>.exe, and a zip
# of it with the install steps (How to install.txt) to share: dist/Animal Almanac <version>.zip.
# On Windows, `npm run build` does all of this with electron-builder's own installer instead.
set -euo pipefail
cd "$(dirname "$0")"
VERSION=$(node -p "require('./package.json').version")
rm -rf app dist
(cd .. && ALMANAC_DESKTOP=1 npx expo export -p web --output-dir desktop/app)
npx electron-builder --win --x64 --dir
# The exact list of the program's files, for the installer to remove when updating or uninstalling.
(cd dist/win-unpacked && for f in *; do
  if [ -d "$f" ]; then echo "  RMDir /r \"\$INSTDIR\\$f\""; else echo "  Delete \"\$INSTDIR\\$f\""; fi
done) > files.nsh
makensis -V2 -DVERSION="$VERSION" installer.nsi
# The zip to share: the installer and the install steps (Windows line endings, for Notepad).
sed "s/VERSION/$VERSION/g; s/\$/\r/" "How to install.txt" > "dist/How to install.txt"
(cd dist && zip -q -9 "Animal Almanac $VERSION.zip" "Animal Almanac Setup $VERSION.exe" "How to install.txt")
ls -la dist/*.exe dist/*.zip
