import type { Locale } from '@/utils/i18n'

export type ArticleText = {
  title: string
  description: string
  intro: string
  sections: { h: string; p: string }[]
}

export type Article = ArticleText & { slug: string }

export const SLUGS = [
  'revisione-auto-scadenza',
  'bollo-auto-aziendale',
  'documenti-obbligatori-mezzo-aziendale',
]

const ARTICLES: Record<string, { it: ArticleText; en: ArticleText }> = {
  'revisione-auto-scadenza': {
    it: {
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
    },
    en: {
      title: 'Vehicle inspection: when it is due, what it costs and what you risk',
      description:
        'How the mandatory inspection works, how often it is due, what it costs and what happens if you skip it on a company vehicle.',
      intro:
        'The inspection is mandatory every two years for cars and vans up to 3.5 tonnes. It is not a formality: without a valid inspection the vehicle cannot be driven and the insurer can seek recovery after a claim.',
      sections: [
        {
          h: 'How often it is due',
          p: 'The first inspection is due four years after first registration, then every two years. The date is on the registration document and does not depend on mileage. Company vehicles follow the same rule as private cars: there is no exemption for work use.',
        },
        {
          h: 'What it costs',
          p: 'The fee is set by law: 66.88 euro at an authorised workshop or inspection centre, plus any road tax due at the same time. If the vehicle fails, you pay for a new inspection once the defects are fixed.',
        },
        {
          h: 'What you risk if you skip it',
          p: 'Driving with an expired inspection carries a fine of 169 to 679 euro and withdrawal of the registration document, with an obligation to get the vehicle inspected promptly. After a crash with an expired inspection, the insurer can dispute cover and claim the money back.',
        },
        {
          h: 'How not to forget it',
          p: 'Keep the date next to the number plate, not on a separate sheet. In FlottaZero the inspection date sits in the vehicle record and alerts go out at 30, 15 and 7 days, to you and to the driver.',
        },
      ],
    },
  },
  'bollo-auto-aziendale': {
    it: {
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
    },
    en: {
      title: 'Company car road tax: calculation, payment and penalties',
      description:
        'How road tax is calculated for a company vehicle, when it is due, what happens if you forget and how to avoid fines and immobilisation.',
      intro:
        'Road tax is a regional tax due every year. For a company vehicle the calculation starts from engine power and CO2 emissions, with higher amounts than for a private owner in some regions.',
      sections: [
        {
          h: 'How it is calculated',
          p: 'The amount depends on power in kW, emission class and the owner region of residence. Rates are listed in the ACI tariff tables. In regions with surcharges, company road tax can cost 20-30 per cent more than for a private owner.',
        },
        {
          h: 'When it is due',
          p: 'Road tax is paid every year within the month following the previous due date, and can be paid in instalments. Non-payment triggers fines from 30 per cent, interest and, after three years, administrative immobilisation of the vehicle.',
        },
        {
          h: 'The exemptions that do not apply',
          p: 'Exemptions for electric and hybrid vehicles vary by region and often last only a few years. Do not assume a hybrid company vehicle is exempt: always check your region resolution.',
        },
        {
          h: 'How to stay organised',
          p: 'Keep the road tax date in the same vehicle record, with the amounts from previous years. That way you know what to budget and get the reminder before it turns into a fine.',
        },
      ],
    },
  },
  'documenti-obbligatori-mezzo-aziendale': {
    it: {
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
    en: {
      title: 'Documents required on board a company vehicle',
      description:
        'Which documents must stay at the company and which must be on board, how to store them and what the police check at a roadside stop.',
      intro:
        'A roadside check asks for few documents, but missing ones cost money. Confusing what must be carried on board with what stays at the office is one of the most common mistakes in small fleets.',
      sections: [
        {
          h: 'What must be on board',
          p: 'The driver licence, the registration document, the insurance certificate or equivalent digital document and, for vehicles over 3.5 tonnes, the tachograph card. The inspection needs no document on board: it is recorded in the registration document.',
        },
        {
          h: 'What stays at the company',
          p: 'Full policies, lease or rental contracts, written authorisations to drive, registration documents for vehicles not in use. They must be stored and retrievable in seconds: after a crash the insurer asks for them immediately.',
        },
        {
          h: 'Written authorisations to drive',
          p: 'If the vehicle is a company vehicle driven by an employee, a written authorisation with the driver and vehicle details is required. Without it, cover can be disputed after an accident.',
        },
        {
          h: 'How to keep them in order',
          p: 'A digital archive by number plate solves it: each document is attached to the right vehicle, opens in one click and is replaced when it expires. FlottaZero stores files in the vehicle record and flags expiry dates.',
        },
      ],
    },
  },
}

export const GUIDE_UI = {
  it: {
    metaTitle: 'Guide su scadenze, bolli e documenti dei mezzi | FlottaZero',
    metaDesc:
      'Guide pratiche per gestire scadenze, bolli, revisioni e documenti dei veicoli aziendali senza dimenticanze.',
    h1: 'Guide',
    sub: 'Procedure brevi sulle scadenze dei mezzi aziendali.',
    cta: 'Prova gratis',
    back: 'Torna al sito',
    articleBack: 'Tutte le guide',
    notFound: 'Guida non trovata',
    ctaTitle: 'Tieni le scadenze sotto controllo',
    ctaText: 'FlottaZero avvisa a 30, 15 e 7 giorni su revisione, bollo e assicurazione.',
    ctaButton: 'Inizia la prova gratuita',
  },
  en: {
    metaTitle: 'Guides on vehicle deadlines, road tax and documents | FlottaZero',
    metaDesc:
      'Practical guides to managing deadlines, road tax, inspections and documents for company vehicles without forgetting anything.',
    h1: 'Guides',
    sub: 'Short procedures on company vehicle deadlines.',
    cta: 'Try free',
    back: 'Back to the site',
    articleBack: 'All guides',
    notFound: 'Guide not found',
    ctaTitle: 'Keep deadlines under control',
    ctaText: 'FlottaZero alerts you at 30, 15 and 7 days on inspections, road tax and insurance.',
    ctaButton: 'Start the free trial',
  },
}

export function getArticle(locale: Locale, slug: string): Article | null {
  const entry = ARTICLES[slug]
  if (!entry) return null
  return { slug, ...(locale === 'en' ? entry.en : entry.it) }
}

export function listArticles(locale: Locale): Article[] {
  return SLUGS.map((slug) => getArticle(locale, slug)).filter((a): a is Article => a !== null)
}