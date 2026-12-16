# TP10 — Bilan

**Binôme** — Bachar Youness et Zahdal El Mahdi  
**Filière** — 5IASD, Groupe 6  
**Parcours et appareil** — React Native avec Expo SDK 58, Chrome sur un PC Windows.

## Contrat de l’API (étape 3)

La route `POST /v1/predict` reçoit un objet JSON et utilise l’en-tête `X-API-Key`.

| Champ envoyé | Type | Valeurs acceptées |
|---|---|---|
| `montant` | Nombre | Plus de 0 et jusqu’à 1 000 000 MAD |
| `anciennete` | Entier | De 0 à 600 mois |
| `freq_24h` | Entier | De 0 à 500 opérations en 24 h |
| `nuit` | Entier | 0 = jour, 1 = nuit |

| Champ renvoyé | Type | Signification |
|---|---|---|
| `fraude` | Booléen | Verdict de fraude probable |
| `probabilite` | Nombre | Probabilité de fraude estimée par le modèle |
| `version_modele` | Texte | Version du modèle utilisé |
| `id_requete` | Texte | Identifiant de la prédiction |

| Code HTTP | Signification |
|---|---|
| `200` | Prédiction réussie |
| `401` | Clé API absente ou invalide |
| `422` | Données invalides |
| `429` | Limite de requêtes atteinte |

**Test initial Mme Benali** — 1 800 MAD, 30 mois d’ancienneté, 4 opérations en 24 h, de nuit. Réponse observée sur `localhost` avec le code `200`, `fraude: true`, une probabilité de `0.8899`, la version `1.0.0` et la référence `0c551925`.

**Accès réseau** — `GET /health` a renvoyé `200 OK` et `modele_charge: true` sur `localhost:8000` et sur l’adresse IPv4 du poste. Les prérequêtes CORS sur les ports `8081` et `8082` ont reçu `200`. L’origine sur le port `9999` a reçu `400`.

## Flask et Django (étapes 4 à 9)

| Test | Flask v1 | Flask v2 | Django |
|---|---|---|---|
| Mme Benali | Résultat attendu `0.8899`. Résultat Flask confirmé en v2. | Fraude probable, `0.8899`. | Fraude probable, `0,8899`, référence `b7e80a6b`. |
| Montant `-5` | Transaction normale, `0.0011`. | Valeur hors bornes : montant. | Formulaire rejeté avec un minimum de `0.01`. |
| API arrêtée | Prédiction locale avec `model.pkl`. | Prédiction locale avec `model.pkl`. | Service de prediction indisponible, reessayez plus tard. |

Dans Django, le dossier à 250 MAD est classé normal (`0,0000`) et celui à 12 000 MAD est classé en fraude probable (`1,0000`). L’historique affiche deux lignes à 250 MAD parce que ce dossier a été soumis deux fois, avec deux références distinctes.

## Plan de tests (étape 17)

| Nº | Test | Attendu | Obtenu | Capture dans le rapport |
|---|---|---|---|---|
| 1 | Mme Benali dans Expo | Fraude probable, `0.8899`, version et référence | Fraude probable, `0.8899`, modèle `1.0.0`, référence `f8b1dd08`. | Capture 6, test 1. |
| 2 | Montant `-5` dans Expo | Donnees saisies invalides. | Donnees saisies invalides. | Capture 6, test 2. |
| 3 | Mauvaise clé dans Expo | Application non autorisee. | Application non autorisee. | Capture 6, test 3. |
| 4 | Conteneur arrêté | Messages d’indisponibilité dans Expo et Django | Expo affiche `Pas de connexion au service.` Django affiche `Service de prediction indisponible, reessayez plus tard.` | Capture 6, test 4, Expo et Django. |
| 5 | Serveur muet sur `8998` | Fin du chargement après environ 8 s, puis message d’attente | Le service ne repond pas, reessayez. | Capture 6, test 5. |
| 6 | CORS désactivé | Blocage de la prérequête dans le navigateur | `Pas de connexion au service.` Chrome signale l’absence d’`Access-Control-Allow-Origin`. Docker indique `OPTIONS /v1/predict` avec `400 Bad Request`. | Capture 6, test 6, navigateur et journal. |
| 7 | Montant `-5` dans Django | Rejet par Django avant l’appel à FastAPI | Le formulaire indique le minimum `0.01`. Les sorties Docker avant et après sont identiques. | Capture 6, test 7. |
| 8 | Mode avion | Message de connexion interrompue sur téléphone | Sans objet pour le parcours navigateur. | Sans objet. |

## Trace (étape 16)

| Point de départ | Référence affichée | Version | Probabilité | Durée dans le journal Docker |
|---|---|---|---|---:|
| Expo | `f8b1dd08` | `1.0.0` | `0.8899` | 22,3 ms |
| Django | `185d16e8` | `1.0.0` | `0.8899` | 14,9 ms |

La référence Django `185d16e8` apparaît sur le formulaire et dans l’historique. Les deux références apparaissent dans le journal du conteneur avec la probabilité, la version et la durée. Les lignes correspondantes sont reprises dans la capture 5.
