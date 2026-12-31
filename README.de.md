<img src="https://raw.githubusercontent.com/MadisonMedia/cloudless-mixtape/main/custom_components/cloudless_mixtape/brand/icon@2x.png" alt="Mixtape-Logo: zwei Kassetten" width="120">

# Cloudless Mixtape

Bewertungen und ein gewichteter Mix für [Music Assistant](https://www.music-assistant.io), als Integration für Home Assistant. Mixtape führt zu jedem Song eigene Daten: Bewertung, Herz, das Datum, an dem du ihn hinzugefügt hast, und was du gespielt hast. Diese Daten hängen weder an der Datenbank von Music Assistant noch am Musikanbieter. Sie überstehen deshalb einen Neuaufbau von Music Assistant und einen Wechsel des Anbieters.

[English version](README.md)

> **Frühe Beta.** Alles hier Beschriebene funktioniert, vieles davon ist aber noch jung. Die Lichtshow ist der neueste Teil und lief bisher in wenigen Haushalten. Behalte deine Backups und melde bitte, was nicht klappt.

## Was diese Version kann

- **Kennt deine Mediathek.** Mixtape liest alle Titel der Mediathek von Music Assistant und führt zu jedem einen eigenen Song-Eintrag. Änderungen in Music Assistant kommen sofort an, ein vollständiger Abgleich läuft stündlich.
- **Erkennt Songs wieder.** Über die Katalog-ID des Anbieters, über ISRC oder MusicBrainz-ID, sonst über Künstler, Titel und Dauer. Verschwindet ein Song aus der Mediathek, behält er Bewertung und Daten und wird wieder verknüpft, wenn er zurückkommt, auch bei einem anderen Anbieter.
- **Behält das Hinzufügedatum.** Es kommt aus Music Assistant, wenn Mixtape einen Song zum ersten Mal sieht. Ein Neuaufbau oder ein Anbieterwechsel ändert es nicht.
- **Behält deine Herzen.** Favoriten liegen in Mixtape und werden in beide Richtungen mit Music Assistant abgeglichen. Nach einem Neuaufbau von Music Assistant setzt Mixtape sie wieder.
- **Protokolliert, was du hörst.** Ein Eintrag pro Wiedergabe, mit Player und der Angabe, ob der Song zu Ende lief oder übersprungen wurde.
- **Bewertet Songs.** Mit Herz oder Sternen, über Aktionen. So bewertet ein Dashboard-Knopf, eine Automation oder ein Sprachbefehl, was gerade läuft. Jeder Player hat einen Sensor mit der Bewertung seines aktuellen Songs.
- **Spielt Rotation.** Ein gewichteter Zufallsmix deiner Mediathek: Besser bewertete und neuere Songs laufen öfter, so stark, wie du willst. Mit Filtern, Presets und einer Warteschlange, in der deine eigenen Titel vorn bleiben. Siehe unten.
- **Bringt eine Player-Card mit.** Cover, Steuerung, Sterne oder Herz, die Warteschlange und alle Einstellungen von Rotation in einer Card, die sich nach ihrem Platz richtet. Siehe unten.
- **Nimmt deine Geschichte mit.** Importiert Bewertungen, Wiedergaben und Tags aus Apple Music, Spotify, ListenBrainz und Tabellen und exportiert alles in einem offenen Format.
- **Macht Party.** Eine Ansicht für den Fernseher mit Song, Songtext, den Wünschen der Gäste und dem Code zum Mitmachen.
- **Bewegt das Licht.** Eine Lichtshow passend zur Musik, mit Hue-Farbleuchten im Takt.
- **Ist in deinen Backups.** Die Datenbank ist eine einzelne Datei in `/config/cloudless_mixtape/` und Teil jedes Backups von Home Assistant.

## Installation

1. In Home Assistant den Marketplace öffnen (in älteren Versionen HACS), `https://github.com/MadisonMedia/cloudless-mixtape` als eigenes Repository vom Typ *Integration* hinzufügen und **Cloudless Mixtape** installieren. Vorabversionen müssen eingeschaltet sein.
2. Home Assistant neu starten.
3. In Music Assistant das Benutzerprofil öffnen und einen dauerhaften Token anlegen.
4. In Home Assistant unter **Einstellungen → Geräte & Dienste → Integration hinzufügen → Cloudless Mixtape** die Adresse von Music Assistant und den Token eintragen.

Mixtape braucht Home Assistant 2026.10 und Music Assistant 2.10 oder neuer. Es spricht direkt mit Music Assistant und verändert es nicht. Home Assistant installiert beim ersten Start zwei kleine Pakete für die Lichtshow.

Zieht Music Assistant auf eine andere Adresse um, folgt Mixtape der Music-Assistant-Integration von Home Assistant, wenn beide denselben Server meinen. Sonst wählst du im Menü der Integration **Neu konfigurieren**; dabei geht nichts verloren.

## Der Sensor

`sensor.cloudless_mixtape_mediathek` zeigt die Zahl der Songs in der Mediathek von Music Assistant. Die Attribute sagen, ob Mixtape verbunden ist, wann die Mediathek zuletzt abgeglichen wurde, wie viele Songs ein Herz oder eine Bewertung tragen, wie viele bewertete Songs gerade nicht in der Mediathek stehen und wie viele Wiedergaben protokolliert sind.

## Profile

Jede Person, die sich bei Home Assistant anmeldet, hat ein eigenes Profil: Bewertungen, Herzen, Wiedergaben, Presets, die Einstellungen zum Bewerten und eine eigene Mediathek. Der Eigentümer von Home Assistant hat das Hauptprofil. Seine Mediathek und seine Herzen sind die von Music Assistant und werden mit ihm abgeglichen; die Mediatheken der anderen Profile liegen in Mixtape und kommen nie beim Konto des Anbieters an. Ein Benutzer, der nur für einen gemeinsamen Bildschirm steht, kann als bestehendes Profil handeln.

In den Einstellungen der Card benennt jede Person ihr Profil und wählt Herz oder Sterne dafür; ein Profil mit eigener Mediathek kann die Songs eines anderen Profils übernehmen. Admins legen fest, als welches Profil jeder Home-Assistant-Benutzer handelt, löschen Profile und bestimmen, für wen jeder Player standardmäßig spielt. Der Tab „Mediathek“ zeigt eine eigene Mediathek aus Mixtape, mit Titeln, Alben und Künstlern.

Ein Player spielt für die Person, die dort die Musik gestartet hat, sonst für das Profil, das als sein Standard eingestellt ist, sonst für das Hauptprofil. Wiedergaben, der Sensor des Players und Sprachbefehle ohne Person folgen diesem Profil.

Mixtape führt ein Änderungsprotokoll über jede Bewertung, jedes Herz, Preset, jede Einstellung, Verknüpfung, jedes Hinzufügen zu einer Playlist und jede Änderung an einer Mediathek: wann, wer, in welchem Profil und woher, auch wenn die Änderung aus Music Assistant oder vom Anbieter kam. Die Einstellungen zeigen es als Verlauf, gefiltert nach Zeitraum, Art, Herkunft und Person. Einzelne Änderungen, alles Gezeigte oder alles ab einem Zeitpunkt lassen sich nach einer Vorschau zurücknehmen; was seitdem noch einmal geändert wurde, bleibt, außer man wählt es anders, und was bei Music Assistant ankam, wird dort ebenfalls zurückgesetzt. Ändert jemand das Profil einer anderen Person, kommt eine Benachrichtigung. Einträge bleiben ein Jahr, wenn ein Admin nichts anderes einstellt.

## Mediathek

Standardmäßig führt Music Assistant: Die Mediathek des Hauptprofils ist die von Music Assistant. In den Einstellungen kann ein Profil stattdessen Mixtape führen lassen. Dann liegt die Mediathek in Mixtape, und jedes Musikkonto wird in der Richtung abgeglichen, die du wählst. Auch die Playlists gehören dann Mixtape, lassen sich umbenennen, sortieren und für alle freigeben, und die des Hauptprofils werden zu Music Assistant gespiegelt.

- **Konten und Dienste.** Jedes Konto eines Musikdienstes gehört einem Profil. Du legst fest, in welcher Reihenfolge die Dienste einen Song liefern und welche Konten andere Profile nutzen dürfen. Songs, die kein Dienst spielen kann, stehen in einer Liste, und Rotation überspringt sie.
- **Eigene Dateien.** Ordner in Music Assistant sind ein Katalog: Alle finden und spielen, was dort liegt, und eine Mediathek enthält nur, was du hinzufügst. Eine Datei wird mit demselben Song eines Streamingdienstes verbunden.
- **Fassungen.** Remaster, gekürzte Fassungen, Remixe und Liveaufnahmen eines Songs können ein Titel sein, alle, nur die kleinen Abweichungen oder keine. Du wählst, welche Fassung spielt und welche nie.
- **Korrekturen.** Titel, Künstler, Album, Genres, Jahr und Art der Fassung lassen sich von Hand berichtigen. Ist Mixtape nicht sicher, ob zwei Einträge derselbe Song sind, fragt es unter „Offene Zuordnungen“.
- **Kyrillische Namen** erscheinen, wie der Dienst sie schreibt, in deutscher Umschrift oder beides, und werden in beiden Schreibweisen gefunden.

## Import und Export

Die Einstellungen importieren die XML-Datei von Apple Music oder iTunes, Tabellen und Listen (CSV, z. B. aus Soundiiz oder Exportify), Spotifys erweiterten Streamingverlauf, Exporte aus ListenBrainz, `.scrobbler.log` und [OML](https://github.com/MadisonMedia/openmedialibrary). Eine Vorschau zeigt, was erkannt wurde und was sich ändert, bevor etwas geschrieben wird, und ein ganzer Import lässt sich zurücknehmen. Nicht gefundene Songs behalten ihre Werte und werden später erneut gesucht.

Exportiert wird als OML mit allem, was Mixtape weiß, als CSV der Songs oder Wiedergaben oder als Playlists aus deinen Tags (JSPF, M3U8, XSPF). Ein regelmäßiger Export schreibt nachts eine OML-Datei, wenn sich etwas geändert hat, und behält die letzten, auf Wunsch dazu eine pro Monat.

## Tags und frühere Songs

Tags sind eigene Schlagworte wie „Party“, „traurig“ oder „deutsch“, jeweils mit einer Farbe. Du vergibst sie im Bewertungsfenster, im Menü eines Songs, für alle Songs eines Albums, einer Playlist oder eines Künstlers auf einmal, oder für Songs, die du in einer Liste auswählst. Ein Mix im Tab „Mix“ wählt Songs mit einem von mehreren Tags, mit allen oder ohne bestimmte Tags, wie eine Playlist, die sich selbst aktuell hält. Der Tab „Mediathek“ listet deine Tags; jeder öffnet und spielt sich wie eine Playlist, in der Reihenfolge, in der seine Liste sortiert ist. Die Einstellungen zeigen die Songs jedes Tags: Dort nimmst du den Tag wieder weg, findest weitere Songs dafür und hörst 30 Sekunden hinein, auf dem Gerät in deiner Hand.

Jedes Profil hat eigene Tags. Ein Tag lässt sich für alle freigeben: Dann kann jede Person ihn an Songs vergeben, aus ihrer Mediathek oder aus dem Katalog, und ein Mix mit diesem Tag spielt alle Songs, die ihn tragen, egal wer sie markiert hat und ob sie in der eigenen Mediathek stehen. Zum Beispiel „80. Geburtstag“, für den die ganze Familie Lieder sammelt. Alle dürfen einen freigegebenen Tag umbenennen und seine Farbe ändern, außer die Person, die ihn angelegt hat, schaltet das ab; Freigabe und Löschen bleiben bei ihr.

Die Einstellungen zeigen deine früheren Songs: Songs außerhalb deiner Mediathek, die du entfernt oder bewertet oder getaggt hast, ohne sie hinzuzufügen. Sie behalten Bewertung, Tags, Daten und Wiedergaben. Von dort lässt sich ein Song anhören, wieder zur Mediathek hinzufügen, mit einem Titel verknüpfen oder endgültig löschen. Knöpfe leeren die Liste von Songs, die vor mehr als 30 Tagen, sechs Monaten oder einem Jahr entfernt wurden, oder ganz; Mixtape fragt vorher und leert sie nie von selbst.

## Entdecken und folgen

Der Tab „Mediathek“ beginnt mit „Entdecken“: Neuerscheinungen der Künstler, denen du folgst, die eigenen Vorschläge des Anbieters für den Inhaber des Kontos (z. B. Apple Musics Sender für dich), Künstler ähnlich denen, die du magst, die noch nicht in deiner Mediathek stehen, ein Mix aus ihren besten Titeln und was zuletzt lief. Alben, Playlists, Künstler und Tags lassen sich auch zufällig abspielen.

Einem Künstler folgst du in seiner Ansicht oder in seinem Menü, oder Mixtape folgt allen Künstlern, von denen du zwei, drei oder fünf Songs magst oder gut bewertet hast. Einmal am Tag sieht Mixtape beim Anbieter nach neuen Alben und Singles und sagt dir per Benachrichtigung Bescheid, in Home Assistant oder auf dem Handy.

Ersetzt etwas anderes die Warteschlange, während die Rotation läuft, zum Beispiel ein Album aus der App von Music Assistant, bietet der Player an, den Mix danach fortzusetzen, und zehn Minuten lang, die Warteschlange von vorher zurückzuholen.

Bevor der Token für Music Assistant abläuft, zeigt Home Assistant 30 Tage vorher eine Reparatur-Meldung, die zur Anmeldung mit einem neuen Token führt.

## Party

Die Party-Ansicht füllt einen Fernseher oder ein Tablet. Sie zeigt den Song, was als Nächstes kommt, mit gekennzeichneten Wünschen der Gäste, und einen QR-Code zum Mitmachen. Es gibt vier Ansichten: Cover, Karaoke mit großem Songtext, Bühne und Poster. Du öffnest sie im Menü des Players, sie lässt sich mit einer Fernbedienung steuern. Ein Bildschirm, der nur die Party zeigt, öffnet `/cloudless-mixtape?view=party`.

Eine Party zu starten öffnet den Gastzugang des Party-Plugins von Music Assistant, das dort eingeschaltet sein muss. Gäste scannen den Code und wünschen sich Songs, ohne Konto. Wünscht sich niemand etwas, spielt ein Preset. Du bestimmst, ob Gäste Songs hinzufügen, vorziehen und überspringen dürfen. Eine Party endet von selbst, wenn sie eine Weile niemand genutzt hat, standardmäßig nach sechs Stunden. Alle im Haus dürfen eine starten; Admins können das pro Profil abschalten.

## Lichtshow

Leuchten folgen dem, was ein Player spielt: ruhig in leisen Teilen, stärker, je härter und schneller ein Song wird. Tippe im Player auf die Lampe und hake Bereiche oder einzelne Leuchten an. Räume und Gruppen aus Home Assistant sind schon da, eigene Bereiche kannst du anlegen.

- **Effektmodi.** Jeder Bereich hat seinen eigenen: *Stimmung* wechselt nur langsam, *Dezent* schwingt weich mit, *Ausgewogen* pulsiert auf den Schlägen, *Party* nutzt den vollen Kontrast. Alle lassen sich anpassen oder als eigene speichern, mit Farben vom Cover, nach Stärke, aus einer eigenen Palette oder nur Weißtönen.
- **Schnelle Effekte** brauchen Farbleuchten an einer Hue Bridge. Du koppelst sie einmal unter Einstellungen → Lichtshow mit dem Knopf an der Bridge. Mixtape legt dort einen eigenen Bereich an und bewegt bis zu zehn Leuchten. Eine Bridge nimmt nur einen solchen Datenstrom an; nutzt ihn gerade jemand anderes, fragt Mixtape, bevor es übernimmt.
- **Alle anderen Leuchten** wechseln langsam über Home Assistant, egal in welchem Modus.
- **Dein Licht kommt zurück.** Nach einer Pause und am Ende sind die Leuchten wieder wie vorher, auch nach einem Neustart von Home Assistant. Eine Leuchte, die jemand während der Show in Home Assistant schaltet oder einstellt, verlässt die Show und bleibt so.
- **Sie lernt.** Lief ein Song einmal ganz durch, schätzt Mixtape seine Stärke beim nächsten Mal von der ersten Sekunde an richtig ein. Im Menü des Songs machst du die Show für diesen Song ruhiger oder stärker.
- **Blitzen.** Keine Leuchte blitzt öfter als dreimal pro Sekunde. Diese Grenze ist fest. Nimm trotzdem Rücksicht auf Menschen, die empfindlich auf blitzendes Licht reagieren.

Die Show läuft auf Playern, die bei Music Assistant über Sendspin mitspielen oder in einer solchen Gruppe sind. Bei anderen kann sie nicht mithören, und die Card sagt es dir.

## Aktionen

Alle Aktionen außer `sync` und `export` haben einen Media-Player von Music Assistant als Ziel. `rate`, `set_favorite`, `start_rotation`, `set_rotation`, `play_tag` und `export` nehmen zusätzlich ein `profile` mit Name oder ID; ohne es handeln sie für die Person, die sie auslöst, oder für das Profil, für das der Player spielt. In einem fremden Profil handeln nur Admins und Automationen.

| Aktion | Was sie tut |
| --- | --- |
| `cloudless_mixtape.rate` | Bewertet den laufenden Song mit `stars` (0,5 bis 5, auch halbe) oder entfernt die Bewertung mit `clear` oder mit 0 Sternen. |
| `cloudless_mixtape.set_favorite` | Setzt oder entfernt das Herz. Music Assistant zieht nach, die Sterne folgen dem Schwellwert. |
| `cloudless_mixtape.start_rotation` | Startet Rotation, wahlweise mit einem `preset` über seinen Namen und einzelnen `settings` obendrauf. Der laufende Song spielt weiter. Bis zu zehn wartende Titel bleiben vorn, eine längere Liste wie der Rest eines Albums wird ersetzt. |
| `cloudless_mixtape.set_rotation` | Ändert eine laufende Rotation. Ihr Teil der Warteschlange wird sofort neu gezogen. |
| `cloudless_mixtape.adjust_rotation` | „Mehr neue Songs“ oder „mehr ältere Songs“: verschiebt den Alters-Regler um eine Stufe. |
| `cloudless_mixtape.stop_rotation` | Beendet Rotation. Was in der Warteschlange steht, läuft aus. |
| `cloudless_mixtape.play_tag` | Spielt die Songs eines `tag`, gemischt oder in der Reihenfolge seiner Liste. |
| `cloudless_mixtape.start_light_show` | Startet die Lichtshow eines Players mit `areas`, `mode`, `strength` und `brightness`. Der Modus ist `calm` (Stimmung), `gentle` (Dezent), `balanced` (Ausgewogen), `party` oder der Name eines eigenen. Ohne Bereiche gilt die letzte Auswahl. |
| `cloudless_mixtape.stop_light_show` | Beendet die Lichtshow und stellt das vorherige Licht wieder her. |
| `cloudless_mixtape.sync` | Gleicht die ganze Mediathek jetzt ab. |
| `cloudless_mixtape.export` | Schreibt die Songs eines Profils nach `/config/cloudless_mixtape/export/`: als `oml` mit allem (Standard), als `csv` der Songs, `csv_plays` der Wiedergaben oder die Tags als Playlists mit `jspf`, `m3u8` oder `xspf`. |

## Rotation

Das Gewicht eines Songs ist sein Bewertungsfaktor mal sein Altersfaktor. Drei Presets sind von Anfang an da: *Ganze Mediathek*, *Neu & gut* und *Top 6 Monate*.

| Einstellung | Bedeutung | Standard |
| --- | --- | --- |
| `rating_strength` | 0 = alle gleich, 1 = fünf Sterne laufen fünfmal so oft wie einer, 3 = sehr steil | 1 |
| `date` | Das Alter zählt ab `added` (hinzugefügt) oder `released` (erschienen) | `added` |
| `peak_days` | Das Alter mit dem höchsten Gewicht; 0 = heute | 0 |
| `steepness` | Faktor pro Verdopplung des Abstands zum Gipfel; negativ bevorzugt ältere Songs | 1 |
| `curvature` | Positiv = der Abfall wird mit dem Alter stärker, negativ = er läuft aus | -1 |
| `unrated_stars` | Als wie viele Sterne ein unbewerteter Song zählt, von 0,5 bis 5. Höher gestellt kommen unbewertete Songs öfter. | 3 |
| `weight_favorite`, `weight_other`, `weight_new` | Mit Herzen statt Sternen: die Gewichte von Favoriten, anderen und neuen Songs. Neu ist, was in den letzten 90 Tagen dazukam, nie zu Ende lief und höchstens einmal übersprungen wurde. | 3, 1, 2 |
| `added_since`, `added_last_months` | Nur Songs, die seit einem Datum oder in den letzten Monaten hinzukamen | aus |
| `released_from`, `released_to` | Nur Songs, die zwischen zwei Daten erschienen sind | aus |
| `min_rating`, `include_unrated` | Mindestbewertung von 0 bis 100, und ob unbewertete Songs mitspielen | aus, ja |
| `genres` | Nur diese Genres | alle |
| `tags`, `tags_match`, `tags_without` | Nur Songs mit einem (`any`) oder allen (`all`) dieser Tags und keine mit den anderen | aus |
| `playlist` | Nur Songs dieser Playlist | aus |
| `only_unrated` | Eine Bewertungsrunde nur mit unbewerteten Songs | aus |
| `skip_learning` | Oft übersprungene Songs kommen seltener | aus |
| `repeat_hours`, `repeat_tracks`, `artist_gap` | Ein Song erst nach Stunden oder Titeln erneut; Titel zwischen zwei Songs eines Künstlers | aus |

Rotation hält zehn Songs vor und füllt bei jeder Änderung auf: wenn ein Song endet, übersprungen oder entfernt wird. Nach dem laufenden Song kommen deine eigenen Titel, danach die von Rotation gezogenen. Was du hinzufügst oder nach oben ziehst, bleibt deins und wird nie ersetzt. Startest du Rotation nach einem Stopp neu, ersetzt sie, was die letzte Rotation in der Warteschlange gelassen hat; deine eigenen Titel bleiben. Startest du Rotation in der Card, während mehr als zehn Titel warten, fragt die Card, ob sie ersetzt werden oder Rotation danach beginnt. Solange Rotation läuft, sind das Shuffle und das Autoplay von Music Assistant für diesen Player aus. Spielst du auf dem Player etwas anderes ab, endet Rotation.

## Die Player-Card

Die Card **Cloudless Mixtape** trägt die Integration selbst in deine Dashboards ein; es muss nichts zusätzlich installiert werden. Füge sie über die Card-Auswahl hinzu oder in YAML:

```yaml
type: custom:cloudless-mixtape-card
entity: media_player.kueche
```

Die Card richtet sich nach ihrem Platz:

| Größe | Zeigt |
| --- | --- |
| `icon` | Ein Symbol, das den großen Player öffnet |
| `mini` | Cover mit Wiedergabe und Pause |
| `compact` | Cover, Titel, Sterne oder Herz, Steuerung, was danach kommt |
| `medium` | Zusätzlich die nächsten drei Titel und das aktive Preset |
| `large` | Zusätzlich ein Panel mit den Tabs Warteschlange, Mediathek, Mix und Einstellungen |

Unterhalb von `large` öffnet ein Tipp auf das Cover den großen Player über den ganzen Bildschirm.

- **Bewerten.** Tippe auf einen Stern oder das Herz. Ein zweiter Tipp auf denselben Stern nimmt die Bewertung wieder weg. Jede Änderung lässt sich einige Sekunden lang rückgängig machen.
- **Rotation.** Die Shuffle-Taste startet und beendet Rotation mit dem, was der Player zuletzt genutzt hat. Lang drücken öffnet den Tab Mix.
- **Warteschlange.** Läuft Rotation, zeigt sie „Von dir eingereiht“ und „Automatisch“. Ein Tipp auf einen Titel zeigt seine Aktionen; in einer breiten Card stehen sie gleich da. Wischen nach rechts spielt ihn als Nächstes, nach links entfernt ihn. Ein Stück wischen bietet die Aktionen an, ganz durchziehen führt sie sofort aus. Das Entfernen lässt sich rückgängig machen. Ziehen ändert die Reihenfolge; ein Song von Rotation, den du vor andere ziehst, wird deiner.
- **Mediathek.** Playlists, Alben, Künstler und Titel deiner Mediathek, mit Filter für Favoriten. Die Suche schaut auch in den Katalog deines Musikanbieters und markiert, was schon in deiner Mediathek steht. Öffne ein Album, eine Playlist oder einen Künstler und spiele sofort, als Nächstes oder am Ende. „Ab hier abspielen“ startet einen Song und danach die folgenden der Liste, bis zu 500, in der Reihenfolge, in der sie gerade sortiert ist. Listen sortierst du nach Name, Hinzufügedatum, Erscheinen oder Bewertung. Wischen nach rechts stellt ans Ende (oder spielt als Nächstes, je nach Einstellung der Card); Wischen eines Songs oder Albums nach links entfernt ihn nach einer Nachfrage aus der Mediathek, rückgängig machbar. Beim Hauptprofil verschwindet der Song auch beim Anbieter, sofern Music Assistant dort löschen kann, Mixtape behält Bewertung und Daten. „Sofort abspielen“ fragt nach, wenn gerade Musik läuft. Jede Aktion zeigt eine kurze Bestätigung mit „Rückgängig“.
- **Menü (⋮).** Songtexte, die dem Lied folgen (aus Music Assistant, sonst von LRCLIB, wenn erlaubt), mit einem Versatz pro Player für Lautsprecher, die verzögert spielen; Schlummer-Timer; „Mehr davon“, das bis zu 25 Titel rund um den laufenden Song bringt: ähnliche Titel und die bekanntesten ähnlicher Künstler von deinem Anbieter oder deine eigenen Songs dieser Künstler, abwechselnd nach Künstler, sofort, als Nächstes oder später; „Warum dieser Song?“; Album und Künstler des Songs; Zur Mediathek und Zur Playlist hinzufügen, auch in eine neue Playlist; aus der Mediathek entfernen oder nie mehr spielen; die Lichtshow; die Party-Ansicht; sowie Zufall und Wiederholen von Music Assistant.
- **Nach einer Pause** bietet die Card zuletzt gehörte Playlists und Alben über dem Cover an; ist nichts geladen, zeigt sie sie in der Startansicht.
- **Geräte.** Ein Tipp auf den Namen des Players öffnet sie. Oben der Player, der hier gesteuert wird: sein Titel mit Play und Weiter und seine Lautstärke; mit Gruppe die Lautstärke der ganzen Gruppe, dieser Player mit eigenem Regler und die übrigen Mitglieder. Andere Gruppen folgen als eigene Blöcke, dann alle übrigen Player einzeilig, nach Raum sortiert (Raumnamen sind eine Option), mit einem Symbol für ihre Art, einem kleinen Cover, wenn sie spielen, und die nicht erreichbaren eingeklappt am Ende. Symbole gruppieren einen Player, hören mit, holen seine Musik hierher, nehmen ihn aus einer Gruppe, halten ihn an oder steuern ihn von hier; ein Tipp auf den Lautsprecher schaltet stumm. Eine laufende Rotation zieht mit.
- **Gespeicherte Gruppen.** Eine Gruppe lässt sich über ihr Menü (⋯ oder Rechtsklick) unter einem Namen speichern und mit einem Tipp auf ihren Chip über der Liste wieder herstellen; die zuletzt verwendeten stehen vorn, gedrückt halten oder Rechtsklick benennt um, löscht oder bearbeitet die Mitglieder. Das Gruppenmenü startet außerdem Rotation, stellt einen Schlummer-Timer für die ganze Gruppe und löst sie auf. Eine gespeicherte Gruppe hält zusammen: Ein nicht erreichbarer Lautsprecher bleibt mit Warndreieck darin und kommt von selbst zurück, sobald er frei ist, oder mit „Zurückholen“, wenn er gerade anderes spielt. Von Hand hinzugenommene oder entfernte Player erscheinen als Änderung, die sich für die Gruppe übernehmen oder zurücksetzen lässt; Mitglieder einer gespeicherten Gruppe zu bearbeiten ändert die laufende Gruppe sofort.
- **Statistik**, in den Einstellungen. Songs, Bewertungen, Wiedergaben der letzten 14 Tage, die Verteilung der Bewertungen, die meistgehörten Songs und Favoriten, die du lange nicht gehört hast.
- **Mix.** Presets, Gewichtung, Filter und eine Vorschau, wie oft Songs jedes Alters kommen, als Kurve und in Worten. Statt der ganzen Mediathek kann eine Playlist die Quelle sein, und eine Bewertungsrunde spielt nur unbewertete Songs. „Aus Überspringen lernen“ lässt oft übersprungene Songs seltener kommen; das ist aus, bis du es einschaltest. Änderungen wirken sofort, während Rotation läuft.
- **Einstellungen.** Eine Übersicht mit einer Seite pro Thema. Für dein Profil: Herz oder Sterne, ab drei, vier oder fünf Sternen gilt ein Song als Favorit, halbe Sterne, was Tippen und Wischen tun, wann die Card nachfragt, welche Benachrichtigungen kommen und was „Entdecken“ zeigt. Für dieses Gerät: welcher Player es ist (dort startet die Card mit ihm), der Sparmodus, die Akzentfarbe, Songtexte aus dem Netz und Vorschläge nach einer Pause. Herz und Sterne sind immer im Einklang: Ein Herz setzt die Sterne des Schwellwerts, ein Wechsel zwischen beiden kostet keine Bewertung. Für Admins: Profile, Berechtigungen, Bereiche und Effektmodi der Lichtshow und der Token.
- **Regler** bewegen sich nur bei einem klar waagerechten Ziehen, Scrollen oder Antippen verstellt nichts; beim Ziehen zeigen sie ihren Wert.

| Option | Bedeutung | Standard |
| --- | --- | --- |
| `entity` | Ein Media-Player von Music Assistant. Ohne Angabe nimmt die Card den Player des View-Assist-Displays oder den, der gerade spielt | keiner |
| `size` | `auto`, `icon`, `mini`, `compact`, `medium` oder `large` | `auto` |
| `show_next` | Zeigen, was danach kommt | `true` |
| `show_volume` | Lautstärke zeigen | `true` |
| `swipe` | Wischen über das Cover für den nächsten und den vorherigen Titel | `true` |
| `accent_from_cover` | Akzentfarbe aus dem Cover nehmen | `true` |
| `lyrics_online` | Songtexte auch bei LRCLIB suchen; LRCLIB bekommt Titel, Künstler, Album und Dauer | `true` |
| `pause_view` | `overlay` zeigt nach einer Pause Vorschläge, `none` nichts | `overlay` |
| `pause_delay` | Sekunden, bis die Vorschläge erscheinen | `3` |
| `effects` | `lite` schaltet Unschärfe und Animationen für schwache Displays ab | `full` |
| `view_assist_sensor`, `fallback_entity` | Für View-Assist-Displays: der Sensor, der den Player nennt, und ein Ersatz-Player | keiner |

## Optionen der Integration

Unter **Einstellungen → Geräte & Dienste → Cloudless Mixtape → Konfigurieren**:

- **Sprachbefehle für Assist.** Legt Sätze unter `/config/custom_sentences/` ab, zum Beispiel „Bewerte dieses Lied mit fünf Sternen“, „Spiel meinen Mix Neu und gut“, „Mehr neue Songs“, „Spiel den Tag Party“ und „Beende die Rotation“. Gemeint ist der Player im genannten Raum oder im Raum des Sprachgeräts; spielt nur einer, dieser.
- **Presets als Playlists.** Schreibt stündlich pro Preset eine Playlist „Rotation · Name“ mit 200 Titeln in Music Assistant. So läuft ein Mix auch in der App von Music Assistant.
- **Seitenleiste.** Der große Player als eigene Seite in der Seitenleiste, auch fürs Handy gemacht: Die Tabs werden zu einer App-Leiste, und der obere Teil klappt beim Scrollen zu einer schmalen Leiste ein. Ohne Eintrag ist er unter `/cloudless-mixtape` erreichbar.

## Teil von Cloudless

Mixtape gehört zur Cloudless-Familie, zusammen mit [Crescendo](https://github.com/MadisonMedia/cloudless-crescendo) und [Maestro](https://github.com/MadisonMedia/cloudless-maestro).

## Lizenz

MIT. Die Player-Card enthält [Lit](https://lit.dev) (BSD 3-Clause) und Symbole aus den [Material Design Icons](https://pictogrammers.com/library/mdi/) (Apache 2.0); siehe [NOTICE.md](NOTICE.md).
