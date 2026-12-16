import { API } from './src/config.js';
import { predire } from './src/service.js';

const benali = { montant: 1800, anciennete: 30, freq_24h: 4, nuit: 1 };

async function essayer(nom, api, transaction, delaiMs) {
  const debut = Date.now();

  try {
    const prediction = await predire(api, transaction, delaiMs);
    console.log(`${nom} -> ${JSON.stringify(prediction)}`);
  } catch (erreur) {
    console.log(`${nom} -> ${erreur.message}`);
  }

  console.log(`   Duree : ${Date.now() - debut} ms`);
}

await essayer('1. Mme Benali', API, benali);
await essayer('2. Montant negatif', API, { ...benali, montant: -5 });
await essayer('3. Mauvaise cle', { ...API, cle: 'cle-perdue' }, benali);
await essayer('4. Port ferme', { ...API, url: 'http://127.0.0.1:8999' }, benali);
await essayer('5. Serveur muet', { ...API, url: 'http://127.0.0.1:8998' }, benali, 3000);
