# Maintenance 4.0 — Démonstrateur AT02

Démonstrateur web statique en français pour le diagnostic de maturité et la
roadmap de transformation Maintenance 4.0 du convoyeur AT02, site JFC II –
OCP Jorf Lasfar.

## Utilisation locale

Ouvrir `index.html` dans un navigateur moderne, ou servir le dossier avec :

```bash
python -m http.server 8000
```

Puis ouvrir <http://localhost:8000>. Aucun framework ni paquet frontend
n'est requis.

## Publication GitHub Pages

Le site est servi depuis la racine du dépôt. Dans **Settings → Pages**,
sélectionner **Deploy from a branch**, la branche `main` et le dossier
`/(root)`. Le site est statique et ne nécessite aucune compilation.

## Sources et statut des données

L'interface sépare les données documentaires AT02, les évaluations
exploratoires du binôme, les validations de l'encadrante et les hypothèses
modifiables de simulation. Aucun résultat du pipeline NASA IMS n'est utilisé
comme donnée du convoyeur.

Les données documentaires reprises comprennent les indicateurs rapportés
(MTBF 808,5289 h, MTTR 2,1378 h, disponibilité 99,736 %, TRG panne 0,26 %),
neuf événements 2022 totalisant 19,25 h et les neuf catégories Pareto. La
couverture 2022 est signalée comme non exhaustive; les KPI sont affichés tels
que rapportés, sans recalcul. Le Pareto montre 15,87 h pour les cinq
premières catégories (82,44 %).

La maturité (stratégie 2/5, processus 3/5, données 3/5, technologies 2/5,
compétences 2/5, gouvernance 3/5) et l'évaluation AHP sont exploratoires et ne
constituent pas un avis expert OCP ni une validation de l'encadrante. Les
poids AHP rapportés sont V 29,72 %, R 48,09 %, E 11,89 %, D 10,30 %; le CR
rapporté est 1,81 % et le classement publié est L2 30,28 %, L1 29,20 %,
L3 23,60 %, L4 16,92 %. La matrice de comparaison complète n'est pas
reproduite. Les notes éditées servent à un calcul pondéré exploratoire
distinct du classement publié.

## Hypothèses financières et calculs

Les valeurs initiales du modèle sont des **hypothèses de simulation**
modifiables : CAPEX L1–L4 de 18 000, 30 000, 55 000 et 25 000 MAD; arrêts
évités de 0,8, 2,0, 1,5 et 0,7 h/an; coût horaire de 10 000 MAD/h; OPEX de
10 % du CAPEX/an; taux d'actualisation de 8 % et horizon de 5 ans. Les noms,
durées et dépendances des lots sont des exemples à confirmer.

- Gain brut annuel = heures d'arrêt évitées × coût horaire.
- Gain net annuel = gain brut annuel − OPEX annuel.
- ROI net annuel = gain net annuel / CAPEX.
- Payback = CAPEX / gain net annuel s'il est positif; indiqué non atteint
  lorsque l'horizon ne suffit pas.
- VAN = −CAPEX + somme des gains nets annuels actualisés en fin d'année.

## Scénarios de démonstration

1. Modifier le CAPEX d'un lot : l'OPEX, les gains nets, le ROI net annuel,
   le payback et la VAN sont recalculés.
2. Dans l'aide à la décision, régler le budget à 70 000 MAD : les lots non
   planifiés affichent la contrainte bloquante.
3. Rétablir 128 000 MAD, régler la capacité à un lot et l'horizon à 18 mois :
   la roadmap replanifie selon les dépendances et signale les lots hors
   horizon.
4. Modifier une note AHP : le score de scénario est recalculé sans changer le
   classement publié.
