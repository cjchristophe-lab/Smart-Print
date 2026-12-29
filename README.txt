SMART PANIER V5 — GitHub Pages + Cloudflare Workers

IMPORTANT
Cette version prépare la connexion de catalogues autorisés et sait comparer leurs prix.
Aucun flux Carrefour, Leclerc, Auchan, Intermarché, U, Lidl ou Aldi n'est préconfiguré.
Le serveur seul ne donne pas accès à leurs bases. Aucun prix fictif dans l'application.
Open Prices et Open Food Facts restent actifs, avec leur couverture réelle.
Le Worker ne contourne ni authentification ni protection des sites.

1. INTERFACE IPHONE / PC
- Décompresse l'archive et envoie les fichiers de la racine dans ton dépôt GitHub.
- GitHub > Settings > Pages > Deploy from a branch > main / (root).
- Ouvre le lien HTTPS sur Safari > Partager > Sur l'écran d'accueil.
- La liste existante est conservée si tu publies sur la même adresse GitHub Pages.
- L'import de fichiers fonctionne également sans compte Cloudflare.

2. IMPORTER DES PRIX RÉELS
- Dans l'application, Importer > CSV ou JSON (5 Mo maximum, 10 000 références).
- Utilise uniquement des fichiers que tu as le droit de réutiliser.
- Le fichier catalogue-modele.csv contient l'en-tête (pas de prix exemple).
- Remplis les références exactes et les prix TTC par unité, avec leur source et date.
- EAN en texte (préserver les zéros), magasin_id stable distinct par point de vente,
  latitude/longitude en degrés décimaux, date AAAA-MM-JJ, prix décimal,
  canal = drive ou magasin, devise = EUR, unite_prix = UNIT, KILOGRAM ou LITER.
- url = page HTTPS de provenance du prix ; ville et format renseignés si disponibles.
- Un prix absent, non daté, futur, hors zone, négatif ou sans identifiant de magasin
  est exclu. Les références sans prix restent disponibles pour l'autocomplétion.
- Si le fichier contient les colonnes facultatives promotion=true ou stock=false,
  ces lignes de prix sont exclues (pas de promotions conditionnelles).
- Le prix importé n'est pas un prix temps réel : il est daté et sa source est déclarée.
- Les données sont sauvegardées sur l'appareil, pas synchronisées.
- Pour chaque article, choisir le format/EAN exact. Les noms libres sont approximatifs.

3. INSTALLER LE BACKEND (OPTIONNEL)
Prérequis : compte Cloudflare, Node.js et connexion Internet sur ordinateur.
Le dossier doit rester complet : wrangler.toml, worker/worker.mjs et price-data.js.
Dans wrangler.toml, remplace ALLOWED_ORIGIN par ton origine GitHub Pages exacte,
par exemple https://mon-pseudo.github.io (sans /smart-panier, sans slash final).
Ouvre un terminal dans le dossier décompressé :
  npx wrangler login
  npx wrangler deploy
Wrangler communiquera ton adresse HTTPS workers.dev.
App > Drives & enseignes > Connexion serveur de catalogues (V5) :
colle l'adresse du Worker, puis Tester la connexion.
Si aucun flux n'est configuré, le statut l'indique explicitement.

4. CONNECTER UN FLUX AUTORISÉ
Ce Worker accepte un flux HTTPS JSON (tableau de lignes ou objet {"products":[...]}),
avec les mêmes noms de champs que le modèle CSV. Il ne communique pas avec
une API commerciale spécifique : un adaptateur serait nécessaire pour un autre format.
Le flux doit permettre la redistribution au public des champs de catalogue/prix
renvoyés. Le CORS n'est pas une authentification ; ne connecter aucun flux privé
ou soumis à des restrictions de diffusion. Pour un usage personnel privé, ajouter
au préalable une authentification adaptée au Worker.
Si un fournisseur autorise la diffusion des données mais requiert une clé d'accès
au flux, stocke les paramètres dans les secrets Cloudflare, jamais sur GitHub :
  npx wrangler secret put CATALOG_URL
  npx wrangler secret put CATALOG_TOKEN
Saisis l'adresse HTTPS du flux quand demandé puis, si nécessaire, le jeton Bearer.
Ne renseigne CATALOG_TOKEN que s'il est requis. Ne partage jamais la clé.
Vérifie le statut puis lance une recherche et un comparatif.
Limites du flux : 2 Mo, 10 000 lignes, 12 secondes de délai amont,
30 résultats catalogue et 1 000 prix max par requête.
Le flux est lu à chaque demande ; son fournisseur fixe les dates et l'actualisation.
URLs publiques : /health, /catalog?q=..., /prices (lat, lon, radius, date, codes).
Aucune commande ou achat automatique. Pas de stockage de coordonnées par le Worker
dans ce code ; les services d'hébergement peuvent appliquer leurs propres journaux.
La géolocalisation et les codes/articles recherchés sont transmis au serveur configuré.

5. COMPARAISON
Le comparatif fusionne les prix Open Prices, les imports et le flux serveur.
Le même identifiant magasin + enseigne + canal dans le même schéma rapproche un
import et le flux. Un point de vente Open Prices et un point de vente du flux
peuvent rester séparés si leurs identifiants diffèrent.
Les prix drive et magasin sont distincts. Aucune disponibilité n'est garantie.
Aucun panier incomplet n'est considéré comme le moins cher. Les prix non trouvés
ne comptent pas zéro. Un classement est indicatif, limité aux résultats disponibles.
Le coût trajet est indicatif (distance à vol d'oiseau).
Les relevés nationaux restent séparés du classement local.
Sources : Open Food Facts/Open Prices (ODbL), OpenStreetMap et Annuaire des Entreprises,
imports/flux autorisés (licence du fournisseur). Les catalogues communautaires
ne garantissent pas la présence d'un produit dans un drive.

6. TESTS
  node worker/test.mjs
  node worker/test-app.cjs
Tests automatisés avec fixtures fictives isolées : validation, EAN, dates,
distance, prix absent, quantités, statut, erreurs réseau et CORS.
Le navigateur réel et le déploiement Cloudflare n'ont pas été vérifiés dans
cette session : Chromium indisponible, pas de compte Cloudflare configuré.
Documentation : https://developers.cloudflare.com/workers/get-started/guide/
