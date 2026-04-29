# Geo Test PWA

Prototype simple pour tester:
- installation PWA sur mobile
- creation compte local (demo sans backend)
- permission geolocalisation
- affichage position sur carte OpenStreetMap (gratuit)

## Publier sur GitHub Pages

1. Push ce dossier dans un repo GitHub.
2. Dans GitHub: `Settings` -> `Pages`.
3. Source: `Deploy from a branch`.
4. Branch: `main` (ou `master`) + dossier `/ (root)`.
5. Ouvrir URL Pages en HTTPS sur mobile.

## Test mobile

1. Ouvrir la page.
2. Appuyer sur `Installer l'app` (si bouton visible).
3. Creer compte local puis se connecter.
4. Appuyer sur `Partager ma position`.
5. Accepter la permission geoloc.
6. Marker apparait sur la carte.

## Notes

- Geoloc navigateur exige HTTPS (GitHub Pages ok).
- Bouton d'installation depend du navigateur (Android Chrome: OK, iOS: via menu partager -> Sur ecran d'accueil).
- Compte local stocke en `localStorage` (demo, pas securise pour prod).
