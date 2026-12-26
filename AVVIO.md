# GameHub 18

Con Node 24, estrai i file dove si trova package.json. Se stai aggiornando il progetto, conserva db.json e .env. Ferma i processi precedenti con Ctrl+C.

Solo per una nuova installazione, copia db.example.json in db.json e .env.example in .env. Inserisci la chiave RAWG nel file .env. Il database di esempio è vuoto. Per provare la dashboard, registra un utente di prova, imposta il suo campo role a "ADMIN" in db.json e ricarica la pagina.

Esegui npm ci e poi npm start. Apri l'indirizzo localhost indicato da Vite. JSON Server ascolta su 127.0.0.1 alla porta 3001. Per avviare separatamente i due processi usa npm run api e npm run dev.

L'autenticazione è simulata per uso locale. Usa solo credenziali fittizie. I dati del server locale e le variabili VITE sono visibili al client. Escludi db.json e .env dalla consegna pubblica.

Per i controlli esegui npm run lint e npm run build.
