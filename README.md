# TP10 — Applications web et mobile du modèle de fraude

**Binôme** — Bachar Youness et Zahdal El Mahdi, 5IASD — Groupe 6  
**Parcours mobile** — React Native avec Expo SDK 58, testé dans Chrome sur Windows.

## Préparer le projet

Utiliser PowerShell sous Windows, Python 3.12 ou plus récent et Node.js 22.13 ou plus récent. Docker Desktop est nécessaire pour exécuter l’API dans un conteneur.

Depuis la racine du dépôt, créer un environnement Python si nécessaire. On peut aussi activer l’environnement `.venv` commun utilisé au TP09.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r .\api\requirements.txt
python -m pip install django flask requests python-dotenv
```

Copier le modèle du TP09 dans `api/models/model.pkl`. Si `tp9-api` est à côté de ce dépôt, exécuter le bloc suivant depuis la racine. Le modèle attendu est la forêt de 300 arbres, de profondeur maximale 12, utilisée au TP09.

```powershell
New-Item -ItemType Directory -Force .\api\models | Out-Null
Copy-Item ..\tp9-api\models\model.pkl .\api\models\
```

Créer `api/.env` avec la clé de démonstration et les origines web autorisées. Git exclut ce fichier. La clé de démonstration doit correspondre à celle de `app_mobile/src/config.js`.

```powershell
@'
API_KEY=cle-app-mobile-tp10
ORIGINES_WEB=http://localhost:8081,http://localhost:8082
'@ | Set-Content -Encoding ascii .\api\.env
```

## Lancer l’API sur le port 8000

Pour Uvicorn, exécuter ce bloc depuis la racine, avec l’environnement Python activé.

```powershell
Set-Location .\api
python -m uvicorn api.main:app --host 0.0.0.0 --port 8000 --env-file .env
```

Pour Docker, exécuter ce bloc depuis la racine une fois le port `8000` disponible.

```powershell
docker build -t fraude-api:tp10 .\api
docker run -d --name fraude-tp10 -p 8000:8000 --env-file .\api\.env fraude-api:tp10
```

L’état de l’API est disponible sur `http://localhost:8000/health` et son contrat interactif sur `http://localhost:8000/docs`. Depuis `api/`, `python .\verifier_cors.py` vérifie les origines. Redémarrer l’API après un changement de `.env`. Pour un conteneur lancé avec `--env-file`, recréer le conteneur avec la configuration mise à jour.

## Lancer les interfaces

Ouvrir des terminaux séparés depuis la racine du dépôt et activer l’environnement Python dans ceux de Flask et Django.

**Flask** charge `model.pkl` dans le processus du site. Ouvrir `http://127.0.0.1:5001/`.

```powershell
python -m flask --app web_flask/app run --port 5001
```

**Django** appelle l’API et enregistre les prédictions réussies dans SQLite. Ouvrir `http://127.0.0.1:8080/`. La liste des vérifications est accessible depuis `http://127.0.0.1:8080/admin/` avec le compte créé par `createsuperuser`.

```powershell
Set-Location .\web_django
python .\manage.py migrate
python .\manage.py createsuperuser
python .\manage.py runserver 8080
```

**React Native avec Expo** appelle l’API à l’adresse déclarée dans `app_mobile/src/config.js`. Ouvrir `http://localhost:8081/`, qui correspond à l’origine autorisée dans `.env`.

```powershell
Set-Location .\app_mobile
npm.cmd ci
npm.cmd run web -- --port 8081
```

## Contrat et vérification

`POST /v1/predict` utilise l’en-tête `X-API-Key` et reçoit `montant`, `anciennete`, `freq_24h` et `nuit`. L’API renvoie `fraude`, `probabilite`, `version_modele` et `id_requete`.

Le dossier de Mme Benali utilise `1800` MAD, `30` mois, `4` opérations sur 24 h et `nuit = 1`. Le modèle attendu renvoie `fraude: true` et `probabilite: 0.8899`. Pour une API conteneurisée, `docker logs fraude-tp10` permet de retrouver le résultat par `id_requete`.

Pour rejouer les essais de la couche service Expo, lancer `python .\muet.py` depuis la racine dans un terminal séparé, puis `node .\essai.mjs` depuis `app_mobile/`. Le serveur muet écoute sur `8998` et le scénario de port fermé utilise `8999`.

Les résultats du binôme figurent dans `bilan-tp10.md`.
