import type { ChapterDeck } from '../types'
import { w } from './word'

/**
 * Wbudowany program nauki w kolejności dla początkujących (<A1).
 * Rozdział 1 jest pełny (15 słów + 2 scenki), rozdziały 2–6 to zestawy startowe
 * do rozbudowania przez import JSON.
 */
export const BUILTIN_DECKS: ChapterDeck[] = [
  {
    id: 'm1-kontakt',
    order: 1,
    levelHint: 'A0 → A1',
    title: 'Podstawy kontaktu i pytania',
    words: [
      w('hallo', 'Hallo', 'cześć (na powitanie)', 'powitanie', { example: 'Hallo, Anna!' }),
      w('guten-tag', 'Guten Tag', 'dzień dobry', 'powitanie', { example: 'Guten Tag, Herr Müller!' }),
      w('tschuess', 'Tschüss', 'cześć (na pożegnanie)', 'pożegnanie', { example: 'Tschüss, bis morgen!' }),
      w('danke', 'Danke', 'dziękuję', 'grzeczność', { example: 'Danke schön!' }),
      w('bitte', 'Bitte', 'proszę', 'grzeczność', { example: 'Einen Kaffee, bitte.' }),
      w('ja', 'ja', 'tak', 'odpowiedź', { example: 'Ja, das ist richtig.' }),
      w('nein', 'nein', 'nie', 'odpowiedź', { example: 'Nein, danke.' }),
      w('wer', 'wer', 'kto', 'słowo pytające', { example: 'Wer ist das?' }),
      w('was', 'was', 'co', 'słowo pytające', { example: 'Was ist das?' }),
      w('wo', 'wo', 'gdzie', 'słowo pytające', { example: 'Wo ist das Hotel?' }),
      w('wie-heisst-du', 'Wie heißt du?', 'Jak masz na imię?', 'pytanie', { example: 'Hallo! Wie heißt du?' }),
      w('woher-kommst-du', 'Woher kommst du?', 'Skąd pochodzisz?', 'pytanie', { example: 'Woher kommst du? – Aus Polen.' }),
      w('name', 'Name', 'imię', 'rzeczownik', { article: 'der', plural: 'die Namen', example: 'Mein Name ist Anna.' }),
      w('frage', 'Frage', 'pytanie', 'rzeczownik', { article: 'die', plural: 'die Fragen', example: 'Ich habe eine Frage.' }),
      w('land', 'Land', 'kraj', 'rzeczownik', { article: 'das', plural: 'die Länder', example: 'Polen ist ein Land in Europa.' }),
    ],
    scenes: [
      {
        id: 'm1-s1-kurs',
        title: 'Pierwsze spotkanie na kursie',
        settingDescription: 'Jesteś na kursie języka w Berlinie. Obok ciebie siada nowa osoba i zaczyna rozmowę.',
        steps: [
          {
            promptGerman: 'Hallo! Ich heiße Anna. Und du?',
            promptPolishHint: 'Cześć! Mam na imię Anna. A ty?',
            options: ['Ich heiße Marek.', 'Ich bin gut.', 'Tschüss!', 'Danke, gut.'],
            correctOption: 'Ich heiße Marek.',
            explanation: 'Na pytanie o imię odpowiadasz „Ich heiße …” (mam na imię …). „heiße” to forma czasownika heißen dla „ich”.',
          },
          {
            promptGerman: 'Woher kommst du?',
            promptPolishHint: 'Skąd pochodzisz?',
            options: ['Ich komme aus Polen.', 'Ich heiße Polen.', 'Ja, bitte.', 'Ich komme nach Polen.'],
            correctOption: 'Ich komme aus Polen.',
            explanation: 'Pochodzenie: „Ich komme aus + kraj”. „aus” = z (skąd). „nach” znaczy „do” (dokąd).',
          },
          {
            promptGerman: 'Freut mich! Tschüss!',
            promptPolishHint: 'Miło mi! Cześć (na pożegnanie)!',
            options: ['Tschüss!', 'Guten Tag!', 'Wie heißt du?', 'Nein, danke.'],
            correctOption: 'Tschüss!',
            explanation: 'Na pożegnanie odpowiadasz tym samym: „Tschüss!” (nieformalnie) albo „Auf Wiedersehen!” (formalnie).',
          },
        ],
      },
      {
        id: 'm1-s2-info',
        title: 'W informacji turystycznej',
        settingDescription: 'Stoisz przy okienku informacji turystycznej. Szukasz swojego hotelu. Rozmowa jest formalna.',
        steps: [
          {
            promptGerman: 'Guten Tag! Was kann ich für Sie tun?',
            promptPolishHint: 'Dzień dobry! Co mogę dla Pana/Pani zrobić?',
            options: ['Guten Tag! Wo ist das Hotel?', 'Tschüss! Wo ist das Hotel?', 'Ich heiße Hotel.', 'Danke, gut.'],
            correctOption: 'Guten Tag! Wo ist das Hotel?',
            explanation: 'Na powitanie odpowiadasz tym samym „Guten Tag!”. „Wo ist …?” = Gdzie jest …? („wo” = gdzie).',
          },
          {
            promptGerman: 'Das Hotel ist dort, links.',
            promptPolishHint: 'Hotel jest tam, po lewej.',
            options: ['Danke!', 'Bitte?', 'Nein!', 'Wer?'],
            correctOption: 'Danke!',
            explanation: 'Za informację dziękujesz: „Danke!” albo grzeczniej „Danke schön!”.',
          },
          {
            promptGerman: 'Bitte! Auf Wiedersehen!',
            promptPolishHint: 'Proszę bardzo! Do widzenia!',
            options: ['Auf Wiedersehen!', 'Hallo!', 'Wie geht’s?', 'Ich heiße Hotel.'],
            correctOption: 'Auf Wiedersehen!',
            explanation: '„Bitte” po „Danke” znaczy „proszę bardzo / nie ma za co”. W sytuacji formalnej żegnasz się „Auf Wiedersehen!”.',
          },
        ],
      },
    ],
  },
  {
    id: 'm2-rodzina',
    order: 2,
    levelHint: 'A1 · zestaw startowy',
    title: 'Ja, rodzina i otoczenie',
    words: [
      w('mutter', 'Mutter', 'matka, mama', 'rodzina', { article: 'die', plural: 'die Mütter', example: 'Das ist meine Mutter.' }),
      w('vater', 'Vater', 'ojciec, tata', 'rodzina', { article: 'der', plural: 'die Väter', example: 'Mein Vater heißt Jan.' }),
      w('bruder', 'Bruder', 'brat', 'rodzina', { article: 'der', plural: 'die Brüder', example: 'Ich habe einen Bruder.' }),
      w('schwester', 'Schwester', 'siostra', 'rodzina', { article: 'die', plural: 'die Schwestern', example: 'Meine Schwester ist zehn.' }),
      w('kind', 'Kind', 'dziecko', 'rodzina', { article: 'das', plural: 'die Kinder', example: 'Das Kind spielt.' }),
    ],
    scenes: [
      {
        id: 'm2-s1-foto',
        title: 'Rodzinne zdjęcie',
        settingDescription: 'Pokazujesz koledze z Niemiec zdjęcie: jest na nim twoja mama i twój brat.',
        steps: [
          {
            promptGerman: 'Wer ist das?',
            promptPolishHint: 'Kto to jest? (wskazuje mamę)',
            options: ['Das ist meine Mutter.', 'Das ist mein Mutter.', 'Ich bin Mutter.', 'Wo ist Mutter?'],
            correctOption: 'Das ist meine Mutter.',
            explanation: '„Mutter” to rodzaj żeński (die), więc „meine Mutter”. Dla der i das: „mein” (mein Vater, mein Kind).',
          },
          {
            promptGerman: 'Ist das dein Vater?',
            promptPolishHint: 'Czy to twój tata? (wskazuje brata)',
            options: ['Nein, das ist mein Bruder.', 'Nein, das ist meine Bruder.', 'Ja, das ist meine Schwester.', 'Nein, danke.'],
            correctOption: 'Nein, das ist mein Bruder.',
            explanation: '„Bruder” to der, więc „mein Bruder”. Na pytanie tak/nie odpowiadasz „Ja …” albo „Nein …”.',
          },
          {
            promptGerman: 'Hast du Kinder?',
            promptPolishHint: 'Masz dzieci?',
            options: ['Nein, ich habe keine Kinder.', 'Nein, ich habe nicht Kinder.', 'Ja, ich bin Kinder.', 'Kinder ist gut.'],
            correctOption: 'Nein, ich habe keine Kinder.',
            explanation: 'Rzeczownik przeczysz słowem „kein/keine”: „keine Kinder”. „nicht” przeczy czasowniki i przymiotniki.',
          },
        ],
      },
    ],
  },
  {
    id: 'm3-szkola',
    order: 3,
    levelHint: 'A1 · zestaw startowy',
    title: 'Szkoła i dzień powszedni',
    words: [
      w('schule', 'Schule', 'szkoła', 'szkoła', { article: 'die', plural: 'die Schulen', example: 'Die Schule beginnt um acht.' }),
      w('lehrer', 'Lehrer', 'nauczyciel', 'szkoła', { article: 'der', plural: 'die Lehrer', example: 'Der Lehrer ist nett.' }),
      w('buch', 'Buch', 'książka', 'szkoła', { article: 'das', plural: 'die Bücher', example: 'Das Buch ist neu.' }),
      w('tag', 'Tag', 'dzień', 'czas', { article: 'der', plural: 'die Tage', example: 'Heute ist ein guter Tag.' }),
      w('lernen', 'lernen', 'uczyć się', 'czasownik', { example: 'Ich lerne Deutsch.' }),
    ],
    scenes: [
      {
        id: 'm3-s1-rano',
        title: 'Rano przed lekcją',
        settingDescription: 'Jest rano, czekasz przed salą. Podchodzi kolega z klasy.',
        steps: [
          {
            promptGerman: 'Guten Morgen! Wie spät ist es?',
            promptPolishHint: 'Dzień dobry! Która jest godzina?',
            options: ['Es ist acht Uhr.', 'Es ist acht Stunden.', 'Ich bin acht.', 'Guten Abend!'],
            correctOption: 'Es ist acht Uhr.',
            explanation: 'Godzinę podajesz: „Es ist … Uhr”. „Stunde” to godzina jako czas trwania (np. zwei Stunden = dwie godziny).',
          },
          {
            promptGerman: 'Hast du das Buch?',
            promptPolishHint: 'Masz (tę) książkę?',
            options: ['Ja, hier ist das Buch.', 'Ja, hier ist der Buch.', 'Ja, hier ist die Buch.', 'Nein, ich bin Buch.'],
            correctOption: 'Ja, hier ist das Buch.',
            explanation: '„Buch” to rodzaj nijaki: das Buch, liczba mnoga die Bücher.',
          },
          {
            promptGerman: 'Was lernst du heute?',
            promptPolishHint: 'Czego się dziś uczysz?',
            options: ['Ich lerne Deutsch.', 'Ich lernst Deutsch.', 'Ich lernen Deutsch.', 'Du lerne Deutsch.'],
            correctOption: 'Ich lerne Deutsch.',
            explanation: 'Odmiana: ich lerne, du lernst, er/sie lernt. Nazwy języków piszesz wielką literą: Deutsch.',
          },
        ],
      },
    ],
  },
  {
    id: 'm4-jedzenie',
    order: 4,
    levelHint: 'A1 · zestaw startowy',
    title: 'Jedzenie i lokal',
    words: [
      w('wasser', 'Wasser', 'woda', 'napój', { article: 'das', example: 'Ein Wasser, bitte.' }),
      w('kaffee', 'Kaffee', 'kawa', 'napój', { article: 'der', plural: 'die Kaffees', example: 'Der Kaffee ist heiß.' }),
      w('brot', 'Brot', 'chleb', 'jedzenie', { article: 'das', plural: 'die Brote', example: 'Das Brot ist frisch.' }),
      w('rechnung', 'Rechnung', 'rachunek', 'lokal', { article: 'die', plural: 'die Rechnungen', example: 'Die Rechnung, bitte!' }),
      w('essen', 'essen', 'jeść', 'czasownik', { example: 'Ich esse gern Pizza.' }),
    ],
    scenes: [
      {
        id: 'm4-s1-cafe',
        title: 'W kawiarni',
        settingDescription: 'Siedzisz w małej kawiarni w Wiedniu. Podchodzi kelner.',
        steps: [
          {
            promptGerman: 'Hallo! Was möchten Sie?',
            promptPolishHint: 'Dzień dobry! Co Pan/Pani sobie życzy?',
            options: ['Einen Kaffee, bitte.', 'Ein Kaffee, bitte.', 'Kaffee ist bitte.', 'Danke, Kaffee!'],
            correctOption: 'Einen Kaffee, bitte.',
            explanation: '„Kaffee” to der. Gdy coś zamawiasz (biernik), der → „einen”: „einen Kaffee”. Grzecznie dodaj „bitte”.',
          },
          {
            promptGerman: 'Und zu essen?',
            promptPolishHint: 'A do jedzenia?',
            options: ['Ein Brot, bitte.', 'Einen Brot, bitte.', 'Ich bin Brot.', 'Nein, bitte, ich esse.'],
            correctOption: 'Ein Brot, bitte.',
            explanation: '„Brot” to das. W bierniku das się nie zmienia: „ein Brot”. „einen” jest tylko dla der.',
          },
          {
            promptGerman: 'Möchten Sie noch etwas?',
            promptPolishHint: 'Czy życzy Pan/Pani sobie coś jeszcze?',
            options: ['Nein, danke. Die Rechnung, bitte.', 'Ja, danke. Tschüss.', 'Nein, bitte. Der Rechnung.', 'Die Rechnung ist Wasser.'],
            correctOption: 'Nein, danke. Die Rechnung, bitte.',
            explanation: '„Nein, danke” = nie, dziękuję. Rachunek to „die Rechnung” (rodzaj żeński).',
          },
        ],
      },
    ],
  },
  {
    id: 'm5-mieszkanie',
    order: 5,
    levelHint: 'A1 · zestaw startowy',
    title: 'Mieszkanie i wnętrza',
    words: [
      w('tisch', 'Tisch', 'stół', 'mebel', { article: 'der', plural: 'die Tische', example: 'Der Tisch ist groß.' }),
      w('stuhl', 'Stuhl', 'krzesło', 'mebel', { article: 'der', plural: 'die Stühle', example: 'Der Stuhl ist bequem.' }),
      w('bett', 'Bett', 'łóżko', 'mebel', { article: 'das', plural: 'die Betten', example: 'Das Bett ist neu.' }),
      w('kueche', 'Küche', 'kuchnia', 'pomieszczenie', { article: 'die', plural: 'die Küchen', example: 'Die Küche ist klein.' }),
      w('wohnung', 'Wohnung', 'mieszkanie', 'pomieszczenie', { article: 'die', plural: 'die Wohnungen', example: 'Die Wohnung ist schön.' }),
    ],
    scenes: [
      {
        id: 'm5-s1-ogladanie',
        title: 'Oglądanie mieszkania',
        settingDescription: 'Oglądasz z koleżanką mieszkanie do wynajęcia. Ona oprowadza cię po pokojach.',
        steps: [
          {
            promptGerman: 'Das ist die Wohnung. Wie findest du sie?',
            promptPolishHint: 'To jest to mieszkanie. Jak ci się podoba?',
            options: ['Sie ist schön!', 'Er ist schön!', 'Es ist Wohnung!', 'Ich bin schön!'],
            correctOption: 'Sie ist schön!',
            explanation: '„Wohnung” to die, więc zastępujesz ją zaimkiem „sie”. Dla der → „er”, dla das → „es”.',
          },
          {
            promptGerman: 'Hier ist das Schlafzimmer.',
            promptPolishHint: 'Tu jest sypialnia.',
            options: ['Oh, das Bett ist groß!', 'Oh, der Bett ist groß!', 'Oh, die Bett ist groß!', 'Oh, Bett sind groß!'],
            correctOption: 'Oh, das Bett ist groß!',
            explanation: '„Bett” to rodzaj nijaki: das Bett. Rodzajnik ucz się zawsze razem z rzeczownikiem.',
          },
          {
            promptGerman: 'Die Küche ist klein. Ist das ein Problem?',
            promptPolishHint: 'Kuchnia jest mała. Czy to problem?',
            options: ['Nein, das ist kein Problem.', 'Nein, das ist nicht Problem.', 'Ja, ich bin Problem.', 'Nein, die ist keine Problem.'],
            correctOption: 'Nein, das ist kein Problem.',
            explanation: 'Przeczenie rzeczownika z „ein”: „ein Problem” → „kein Problem”.',
          },
        ],
      },
    ],
  },
  {
    id: 'm6-opinie',
    order: 6,
    levelHint: 'A1 · zestaw startowy',
    title: 'Opinie, uczucia i kultura',
    words: [
      w('musik', 'Musik', 'muzyka', 'kultura', { article: 'die', example: 'Ich höre gern Musik.' }),
      w('kino', 'Kino', 'kino', 'kultura', { article: 'das', plural: 'die Kinos', example: 'Wir gehen ins Kino.' }),
      w('film', 'Film', 'film', 'kultura', { article: 'der', plural: 'die Filme', example: 'Der Film ist super.' }),
      w('gluecklich', 'glücklich', 'szczęśliwy', 'uczucie', { example: 'Ich bin glücklich.' }),
      w('ich-mag', 'Ich mag …', 'Lubię …', 'opinia', { example: 'Ich mag Musik.' }),
    ],
    scenes: [
      {
        id: 'm6-s1-kino',
        title: 'Wieczór w kinie',
        settingDescription: 'Wychodzisz z kina z nowym znajomym. Rozmawiacie o filmie.',
        steps: [
          {
            promptGerman: 'Magst du Filme?',
            promptPolishHint: 'Lubisz filmy?',
            options: ['Ja, ich mag Filme.', 'Ja, ich mögen Filme.', 'Ja, ich bin Filme.', 'Ja, du magst Filme.'],
            correctOption: 'Ja, ich mag Filme.',
            explanation: 'Czasownik mögen: ich mag, du magst. „Ich mag …” = lubię …',
          },
          {
            promptGerman: 'Wie findest du den Film?',
            promptPolishHint: 'Jak ci się podoba ten film?',
            options: ['Ich finde den Film super!', 'Ich finde der Film super!', 'Ich bin den Film super!', 'Film ist mich super!'],
            correctOption: 'Ich finde den Film super!',
            explanation: 'Opinia: „Ich finde + rzeczownik + przymiotnik”. Po „finden” der Film → „den Film” (biernik).',
          },
          {
            promptGerman: 'Bist du glücklich?',
            promptPolishHint: 'Jesteś szczęśliwy/szczęśliwa?',
            options: ['Ja, ich bin sehr glücklich!', 'Ja, ich habe glücklich!', 'Ja, ich bist glücklich!', 'Ja, glücklich ist ich!'],
            correctOption: 'Ja, ich bin sehr glücklich!',
            explanation: 'Stany i uczucia wyrażasz przez „sein”: ich bin, du bist + przymiotnik.',
          },
        ],
      },
    ],
  },
]
