# Fit Journey — fitness tracker

Log je trainingen (sets, reps, gewicht), houd automatisch je PR's bij, maak schema's en voeg vrienden toe op gebruikersnaam.
165 oefeningen met bewegende demo's en uitleg voor beginners.

**Techniek:** Vite (vanilla JS) + Supabase (accounts met e-mail/wachtwoord en database) + Vercel (hosting). Alles past in de gratis plannen.

---

## 1. Supabase opzetten (±5 min)

1. Maak een gratis account op [supabase.com](https://supabase.com) en klik **New project**. Kies regio **West EU (Ireland)** of **Central EU (Frankfurt)**.
2. Ga naar **SQL Editor → New query**, plak de volledige inhoud van `supabase/schema.sql` en klik **Run**.
3. Ga naar **Project Settings → API** en noteer:
   - **Project URL**
   - **anon public** key (deze is bedoeld voor de browser; de database is beveiligd met Row Level Security)
4. Ga naar **Authentication → Sign In / Providers → Email** en kies zelf:
   - **Confirm email aan** (standaard): nieuwe gebruikers moeten eerst op een link in hun mail klikken.
   - **Confirm email uit**: meteen inloggen na registratie (handig om te testen).

> Supabase verstuurt met de ingebouwde mailserver maar een paar mails per uur. Voor echte gebruikers stel je een eigen SMTP in onder **Authentication → Emails → SMTP Settings** (bv. Resend, gratis tot 3000 mails/maand).

## 2. Op GitHub zetten

```bash
git init
git add .
git commit -m "Fit Journey"
git branch -M main
git remote add origin https://github.com/JOUWNAAM/fit-journey.git
git push -u origin main
```

(`.env` staat in `.gitignore`: je sleutels komen dus niet op GitHub.)

## 3. Deployen op Vercel

1. Ga naar [vercel.com/new](https://vercel.com/new) en importeer je GitHub-repo. Vercel herkent Vite automatisch.
2. Open **Environment Variables** en voeg toe:
   - `VITE_SUPABASE_URL` = je Project URL
   - `VITE_SUPABASE_ANON_KEY` = je anon public key
3. Klik **Deploy**. Je krijgt een adres zoals `fit-journey.vercel.app`.
4. Terug in Supabase: **Authentication → URL Configuration**
   - **Site URL**: `https://fit-journey.vercel.app` (jouw adres)
   - **Redirect URLs**: voeg `https://fit-journey.vercel.app/**` toe (en `http://localhost:5173/**` om lokaal te testen)

   Zonder deze stap werken de bevestigingsmail en "wachtwoord vergeten" niet.

Elke `git push` naar `main` deployt automatisch een nieuwe versie.

## Lokaal draaien

```bash
cp .env.example .env    # vul je Supabase-gegevens in
npm install
npm run dev             # http://localhost:5173
```

## Hoe het werkt

| Tabel | Inhoud | Wie kan het zien |
|---|---|---|
| `profiles` | gebruikersnaam, naam, doel, bio | iedereen die ingelogd is (nodig om vrienden te zoeken) |
| `items` | trainingen, schema's, PR's, lichaamsgewicht, instellingen | alleen jijzelf |
| `follows` | vriendschapsverzoeken (beide richtingen = vrienden) | de twee betrokkenen |
| `stats` | samenvatting: records, laatste 10 trainingen, streak, weektotalen | jij en je vrienden |
| `reactions` | 💪 en reacties in de vriendenfeed | jij en je vrienden |

- Registreren: e-mail + wachtwoord (min. 8 tekens) + gebruikersnaam (uniek, 3–20 tekens: `a-z 0-9 _ .`). Een databasetrigger maakt het profiel aan.
- Vrienden: zoek op gebruikersnaam en stuur een verzoek. Zodra de ander terug toevoegt, zijn jullie vrienden en zie je elkaars statistieken, records, de ranglijst en "jij vs vriend".
- Een lopende training wordt automatisch bewaard, ook als je de app sluit.

## Database bijwerken

Nieuwe functies die een databasewijziging nodig hebben, staan in `supabase/migrations/`. Plak zo'n bestand in **Supabase → SQL Editor** en klik **Run**. Je mag ze veilig meer dan één keer uitvoeren.

- `002_feed_reacties.sql`: likes en reacties in de vriendenfeed
- `003_gebruikersnaam_vrij.sql`: hoofdletters, spaties en accenten in gebruikersnamen (uniek zonder daarop te letten)

## Op je gsm

Fit Journey is een installeerbare web-app (PWA):

- **iPhone**: open je vercel.app-adres in **Safari** → Deel-icoon → **Zet op beginscherm**.
- **Android**: open in Chrome → de app toont zelf een knop **Installeer** (of menu ⋮ → **App installeren**).

Daarna opent hij schermvullend met een eigen icoon, net als een gewone app. Extra's voor in de gym:

- **Werkt offline**: alles wat je logt wordt eerst op je gsm bewaard en automatisch verstuurd zodra je weer internet hebt (geel label bovenaan zolang er iets wacht).
- **Scherm blijft aan** tijdens een training (uit te zetten bij Profiel → Instellingen).
- **Veeg een set naar links** om hem te verwijderen; tik op het setnummer voor warm-up/drop/failure.
- **Trillen** bij een afgevinkte set en als je rusttijd voorbij is (Android; iPhone laat websites niet trillen).
- De **terugknop/veeg-terug** van je gsm werkt binnen de app.

## Bestanden

```
index.html          opmaak en stijlen
public/             app-icoon, manifest en service worker (offline)
vercel.json         zorgt dat updates van de service worker meteen doorkomen
src/main.js         de app (oefeningen, animaties, schermen, logica)
src/api.js          alle communicatie met Supabase
supabase/schema.sql database, beveiliging en triggers
```
