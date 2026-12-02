export type Article = {
  slug: string
  title: string
  description: string
  intro: string
  sections: { h: string; p: string }[]
}

export const ARTICLES: Article[] = [
  {
    slug: 'revisione-auto-scadenza',
    title: 'Revisione auto: quando scade, quanto costa e cosa rischi',
    description:
      'Come funziona la revisione obbligatoria, ogni quanto va fatta, quanto costa e cosa succede se la salti con un mezzo aziendale.',
    intro:
      'La revisione è obbligatoria ogni due anni per auto e furgoni fino a 3,5 tonnellate. Non è una formalità: senza revisione valida il mezzo non può circolare e l assicurazione può rivalersi in caso di sinistro.',
    sections: [
      {
        h: 'Ogni quanto va fatta',
        p: 'La prima revisione si fa quattro anni dopo la prima immatricolazione, poi ogni due. La data è riportata sul libretto e non dipende dal chilometraggio. Per i mezzi aziendali vale la stessa regola delle auto private: nessuna deroga per chi usa il veicolo per lavoro.',
      },
      {
        h: 'Quanto costa',
        p: 'La tariffa è fissata per legge: 66,88 euro presso officina autorizzata o centro di revisione, oltre al costo del bollo auto dovuto in contemporanea se previsto. In caso di esito negativo si paga di nuovo la revisione dopo aver sistemato i difetti.',
      },
      {
        h: 'Cosa rischi se la salti',
        p: 'Circolare con revisione scaduta comporta una sanzione da 169 a 679 euro e il ritiro del libretto, con obbligo di revisione in tempi brevi. In caso di incidente con revisione scaduta l assicurazione può contestare la copertura e chiedere il rimborso.',
      },
      {
        h: 'Come non dimenticarla',
        p: 'La data va messa accanto alla targa, non in un foglio separato. Con FlottaZero la scadenza revisione entra nella scheda del mezzo e parte l avviso a 30, 15 e 7 giorni, a te e a chi guida.',
      },
    ],
  },  {
    slug: 'bollo-auto-aziendale',
    title: 'Bollo auto aziendale: calcolo, pagamento e sanzioni',
    description:
      'Come si calcola il bollo per un veicolo aziendale, entro quando si paga, cosa succede se si dimentica e come evitare sanzioni e fermi.',
    intro:
      'Il bollo auto è una tassa regionale che scade ogni anno. Per un mezzo aziendale il calcolo parte dalla potenza del motore e dagli euro di emissioni, con importi più alti rispetto a un privato in alcune regioni.',
    sections: [
      {
        h: 'Come si calcola',
        p: 'L importo dipende da potenza in kW, classe ambientale e regione di residenza del proprietario. Le tariffe sono indicate nel listino ACI. Nelle regioni con addizionali il bollo aziendale può costare il 20-30 per cento in più rispetto a un privato.',
      },
      {
        h: 'Entro quando si paga',
        p: 'Il bollo si versa ogni anno entro il mese successivo alla scadenza precedente, con possibilità di rate. Il mancato pagamento genera sanzioni dal 30 per cento, interessi e, dopo tre annualità, il fermo amministrativo del veicolo.',
      },
      {
        h: 'Le esenzioni che non valgono',
        p: 'Le esenzioni per veicoli elettrici e ibride variano da regione a regione e spesso durano pochi anni. Non dare per scontato che un mezzo aziendale ibrido sia esente: verifica sempre la delibera della tua regione.',
      },
      {
        h: 'Come organizzarsi',
        p: 'Tieni la scadenza bollo nella stessa scheda del mezzo, con l importo degli anni precedenti. Così sai quanto mettere a budget e ricevi il promemoria prima che diventi una sanzione.',
      },
    ],
  },  {
    slug: 'documenti-obbligatori-mezzo-aziendale',
    title: 'Documenti obbligatori a bordo di un mezzo aziendale',
    description:
      'Quali documenti devono stare in azienda e quali a bordo del veicolo, come conservarli e cosa controlla la polizia in un controllo.',
    intro:
      'Un controllo su strada chiede pochi documenti, ma la loro assenza costa. La confusione tra ciò che va tenuto a bordo e ciò che resta in sede è uno degli errori più comuni nelle piccole flotte.',
    sections: [
      {
        h: 'Cosa deve stare a bordo',
        p: 'Patente del conducente, carta di circolazione, certificato di assicurazione o documento digitale equivalente, e per i mezzi oltre 3,5 tonnellate la carta del tachigrafo. La revisione non richiede un documento a bordo: risulta dal libretto.',
      },
      {
        h: 'Cosa resta in azienda',
        p: 'Polizze complete, contratti di leasing o noleggio, deleghe di guida, libretti dei mezzi non in uso. Vanno conservati e recuperabili in pochi secondi: in caso di sinistro la compagnia li chiede subito.',
      },
      {
        h: 'Le deleghe di guida',
        p: 'Se il mezzo è aziendale e lo guida un dipendente, serve una delega scritta con i dati del conducente e del veicolo. Senza delega, in caso di incidente, la copertura può essere contestata.',
      },
      {
        h: 'Come tenerli in ordine',
        p: 'Un archivio digitale per targa risolve il problema: ogni documento è agganciato al mezzo giusto, si apre in un clic e si sostituisce quando scade. FlottaZero conserva i file nella scheda del veicolo e segnala le scadenze.',
      },
    ],
  },
]
