# Vicurko
Hundeidvik Språk

## Prosjekt
Vicurko er en norsk–Vicurko språkportal med ordbok, oversetter og språklæring.

## Discord-synkronisering
Discord-boten ligger i `bot/` og leser disse kanalene:
- #legg-til-ting: `1026443101188935740`
- #endre-ting-boksen: `1026235145017114684`

En melding blir synkronisert når minst to ulike brukere har reagert med ✅. Botten leser kanalhistorikken ved oppstart og følger nye reaksjoner fortløpende.

## Database og konfigurasjon
1. Opprett et Supabase-prosjekt.
2. Kjør SQL-filen `supabase/schema.sql` i Supabase SQL Editor.
3. Legg Supabase Project URL og anon/public key i `config.js`.
4. Legg Discord bot token, Supabase Project URL og Supabase service-role key som private environment secrets på bot-hostingen. Ikke legg disse hemmelighetene i GitHub.
5. Se `bot/README.md` for botoppsett.

GitHub Pages serverer bare nettsiden. Discord-boten må kjøre som en separat, alltid-på Node.js-tjeneste.
