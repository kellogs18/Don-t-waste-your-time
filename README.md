# FlipCheck

Application web mobile pour revendeurs en France : prenez un objet en photo, l'IA l'identifie, et FlipCheck estime sa valeur à partir des annonces eBay.fr. Tous les prix sont en euros.

> **État du projet :** construit étape par étape.
> - ✅ Étape 1 — Photo (jusqu'à 3), identification par IA, choix/correction si confiance < 70 %
> - ⏳ Étape 2 — Recherche eBay (EBAY_FR), carte de prix, frais, liens Leboncoin / Vinted / Facebook
> - ⏳ Étape 3 — Objets sauvegardés, inventaire, suivi « En vente » / « Vendu »
> - ⏳ Étape 4 — Réglages (frais par plateforme, état par défaut, thème)

## Démarrage rapide

Prérequis : Node.js 20 ou plus récent.

```bash
npm install
cp .env.example .env.local   # puis remplissez les clés (voir ci-dessous)
npm run dev
```

Ouvrez http://localhost:3000. Pour tester sur votre téléphone, ouvrez `http://<IP-de-votre-ordinateur>:3000` sur le même Wi-Fi (l'appareil photo fonctionne aussi via « Importer depuis la galerie » si le navigateur bloque la caméra hors HTTPS).

## Les clés API

Les clés restent **uniquement côté serveur** (routes `/api/*` de Next.js). Elles ne sont jamais envoyées au navigateur. Ne les préfixez jamais par `NEXT_PUBLIC_`.

| Variable | Rôle | Obligatoire |
|---|---|---|
| `ANTHROPIC_API_KEY` | Modèle de vision (Claude) qui identifie l'objet | Oui |
| `VISION_MODEL` | Modèle Claude à utiliser (défaut : `claude-opus-5-5`) | Non |
| `EBAY_CLIENT_ID` | App ID eBay (étape 2) | Oui à partir de l'étape 2 |
| `EBAY_CLIENT_SECRET` | Cert ID eBay (étape 2) | Oui à partir de l'étape 2 |

### 1. Clé du modèle de vision (Anthropic / Claude)

1. Créez un compte sur https://console.anthropic.com.
2. Ajoutez un moyen de paiement ou des crédits dans **Settings → Billing** (l'API est facturée à l'usage).
3. Allez dans **Settings → API Keys**, cliquez sur **Create Key**, donnez-lui un nom (ex. « flipcheck »).
4. Copiez la clé (elle commence par `sk-ant-…`) — elle n'est affichée qu'une fois.
5. Collez-la dans `.env.local` :
   ```
   ANTHROPIC_API_KEY=sk-ant-...
   ```

Coût : chaque scan envoie 1 à 3 photos réduites à 1568 px. Pour réduire la facture, vous pouvez définir `VISION_MODEL=claude-sonnet-5-5` (moins cher, un peu moins précis sur les références exactes).

### 2. Clé eBay (Browse API)

1. Créez un compte sur https://developer.ebay.com (bouton **Register**) avec votre compte eBay, puis attendez la validation (souvent immédiate, parfois 1 jour ouvré).
2. Allez dans **Hi <votre nom> → Application Keys**.
3. Créez un jeu de clés **Production** (pas Sandbox : le Sandbox ne contient pas de vraies annonces). eBay peut vous demander d'abord de répondre à la question sur les notifications de suppression de compte (« Marketplace Account Deletion ») : choisissez l'option d'exemption si vous ne stockez pas de données d'utilisateurs eBay — c'est le cas de FlipCheck.
4. Copiez **App ID (Client ID)** et **Cert ID (Client Secret)** dans `.env.local` :
   ```
   EBAY_CLIENT_ID=...
   EBAY_CLIENT_SECRET=...
   ```

FlipCheck utilise le flux OAuth « client credentials » (jeton d'application) : aucun compte utilisateur eBay n'est nécessaire, et le quota gratuit (5 000 appels/jour pour la Browse API) suffit largement.

## Déploiement sur Vercel

1. Poussez le dépôt sur GitHub.
2. Sur https://vercel.com, **Add New → Project**, importez le dépôt (Next.js est détecté automatiquement).
3. Dans **Settings → Environment Variables**, ajoutez `ANTHROPIC_API_KEY` (et plus tard `EBAY_CLIENT_ID`, `EBAY_CLIENT_SECRET`) pour l'environnement **Production**.
4. Déployez. Après toute modification des variables, relancez un déploiement (**Redeploy**).

## Données

En v1, les objets sauvegardés sont stockés dans le `localStorage` du navigateur (pas de compte, pas de serveur de base de données). Vider les données du navigateur efface l'inventaire.

## Structure

```
src/app/page.tsx                    écran d'accueil + flux de scan
src/app/api/identify/route.ts       identification par IA (serveur)
src/components/Scanner.tsx          photos, envoi, états de chargement/erreur
src/components/IdentificationReview.tsx  résultat, choix parmi 3 hypothèses, correction
src/lib/image.ts                    compression des photos côté navigateur
src/lib/types.ts                    types partagés
```
