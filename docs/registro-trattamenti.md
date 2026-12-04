# Registro delle attività di trattamento

Ai sensi dell'art. 30 del Regolamento UE 2016/679. Documento interno, non pubblicato.

Titolare: Danilo Capogna, insegna Core Service, Via Santa Elisabetta 4, 03022 Boville Ernica (FR), privacy@flottazero.it
Redatto il: 4 dicembre 2026
Revisione prevista: almeno annuale, o a ogni modifica rilevante

DPO: non nominato, non ricorrono i presupposti dell'art. 37.
Responsabili del trattamento: Supabase, Vercel, Resend, Stripe (contratti ex art. 28).

## 1. Gestione account e autenticazione

- Finalità: creazione e gestione dell'account, accesso al servizio, recupero credenziali
- Interessati: utenti delle aziende clienti
- Dati: nome, email, password cifrata, ruolo, data di accesso, indirizzo IP
- Base giuridica: art. 6.1.b
- Destinatari: Supabase (auth e database, Irlanda), Resend (email di conferma e recupero)
- Trasferimenti extra UE: nessuno per l'archiviazione, Resend per l'invio
- Cancellazione: 30 giorni dalla chiusura dell'account
- Misure: cifratura in transito, password con hashing, RLS per azienda, verifica email

## 2. Gestione del parco mezzi e delle scadenze

- Finalità: anagrafica mezzi, scadenze, manutenzioni, avvisi automatici
- Interessati: utenti delle aziende clienti, dipendenti assegnatari
- Dati: targa, telaio, marca, modello, chilometraggio, assegnazione, scadenze, importi, fornitore
- Base giuridica: art. 6.1.b
- Destinatari: Supabase, Resend (promemoria), Vercel (hosting)
- Trasferimenti extra UE: Vercel e Resend negli USA, clausole contrattuali standard
- Cancellazione: dismissione del mezzo e comunque 12 mesi
- Misure: RLS, visibilità limitata ai mezzi assegnati per i dipendenti, cifratura in transito

## 3. Archivio documentale

- Finalità: conservazione di libretti, polizze e documenti del mezzo
- Interessati: utenti delle aziende clienti
- Dati: file caricati, nome file, tipo, dimensione, autore del caricamento
- Base giuridica: art. 6.1.b
- Destinatari: Supabase (storage, Irlanda)
- Trasferimenti extra UE: nessuno
- Cancellazione: dismissione del mezzo e comunque 12 mesi
- Misure: bucket privato, accesso solo con URL firmato a scadenza, percorsi isolati per azienda, limite 10 MB per file

## 4. Dati dei dipendenti delle aziende clienti

- Finalità: assegnazione del mezzo, gestione operativa
- Interessati: dipendenti e collaboratori delle aziende clienti
- Dati: nome, email, ruolo, mezzo assegnato
- Base giuridica: art. 6.1.b, FlottaZero è responsabile ex art. 28
- Destinatari: Supabase
- Trasferimenti extra UE: nessuno
- Cancellazione: fine dell'assegnazione, poi con il rapporto
- Misure: RLS, separazione per azienda, nomina a responsabile accettata in onboarding

## 5. Fatturazione e pagamenti

- Finalità: gestione abbonamenti, incassi, adempimenti fiscali
- Interessati: titolari e amministratori delle aziende clienti
- Dati: ragione sociale, partita IVA, indirizzo, email, identificativo abbonamento
- Base giuridica: art. 6.1.b e art. 6.1.c
- Destinatari: Stripe (pagamenti), commercialista
- Trasferimenti extra UE: Stripe Payments Europe, Irlanda
- Cancellazione: 10 anni per obbligo fiscale
- Misure: i dati di carta non transitano né sono conservati sul nostro sistema

## 6. Comunicazioni di servizio

- Finalità: conferma email, recupero password, avvisi di scadenza, comunicazioni contrattuali
- Interessati: utenti e dipendenti
- Dati: email, nome, contenuto della comunicazione, e per le notifiche push l'endpoint del dispositivo con le chiavi p256dh e auth
- Base giuridica: art. 6.1.b
- Destinatari: Resend
- Trasferimenti extra UE: USA, clausole contrattuali standard
- Cancellazione: 12 mesi nei log di invio, sottoscrizioni push fino alla revoca
- Misure: dominio con SPF, DKIM e DMARC, mittente dedicato

## 7. Log delle operazioni e sicurezza

- Finalità: tracciamento delle modifiche, diagnosi, sicurezza
- Interessati: utenti
- Dati: utente, azione, entità interessata, data e ora
- Base giuridica: art. 6.1.f, interesse legittimo
- Destinatari: Supabase
- Trasferimenti extra UE: nessuno
- Cancellazione: 12 mesi
- Misure: consultazione riservata agli amministratori di azienda, RLS

## 8. Misurazione delle campagne

- Finalità: capire quali annunci portano registrazioni
- Interessati: visitatori del sito
- Dati: identificatori cookie _fbp e _fbc, pagine viste
- Base giuridica: art. 6.1.a, consenso
- Destinatari: Meta
- Trasferimenti extra UE: USA, clausole contrattuali standard
- Cancellazione: 90 giorni
- Misure: pixel caricato solo dopo il consenso, revoca dal link Cookie

## 9. Assistenza

- Finalità: risposta alle richieste di supporto e ai diritti degli interessati
- Interessati: utenti e interessati
- Dati: email, contenuto della richiesta
- Base giuridica: art. 6.1.b e art. 6.1.c per i diritti
- Destinatari: casella di posta elettronica
- Trasferimenti extra UE: nessuno
- Cancellazione: 24 mesi
- Misure: accesso limitato al titolare

## Misure di sicurezza generali

- Ruoli applicativi distinti tra titolare, amministratore e dipendente
- Segreti e chiavi API fuori dal repository, variabili d'ambiente su Vercel
- Backup gestiti dal fornitore del database

## Conservazione dopo la chiusura

Alla chiusura dell'account i dati sono cancellati entro 30 giorni, salvo i documenti contabili conservati 10 anni per obbligo di legge.