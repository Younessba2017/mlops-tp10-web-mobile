import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';

import { API } from './src/config';
import { predire } from './src/service';

const CHAMPS = [
  { nom: 'montant', libelle: 'Montant (MAD)' },
  { nom: 'anciennete', libelle: 'Anciennete du compte (mois)' },
  { nom: 'freq_24h', libelle: 'Operations sur 24 h' },
];

function lireNombre(texte) {
  const valeur = texte.trim();
  return valeur === '' ? null : Number(valeur.replace(',', '.'));
}

export default function App() {
  const [champs, setChamps] = useState({
    montant: '1800',
    anciennete: '30',
    freq_24h: '4',
  });
  const [nuit, setNuit] = useState(true);
  const [enCours, setEnCours] = useState(false);
  const [resultat, setResultat] = useState(null);
  const [erreur, setErreur] = useState(null);

  async function verifier() {
    setEnCours(true);
    setResultat(null);
    setErreur(null);

    try {
      const prediction = await predire(API, {
        montant: lireNombre(champs.montant),
        anciennete: lireNombre(champs.anciennete),
        freq_24h: lireNombre(champs.freq_24h),
        nuit: nuit ? 1 : 0,
      });
      setResultat(prediction);
    } catch (e) {
      setErreur(e.message);
    } finally {
      setEnCours(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.ecran}>
      <View style={styles.formulaire}>
        <Text style={styles.titre}>Controle de fraude</Text>

        {CHAMPS.map(({ nom, libelle }) => (
          <View key={nom}>
            <Text style={styles.libelle}>{libelle}</Text>
            <TextInput
              accessibilityLabel={libelle}
              editable={!enCours}
              keyboardType="numeric"
              style={styles.saisie}
              value={champs[nom]}
              onChangeText={(valeur) => {
                setChamps((precedents) => ({ ...precedents, [nom]: valeur }));
              }}
            />
          </View>
        ))}

        <View style={styles.ligne}>
          <Text style={styles.libelle}>Operation de nuit</Text>
          <Switch
            accessibilityLabel="Operation de nuit"
            disabled={enCours}
            value={nuit}
            onValueChange={setNuit}
          />
        </View>

        <Pressable
          accessibilityRole="button"
          disabled={enCours}
          onPress={verifier}
          style={[styles.bouton, enCours && styles.boutonInactif]}
        >
          {enCours ? <ActivityIndicator color="#fff" /> : (
            <Text style={styles.texteBouton}>Verifier</Text>
          )}
        </Pressable>

        {resultat && (
          <View style={[styles.carte, resultat.fraude ? styles.alerte : styles.succes]}>
            <Text style={styles.verdict}>
              {resultat.fraude ? 'Fraude probable' : 'Transaction normale'}
            </Text>
            <Text>Probabilite : {resultat.probabilite}</Text>
            <Text>Modele {resultat.version_modele} | Ref. {resultat.id_requete}</Text>
          </View>
        )}

        {erreur && (
          <View style={[styles.carte, styles.alerte]}>
            <Text accessibilityRole="alert">{erreur}</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  ecran: { flexGrow: 1, backgroundColor: '#f2f5fb', padding: 24 },
  formulaire: { width: '100%', maxWidth: 480, alignSelf: 'center', padding: 24,
    backgroundColor: '#fff', borderRadius: 12 },
  titre: { color: '#22304f', fontSize: 26, fontWeight: '700', marginBottom: 12 },
  libelle: { color: '#22304f', fontWeight: '600', marginTop: 12, marginBottom: 6 },
  saisie: { borderWidth: 1, borderColor: '#aebbd0', borderRadius: 6, padding: 10,
    fontSize: 16 },
  ligne: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginTop: 12 },
  bouton: { backgroundColor: '#1b2a5b', padding: 13, marginTop: 18,
    borderRadius: 6, alignItems: 'center' },
  boutonInactif: { opacity: 0.65 },
  texteBouton: { color: '#fff', fontWeight: '700' },
  carte: { padding: 12, marginTop: 16, borderRadius: 6 },
  succes: { backgroundColor: '#e4f3ed' },
  alerte: { backgroundColor: '#fae8e8' },
  verdict: { fontWeight: '700', marginBottom: 4 },
});
