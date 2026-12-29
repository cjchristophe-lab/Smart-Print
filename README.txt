SMART PANIER V6 — GitHub Pages + Cloudflare Workers

MISE À JOUR V6 POUR TON DÉPÔT SMART-PRINT
L'interface France est ajoutée sans changer le serveur V5 déjà en ligne.
Sur GitHub, remplace index.html, app.js, sw.js et ajoute national.js à la racine.
Les autres fichiers peuvent rester en place si tu as déjà installé la V5.
Le nom du Worker (smart-print) et l'origine (https://cjchristophe-lab.github.io)
sont également préremplis dans cette archive pour ton dépôt.
Sur iPhone : actualise Safari après la publication GitHub Pages. Ta liste et tes
paramètres restent dans le stockage local si l'adresse ne change pas.

COMPARATIF FRANCE (NOUVEAU)
- Le bouton Valider lance automatiquement le comparatif local ET national.
  Sans localisation, seul le comparatif France se lance.
- Le bouton Comparer en France permet de relancer uniquement le comparatif national.
- Source nationale : API publique Open Prices, filtre France et EAN exact.
  Choisis les produits dans les suggestions du catalogue (EAN indispensable).
- Période nationale indépendante : 90, 180 ou 365 jours (365 par défaut).
- Pour chaque EAN et enseigne / format identifiable, sélection du dernier prix
  hors promotion par magasin, puis médiane des totaux pour la quantité demandée.
- La date la plus ancienne et la plus récente, le nombre de magasins et l'étendue
  des prix observés sont affichés, avec des liens vers les relevés.
- Les groupes de proximité sont séparés des hyper/supermarchés identifiables.
  Les formats inconnus restent classés sous le nom générique de leur enseigne.
- Les prix France ne sont JAMAIS ajoutés au classement des prix locaux.
  Seuls les paniers complets peuvent être classés ; aucun prix manquant ne vaut 0.
- Le point de vente le plus proche identifié par l'annuaire est affiché si son
  enseigne/format correspond. Aucun stock ni prix local n'est garanti.
- Jusqu'à 40 EAN distincts, 300 relevés par EAN (jusqu'à 3 pages), deux recherches
  en parallèle ; une erreur ou une limite est signalée. La base est non exhaustive.
- Test réel le 29/12/2026 : 60 relevés français sur les EAN 5449000267412
  (Coca-Cola 1,25 L) et 3017620422003 (Nutella 400 g) ; sept paniers complets
  estimés. Les valeurs sont calculées au moment de la recherche, non intégrées
  dans les fichiers. Certains relevés remontent à plusieurs mois.
- Les tarifs des catalogues officiels de Drive ne sont pas connectés à ce jour.
  Retail Shake n'est pas branché. Le comparatif national s'appuie sur les données
  communautaires, pas sur un catalogue exhaustif.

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
App > Drives & enseignes > Connexion serveur de catalogues (optionnel) :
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
  node worker/test-national.cjs
Tests automatisés avec fixtures fictives isolées : validation, EAN, dates,
distance, prix absent, quantités, statut, erreurs réseau et CORS.
L'API nationale a été interrogée en direct et son en-tête CORS autorise
https://cjchristophe-lab.github.io. Le rendu navigateur V6 n'a pas été vérifié
(Chromium indisponible). Le Worker V5 déjà déployé reste compatible avec V6.
Documentation : https://developers.cloudflare.com/workers/get-started/guide/
