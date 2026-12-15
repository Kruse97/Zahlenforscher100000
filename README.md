# Zahlen-Expedition bis 100 000

Eine Lern-App für Klasse 4. Die Kinder reisen mit Fuchs Flitz über sechs Inseln, sammeln Sterne, „Schritte“ (bis 100 000), Münzen und Abzeichen und gestalten damit ihren eigenen Avatar. Sie läuft im Browser auf Tablet, PC und Handy, ohne Anmeldung und ohne Server.

## Online stellen mit GitHub Pages

1. Auf [github.com](https://github.com) anmelden und über **New repository** ein neues Repository anlegen, z. B. `zahlen-expedition`. Sichtbarkeit **Public** (bei einem kostenlosen Konto ist das für GitHub Pages nötig).
2. Die ZIP-Datei auf dem Computer **entpacken**.
3. Im Repository **Add file → Upload files** wählen (bei einem leeren Repository: Link „uploading an existing file“). Alle entpackten Dateien **und die Ordner `stimme` und `lib`** hineinziehen (nicht die ZIP selbst) und **Commit changes** klicken. GitHub nimmt pro Upload höchstens 100 Dateien an: Lade zuerst die Dateien im Hauptordner und `lib` hoch, danach den Ordner `stimme` in einem zweiten Durchgang.
4. **Settings → Pages** öffnen. Unter *Build and deployment* bei *Source* **Deploy from a branch** wählen, Branch **main**, Ordner **/(root)**, dann **Save**.
5. Nach ein paar Minuten steht oben auf dieser Seite die Adresse, meist `https://DEIN-NAME.github.io/zahlen-expedition/`. Diesen Link oder einen QR-Code davon bekommen die Kinder.

Tipp für Tablets: Die Seite im Browser öffnen und „Zum Home-Bildschirm“ wählen. Dann verhält sie sich wie eine App.

## Inseln und Übungen

| Insel | Übungen |
|---|---|
| Stellenwert-Strand | Bündel-Werkstatt, Würfel-Berge (Zehnersystem-Material), Plättchen legen, Zahlen zerlegen, Karten-Salat, Zahlen-Steckbrief |
| Zahlenwort-Wald | Zahlen-Diktat (mit Vorlesestimme), Wort zu Zahl, Zahl zu Wort, Sprachen-Detektiv (Englisch, Französisch), Zahlen-Memory |
| Zahlenstrahl-Fluss | Pfeile ablesen, Fähnchen setzen, Nachbarzahlen, Nachbar-Detektiv, Sprungsteine (Zahlenfolgen), Rundungs-Rutsche |
| Vergleichs-Berge | Größer oder kleiner, Ballon-Platzen (ordnen), Zahlenrätsel, Tresor knacken |
| Forscher-Vulkan | Plättchen-Forscher, Würfel-Zahlen, Würfel-Knobelei, Wie viel ist 100 000?, Millimeterpapier, Schatztruhe füllen |
| Spiele-Lager | Zahlen-Würfelspiel (gegen Flitz oder zu zweit), Blitzrunde, Partner-Diktat |

Jede Übung gibt es in **Leicht, Mittel und Schwer**. Die Zahlen werden bei jeder Runde neu gewürfelt (bis auf wenige feste Knobelaufgaben).

## Münzen und Avatar

- Münzen gibt es für richtige Antworten (2, im zweiten Versuch 1, alle 5 Treffer in Folge 3 extra), für Sterne am Rundenende (1 Stern 2, 2 Sterne 5, 3 Sterne 10, fehlerfrei +5) und für jedes neue Abzeichen (10).
- Im **Avatar-Laden** (Münzen-Knopf oben) kaufen die Kinder Tiere, Kopfschmuck, Brillen, Schmuck, Begleiter, Hintergründe und Rahmen. Alles lässt sich zuerst anprobieren. Gekaufte Teile gehören dem Kind und können jederzeit gewechselt werden.
- Kinder, die schon vor dieser Version gespielt haben, bekommen ihre bisherige Leistung nachträglich als Startguthaben gutgeschrieben.

## Klassenübersicht für die Lehrkraft

Ohne Server und ohne Anmeldung: Jedes Kind öffnet im **Forscherpass** „Meinen Stand zeigen“ und sieht einen QR-Code. Die Lehrkraft öffnet auf ihrem Tablet **Für Erwachsene → Klassenübersicht**, startet die Kamera und scannt die Codes nacheinander. Alternativ kann der Code als Text kopiert und eingefügt werden.

- **Übersicht:** Schritte, Münzen, Sterne, Abzeichen und der Anteil der im ersten Versuch richtigen Antworten je Kind, sortierbar.
- **Raster:** Kinder gegen Übungen, eingefärbt nach Erfolg (grün, gelb, rot). So sieht man sofort, wer wo Hilfe braucht.
- **Fehler:** Übungen mit den meisten Fehlern und die letzten Fehler jedes Kindes mit der Antwort des Kindes und der richtigen Lösung.
- Die Daten liegen nur im Browser des Lehrer-Tablets. Ein erneutes Scannen aktualisiert den Stand des Kindes. Ein Export als Tabelle (zum Einfügen in Excel oder Numbers) ist möglich.
- Der Code enthält Spitzname, Avatar, Punkte, Sterne und die letzten Fehler. Die Kamera wird nur beim Scannen genutzt, es werden keine Bilder gespeichert.

## So wird bewertet

- Pro Aufgabe gibt es zwei Versuche, danach wird die Lösung erklärt. (Bei einigen Spielen und Knobelaufgaben gilt eine eigene Regel.)
- Sterne je Runde: ab 90 % drei, ab 65 % zwei, ab 40 % einer. Eine Antwort im zweiten Versuch zählt halb.
- „Schritte“ gibt es für richtige Antworten, in schwereren Stufen mehr.
- 27 Abzeichen, dazu eine druckbare Urkunde.
- Nachbarzahlen: Ist eine Zahl selbst ein voller Zehner, Hunderter usw., sind die Nachbarn der davor und der danach (Nachbarzehner von 42 870: 42 860 und 42 880).

## Datenschutz und Speichern

- Spitznamen und Spielstände liegen nur im Browser des jeweiligen Geräts. Auf einem anderen Gerät beginnt das Kind neu.
- Mehrere Kinder können sich ein Gerät teilen (oben auf den Namen tippen).
- Unter **Für Erwachsene** (unten auf der Karte) steht der Fortschritt aller Kinder dieses Geräts; dort lassen sich Spielstände auch löschen.
- Die App lädt nichts von fremden Servern, hat keine Werbung und kein Tracking. GitHub als Webhoster erhält beim Aufruf technisch bedingt die IP-Adresse. Bitte klärt das nach den Regeln eurer Schule.
- Die Vorlesefunktion nutzt vorab erzeugte Sprachaufnahmen im Ordner `stimme` (Piper-Stimme „Thorsten (high)“, Datensatz von Thorsten Müller, CC0). Zahlen werden aus Aufnahmen für Tausender und Rest zusammengesetzt. Wenn etwas fehlt, liest die Stimme des Geräts vor (manche Browser erzeugen sie online beim Hersteller).
- Fremdsprachige Zahlwörter (Englisch, Französisch) werden weiter mit der Stimme des Geräts gesprochen.

## Anpassen

| Was | Wo |
|---|---|
| Namen der Übungen, Aufgaben pro Runde, Abzeichen | `abzeichen.js` |
| Zahlenbereiche und Schwierigkeit | `aufgaben.js` |
| Arbeitsaufträge, Tipps | `uebungen.js`, `spiele.js` |
| Preise und Artikel im Avatar-Laden | `avatar.js` |
| Münzen pro Antwort, Stern oder Abzeichen | `abzeichen.js` (`muenzenGeben`) |
| Farben und Aussehen | `style.css` |

Nach Änderungen die Dateien erneut ins Repository hochladen.

## Schriften

Andika und Baloo 2 stehen unter der SIL Open Font License (siehe die beiden Lizenzdateien).

## Bibliotheken

Im Ordner `lib` liegen fflate (MIT), qrcode-generator (MIT) und jsQR (Apache 2.0). Sie werden nur für den QR-Code und das Scannen geladen. Lizenztexte: `lib/LIZENZEN.txt`.
