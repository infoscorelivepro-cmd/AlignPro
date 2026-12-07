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

La tabella delle tolleranze (`src/engine/tolerances.ts`) è indicativa, per giunti flessibili
corti. I valori del costruttore hanno la precedenza.
