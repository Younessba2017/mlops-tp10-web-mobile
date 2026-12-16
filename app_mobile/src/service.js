export class ErreurService extends Error {}

const MESSAGES = {
  401: 'Application non autorisee.',
  422: 'Donnees saisies invalides.',
  429: 'Trop de demandes, patientez une minute.',
};

export async function predire(api, transaction, delaiMs = 8000) {
  const controle = new AbortController();
  const minuteur = setTimeout(() => controle.abort(), delaiMs);

  try {
    const reponse = await fetch(`${api.url}/v1/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': api.cle,
      },
      body: JSON.stringify(transaction),
      signal: controle.signal,
    });

    if (!reponse.ok) {
      const message = MESSAGES[reponse.status] ?? `Erreur du service (${reponse.status}).`;
      throw new ErreurService(message);
    }

    return await reponse.json();
  } catch (erreur) {
    if (erreur instanceof ErreurService) {
      throw erreur;
    }

    if (controle.signal.aborted) {
      throw new ErreurService('Le service ne repond pas, reessayez.');
    }

    throw new ErreurService('Pas de connexion au service.');
  } finally {
    clearTimeout(minuteur);
  }
}
