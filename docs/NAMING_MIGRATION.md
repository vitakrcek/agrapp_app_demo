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

## Podrobný postup a aktuální výskyty — 5. prosince 2026

Původ: uživatel požádal nejprve doplnit evidenci a postup ve všech pěti projektech, se zvláštní pozorností k Secrets a vzájemným závislostem. Větev přípravy: `codex/naming-migration-plan`. Stav dokumentace: **Čeká na potvrzení uživatele**; technická migrace není provedena ani aktivována.

Inventura vychází ze sledovaných souborů revize [`0608871`](https://github.com/vitakrcek/agrapp_app_demo/commit/0608871f6f47a29106968989e4871ad744ddf0fc). Následující odkazy míří na tuto pevnou revizi, nikoli na později změněný main. Původní seznam výše je historický; pro nové soubory a závislosti platí tato část. Ignorované .env, hodnoty Secrets, nastavení organizace/prostředí a počítače ostatních operátorů nebyly čteny. Odkaz `secrets.X` dokládá požadavek kódu, nikoli existenci nebo platnost vzdáleného Secret.

### Přesné názvy Secrets a Variables

Následující nové názvy jsou **návrh k samostatnému přijetí**, ne již podporovaná konfigurace (výjimka je výslovně uvedený `ORCHESTRATOR_READ_TOKEN`).

| Druh v Actions | Dosavadní název | Navržený cíl | Odkaz v kódu | Vzdálené nastavení |
| --- | --- | --- | --- | --- |
| Secret | `MAREK_DISPATCH_TOKEN` | PR_REVIEW_DISPATCH_TOKEN | [`.github/workflows/marek-events.yaml:36`](https://github.com/vitakrcek/agrapp_app_demo/blob/0608871f6f47a29106968989e4871ad744ddf0fc/.github/workflows/marek-events.yaml#L36) | Neověřeno |
| Variable | `MAREK_EVENTS_ENABLED` | PR_REVIEW_EVENTS_ENABLED | [`.github/workflows/marek-events.yaml:18`](https://github.com/vitakrcek/agrapp_app_demo/blob/0608871f6f47a29106968989e4871ad744ddf0fc/.github/workflows/marek-events.yaml#L18) | Neověřeno |

Při budoucí kontrole zaznamenat pouze název, scope (repo / environment / organizace), dostupnost pro konkrétní job, vlastníka a datum ověření. Hodnoty nezapisovat do dokumentace, komentářů, diffů, logů ani modelového kontextu. Zjištění prázdné/neplatné hodnoty není důvodem k rozšíření oprávnění.

### Ostatní klíče procesu a lokální konfigurace

To, že klíč používá zdrojový kód, neznamená, že je uložený jako GitHub Secret. Položky ze seznamu výše se zde neopakují.

| Dosavadní klíč | Navržený cíl | Zdroj / konzument |
| --- | --- | --- |
| — | Další klíč s původním prefixem nenalezen | — |

### Statické demo: adaptér, nikoli nová aplikace

1. **Soubory (demo):** navržené `scripts/review-event-bridge.cjs`, `.github/workflows/review-events.yaml`, `tests/review-event-bridge.test.cjs`; změnit i import testu a příkaz workflow.
2. **Nastavení (demo + pr-reviewer):** Secret a Variable uvedené níže patří této kopii adaptéru. Neodvozovat jejich existenci z toho, že stejné názvy fungují v AGRA. Zachovat aktuální stav zapnutí/vypnutí; přejmenování nesmí samo zapnout automatické review.
3. **App (pr-reviewer):** teprve po ověřené změně skutečné identity upravit ochranu před vlastní smyčkou a očekávání testů.

**Budoucí ověření:** Node testy adaptéru, syntaxe workflow, nezměněný cíl dispatch a potlačení botích událostí. Změna se netýká dat dema, stránek ani nasazení Pages.
**Návrat:** vrátit související cesty i nastavení jako celek; starý Secret ponechat do přijetí přechodu.

### Ověřená metadata GitHubu a návrh popisu

Při čtecí kontrole GitHub API 5. prosince 2026: název repozitáře `agrapp_app_demo`, výchozí větev `main`. Aktuální description: není vyplněný.

**Návrh description:** „Statické demonstrační rozhraní AGRA s ukázkovými daty; bez ukládání změn.“ Změna metadat nebyla provedena a čeká na konkrétní přijetí.

### Závislosti mezi repozitáři

| Vlastník změny | Konzumenti / co musí navazovat |
| --- | --- |
| Správce App reviewera + pr-reviewer | Přesný login/slug a ověření identity v adaptérech AGRA, dema, autora, koordinátoru i reviewera. Číselná ID nepovažovat za změněná jen kvůli názvu. |
| pr-reviewer | Generátor a šablony → již existující kopie bridge v AGRA, demu, autorovi a reviewerovi; změna generátoru se do nich sama nepřenese. |
| pr-author + pr-reviewer | Značky zapsané do komentářů/issues → čtení a deduplikace v dev-orchestrator i u vlastníků zápisu. |
| Správce nastavení každého repozitáře | Secret/Variable → konkrétní workflow → procesní klíč → konzument. Stejný název v několika repozitářích nedokládá společnou hodnotu ani shodná oprávnění. |

### Soubory pro následnou opravu a regresní ověření

Automaticky vyhledané výskyty `jirka|marek|ondra` ve sledovaných zdrojích, konfiguraci a testech (bez Markdown dokumentace, ignorovaných souborů a datových snapshotů). Výskyt není sám o sobě pokyn ke smazání: historické fixture mohou být nutné pro test kompatibility.

| Soubor na kontrolované revizi | Řádky s výskytem | Úloha |
| --- | --- | --- |
| [`.github/workflows/marek-events.yaml:18`](https://github.com/vitakrcek/agrapp_app_demo/blob/0608871f6f47a29106968989e4871ad744ddf0fc/.github/workflows/marek-events.yaml#L18) | 18, 19, 36, 37 | Zdroj / konfigurace |
| [`scripts/marek-event-bridge.cjs:6`](https://github.com/vitakrcek/agrapp_app_demo/blob/0608871f6f47a29106968989e4871ad744ddf0fc/scripts/marek-event-bridge.cjs#L6) | 6, 54 | Zdroj / konfigurace |
| [`tests/marek-event-bridge.test.cjs:3`](https://github.com/vitakrcek/agrapp_app_demo/blob/0608871f6f47a29106968989e4871ad744ddf0fc/tests/marek-event-bridge.test.cjs#L3) | 3, 26 | Regresní test / fixture |

### Dokumentace a návody k dočištění

Níže jsou i technické příkazy a historické záznamy, které se nemají slepě přepsat. U aktuálního čitelného textu použít funkční jméno; u příkazu nejdřív změnit jeho konzumenta; původní názvy v důkazu ponechat s vysvětlením. Tento dokument z inventury dokumentace záměrně vynecháváme, protože eviduje přesné staré klíče pro migraci.

| Dokument na kontrolované revizi | První výskyt / název souboru | Počet řádků s výskytem |
| --- | --- | --- |
| [`README.md:55`](https://github.com/vitakrcek/agrapp_app_demo/blob/0608871f6f47a29106968989e4871ad744ddf0fc/README.md#L55) | 55 | 3 |

### Pořadí práce a průběžné potvrzení

1. **Připravit jeden konkrétní balíček:** přesná mapa starý → nový název, dotčené repozitáře, odkazy na producenta a konzumenty, vlastník a co zůstává neověřené. Znovu fetch a zkontrolovat změny od revize výše. Rozlišit text, souborovou cestu, uložený stav, Secret, Variable a skutečnou App.
2. **Předložit závislé zásahy:** zvlášť potvrdit konkrétní změny Secrets/App/oprávnění a případné aktivace. U čisté lokální přípravy není potřeba zastavovat kvůli každému souboru. Stav přepínačů a časové limity se přejmenováním nemění.
3. **Připravit kompatibilitu a návrat:** nejprve čtečky starého i nového stavu, až potom nové zapisovatele. U přihlašovacích údajů nejprve bezpečně připravit nový název ze schváleného správce; starý ponechat do přijetí přechodu. GitHub Secret nelze získat zpět přečtením jeho hodnoty přes API. Nezapisovat `starý || nový` fallback, který skryje rozdílné credentials nebo chybnou konfiguraci.
4. **Ověřit po jednotlivých krocích:** cílené izolované testy, ověření generovaných souborů, stejné repo/App/installation ID, nezměněná oprávnění a deduplikace. U concurrency nejprve doběhnutí starých běhů. Nejasný vzdálený výsledek dohledat před opakováním. Průběžný komentář obsahuje změnu, důkaz, omezení a následující závislý krok.
5. **Publikovat jen schválené commity a větve:** každý push a aktualizace místního main mají vlastní konkrétní schválení. Jeden omezený živý průchod teprve v samostatně přijatém rozsahu; při chybě zastavit další přepínání a použít výše uvedený návrat.
6. **Uzavřít až po přijetí:** doložit CI/živý výsledek, zbývající staré názvy a jejich důvod. Starý Secret, alias či čtečku odstranit až po ověřeném přechodu všech konzumentů a schválení tohoto odstranění. Publikovanou Git historii ani staré diskuse nepřepisovat.

**Co tato dokumentační revize ověřuje:** výskyty a vazby v uvedené revizi kódu. **Co neověřuje:** aktuální obsah/dostupnost vzdálených Secrets, skutečné App nastavení, branch protection, aktivaci nebo živý průchod po přejmenování. Nové názvy v tabulkách zatím nebyly zavedeny.
