# AGRA — proklikávací demo

Veřejná statická ukázka české aplikace AGRA pro evidenci sklizně, skladů
a kontraktů. Slouží k prohlídce rozhraní a ukázkových postupů bez instalace
Django nebo databáze.

## Co demo obsahuje

Adresář `site/` obsahuje hotové HTML, CSS, JavaScript a ukázková data:
přehled zásob, vážní deník, sklady a hromady, půdní bloky, kontrakty a detaily
pohybů. Formuláře lze prohlížet, ale **změny se neukládají**.
Nejde o připojení ke skutečné evidenci, autentizaci ani serverovou autorizaci.

Zdrojová aplikace s funkčním backendem již existuje v samostatném soukromém
[agrapp_app](https://github.com/vitakrcek/agrapp_app). Tento repozitář obsahuje
jen veřejný statický snímek; úplný zdrojový kód, Git historie ani provozní
databáze aplikace nejsou součástí publikace. Obsah snímku se s aplikací
automaticky nesynchronizuje. Text o budoucím backendu uvnitř snímku popisuje
hranici ukázky, nikoli neexistenci backendu zdrojové aplikace.

## Místní prohlídka

Stačí statický HTTP server nad adresářem `site/`. Například s Pythonem 3:

```powershell
python -m http.server 8080 --bind 127.0.0.1 --directory site
```

Otevřete [místní ukázku](http://127.0.0.1:8080).
Python zde slouží pouze jako souborový server; nic neinstaluje ani negeneruje.
Žádný build nebo `npm install` není potřeba.

## Publikování na GitHub Pages

V Settings → Pages zvolte GitHub Actions. Po schválení publikace spusťte ručně
workflow **Publish AGRA static demo** z vybrané revize. Workflow
[`pages.yml`](.github/workflows/pages.yml) nahraje obsah `site/`;
push ani změna zdrojové AGRA jej automaticky nespouštějí.
Odkaz na nasazenou verzi je ve výsledku deploy jobu/environmentu `github-pages`.

Před zveřejněním ověřte, že změna obsahuje jen data určená pro veřejnou ukázku.
Poslední zde ověřený úspěšný [Pages běh](https://github.com/vitakrcek/agrapp_app_demo/actions/runs/46102772708)
publikoval revizi `858f74d`; nedokládá nasazení každého pozdějšího commitu.

## Ověření a omezení

Repozitář má izolované Node testy eventového adaptéru; nemá testy backendu aplikace. Při změně snímku zkontrolujte
místní odkazy a soubory, hlavní průchod stránkami, zobrazení na malé obrazovce
a blokování odeslání formulářů pomocí
[`static-demo.js`](site/static/inventory/static-demo.js).
Statický snímek neověřuje integritu skladových výpočtů ani oprávnění backendu.

## Napojení na review

[`marek-events.yaml`](.github/workflows/marek-events.yaml) obsahuje adaptér
událostí pro samostatný [PR Reviewer](https://github.com/vitakrcek/pr-reviewer).
Jeho běh vyžaduje `MAREK_EVENTS_ENABLED=true`, schválený přístup App
a `MAREK_DISPATCH_TOKEN` pro Actions write v controlleru.
Profil `agra-demo` má při revizi 5. prosince 2026 v reviewerově registru
`automatic_review=false`; existence adaptéru není důkaz jeho aktivace.
Adaptér nepublikuje Pages a nezapíná ukládání dat.

### Kanonický cíl po přejmenování

Adaptér používá vitakrcek/pr-reviewer. Starý název repozitáře nelze používat pro API dispatch s redirect=error. Botí identita marek-pr-reviewer[bot] a ID dema 1475141364 se nemění. Oprava nemění zapnutí adaptéru, přístupy ani publikování Pages.

Regresní ověření bez síťových volání: node --test tests/marek-event-bridge.test.cjs. Test reprodukoval starou dispatch URL před opravou a ověřuje nový cíl, zachovanou identitu a odmítnutí forků. Živé směrování se touto zkouškou nespouští.

## Zbývající technické názvosloví

Funkční technické identifikátory se v této změně nemigrují.
[Konkrétní zbývající místa, vlastníci a podmínky migrace](docs/NAMING_MIGRATION.md).
