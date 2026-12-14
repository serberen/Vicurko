# Vicurko Bot

Discord-bot som synkroniserer godkjente ord fra:

- #legg-til-ting (1026443101188935740)
- #endre-ting-boksen (1026235145017114684)

En melding behandles som godkjent når minst to ulike, ikke-bot-brukere har reagert med ✅.

## Miljøvariabler

Se `.env.example`. Bruk disse som secrets hos hostingleverandøren. Ikke last opp ekte token eller service-role-nøkkel.

## Kjør lokalt

```bash
npm install
npm start
```

Krever Node.js 20 eller nyere.

## Discord Developer Portal

Aktiver Message Content Intent under Bot > Privileged Gateway Intents. Botten må også ha tilgang til de to kanalene, View Channel, Read Message History og Add Reactions er ikke nødvendig for å lese, men Read Message History er nødvendig for historikksynkronisering. Botten trenger ikke Administrator.

## Database

Kjør `supabase/schema.sql` i Supabase SQL Editor. Botten bruker service-role key server-side. Nettsiden skal bare bruke anon/public key med lesetilgang.

## Parsing

- Nye ord: `Norsk / Vicurko V|S|A`
- Endringer: meldingen inneholder først gammel oversettelse og deretter ny oversettelse på hver sin linje. Forslagstekst og begrunnelse ignoreres.

Historikken leses ved oppstart, slik at eksisterende godkjente ord kan importeres. Ny godkjenning og fjerning av en av de to nødvendige reaksjonene behandles fortløpende.
