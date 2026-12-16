import requests
from django.conf import settings
from django.shortcuts import render

from .forms import TransactionForm
from .models import Verification


def verifier(request):
    form = TransactionForm(request.POST if request.method == "POST" else None)
    resultat = None
    erreur = None

    if form.is_valid():
        donnees = {**form.cleaned_data, "nuit": int(form.cleaned_data["nuit"])}
        try:
            reponse = requests.post(
                settings.API_URL,
                json=donnees,
                headers={"X-API-Key": settings.API_KEY},
                timeout=5,
            )
            reponse.raise_for_status()
            prediction = reponse.json()
        except requests.RequestException:
            erreur = "Service de prediction indisponible, reessayez plus tard."
        else:
            Verification.objects.create(
                **form.cleaned_data,
                probabilite=prediction["probabilite"],
                fraude=prediction["fraude"],
                id_requete=prediction["id_requete"],
            )
            resultat = prediction

    return render(
        request,
        "fraude/verifier.html",
        {"form": form, "resultat": resultat, "erreur": erreur},
    )
