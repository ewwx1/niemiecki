# polnisch

Spiegelversion der App „niemiecki“ (Branch `polnisch`-Variante): Lernsprache **Polnisch**, Oberfläche und
Erklärungen auf **Deutsch**. Gleiche Modi, gleiche Wortbasis (übersetzt), gleiche Gestaltung.
Vite + React + TypeScript + Tailwind CSS. Kein Backend: Fortschritt, eigene Sets und Rekorde liegen im
`localStorage` des Browsers (Schlüssel `polnisch.v1.*`, getrennt von der polnischen Version).

```bash
npm install
npm run dev        # Entwicklungsserver
npm run typecheck  # Typprüfung
npm run build      # Typprüfung + Produktions-Build nach dist/
```

## Unterschiede zur Originalversion

- Polnische Wörter werden **ohne Sonderzeichen** geschrieben (a/c/e/l/n/o/s/z statt ą/ć/ę/ł/ń/ó/ś/ź/ż); beim Tippen
  werden die Sonderzeichen ebenfalls akzeptiert. Importierte Sets werden in den polnischen Feldern automatisch vereinfacht.
- Polnisch hat keine Artikel: Statt `der/die/das` zeigt die App das Geschlecht **m / f / n** (Frage „Welches Geschlecht?“).
- Felder im JSON: `target` (Polnisch), `native` (Deutsch), `gender` (`m`/`f`/`n`), `promptTarget`, `promptNativeHint`.

## Modi

Spielen (60 s, 3 Leben: Geschlecht, Polnisch → Deutsch, Deutsch → Polnisch tippen), Szenen (Dialoge mit Erklärung),
Lückensatz, Wordle (polnisches Wort, deutsche Übersetzung als Hinweis), Wörter (Lernliste), Import/Export von Sets (JSON).
Tasten: `1`–`4` Auswahl, `Enter` weiter, `Esc` zurück, `H` Übersetzung in Szenen.
