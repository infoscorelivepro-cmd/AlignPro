# AlignPro

App per l'allineamento di alberi e motori.

## Tecnologie
- Expo SDK 58 (React Native 0.88), TypeScript
- React Navigation 7
- Jest (`jest-expo`) ed ESLint (`eslint-config-expo`)

## Come avviare
```bash
npm install
npx expo start
```
Con l'app Expo Go sul telefono si inquadra il QR code mostrato nel terminale.

## Comandi utili
```bash
npm test           # test del motore di calcolo
npm run typecheck  # controllo dei tipi TypeScript
npm run lint       # ESLint
```

## Struttura
- `App.tsx`: navigazione
- `src/screens/`: schermate (Home, Macchina, Allineamento, Risultati, Report, Impostazioni)
- `src/navigation/types.ts`: parametri di ogni schermata
- `src/engine/`: motore di calcolo, senza interfaccia
- `src/storage/`: database sul dispositivo (expo-sqlite): macchine, storico allineamenti, impostazioni
- `src/i18n/`: testi in italiano (`it.ts`) e inglese (`en.ts`), con i18next
- `src/features/units/`: unità mostrate (metrico / imperiale) e formattazione dei numeri
- `src/settings/`: lingua e unità scelte, disponibili a tutte le schermate con `useSettings()`
- `src/ui/`: tema (colori chiaro/scuro, spaziature, testi) e componenti comuni. Controlli alti almeno 56 pt per l'uso con i guanti; oltre 700 pt di larghezza (iPad) le schede vanno su due colonne
- `src/features/chart/`: grafico della posizione della macchina mobile (react-native-svg); la geometria è in `machineChart.ts`, testata a parte
- `assets/`: icona e immagine di avvio

## Motore di calcolo
Metodo supportato: **comparatori invertiti** (reverse dial). Il nucleo è indipendente dal
metodo: ogni metodo produce, per il piano verticale e quello orizzontale, la retta della
macchina mobile rispetto alla fissa; offset, angolarità, correzioni ai piedi e tolleranze
si calcolano da lì. Per aggiungere il metodo radiale-assiale basta un nuovo modulo che
produca le stesse rette.

Convenzioni (vedi `src/engine/types.ts` e `src/engine/reverseDial.ts`):
- asse x con origine al centro del giunto, positivo verso la macchina mobile, lunghezze in mm;
- comparatore A sulla mobile che legge la fissa, comparatore B sulla fissa che legge la mobile;
- letture positive = stelo che rientra; posizioni dell'orologio viste da dietro la mobile;
- correzione verticale positiva = aggiungere spessori; orizzontale positiva = spostare verso ore 9;
- angolarità in mm ogni 100 mm; controllo di validità alto + basso = sinistra + destra.

Il motore è confrontato con formule ed esempi risolti pubblicati (PRÜFTECHNIK/LUDECA,
"A Practical Guide to Shaft Alignment"; PRÜFTECHNIK "Engineer's Guide"; guida "Reverse Rim
Dial Indicator Alignment"): vedi `src/engine/__tests__/publishedExamples.test.ts`.

La tabella delle tolleranze (`src/engine/tolerances.ts`) è quella pubblicata per giunti
flessibili corti (Bloch 2004, PRÜFTECHNIK 2002). I valori del costruttore hanno la precedenza.

## Dati sul dispositivo
Macchine e allineamenti sono salvati in SQLite (`alignpro.db`) sul telefono, senza bisogno di rete.
Lo schema è in `src/storage/db.ts`: ogni modifica futura si aggiunge come nuova voce di `MIGRATIONS`,
senza toccare quelle esistenti. Eliminare una macchina cancella anche il suo storico.
I test delle query usano il SQLite integrato in Node (`src/storage/testing/nodeDb.ts`).

## Lingue e unità
Le Impostazioni permettono di scegliere la lingua (quella del telefono, italiano o inglese) e le unità:
- **metrico:** letture e distanze in mm, angolarità in mm/100 mm;
- **imperiale:** letture in mils, distanze in pollici, angolarità in mils/pollice.

Il motore e il database lavorano sempre in mm: l'unità scelta cambia solo i campi e i testi mostrati.
Per aggiungere una lingua basta un nuovo file in `src/i18n/` con le stesse chiavi di `it.ts`
(TypeScript segnala le chiavi mancanti) e la sua registrazione in `src/i18n/index.ts`.

## Versioni di prova (EAS)
Configurazione in `eas.json`. Numero di build gestito da EAS (`appVersionSource: remote`, `autoIncrement`).
```bash
npx eas-cli init                                   # una volta: collega il progetto all'account Expo
npx eas-cli build -p ios --profile production --auto-submit       # build iOS e invio a TestFlight
npx eas-cli build -p android --profile preview                    # APK da installare direttamente
npx eas-cli build -p android --profile production --auto-submit   # AAB su Google Play, test interno
```
