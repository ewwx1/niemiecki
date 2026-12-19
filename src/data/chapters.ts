import type { ChapterDeck } from '../types'
import { w } from './word'

/**
 * Eingebautes Lernprogramm in Anfänger-Reihenfolge (<A1), Spiegelversion von „niemiecki“:
 * Lernsprache Polnisch (ohne Sonderzeichen), Oberfläche und Erklärungen auf Deutsch.
 * Kapitel 1 ist vollständig (15 Wörter + 2 Szenen), Kapitel 2–6 sind Startsets
 * zum Erweitern per JSON-Import.
 * Geschlecht: m = maskulin, f = feminin, n = neutral (nur bei Substantiven).
 */
export const BUILTIN_DECKS: ChapterDeck[] = [
  {
    id: 'm1-kontakt',
    order: 1,
    levelHint: 'A0 → A1',
    title: 'Grundlagen des Kontakts und Fragen',
    words: [
      w('czesc', 'Czesc', 'Hallo (zur Begrüßung)', 'Begrüßung', { example: 'Czesc, Anna!' }),
      w('dzien-dobry', 'Dzien dobry', 'Guten Tag', 'Begrüßung', { example: 'Dzien dobry, pani Anno!' }),
      w('pa', 'Pa', 'Tschüss (zur Verabschiedung)', 'Verabschiedung', { example: 'Pa, do jutra!' }),
      w('dziekuje', 'Dziekuje', 'danke', 'Höflichkeit', { example: 'Dziekuje bardzo!' }),
      w('prosze', 'Prosze', 'bitte', 'Höflichkeit', { example: 'Kawe, prosze.' }),
      w('tak', 'tak', 'ja', 'Antwort', { example: 'Tak, to prawda.' }),
      w('nie', 'nie', 'nein', 'Antwort', { example: 'Nie, dziekuje.' }),
      w('kto', 'kto', 'wer', 'Fragewort', { example: 'Kto to jest?' }),
      w('co', 'co', 'was', 'Fragewort', { example: 'Co to jest?' }),
      w('gdzie', 'gdzie', 'wo', 'Fragewort', { example: 'Gdzie jest hotel?' }),
      w('jak-masz-na-imie', 'Jak masz na imie?', 'Wie heißt du?', 'Frage', { example: 'Czesc! Jak masz na imie?' }),
      w('skad-jestes', 'Skad jestes?', 'Woher kommst du?', 'Frage', { example: 'Skad jestes? – Z Niemiec.' }),
      w('imie', 'imie', 'Vorname', 'Substantiv', { gender: 'n', plural: 'imiona', example: 'Moje imie to Anna.' }),
      w('pytanie', 'pytanie', 'Frage', 'Substantiv', { gender: 'n', plural: 'pytania', example: 'Mam pytanie.' }),
      w('kraj', 'kraj', 'Land', 'Substantiv', { gender: 'm', plural: 'kraje', example: 'Niemcy to kraj w Europie.' }),
    ],
    scenes: [
      {
        id: 'm1-s1-kurs',
        title: 'Erstes Treffen im Kurs',
        settingDescription: 'Du bist in einem Sprachkurs in Warschau. Neben dir setzt sich eine neue Person und beginnt ein Gespräch.',
        steps: [
          {
            promptTarget: 'Czesc! Mam na imie Anna. A ty?',
            promptNativeHint: 'Hallo! Ich heiße Anna. Und du?',
            options: ['Mam na imie Marek.', 'Jestem dobrze.', 'Pa!', 'Dziekuje, dobrze.'],
            correctOption: 'Mam na imie Marek.',
            explanation:
              'Auf die Frage nach dem Namen antwortest du „Mam na imie …“ (wörtlich: „Ich habe zum Namen …“). „Jestem“ heißt „ich bin“ und passt hier nicht.',
          },
          {
            promptTarget: 'Skad jestes?',
            promptNativeHint: 'Woher kommst du?',
            options: ['Jestem z Niemiec.', 'Mam na imie Niemcy.', 'Tak, prosze.', 'Jade do Niemiec.'],
            correctOption: 'Jestem z Niemiec.',
            explanation:
              'Herkunft: „Jestem z + Genitiv“ (z Niemiec = aus Deutschland). „Jade do …“ heißt „ich fahre nach …“ (wohin), nicht „woher“.',
          },
          {
            promptTarget: 'Milo mi! Pa!',
            promptNativeHint: 'Freut mich! Tschüss!',
            options: ['Pa!', 'Dzien dobry!', 'Jak masz na imie?', 'Nie, dziekuje.'],
            correctOption: 'Pa!',
            explanation: 'Zum Abschied antwortest du dasselbe: „Pa!“ (informell) oder „Do widzenia!“ (formell).',
          },
        ],
      },
      {
        id: 'm1-s2-info',
        title: 'In der Touristeninformation',
        settingDescription: 'Du stehst am Schalter der Touristeninformation und suchst dein Hotel. Das Gespräch ist förmlich.',
        steps: [
          {
            promptTarget: 'Dzien dobry! W czym moge pomoc?',
            promptNativeHint: 'Guten Tag! Wie kann ich helfen?',
            options: ['Dzien dobry! Gdzie jest hotel?', 'Pa! Gdzie jest hotel?', 'Mam na imie Hotel.', 'Dziekuje, dobrze.'],
            correctOption: 'Dzien dobry! Gdzie jest hotel?',
            explanation: 'Auf die Begrüßung antwortest du mit demselben „Dzien dobry!“. „Gdzie jest …?“ = Wo ist …? („gdzie“ = wo).',
          },
          {
            promptTarget: 'Hotel jest tam, po lewej.',
            promptNativeHint: 'Das Hotel ist dort, links.',
            options: ['Dziekuje!', 'Prosze?', 'Nie!', 'Kto?'],
            correctOption: 'Dziekuje!',
            explanation: 'Für die Auskunft bedankst du dich: „Dziekuje!“ oder höflicher „Dziekuje bardzo!“.',
          },
          {
            promptTarget: 'Prosze bardzo! Do widzenia!',
            promptNativeHint: 'Bitte sehr! Auf Wiedersehen!',
            options: ['Do widzenia!', 'Czesc!', 'Jak sie masz?', 'Mam na imie Hotel.'],
            correctOption: 'Do widzenia!',
            explanation:
              '„Prosze“ nach „Dziekuje“ heißt „bitte sehr / gern geschehen“. In einer förmlichen Situation verabschiedest du dich mit „Do widzenia!“.',
          },
        ],
      },
    ],
  },
  {
    id: 'm2-rodzina',
    order: 2,
    levelHint: 'A1 · Startset',
    title: 'Ich, Familie und Umgebung',
    words: [
      w('matka', 'matka', 'Mutter, Mama', 'Familie', { gender: 'f', plural: 'matki', example: 'To jest moja matka.' }),
      w('ojciec', 'ojciec', 'Vater, Papa', 'Familie', { gender: 'm', plural: 'ojcowie', example: 'Moj ojciec ma na imie Jan.' }),
      w('brat', 'brat', 'Bruder', 'Familie', { gender: 'm', plural: 'bracia', example: 'Moj brat ma dziesiec lat.' }),
      w('siostra', 'siostra', 'Schwester', 'Familie', { gender: 'f', plural: 'siostry', example: 'Moja siostra ma dziesiec lat.' }),
      w('dziecko', 'dziecko', 'Kind', 'Familie', { gender: 'n', plural: 'dzieci', example: 'Dziecko bawi sie w parku.' }),
    ],
    scenes: [
      {
        id: 'm2-s1-foto',
        title: 'Das Familienfoto',
        settingDescription: 'Du zeigst einem polnischen Freund ein Foto: darauf sind deine Mutter und dein Bruder.',
        steps: [
          {
            promptTarget: 'Kto to jest?',
            promptNativeHint: 'Wer ist das? (zeigt auf die Mutter)',
            options: ['To jest moja matka.', 'To jest moj matka.', 'Jestem matka.', 'Gdzie jest matka?'],
            correctOption: 'To jest moja matka.',
            explanation:
              '„matka“ ist feminin, also „moja matka“. Bei maskulinen Wörtern heißt es „moj“ (moj ojciec), bei neutralen „moje“ (moje dziecko).',
          },
          {
            promptTarget: 'Czy to jest twoj ojciec?',
            promptNativeHint: 'Ist das dein Vater? (zeigt auf den Bruder)',
            options: ['Nie, to jest moj brat.', 'Nie, to jest moja brat.', 'Tak, to jest moja siostra.', 'Nie, dziekuje.'],
            correctOption: 'Nie, to jest moj brat.',
            explanation: '„brat“ ist maskulin, also „moj brat“. Auf Ja/Nein-Fragen antwortest du mit „Tak …“ oder „Nie …“.',
          },
          {
            promptTarget: 'Masz dzieci?',
            promptNativeHint: 'Hast du Kinder?',
            options: ['Nie, nie mam dzieci.', 'Nie, mam nie dzieci.', 'Tak, jestem dzieci.', 'Dzieci jest dobrze.'],
            correctOption: 'Nie, nie mam dzieci.',
            explanation:
              'Im Polnischen steht „nie“ direkt vor dem Verb: „nie mam“ (ich habe nicht). Ein „kein“ wie im Deutschen gibt es nicht; das Objekt steht dann im Genitiv.',
          },
        ],
      },
    ],
  },
  {
    id: 'm3-szkola',
    order: 3,
    levelHint: 'A1 · Startset',
    title: 'Schule und Alltag',
    words: [
      w('szkola', 'szkola', 'Schule', 'Schule', { gender: 'f', plural: 'szkoly', example: 'Szkola zaczyna sie o osmej.' }),
      w('nauczyciel', 'nauczyciel', 'Lehrer', 'Schule', { gender: 'm', plural: 'nauczyciele', example: 'Nauczyciel jest mily.' }),
      w('ksiazka', 'ksiazka', 'Buch', 'Schule', { gender: 'f', plural: 'ksiazki', example: 'Ksiazka jest nowa.' }),
      w('dzien', 'dzien', 'Tag', 'Zeit', { gender: 'm', plural: 'dni', example: 'Dzisiaj jest dobry dzien.' }),
      w('uczyc-sie', 'uczyc sie', 'lernen', 'Verb', { example: 'Ucze sie polskiego.' }),
    ],
    scenes: [
      {
        id: 'm3-s1-rano',
        title: 'Morgens vor dem Unterricht',
        settingDescription: 'Es ist morgens, du wartest vor dem Klassenzimmer. Ein Mitschüler kommt zu dir.',
        steps: [
          {
            promptTarget: 'Dzien dobry! Ktora jest godzina?',
            promptNativeHint: 'Guten Morgen! Wie spät ist es?',
            options: ['Jest osma.', 'Jest osiem godzin.', 'Jestem osma.', 'Dobry wieczor!'],
            correctOption: 'Jest osma.',
            explanation:
              'Die Uhrzeit nennst du mit „Jest + Ordnungszahl“: „Jest osma“ (es ist acht). „osiem godzin“ wäre eine Zeitdauer (acht Stunden).',
          },
          {
            promptTarget: 'Masz te ksiazke?',
            promptNativeHint: 'Hast du das Buch?',
            options: ['Tak, mam ksiazke.', 'Tak, mam ksiazka.', 'Tak, jestem ksiazka.', 'Nie, ksiazke jest.'],
            correctOption: 'Tak, mam ksiazke.',
            explanation:
              '„ksiazka“ ist feminin. Nach „mam“ (ich habe) steht der Akkusativ: Bei femininen Wörtern wird -a zu -e: „mam ksiazke“.',
          },
          {
            promptTarget: 'Czego sie dzisiaj uczysz?',
            promptNativeHint: 'Was lernst du heute?',
            options: ['Ucze sie polskiego.', 'Uczysz sie polskiego.', 'Ucze polskiego sie.', 'Ucza sie polskiego.'],
            correctOption: 'Ucze sie polskiego.',
            explanation:
              'Konjugation: ja ucze sie, ty uczysz sie, on/ona uczy sie. „uczyc sie“ ist reflexiv: „sie“ bleibt immer dabei. Sprachnamen schreibt man klein: polski.',
          },
        ],
      },
    ],
  },
  {
    id: 'm4-jedzenie',
    order: 4,
    levelHint: 'A1 · Startset',
    title: 'Essen und Restaurant',
    words: [
      w('woda', 'woda', 'Wasser', 'Getränk', { gender: 'f', plural: 'wody', example: 'Woda jest zimna.' }),
      w('kawa', 'kawa', 'Kaffee', 'Getränk', { gender: 'f', plural: 'kawy', example: 'Kawa jest goraca.' }),
      w('chleb', 'chleb', 'Brot', 'Essen', { gender: 'm', plural: 'chleby', example: 'Chleb jest swiezy.' }),
      w('rachunek', 'rachunek', 'Rechnung', 'Lokal', { gender: 'm', plural: 'rachunki', example: 'Rachunek, prosze!' }),
      w('jesc', 'jesc', 'essen', 'Verb', { example: 'Lubie jesc pizze.' }),
    ],
    scenes: [
      {
        id: 'm4-s1-cafe',
        title: 'Im Café',
        settingDescription: 'Du sitzt in einem kleinen Café in Krakau. Der Kellner kommt an deinen Tisch.',
        steps: [
          {
            promptTarget: 'Dzien dobry! Co podac?',
            promptNativeHint: 'Guten Tag! Was darf es sein?',
            options: ['Kawe, prosze.', 'Kawa, prosze.', 'Prosze jestem kawa.', 'Dziekuje, kawe!'],
            correctOption: 'Kawe, prosze.',
            explanation:
              'Bei einer Bestellung steht das Wort im Akkusativ: „kawa“ (feminin) wird zu „kawe“. Mit „prosze“ bist du höflich.',
          },
          {
            promptTarget: 'A do jedzenia?',
            promptNativeHint: 'Und etwas zu essen?',
            options: ['Chleb, prosze.', 'Chlebe, prosze.', 'Jestem chleb.', 'Nie, prosze, jem.'],
            correctOption: 'Chleb, prosze.',
            explanation:
              '„chleb“ ist maskulin und unbelebt: Im Akkusativ bleibt die Form gleich („chleb“). Nur feminine Wörter ändern -a zu -e (kawa → kawe).',
          },
          {
            promptTarget: 'Czy cos jeszcze?',
            promptNativeHint: 'Darf es sonst noch etwas sein?',
            options: ['Nie, dziekuje. Rachunek, prosze.', 'Tak, dziekuje. Pa.', 'Nie, prosze. Rachunku.', 'Rachunek jest woda.'],
            correctOption: 'Nie, dziekuje. Rachunek, prosze.',
            explanation: '„Nie, dziekuje“ = Nein, danke. Die Rechnung heißt „rachunek“ (maskulin).',
          },
        ],
      },
    ],
  },
  {
    id: 'm5-mieszkanie',
    order: 5,
    levelHint: 'A1 · Startset',
    title: 'Wohnen und Einrichtung',
    words: [
      w('stol', 'stol', 'Tisch', 'Möbel', { gender: 'm', plural: 'stoly', example: 'Stol jest duzy.' }),
      w('krzeslo', 'krzeslo', 'Stuhl', 'Möbel', { gender: 'n', plural: 'krzesla', example: 'Krzeslo jest wygodne.' }),
      w('lozko', 'lozko', 'Bett', 'Möbel', { gender: 'n', plural: 'lozka', example: 'Lozko jest nowe.' }),
      w('kuchnia', 'kuchnia', 'Küche', 'Raum', { gender: 'f', plural: 'kuchnie', example: 'Kuchnia jest mala.' }),
      w('mieszkanie', 'mieszkanie', 'Wohnung', 'Raum', { gender: 'n', plural: 'mieszkania', example: 'Mieszkanie jest piekne.' }),
    ],
    scenes: [
      {
        id: 'm5-s1-ogladanie',
        title: 'Wohnungsbesichtigung',
        settingDescription: 'Du besichtigst mit einer Freundin eine Mietwohnung. Sie führt dich durch die Zimmer.',
        steps: [
          {
            promptTarget: 'To jest mieszkanie. Jak ci sie podoba?',
            promptNativeHint: 'Das ist die Wohnung. Wie gefällt sie dir?',
            options: ['Jest piekne!', 'Jest piekny!', 'Jest piekna!', 'Jestem piekne!'],
            correctOption: 'Jest piekne!',
            explanation:
              '„mieszkanie“ ist neutral, deshalb endet das Adjektiv auf -e: piekne. Maskulin wäre „piekny“, feminin „piekna“.',
          },
          {
            promptTarget: 'Tu jest sypialnia.',
            promptNativeHint: 'Hier ist das Schlafzimmer.',
            options: ['O, lozko jest duze!', 'O, lozko jest duzy!', 'O, lozko jest duza!', 'O, lozko sa duze!'],
            correctOption: 'O, lozko jest duze!',
            explanation: '„lozko“ ist neutral, also „duze“. Das Adjektiv richtet sich im Geschlecht immer nach dem Substantiv.',
          },
          {
            promptTarget: 'Kuchnia jest mala. Czy to problem?',
            promptNativeHint: 'Die Küche ist klein. Ist das ein Problem?',
            options: ['Nie, to nie jest problem.', 'Nie, to jest nie problem.', 'Tak, jestem problem.', 'Nie, to nie sa problem.'],
            correctOption: 'Nie, to nie jest problem.',
            explanation: 'Verneinung: „nie“ steht direkt vor dem Verb: „to nie jest problem“. Ein „kein“ gibt es im Polnischen nicht.',
          },
        ],
      },
    ],
  },
  {
    id: 'm6-opinie',
    order: 6,
    levelHint: 'A1 · Startset',
    title: 'Meinungen, Gefühle und Kultur',
    words: [
      w('muzyka', 'muzyka', 'Musik', 'Kultur', { gender: 'f', example: 'Muzyka jest super.' }),
      w('kino', 'kino', 'Kino', 'Kultur', { gender: 'n', plural: 'kina', example: 'Kino jest blisko.' }),
      w('film', 'film', 'Film', 'Kultur', { gender: 'm', plural: 'filmy', example: 'Film jest super.' }),
      w('szczesliwy', 'szczesliwy', 'glücklich', 'Gefühl', { example: 'Jestem szczesliwy.' }),
      w('lubie', 'Lubie …', 'Ich mag …', 'Meinung', { example: 'Lubie muzyke.' }),
    ],
    scenes: [
      {
        id: 'm6-s1-kino',
        title: 'Abend im Kino',
        settingDescription: 'Du kommst mit einem neuen Bekannten aus dem Kino. Ihr sprecht über den Film.',
        steps: [
          {
            promptTarget: 'Lubisz filmy?',
            promptNativeHint: 'Magst du Filme?',
            options: ['Tak, lubie filmy.', 'Tak, lubisz filmy.', 'Tak, jestem filmy.', 'Tak, lubic filmy.'],
            correctOption: 'Tak, lubie filmy.',
            explanation: 'Konjugation von „lubic“: ja lubie, ty lubisz. „Lubie …“ = Ich mag …',
          },
          {
            promptTarget: 'Jak ci sie podoba ten film?',
            promptNativeHint: 'Wie findest du den Film?',
            options: ['Ten film jest super!', 'Ta film jest super!', 'Ten film jestes super!', 'Ten film super jestem!'],
            correctOption: 'Ten film jest super!',
            explanation:
              '„film“ ist maskulin: „ten film“ (der Film). Bei femininen Wörtern heißt es „ta“, bei neutralen „to“. Meinung: „… jest + Adjektiv“.',
          },
          {
            promptTarget: 'Czy jestes szczesliwy?',
            promptNativeHint: 'Bist du glücklich?',
            options: ['Tak, jestem bardzo szczesliwy!', 'Tak, mam szczesliwy!', 'Tak, jestes bardzo szczesliwy!', 'Tak, szczesliwy jest ja!'],
            correctOption: 'Tak, jestem bardzo szczesliwy!',
            explanation:
              'Zustände und Gefühle drückst du mit „jestem“ (ich bin) + Adjektiv aus. Eine Frau sagt „szczesliwa“.',
          },
        ],
      },
    ],
  },
]
