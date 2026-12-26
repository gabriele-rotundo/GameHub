# GameHub

Progetto d'esame di Frontend Programming. GameHub permette di cercare videogiochi, salvare quelli da acquistare, tenere traccia delle partite e condividere recensioni. Il catalogo principale arriva da [RAWG](https://rawg.io/). JSON Server simula in locale gli utenti e i dati modificabili.

## Avvio in locale

Servono Node.js 24 con npm e una chiave personale [RAWG](https://rawg.io/apidocs). Aprire il terminale nella cartella che contiene package.json.

```sh
npm ci
npm run setup
```

Setup crea solo i file mancanti. Aprire .env, inserire la chiave dopo VITE_RAWG_API_KEY= e lasciare invariato VITE_RAWG_BASE_URL. Salvare e avviare con

```sh
npm start
```

Aprire l'indirizzo indicato da Vite, di norma [localhost sulla porta 5173](http://localhost:5173). Usare localhost per le funzioni Web Crypto. JSON Server ascolta su 127.0.0.1, porta 3001. Ctrl+C arresta i due processi. In alternativa usare npm run api e npm run dev in due terminali. Dopo una modifica a .env riavviare Vite. Senza chiave, il catalogo RAWG resta indisponibile. Il catalogo locale e la gestione del profilo si possono provare comunque.

## Account di prova

| Ruolo | Email | Password di prova |
| --- | --- | --- |
| USER | user@gamehub.example | GameHubDemo19! |
| ADMIN | admin@gamehub.example | GameHubDemo19! |

Gli account sono in db.example.json. Se esiste già db.json, il progetto conserva i dati locali. Per una prova da zero usare una copia pulita del progetto. Per ripartire dai dati iniziali fermare i processi, spostare db.json in una cartella di backup privata, poi eseguire npm start. Le copertine dei tre giochi dimostrativi sono volutamente assenti per mostrare il segnaposto senza dipendere da collegamenti esterni.

## Percorso di prova

1. Da Home aprire Explore, scegliere RPG e cambiare pagina. Aprire un gioco e tornare alla lista per controllare i filtri.
2. Accedere come USER. In Wishlist spostare Grand Theft Auto V in My Library. In Edit progress provare una data precedente all'uscita e poi una valida.
3. Aprire Portal 2 per vedere la recensione di Nova. Modificarla, consultare le statistiche in Profile e provare a cambiare avatar.
4. Uscire e accedere come ADMIN. In Admin Dashboard cercare un utente, moderare le recensioni e gestire un gioco locale. Le modifiche al catalogo locale sono visibili in Local Games e non alterano RAWG.

## Tecnologie e struttura

- React e React Router gestiscono componenti, layout, percorsi dinamici e accessi per ruolo. Le pagine vengono caricate su richiesta.
- Redux Toolkit gestisce sessione, Home, Explore e dettagli. I thunk coordinano le richieste Axios. La cache RAWG vive in memoria e scade dopo 30 minuti.
- Tailwind CSS e Lucide React forniscono stile responsive e icone. Vite gestisce sviluppo e build.
- In src, pages compone le schermate, components contiene gli elementi condivisi, features raggruppa logica e form per area. services contiene i client HTTP e le notifiche. store configura Redux.

## Controlli

- `npm run lint` verifica il codice con ESLint.
- `npm run build` genera dist. Per provarla tenere attivo npm run api ed eseguire npm run preview in un altro terminale. Configurare la chiave prima della build.

## Limiti della demo

L'autenticazione è simulata. L'app usa PBKDF2 con salt individuale e salva nel localStorage solo l'identificativo della sessione. JSON Server non applica autorizzazioni lato server e non offre transazioni per operazioni su più risorse. Usare dati fittizi e tenere il servizio in locale. Le variabili VITE sono visibili al browser. Escludere .env, db.json, dist e node_modules dalla pubblicazione. Il solo hosting statico della build non avvia JSON Server.
