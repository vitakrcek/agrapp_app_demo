# AGRA — proklikávací ukázka

Veřejná ukázka rozhraní aplikace AGRA pro evidenci sklizně, skladů a kontraktů.
Obsahuje hotové stránky HTML, styly, JavaScript a ukázková data.

Můžete si projít přehled zásob, vážní deník, sklady a hromady, půdní bloky,
kontrakty a detaily pohybů. **Formuláře změny neukládají.**

## Vztah k hlavní aplikaci

Funkční aplikace s databází je v samostatném soukromém repozitáři
[agrapp_app](https://github.com/vitakrcek/agrapp_app).
Zde je pouze statická kopie vybraných obrazovek. Není připojená k provozní
evidenci a neobsahuje její uživatelské účty ani kompletní zdrojový kód.

Změny hlavní aplikace se do ukázky samy nepřenášejí. Texty uvnitř starší
ukázky o budoucím připojení backendu se vztahují k této ukázce;
backend hlavní aplikace už existuje.

## Prohlížení na vlastním počítači

Nepotřebujete Django ani databázi. Stačí místní server pro statické soubory.
Máte-li Python 3, otevřete PowerShell ve složce tohoto repozitáře a spusťte:

```powershell
python -m http.server 8080 --bind 127.0.0.1 --directory site
```

Otevřete [ukázku](http://127.0.0.1:8080).
Příkaz pouze zpřístupní soubory ze složky `site`.
Port `8080` musí být volný. Server ukončíte stisknutím Ctrl+C.
Sestavení aplikace ani instalace balíčků nejsou potřeba.

## Zveřejnění přes GitHub Pages

V nastavení repozitáře zvolte **Settings → Pages → GitHub Actions**.
Ve službě Actions pak ručně spusťte workflow **Publish AGRA static demo**
z větve, kterou chcete zveřejnit.

Workflow [`pages.yml`](.github/workflows/pages.yml) nahraje obsah složky
`site`. Výsledná adresa je uvedená u nasazení `github-pages`.
Samotný push ani změna hlavní aplikace toto zveřejnění nespouštějí.

Před zveřejněním zkontrolujte, že všechny vložené údaje mohou být veřejné.
Při revizi 5. prosince 2026 byl doložen
[úspěšný běh Pages](https://github.com/vitakrcek/agrapp_app_demo/actions/runs/46102772708)
pro revizi `858f74d`; aktuální obsah větve může být novější než nasazená ukázka.

## Kontroly

Pro testy předávání PR událostí potřebujete Node.js. Ve složce repozitáře
spusťte:

```powershell
node --test tests/marek-event-bridge.test.cjs
```

Tyto testy simulují GitHub API. Ověřují správný cíl a filtrování událostí;
nepublikují stránky ani neposílají skutečné požadavky na GitHub.

Po úpravě stránek zkontrolujte také odkazy, zobrazení na menší obrazovce
a to, že odeslání formuláře stále končí upozorněním bez uložení dat.
Toto chování zajišťuje
[`static-demo.js`](site/static/inventory/static-demo.js).
Testy adaptéru nenahrazují kontrolu samotné ukázky.

## Posuzování změn a zbývající přejmenování

[`marek-events.yaml`](.github/workflows/marek-events.yaml) umí předávat
události PR do [pr-reviewer](https://github.com/vitakrcek/pr-reviewer).
Jeho použití vyžaduje příslušný přístup GitHub App, Secret
`MAREK_DISPATCH_TOKEN` a přepínač `MAREK_EVENTS_ENABLED=true`.
K 5. prosinci 2026 má profil `agra-demo` v registru reviewera nastavené
`automatic_review=false`. Samotná přítomnost adaptéru automatické posuzování
nezapíná a nesouvisí s publikováním Pages.

Současné technické názvy souborů, přepínačů a botího účtu zatím zůstávají.
[Seznam zbývajících přejmenování, jejich vlastníků a závislostí](docs/NAMING_MIGRATION.md).
