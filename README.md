# AGRA – proklikávací demo

Pouze statické HTML/CSS/JS a generovaná ukázková data. Formuláře změny neukládají.
Hlavní zdrojový repozitář ani jeho historie nejsou součástí této publikace.

V Settings → Pages vyberte GitHub Actions a ručně spusťte Publish AGRA static demo.
Backend je plánovaný samostatný další krok.

## Připravené review Markem

Eventový adaptér je výchozím stavem vypnutý. Aktivace vyžaduje přístup Markovy App,
MAREK_DISPATCH_TOKEN omezený na Actions write v controlleru a MAREK_EVENTS_ENABLED=true.
Automatické review se potom zvlášť řídí polem automatic_review v registru Marka;
pro tento projekt je připravené jako false. Adaptér nepublikuje Pages ani nemění demo.

### Kanonický cíl po přejmenování

Adaptér používá vitakrcek/pr-reviewer. Starý název repozitáře nelze používat pro API dispatch s redirect=error. Botí identita marek-pr-reviewer[bot] a ID dema 1475141364 se nemění. Oprava nemění zapnutí adaptéru, přístupy ani publikování Pages.

Regresní ověření bez síťových volání: node --test tests/marek-event-bridge.test.cjs. Test reprodukoval starou dispatch URL před opravou a ověřuje nový cíl, zachovanou identitu a odmítnutí forků. Živé směrování se touto zkouškou nespouští.
