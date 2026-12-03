# Douceurs du Ramadan — site statique

Un site en français, en lecture de gauche à droite, consacré aux pâtisseries et aux traditions gourmandes du Ramadan. Réalisé en HTML5, CSS3 et JavaScript natif, sans framework ni étape de compilation.

## Arborescence

```text
index.html
menu.html
about.html
brand.html
social.html
css/
  style.css
js/
  main.js
assets/
  logo.svg
  facebook-post.html
README.md
```

## Lancer le site en local

1. Ouvrez le dossier du projet dans Visual Studio Code.
2. Installez l’extension **Live Server** si elle n’est pas déjà présente.
3. Ouvrez `index.html`, puis cliquez sur **Go Live** dans la barre d’état, ou faites un clic droit et choisissez **Open with Live Server**.
4. Utilisez la navigation pour explorer les pages. Un serveur local permet de tester correctement le presse-papiers et les fonctionnalités du navigateur.

Vous pouvez aussi ouvrir `index.html` directement dans un navigateur ; Live Server reste recommandé.

## Suggestions de nom de domaine

- `douceursduramadan.com` — explicite et facile à retenir.
- `douceurs-ramadan.fr` — une option courte en français.
- `ramadan-sweets.com` — une alternative internationale.

Ces noms sont des suggestions : vérifiez leur disponibilité et les droits associés avant toute réservation. L’hébergement gratuit fournit déjà une adresse de site.

## Hébergement gratuit avec GitHub Pages

1. Créez un dépôt public sur GitHub et importez les fichiers en conservant l’arborescence.
2. Dans le dépôt, ouvrez **Settings → Pages**.
3. Sous **Build and deployment**, choisissez **Deploy from a branch**, puis la branche `main` et le dossier `/ (root)`. Cliquez sur **Save**.
4. Une fois la publication terminée, ouvrez l’adresse indiquée dans la page Pages, généralement `https://username.github.io/repository/`.
5. Pour utiliser un domaine personnalisé, ajoutez-le aux paramètres Pages et configurez les entrées DNS indiquées par GitHub.

## Hébergement gratuit avec Netlify

1. Créez un compte Netlify et associez un dépôt GitHub, ou déposez le dossier du site dans l’interface de déploiement manuel.
2. Aucune commande de compilation n’est nécessaire : laissez la commande de build vide et publiez depuis la racine du projet.
3. Netlify fournit une adresse gratuite en `netlify.app`.
4. Ajoutez votre domaine depuis **Domain management**, puis suivez les instructions DNS affichées.

## À noter

- Playfair Display et Plus Jakarta Sans sont chargées depuis Google Fonts ; des polices système servent de secours.
- Le panier de démonstration est conservé dans `localStorage` sous la clé `ramadanSweetsCart`. Aucun paiement ni commande n’est envoyé.
- Le formulaire d’inscription est uniquement visuel et n’envoie pas les adresses e-mail.
- Le compte à rebours est indicatif : la date exacte dépend de l’observation du croissant lunaire.
- Le visuel Facebook au format 1200 × 630 se trouve dans `assets/facebook-post.html`. Ouvrez-le seul pour l’imprimer ou le capturer à sa taille d’origine.
