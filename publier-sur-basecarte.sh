#!/bin/bash
# Copie l'app Wallet dans le site Basecarte : basecarte.com/wallet
#   public/wallet/…        fichiers de l'app (page servie à /wallet grâce à une réécriture dans next.config.ts)
#   public/wallet-sw.js    service worker, à la racine pour pouvoir couvrir /wallet
# Sur le site, l'app lit les vrais achats Stripe (balise <base href="/wallet/"> = mode site).
# Ensuite : commit + push du dépôt serveur (push sur main = mise en ligne Vercel).
set -euo pipefail
cd "$(dirname "$0")"
DEST="${1:-../serveur}/public" # autre dossier possible : ./publier-sur-basecarte.sh ../serveur-webapp

rm -rf "$DEST/wallet"
mkdir -p "$DEST/wallet"
cp -R index.html style.css app.js catalogue.js manifest.webmanifest manifest-android.webmanifest lib icons "$DEST/wallet/"
cp sw.js "$DEST/wallet-sw.js"

# Mode site : chemins relatifs résolus depuis /wallet/
perl -0pi -e 's|<head>\n|<head>\n<base href="/wallet/">\n|' "$DEST/wallet/index.html"
# L'app installée s'ouvre sur /wallet et reste dans /wallet
perl -0pi -e 's|"start_url": "\./"|"start_url": "/wallet"|; s|"scope": "\./"|"scope": "/wallet"|' "$DEST/wallet/manifest.webmanifest" "$DEST/wallet/manifest-android.webmanifest"

# Même manifeste pour /compte/manifest (icône qui s'ouvre déjà connectée) : chemins d'icônes complets
perl -pe 's|"src": "icons/|"src": "/wallet/icons/|' "$DEST/wallet/manifest.webmanifest" > "$DEST/../lib/wallet/manifest-app.json"

grep -q '<base href="/wallet/">' "$DEST/wallet/index.html"
grep -q '"start_url": "/wallet"' "$DEST/wallet/manifest.webmanifest"
grep -q '"start_url": "/wallet"' "$DEST/wallet/manifest-android.webmanifest"
echo "Copié dans $DEST/wallet (+ wallet-sw.js)"
