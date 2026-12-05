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
