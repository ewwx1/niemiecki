# niemiecki

Lokalna aplikacja do nauki słówek niemieckich od poziomu A0/A1, z interfejsem po polsku.
Vite + React + TypeScript + Tailwind CSS. Bez backendu i kluczy API: postępy, własne zestawy,
rekordy i liczniki błędów zapisują się w `localStorage` przeglądarki.

## Uruchomienie

Wersja online: https://ewwx1.github.io/niemiecki/ (publikuje się automatycznie po każdej zmianie na `main`).

Lokalnie:

```bash
npm install
npm run dev        # serwer deweloperski
npm run typecheck  # sprawdzenie typów
npm run build      # typecheck + build produkcyjny do dist/
```

## Tryby

| Tryb | Zasady |
|---|---|
| **Survival Arena** | 60 s, 3 życia. Przeplatane pytania: rodzajnik (tylko rzeczowniki), DE → PL (4 opcje), PL → DE (wpisywanie). Co 3 poprawne z rzędu mnożnik +1 i +2 s. Błąd: −1 życie, seria od zera, `errorCount` +1. Słowa z większym `errorCount` losują się częściej. Top 5 wyników w `localStorage`. |
| **Context Sprint** | Krótkie scenki dialogowe, 15 s na krok, wyjaśnienie reguły po polsku po każdej odpowiedzi, podsumowanie błędów na końcu. |
| **Zdanie z luką** | Spokojny tryb bez limitu czasu: zdanie przykładowe ze słowa w bazie z luką, 4 opcje, runda do 10 zdań. Słowa, których nie ma w zdaniu w tej formie (np. odmienione czasowniki), są pomijane. Błędy zwiększają `errorCount`. |
| **Wordle** | Spokojny tryb bez limitu czasu: odgadnij niemieckie słowo (3–9 liter, a–z) w 6 próbach; polskie tłumaczenie jest podpowiedzią. Wynik rundy zapisuje się jak odpowiedź w innych trybach. |
| **Przeglądaj słowa** | Lista słów z kolorowym rodzajnikiem, liczbą mnogą, tłumaczeniem i przykładem. |
| **Importuj zestaw (JSON)** | Modal z walidacją struktury `ChapterDeck` (pojedynczy obiekt lub tablica) i eksportem z bieżącymi statystykami. |

Skróty: `1`–`4` wybór odpowiedzi, `Enter` zatwierdzenie / dalej, `Esc` powrót, `H` tłumaczenie w scenkach.
Aplikacja nie używa niemieckich znaków: ä/ö/ü/ß są zapisane jako a/o/u/ss (także w importowanych zestawach, które są konwertowane automatycznie). Przy wpisywaniu wielkość liter nie ma znaczenia, a zapis ae/oe/ue też jest akceptowany.

## Struktura

```
src/
  types.ts                 interfejsy danych (ChapterDeck, WordItem, StoryScene…)
  data/chapters.ts         wbudowany program: rozdział 1 pełny, 2–6 startowe
  lib/                     logika bez UI: storage, sprawdzanie odpowiedzi, losowanie, walidacja JSON
  hooks/                   stan aplikacji (useAppStore) i licznik czasu (useCountdown)
  components/              ekrany i komponenty UI
```

## Format JSON zestawu

```json
{
  "id": "moj-zestaw",
  "order": 7,
  "levelHint": "A1",
  "title": "Mój zestaw",
  "words": [
    { "id": "hund", "german": "Hund", "article": "der", "plural": "die Hunde",
      "polish": "pies", "exampleSentence": "Der Hund ist klein.", "category": "zwierzęta" }
  ],
  "scenes": [
    { "id": "park", "title": "W parku", "settingDescription": "Spotykasz sąsiada z psem.",
      "steps": [
        { "promptGerman": "Das ist mein Hund.", "promptPolishHint": "To jest mój pies.",
          "options": ["Oh, der Hund ist suss!", "Oh, die Hund ist suss!"],
          "correctOption": "Oh, der Hund ist suss!", "explanation": "„Hund” to rodzaj męski." }
      ] }
  ]
}
```

`german` podajesz bez rodzajnika (rodzajnik idzie do `article`). `errorCount` i `lastReviewed` są opcjonalne.
Zestaw o istniejącym `id` nadpisuje poprzedni (także wbudowany; przywrócisz go w zakładce Eksport).
