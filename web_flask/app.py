from math import isfinite
from pathlib import Path

import joblib
import pandas as pd
from flask import Flask, render_template, request

app = Flask(__name__)
chemin_modele = Path(__file__).resolve().parents[1] / "api" / "models" / "model.pkl"
modele = joblib.load(chemin_modele)

BORNES = {
    "montant": (0.01, 1_000_000),
    "anciennete": (0, 600),
    "freq_24h": (0, 500),
    "nuit": (0, 1),
}
CHAMPS_ENTIERS = ("anciennete", "freq_24h", "nuit")


@app.route("/", methods=["GET", "POST"])
def verifier():
    resultat = None
    erreur = None

    if request.method == "POST":
        try:
            donnees = {champ: float(request.form.get(champ, "")) for champ in BORNES}
            if not all(isfinite(valeur) for valeur in donnees.values()):
                raise ValueError
        except ValueError:
            erreur = "Tous les champs doivent etre des nombres."
        else:
            hors_bornes = [
                champ for champ, (minimum, maximum) in BORNES.items()
                if not minimum <= donnees[champ] <= maximum
            ]
            champs_non_entiers = [
                champ for champ in CHAMPS_ENTIERS if not donnees[champ].is_integer()
            ]

            if hors_bornes:
                erreur = "Valeur hors bornes : " + ", ".join(hors_bornes)
            elif champs_non_entiers:
                erreur = "Valeur entiere attendue : " + ", ".join(champs_non_entiers)
            else:
                probabilite = float(modele.predict_proba(pd.DataFrame([donnees]))[0, 1])
                resultat = {
                    "fraude": probabilite > 0.5,
                    "probabilite": probabilite,
                }

    return render_template(
        "verifier.html",
        resultat=resultat,
        erreur=erreur,
        valeurs=request.form,
    )
