# Zbývající migrace technického názvosloví

Zadání uživatele, 5. prosince 2026: v čitelných textech používat funkční názvy
`dev-orchestrator`, `pr-author` a `pr-reviewer`. Funkční technické identifikátory
zatím zachovat a jejich dočištění evidovat, aby se neztratilo.

**Stav: otevřené navazující úkoly, bez schválené aktivace migrace.**
Níže uvedené staré řetězce jsou přesné technické reference pro budoucí opravu,
nikoli doporučené názvy projektů nebo rolí. Jejich hodnoty se nyní nemění.

## Co zbývá v tomto repozitáři a jeho vazbách

- [ ] **Transportní soubory a testy** — `scripts/marek-event-bridge.cjs`, `.github/workflows/marek-events.yaml`, `tests/marek-event-bridge.test.cjs`: přejmenovat společně s příkazy a testovými importy. Vlastník: agrapp_app_demo.

- [ ] **Přepínače a Secret** — `MAREK_EVENTS_ENABLED` a `MAREK_DISPATCH_TOKEN`: koordinovat se skutečným nastavením Actions, bez aktivace vypnutého review. Vlastník: agrapp_app_demo + pr-reviewer.

- [ ] **Botí identita** — `marek-pr-reviewer[bot]` zůstává přesným ověřovaným loginem; nejprve změna skutečné App, potom filtry a testy. Vlastník: pr-reviewer, následně agrapp_app_demo.

## Podmínky návratu a dokončení

- Návrat: samostatný návrh technické migrace názvů, před příští změnou těchto identifikátorů.
- Nejprve vyhledat všechny producenty, konzumenty, uložený stav a skutečné vzdálené nastavení; nevypisovat hodnoty Secrets.
- Změny App, přístupů, Secrets, dat nebo zapnutí agentů vyžadují odpovídající konkrétní souhlas. Tento seznam jej neuděluje.
- Zachovat ID, ochranu proti vlastní smyčce, kompatibilitu uložených záznamů a omezení vypnutých pilotů; určit návratový postup.
- Ověřit cílené testy a odkazy, pak schválený omezený živý průchod bez duplicit. Přijetí potvrzuje uživatel.
- Každý nový push konkrétních commitů a každá aktualizace main vyžadují samostatné schválení.

## Soubory s dosud zachovanými technickými řetězci

Inventura pracovního stromu při přípravě této změny; nejde o seznam již provedených přejmenování.

- `.github/workflows/marek-events.yaml`
- `scripts/marek-event-bridge.cjs`
- `tests/marek-event-bridge.test.cjs`

Externí návaznosti: ověřit GitHub About/description tohoto repozitáře, názvy
App a otevřených PR, nastavení Variables/Secrets a lokální názvy checkoutů.
Texty minulých PR, názvy větví a původní záznamy v Git historii nejsou tímto
přepsané; aktuální rozcestníky mají používat kanonické názvy. Změny vzdálených
metadat nejprve předložit jako konkrétní návrh.
