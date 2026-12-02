// === changelog.js ===
// Music Vault changelog — add new entries at the TOP of VERSIONS array

(function () {
  'use strict';

  const VERSIONS = [
    {
      version: 'v2.20',
      date: '1. desember 2026',
      label: 'Klar for release, hjelp og en roligere app',
      color: '#d68155',
      changes: [
        'Hver låt har sin egen sølv-CD — nye låter ruller inn i Beats med «Skriv tekst» i to døgn',
        'Pipeline: masterbåndet viser albumets fremdrift, og «Klar for release» lister låtene som ikke er 100 % ferdige',
        'Pipeline har Oversikt og Board; fremdrift endres med −/+ eller ved å skrive inn tallet',
        'Lyric Lab: dekket er avspilleren (spilleren nederst er en smal stripe), valnøtt i lyst tema',
        '«Kom i gang»: kort veiledning i fem steg, og «?» som forklarer steg, fremdrift og release',
        'Angre på det meste; det som ikke kan angres får en tydelig bekreftelse, og feilmeldinger sier hva du kan gjøre',
        'Én stegvelger overalt, og steg og fremdrift vises i albumradene',
        '«Låter» overalt, tekst vises som seksjoner (2/5), og favoritt er et hjerte',
        'Adressen husker album, Pipeline-visning og låten i Lyric Lab',
        'Samme sidetopp på alle sider, større knapper i Lyric Lab, og «Slett album» bare fra arkivet',
      ]
    },
    {
      version: 'v2.19',
      date: '25. november 2026',
      label: 'Lyric Lab som miksepult og en ryddigere app',
      color: '#d68155',
      changes: [
        'Lyric Lab: avspilleren er et mørkt dekk med VU-meter og knapper for BPM og toneart',
        'Lyric Lab: verktøyene er delt i «Skriv» og «Spill inn», med navngitte farger og «Sett toneart» rett fra akkordene',
        'Én stegmodell overalt (Idé → Ferdig); «Neste steg» følger steget og viser hva som mangler',
        'Pipeline-boardet er den eneste kanban-visningen — «Board» i albumet åpner den, med avspilling på kortene',
        'Pipeline-oversikten er én sporliste der hver låt åpnes for å endre fremdrift',
        'Tryggere sletting: «Flytt til arkivet» med Angre — permanent sletting bare fra arkivet',
        '«Last opp låt» overalt, med «Skriv tekst» rett etter opplasting',
        'Hjem: kommentarer, riktige varsler og fargede ruter for prosjekter uten cover',
        'Navnet ditt hentes fra profilen, og artistsiden krediterer artistnavnet',
        'Engelsk uten norske lekkasjer, bedre kontrast og Lyric Lab i bunnmenyen på mobil',
      ]
    },
    {
      version: 'v2.18',
      date: '21. november 2026',
      label: 'Vinyl og covervisning',
      color: '#d68155',
      changes: [
        'Albumsiden: vinylen er nå litt mindre enn coveret, så den ikke stikker ut over og under',
        'Stort albumcover: lukkingen er myk — cover og plate flyr tilbake sammen mens bakgrunnen tones ut',
      ]
    },
    {
      version: 'v2.17',
      date: '21. november 2026',
      label: 'Coverbildet helt opp også i Safari',
      color: '#d68155',
      changes: [
        'Safari på iPhone: toppen bak klokka viser nå en uskarp, mørk versjon av coveret i stedet for en mørk stripe',
      ]
    },
    {
      version: 'v2.16',
      date: '21. november 2026',
      label: 'Coverbildet helt opp',
      color: '#d68155',
      changes: [
        'iPhone-appen (lagt til på hjemskjermen): bildet i «Spilles nå» går helt opp bak klokka og batteriet',
        'Resten av appen holder seg pent under statuslinjen',
      ]
    },
    {
      version: 'v2.15',
      date: '21. november 2026',
      label: 'Ingen brun stripe øverst',
      color: '#d68155',
      changes: [
        '«Spilles nå» på mobil: toppen av telefonen (statuslinjen) får en mørk tone av coverets farge i stedet for brunt, og bildet går helt opp',
        'Minimalistisk skriving: ingen oransje ramme eller boks rundt teksten du skriver i',
      ]
    },
    {
      version: 'v2.14',
      date: '21. november 2026',
      label: 'Spilles nå på mobil — rettinger',
      color: '#d68155',
      changes: [
        'Teksten ruller nå for seg selv — siden bak står helt stille mens «Spilles nå» er åpen',
        'De tre prikkene øverst åpner menyen for låten',
        'Mørk, uskarp bakgrunn i coverets egne farger, så teksten er lett å lese også over lyse cover',
        'Trykk på coveret til en låt i et album eller en mixtape spiller den — tekstvisningen åpnes fra spilleren nederst',
      ]
    },
    {
      version: 'v2.13',
      date: '21. november 2026',
      label: 'Spilles nå',
      color: '#d68155',
      changes: [
        'PC: klikk coveret eller tittelen i spilleren for «Spilles nå» på høyre side — stort cover, tekst, favoritt og neste i køen',
        'Mobil: trykk på spilleren for fullskjerm med coveret i bakgrunnen og teksten over — du kan lese og skrive direkte',
        'Mobil: trykk på coveret til en låt i et album eller en mixtape for å åpne samme visning (erstatter skriveboksen under låten)',
        'Mobil: dra i tidslinjen for å spole, og bruk tilfeldig rekkefølge og gjenta',
      ]
    },
    {
      version: 'v2.12',
      date: '19. november 2026',
      label: 'Explore, artistside, engelsk og lys modus',
      color: '#d68155',
      changes: [
        'Explore nederst på Hjem: nye offentlige låter og artister i to kolonner, med «Se mer»',
        'Profiler åpnes inne i appen og fyller hele siden — «← Hjem» tar deg tilbake',
        '«Gjør offentlig på Explore» i menyen på en låt, i Lyric Lab og i delingsdialogen',
        'Artistside: egen fane med visuell redigering og forhåndsvisning — banner, profilbilde, bio, bilder, tekst, lenker og kontakt',
        'Artistside: seksjoner kan flyttes, skjules og slettes, siden får egen aksentfarge, og låtene er et utvalg av dine offentlige låter',
        'Statistikk på delingslenker: hvor mange som har åpnet, spilt av og hvor langt de hørte i snitt',
        'Integrasjoner: finn toneart og BPM for alle eldre låter som mangler det, i ett klikk',
        'Språk: hele appen og de offentlige sidene kan vises på engelsk (Innstillinger › Språk) — dine egne tekster røres ikke',
        'Ny innloggingsskjerm i samme stil som resten av appen — vinylen spinner fortsatt i bakgrunnen',
        'Lys modus (kremhvit) og seks aksentfarger for PRO — fanikonet følger fargen',
        'Tema, aksent og språk lagres på kontoen og følger deg til andre enheter',
        'Klikk et albumcover for å se det stort i HD med vinyl-tilt',
        'Bare én lyd om gangen: biblioteket, profiler og Explore stopper hverandre, og musikken stopper når du logger ut',
        'Tryggere synk: bare endringer lastes opp, så en gammel fane ikke kan overskrive nyere data',
        'Raskere app: cover flyttet til skylagring (tilstanden gikk fra 5 MB til under 200 kB) og nye versjoner lastes alltid',
      ]
    },
    {
      version: 'v2.11',
      date: '18. november 2026',
      label: 'Nye versjoner vises med en gang',
      color: '#d68155',
      changes: [
        'Rettet: etter en oppdatering kunne appen vise den forrige versjonen i opptil 10 minutter',
      ]
    },
    {
      version: 'v2.10',
      date: '18. november 2026',
      label: 'Flytting av låter tilbake — nå også på mobil',
      color: '#d68155',
      changes: [
        'Album og mixtapes: tilbake til den opprinnelige dra-og-slipp-flyttingen med de gamle animasjonene',
        'På mobil: hold på coveret et øyeblikk, så løftes låten og følger fingeren — den oransje linjen viser hvor den havner',
        'Skjermen ruller automatisk når du drar mot toppen eller bunnen',
        'Versjonsnumrene i endringsloggen er ryddet: alt før redesignen er 1.x, redesignen og senere er 2.x',
      ]
    },
    {
      version: 'v2.9',
      date: '18. november 2026',
      label: 'Akkorder, metronom og dra-og-slipp',
      color: '#d68155',
      changes: [
        'Lyric Lab: akkordene i låtens toneart og vanlige progresjoner — klikk for å høre, «+» setter akkorden inn i teksten',
        'Lyric Lab: metronom i låtens BPM, og opptelling på én takt før en take',
        'Album og mixtapes: dra coverbildet for å endre rekkefølgen — virker nå også på mobil (hold et øyeblikk)',
        'Bygget med Tonal, Tone.js og SortableJS (open source, MIT)',
      ]
    },
    {
      version: 'v2.8',
      date: '18. november 2026',
      label: 'Automatisk toneart, BPM og cover',
      color: '#d68155',
      changes: [
        'Nye opplastinger får cover og toneart fra filen hvis de ligger der',
        'Mangler filen toneart eller BPM, finner appen et anslag ved å analysere lyden',
        'Høyreklikk › Mer › «Finn toneart og BPM» analyserer en eldre låt',
        'Toneart og BPM du har satt selv, blir aldri overskrevet',
        'Bølgeformen i Lyric Lab vises med en gang etter første gang en låt er åpnet',
      ]
    },
    {
      version: 'v2.7',
      date: '18. november 2026',
      label: 'Søk, jevn lydstyrke og avspilling uten nett',
      color: '#d68155',
      changes: [
        'Nytt søk (Ctrl+K, F eller «Søk» i menyen) som tåler skrivefeil — finner låter, album, mixtapes og sider',
        'Beats-søket finner også låter når du staver litt feil',
        'Jevn lydstyrke: høye låter dempes automatisk så du slipper å skru volumet mellom spor (av/på: knappen i spilleren eller N)',
        'Lagre offline: høyreklikk på en låt, et album eller en mixtape. Appen åpner også uten nett',
        'Tryggere lagring: to lagringer kan ikke lenger kjøre samtidig og slette nye låter',
      ]
    },
    {
      version: 'v2.6',
      date: '18. november 2026',
      label: 'Hurtigtaster og cover-farger i spilleren',
      color: '#d68155',
      changes: [
        'Hurtigtaster for spilleren: mellomrom, J/K, piltaster, 0–9, M, L, Q og H — trykk ? for oversikten',
        'Spilleren får fargen fra coverbildet til låten som spilles',
        '«Bytt bruker»-knappen ligger nå i sidemenyen og dekker ikke lenger innhold',
        'Ideene er lånt fra open source-spilleren Koel (MIT-lisens)',
      ]
    },
    {
      version: 'v2.5',
      date: '16. november 2026',
      label: 'Bytt bruker (for admin)',
      color: '#d68155',
      changes: [
        'Admin kan se appen nøyaktig slik en annen bruker ser den — knappen «Bytt bruker» nederst til venstre',
        'Mens du ser som en annen bruker er alt skrivebeskyttet, og en oransje ramme viser at du ikke er deg selv',
        'Panelet nederst lar deg bytte videre eller gå «Tilbake til» din egen konto med ett klikk',
        'Hvert bytte logges i databasen',
      ]
    },
    {
      version: 'v2.4',
      date: '16. november 2026',
      label: 'Stabil innlogging og egne adresser per side',
      color: '#d68155',
      changes: [
        'Rettet: appen kunne bli stående på «Logger inn…» eller vise tom profil når en annen fane hang',
        'Henting av låter og album har tidsfrist og prøver på nytt i stedet for å stå fast',
        '«Prøv igjen» og «Logg ut» dukker opp hvis innloggingen tar mer enn noen sekunder',
        'Hver side har sin egen adresse (#beats, #album, #lyric-lab …), så tilbakeknappen virker',
      ]
    },
    {
      version: 'v2.3',
      date: '16. november 2026',
      label: 'Skriveverktøy i Docs og Lyric Lab',
      color: '#d68155',
      changes: [
        'Docs: skriv «# », «## », «- », «1. » eller «[] » for overskrift, lister og sjekkliste',
        'Docs: hurtigtaster for overskrifter og lister, og Ctrl+/ viser alle hurtigtaster',
        'Docs: oversikt over overskriftene ved siden av dokumentet, og ordtelling med lesetid',
        'Lyric Lab: vis stavelser per linje, stavekontroll av/på og fokusmodus (Ctrl+Shift+F)',
        'Lyric Lab: Alt+↑/↓ flytter linjer, Ctrl+Enter lager ny seksjon, Ctrl+Alt+↑/↓ bytter seksjon',
      ]
    },
    {
      version: 'v2.2',
      date: '16. november 2026',
      label: 'Høyreklikk og kortere menyer',
      color: '#d68155',
      changes: [
        'Høyreklikk på sanger, album, mixtapes og prosjektkort for å få opp valgene',
        'Kortere meny: mixtaper, album, deling og sjeldne valg ligger bak «›» med «‹ Tilbake»',
        'Samme meny fra ⋯-knappen og høyreklikk, med tastaturstyring (piler, Enter, Escape)',
        'Rettet: «Legg til favoritt» og «Del med bruker» i Beats-menyen virket ikke',
      ]
    },
    {
      version: 'v2.1',
      date: '16. november 2026',
      label: 'Kø og mediekontroller',
      color: '#d68155',
      changes: [
        'Nytt kø-panel: se hva som spilles nå og neste, endre rekkefølge (dra eller ▲▼), fjern sanger og tøm køen',
        '«Spill neste» og «Legg i kø» i ⋯-menyen på sanger i Beats, album og mixtapes',
        'Kontroller på låseskjerm, medietaster og Bluetooth-hodetelefoner med tittel og cover',
        '«Nylig spilt» registreres igjen',
      ]
    },
    {
      version: 'v2.0',
      date: '16. november 2026',
      label: 'Studio × Platebutikken: ny design i hele appen',
      color: '#d68155',
      changes: [
        'Ny designretning: varme mørke flater, kobber for handlinger, DM Serif Text og DM Sans',
        'Fast venstremeny på desktop med to grupper; «Meny»-skuff på mobil med alle sider',
        'Innholdet bruker hele skjermbredden, og spilleren går over hele bredden nederst',
        'Felles knapper, felt, merker, dialoger og menyer på alle sider',
        'Hjem: «Fortsett der du slapp» som stort panel med cover og rund spill-knapp',
        'Lyric Lab: nytt oppsett med låthode, bølgeform i full bredde, Notater og Takes til høyre, toneart-velger og fargemarkering over teksten',
        'Tekstskriving som ett dokument med seksjonsoverskrifter i Lyric Lab, album og mixtapes',
        'Åpnet sang i album/mixtape: kompakt toppdel, teksten først, verktøy og RAW-vokaler i sidekolonne',
        'Docs, Arkivert og Label er redesignet med færre rammer og ryddigere verktøylinjer',
        'Rettet: tekst i Lyric Lab ble ikke lagret (feil i lagringsfunksjonen)',
      ]
    },
    {
      version: 'v1.22',
      date: '15. november 2026',
      label: 'Egne ikoner i stedet for emojier',
      color: '#d68155',
      changes: [
        'Alle emojier er byttet ut med et eget sett strek-ikoner som følger tekstfargen — i faner, knapper, menyer og tomme visninger',
        'Fanene i headeren har dempede ikoner som lyser opp på aktiv fane',
        'Varsler, bekreftelser og verktøytips er ren tekst uten emojier',
        'De offentlige delingssidene (sang og mixtape) bruker de samme ikonene',
      ]
    },
    {
      version: 'v1.21',
      date: '15. november 2026',
      label: 'Stor opprydding: design, deling, avspilling og sikkerhet',
      color: '#d68155',
      changes: [
        // Design og lesbarhet
        'Én flat, svart bakgrunn på alle sider — paneler, fargeskyer og korntekstur fjernet',
        'Felles knapper overalt: samme høyde, radius og vekt; oransje kun for hovedhandlingen',
        'Felles ikonknapper i sporlister i samme rekkefølge: spill · ☆/★ favoritt · ⋯ flere valg',
        'Spillknappen i Beats vises alltid (var skjult til man holdt musen over)',
        'Sjeldne radhandlinger (del, gi nytt navn, fjern) samlet i en ⋯-meny med «Åpne i Lyric Lab»',
        'Arkiver og Slett flyttet til en «⋯ Prosjekt»-meny på album og mixtape',
        'Felles stil på søk, sortering og nedtrekksfelt; søk og sortering på én linje i Beats',
        'Dropsonen er diskret i hvile og lyser oransje først når en fil dras inn',
        'Lister uten ytterrammer — hårstrek mellom rader, tydelig markering av spor som spilles',
        '«Nytt album»- og «Ny mixtape»-kortet vises bare når siden er tom',
        'Sidetitler er ekte overskrifter; metadata-etiketter i små versaler',
        'Kontrast løftet til WCAG AA: faner, metadata og hjelpetekst er lettere å lese',
        'Statusfarger samkjørt: grå = ikke startet, oransje = i arbeid, grønn = ferdig, rødt kun for feil',
        'Docs: rolig markering av valgt dokument og verktøylinje som viser aktiv formatering',
        'Lyric Lab: seksjonstitler ser ut som titler, ikke felt inni felt',
        'Pipeline: forklaring av hva prosentene måler, kompakt statusvelger, «Dagens fokus» uten ekstra rammer',
        'Kortvisning i album/mixtape: bare cover, tittel, spill, favoritt og fremdrift',
        'Header: bare initialer (navn i tooltip); kompakt admin-merke på mobil så varselklokka får plass',
        // Mobil
        'Ny bunnmeny: Hjem, Beats, Mixtapes, Album — «Fortsett der du slapp» øverst på Hjem',
        'Spotify-inspirert minispiller: én lav rad, bakgrunnsfarge fra coveret og tynn fremdriftsstrek',
        '«+»-knappen følger spillerens faktiske høyde og overlapper ikke lenger',
        'Mixtapes passer skjermen, ikonknapper er ikke lenger strukket til høye ovaler',
        // Avspilling og Lyric Lab
        'Lyric Lab deler spilleren: musikken fortsetter uavbrutt når du åpner låten, pause og posisjon er felles',
        'BPM hentes fra selve lydfilen (MP3, WAV, FLAC, M4A) eller fra filnavnet, og kan rettes for hånd',
        'Søk i Beats viser «N av M» treff og finner tempo («140» / «140 bpm»)',
        '«Mangler tekst» skiller mellom tom seksjon («Tom – gå til») og manglende seksjon',
        // Deling
        'Ny offentlig mixtapeside med fast minispiller, likes og tastaturstyring',
        'Delingsdialogen viser hva mottakeren faktisk får («16 av 17 spor deles») og kan oppdatere sporlisten',
        '«Del med bruker»: «Fjern tilgang», låtene i delte album/mixtapes følger med, og mottakeren får varsel',
        'Varsler virker igjen: teller, panel, «Merk alle som lest» og slett',
        // Sikkerhet og stabilitet
        'Mixtape-delinger og likes er låst: bare eier kan endre, mottakere leser via sikre funksjoner',
        'Sterke tilfeldige tokens på nye delingslenker',
        'app.js krasjer ikke lenger ved oppstart (død kode fjernet eller flyttet)',
        'Tilgjengelighet: navn på alle ikonknapper, synlig tastaturfokus, tastaturstyring på sporrader',
      ],
    },
    {
      version: 'v1.20',
      date: '21. juni 2026',
      label: 'Docs, offentlig deling og avspillingsfikser',
      color: '#a6be8b',
      changes: [
        'Ny Docs-fane: frittstående skrive-/notatfunksjon (Apple Notes-stil) uavhengig av beats',
        'Docs: sidebar med alle notater sortert etter sist endret + editor til høyre',
        'Docs: opprett, gi nytt navn, slett og rik-tekst (fet, kursiv, overskrifter, punkt- og nummerliste)',
        'Docs: autolagring mens du skriver, med «Lagrer…/Lagret»-status',
        'Docs er privat per bruker og tilgjengelig for alle pakker',
        'Offentlig deling av enkeltsang/beat: «Del»-knapp lager en ekstern lenke alle kan åpne uten innlogging',
        'Delt side viser kun det ene sporet — ingen tilgang til resten av albumet, mixtapen eller admin',
        'Delt side har egen temasatt spiller (play, søk, volum) + nedlastingsknapp',
        'Delingslenker kan deaktiveres/slettes, og admin kan se og styre alle aktive lenker',
        'Avspilling: sangen som spilles nå får en tydelig glød i album/mixtape og beats-listen',
        'Avspilling: dra hele sangraden for å endre rekkefølge (ikke bare coveret)',
        'Avspilling: trykk play på en sang → resten av albumet/mixtapen spilles automatisk videre',
        'Ryddigere fanerad: Arkivert, Label, Admin og Integrasjoner samlet i en «Mer»-meny',
        'Docs flyttet frem mellom Beats og Mixtapes',
      ],
    },
    {
      version: 'v1.19',
      date: '14. juni 2026',
      label: 'Hjem-dashboard og topbar-redesign',
      color: '#d68155',
      changes: [
        'Ny Hjem-fane som standard startside — alltid første tab i rekken',
        'Topbar redesignet: logo til venstre, tabs i midten, brukerkontroller integrert til høyre',
        'Admin-badge, brukernavn, avatar-sirkel, varslingsknapp og innstillinger i én sammenhengende header',
        'Varslingsbjelle plassert direkte i header-sloten — ingen race condition',
        'Tannhjul-dropdown redesignet med brukerinfo, pakkevisning og Logg ut/Forlat label',
        'Hjem-dashboard: hilsen med tidspunkt, stat-pills (beats · albumer · mixtapes · uten lyd · snitt ferdig)',
        'Siste prosjekter: 4 kort i 16:9 med fremdriftsbar (grønn/oransje/rød) — smart sortering',
        'Smart prosjektsortering: første kort alltid nyest redigerte album, resten scoret etter aktivitet + uferdighet',
        'Fortsett der du slapp: stor amber-kortlayout med siste spilte sang og direkteknapper',
        'Nylig lastet opp: 4 kompakte kort med thumbnail, varighet, Spill og Lab-knapper',
        'Aktivitetsstripe: søyle-grid for siste 7 dager med streak-teller',
        'Smarte varsler: albumer ikke oppdatert på 14+ dager, sanger ferdig men ikke i album, mangler lyd',
        'Fremdrift: progress bars per album med fargekoding',
        'Kommentarfeed på Hjem: viser pitch-kommentarer og label-kommentarer samlet',
        'Hurtigknapper: Ny sang (utløser filvelger), Nytt album, Ny mixtape, Lyric Lab',
        'Vinyl fjernet fra hero — redesignes i en fremtidig versjon',
        'Eksporter backup og Importer backup-knapper fjernet fra toppen',
        'Status-panelet med tall fjernet — erstattet av stat-pills',
      ],
    },
    {
      version: 'v1.18',
      date: '14. juni 2026',
      label: 'Album- og mixtape-forbedringer',
      color: '#bfb2a6',
      changes: [
        'Album-detaljside fullstendig redesignet — samme layout og ramme som mixtape-siden',
        'Album-header: lite coverbilde til venstre, kicker + tittel + antall beats + nå-spilles i midten, knapper til høyre',
        'Vinyl-animasjon på album: en plate stikker ut til venstre av coveret og spinner sakte når albumet spilles av',
        'Vinyl glir smidig inn og ut med cubic-bezier-overgang (5 sek per runde)',
        'Avspillingsknapp, Del med bruker, Bytt bilde (admin) og Pitch (admin) på begge album og mixtape',
        'Sangkort-rad: play-knapp alltid synlig, rename og ✕ fjern vises ved hover',
        'Inline sangnavn-redigering: klikk → tekstfelt direkte i raden',
        '"Mangler tekst"-statusdott fjernet — bare "mangler lyd" beholdt',
        'Kommentarfeed nederst på album- og mixtapesider: pitch-kommentarer og label-kommentarer',
        'Slette-knapp (✕) på kommentarer — kun synlig for admin eller eier',
        'Del med bruker-modal: standalone implementasjon i db.js uten avhengighet av app.js',
        'Pitch på mixtape: fallback-dialog med lenke og kopierknapp hvis mixtapeShareMode ikke er klar',
        'mvShare og mvPitch leser data-attributter (data-share, data-pitch) — ingen esc()-problemer i onclick',
        'lock.js: auto-login setter _mvCurrentUserId fra sessionStorage synkront',
        'openShareModal: henter UID fra Supabase-session direkte — fungerer etter page reload',
        'Supabase auto-push: 20-sekunders heartbeat, push ved tab-skjul, beforeunload og online',
      ],
    },
    {
      version: 'v1.17',
      date: '25. mai 2026',
      label: 'Label-dashboard',
      color: '#d68155',
      changes: [
        'Label-dashboard: sidebar + detaljvisning (Versjon C) for label-pakke-brukere',
        'Label kan invitere artister via brukernavn — artist får varsel med Aksepter/Avslå',
        'Ved aksept: alle artistens beats, albumer og mixtapes deles automatisk med labelen',
        'Label ser artistens albumer med status-badge, progress-bar og mixtapes',
        'Artist kan forlate label via -menyen — label beholder visningstilgang i 14 dager',
        'Label får -varsel når artist forlater',
        'Forlatte artister vises i sidebar med nedtelling: "12d tilgang igjen"',
        'Tannhjul-meny i topbar — samler Logg ut og Forlat label på ett sted',
        'Varsel-bjelle flyttet inn i topbar ved siden av tannhjulet',
        'Duplikat Admin-label fjernet fra topbar',
        'Label-tab vises som første tab for label-brukere ved innlogging',
      ],
    },
    {
      version: 'v1.16',
      date: '24. mai 2026',
      label: 'Onboarding og multi-tenant',
      color: '#a6be8b',
      changes: [
        'Selvbetjent registrering direkte fra lock screen — "Opprett ny konto"',
        '3 pakker å velge mellom: Artist, PRO og Label',
        'Artist: Beats, Mixtapes, Albumer, Lyric Lab',
        'PRO: Alt i Artist + Pipeline, AI og Stats',
        'Label: Alt i PRO + label-dashboard (krever invitasjonskode)',
        'Invitasjonskoder for label-pakken — genereres i Supabase og sendes manuelt',
        'Profil opprettes automatisk i profiles-tabellen ved registrering',
        'Innlogging støtter nå brukernavn for alle brukere via profiles-oppslag',
        'Multi-tenant: owner_id på alle beats/albumer/mixtapes, RLS per bruker',
        'content_access-tabell: del innhold med editor eller viewer rolle',
        'Del med bruker-modal på beats, albumer og mixtapes',
        'Beats deles automatisk når album/mixtape deles',
        'Auto-revoke: beat-tilgang trekkes når beat fjernes fra delt samling',
        'Supabase-triggere: ny beat/album/mixtape → automatisk delt med editor-tilgang',
        'Varsel-bjelle med ulest-teller og slett-knapp per varsel',
        'Varsler for ny deling, ny beat/album/mixtape og label-invitasjoner',
        'Viewer-brukere kan ikke redigere tekst, slette, arkivere eller pitch',
        'Del med bruker-knapp skjules for ikke-eiere',
        'lock.js henter e-post fra profiles for brukernavn-innlogging',
        'Bruker-spesifikk localStorage-nøkkel per bruker-ID',
      ],
    },
    {
      version: 'v1.15',
      date: '22. mai 2026',
      label: 'Multi-tenant og deling',
      color: '#a6be8b',
      changes: [
        'Multi-tenant arkitektur: hver bruker ser kun sitt eget innhold via owner_id og Supabase RLS',
        'Bruker-spesifikk localStorage-nøkkel (musicVault.v4.{userId}) — ingen datalekkasje mellom brukere',
        'Innhold delt via content_access-tabell: editor og viewer roller per objekt',
        'pullFromSupabase henter eget + delt innhold i én operasjon',
        'Marcus og erik har automatisk redaktørtilgang på hverandres innhold',
        'Del med bruker-modal: søk opp brukernavn, velg rolle, send varsel',
        'Varsel-bjelle med ulest-teller — varsler ved ny deling',
        'Del-knapp på beats (⋯-meny), album og mixtapes',
        'Tilgang kan trekkes tilbake direkte fra del-modalen',
        'Nye brukere starter med tom profil — arver ikke andres data',
      ],
    },
    {
      version: 'v1.14',
      date: '22. mai 2026',
      label: 'Pakke-system og brukerroller',
      color: '#f0a579',
      changes: [
        'packages.js: definerer hvilke tabs og funksjoner hver pakke har tilgang til',
        'Pakker: admin / artist / producer / lyricist / label / viewer',
        'Artist: Beats, Mixtapes, Albumer, Lyric Lab',
        'Produsent: Beats, Mixtapes, Albumer, Pipeline',
        'Tekstforfatter: Beats, Lyric Lab',
        'Label: Beats, Mixtapes, Albumer, Pipeline',
        'Pakke leses fra profiles.package-kolonne i Supabase ved innlogging',
        'Tab-synlighet oppdateres automatisk basert på pakke',
        'Testbrukere: artist/producer/lyricist/label/viewer (passord: 123)',
        'hasFeature() og hasTab() for feature-flag-sjekk overalt i koden',
        'applyPackage() kjøres ved innlogging og oppdaterer UI umiddelbart',
      ],
    },
    {
      version: 'v1.13',
      date: '21. mai 2026',
      label: 'Mixtape pitch, liker og forbedringer',
      color: '#d68155',
      changes: [
        'Mixtape pitch-side via Cloudflare Worker — fungerer på alle enheter (ikke bare blob-URL)',
        'Pitch-URL er unik per deling — ny token ved ny deling, gammel token deaktiveres',
        'Del-side: volum-slider starter på 30%, minimalistisk design',
        'Liker-system på mixtape-delingsside: ♡-knapp per sang, teller vises (f.eks. 7♡)',
        'Likes lagres i Supabase mixtape_likes med session-ID for å hindre doble likes',
        'Deaktiver deling: pitch-URL slutter å fungere umiddelbart',
        'Ny URL genereres automatisk neste gang man deler',
        'Album pitch gjenopprettet: vinyl, crossfade, shiny tekst, kommentarer',
        'Pitch-knapp på mixtapes omdøpt fra "Del" til "Pitch"',
        'Sortering i mixtapes: lagt til "Mest tekst" og "Lengst varighet"',
        '"Del med bruker"-knapp på mixtapes og albumer',
        'Worker: GET /share/:id, PUT /share/:id, DELETE /share/:id endepunkter',
        'Worker: GET /list endepunkt for å liste R2-nøkler (brukt til beat-gjenoppretting)',
      ],
    },
    {
      version: 'v1.12',
      date: '21. mai 2026',
      label: 'Listevisning og beat-gjenoppretting',
      color: '#bfb2a6',
      changes: [
        'Listevisning i album og mixtapes fullstendig omskrevet fra bunnen — ny HTML med egne klasser (abi-list-row)',
        'track-cards.js sin enhanceCards() hopper over abi-list-row — ingen CSS-konflikter lenger',
        'Listevisning: 66px rader med kvadratisk cover, nummer, tittel, uploader, varighet, -knapp, ★-knapp',
        'Kortvisning: TAKE/DEMO-badge skjult på kollapsede kort — tittelen er nå synlig',
        'Beat-gjenoppretting: 18 beats som bare lå i R2 gjenopprettet til Supabase og localStorage',
        'supabase.js: automatisk retry (2x) ved push-feil med 3s mellomrom',
        'schedulePush: maxWait 8s sikrer at push alltid skjer under kontinuerlig skriving',
        'uploadBeatToR2 awaiter nå push til Supabase — ikke fire-and-forget',
        'beforeunload-advarsel ved usynkroniserte endringer + emergency push',
        'Batch-upsert i grupper av 20 for å unngå payload-størrelsesgrenser',
      ],
    },
    {
      version: 'v1.11',
      date: '16. mai 2026',
      label: 'Album & Pipeline',
      color: '#bfb2a6',
      changes: [
        'Album-kortene viser nå status-badge med fargekoding (Idé/Skriving/Innspilling/Mixing/Ferdig) og total spilletid',
        'Tracklist-nummer (01. 02. 03.) vises foran hvert sangnavn i albumvisningen',
        'Mangler-indikator: rød prikk = ingen lydfil, oransje prikk = ingen tekst — vises i utvidet kortvisning',
        'A/B-side-knapp deler tracklisten i to sider som på en vinyl',
        'Vinyl-animator: snurrer langsomt alltid, raskere ved avspilling',
        'Pitch-modus: generer en artist one-pager med cover, trackliste og A/B-side klar til deling',
        'Total albumvarighet vises i albumdetalj-headeren',
        'Beat-varighet lagres automatisk på beatet når bottom player laster audio metadata',
        'Pipeline v2: Kanban-visning med tre kolonner (Ikke startet / I arbeid / Ferdig)',
        'Pipeline: drag sanger mellom kolonner for å oppdatere ferdigstillelse',
        'Pipeline: neste steg per sang (Last opp lydfil / Skriv tekst / Ferdigstill seksjoner)',
        'Pipeline: drag-rekkefølge for prioritering innad i kolonner',
        'Pipeline: Lyric Lab-knapp direkte fra sangkortet',
        'Pipeline: hurtig-slider for ferdigstillelse uten å åpne sangen',
        'Pipeline: ukentlig fremgang-pill og streak-teller',
        'Pipeline: albumnotater med -knapp',
        'Pipeline: album-status dropdown (Idé/Skriving/Innspilling/Mixing/Masterering/Ferdig)',
      ],
    },
    {
      version: 'v1.10',
      date: '15. mai 2026',
      label: 'Lyric Lab',
      color: '#d68155',
      changes: [
        'Ny Lyric Lab-fane — fullskjerm teksteditor med tre kolonner: beat-info, seksjonseditor og skriveanalyse',
        'Seksjonseditor med Hook, Vers 1, Bro, Vers 2, Outro — linjenummer, collapse/expand, ⋯-meny per seksjon',
        'Eksisterende lyrics migreres automatisk til seksjoner — gammel data beholdes trygt',
        'Autosave 600ms etter tastetrykk via saveState() — synker til Supabase',
        'Statistikk-panel: ord, linjer, seksjoner, estimert lengde (120 ord/min)',
        'Rimbank med Claude AI — skriv et ord eller marker i teksten for rim-forslag (perfekte og nesten-rim)',
        'Innspilling over beat — 3s nedtelling, mikrofon + beat mikses via Web Audio API, lagres som take',
        'Hurtigmemo — ta opp korte vokal-ideer, lagres på beat med avspiller og slett-knapp',
        'Åpne i Lyric Lab-knapp i beat-kort under albumer og mixtapes',
        'Seksjonseditor erstattet gammel rich-text editor under albumer og mixtapes',
        'Favorittstjerne flyttet til avspillingskontrollene i listevisning',
        'Dropdown-meny på seksjoner fungerer nå riktig (var klippet av overflow:hidden)',
        'Linjenummer vises nå vertikalt (white-space:pre-fix)',
        'Rimbank rutes gjennom Cloudflare Worker med ANTHROPIC_API_KEY secret',
      ],
    },
    {
      version: 'v1.9',
      date: '14. mai 2026',
      label: 'PNG-kassetter, arkiv-fix og view modes',
      color: '#d68155',
      changes: [
        'Kassettdesign byttet fra CSS til realistiske PNG-bilder — 4 varianter (velges deterministisk per mixtape)',
        '"Ny mixtape"-kortet bruker kassett-PNG med + NY MIXTAPE-tekst på labelen',
        'Mixtape-detaljsiden viser kassetbildet i headeren i stedet for liten preview',
        'Tekst-overlay på kassett-label: navn og beat-antall med tynt font på papirfeltet',
        'Arkivert-tabben fungerer nå korrekt — var usynlig pga. manglende tab-visible opacity',
        'Tab-bytte: tab-visible fjernes nå fra gammel tab slik at fade-overgang fungerer på alle tabs',
        'Visningsmodus (list/kort/studio) fungerer endelig — rotårsakene var 4 konkurrerende setTrackViewMode-definisjoner og hardkodet album-beat-grid i renderAlbumBeats',
        'track-cards.js fullstendig omskrevet (774 → 387 linjer) — én IIFE, én click-lytter, ingen konflikter',
        'Spotify-stil listevisning: 44px kompakte rader med thumbnail, tittel, varighet',
        'beatsFromIds() filtrerer nå arkiverte beats — beat-telling er korrekt overalt',
        'toggleAlbumBeat bruker kontekst-bevisst oppslag — samme sang i mixtape og album åpner riktig kort',
        'Vedlikeholdsnotater oppdatert i alle JS-filer og index.html',
      ],
    },
    {
      version: 'v1.8',
      date: '13. mai 2026',
      label: 'Tab-rekkefølge, visningsmoduser og viewer-forbedringer',
      color: '#d68155',
      changes: [
        'Tab-rekkefølge endret til: Beats → Mixtapes → Albumer → Pipeline → Integrasjoner',
        'Mixtapes er nå standard startside',
        'Visningsmodus (viewer): gir nå tilgang til både Beats og Mixtapes — kun lytting',
        'Innloggingsikon (Admin) vises øverst til høyre i visningsmodus for rask admin-innlogging',
        '"ADMIN"-boblen skjules i visningsmodus',
        'Alle tre visningsmoduser synlige i toggle: ☰ Rader · ▦ Kort · ▤ Studio',
        'Tab-flimring fikset med dirty-flagg system — kun aktiv tab re-rendres',
        'Myk fade-overgang (150ms) ved tab-bytte',
      ],
    },
    {
      version: 'v1.7',
      date: '13. mai 2026',
      label: 'Lydkomprimering',
      color: '#a6be8b',
      changes: [
        'WAV, FLAC og andre ukomprimerte lydfiler komprimeres automatisk til WebM/Opus (128kbps) før opplasting til R2',
        'Typisk besparelse: WAV ~50MB → ~5MB (−90%), FLAC ~25MB → ~5MB (−80%)',
        'MP3-filer og filer under 8MB hoppes over — allerede komprimert',
        'Toast-meldinger viser fremgang og resultat under konvertering',
      ],
    },
    {
      version: 'v1.6',
      date: '13. mai 2026',
      label: 'Beats-tab + listvisning',
      color: '#f0a579',
      changes: [
        'Ny "Beats"-tab som første tab — total oversikt over alle sanger med søk og sortering',
        'Beats-tabellen viser: navn, samlinger (mixtape/album), hvem som lastet opp, dato og varighet',
        'Klikk ⋯ på en beat for nedtrekksmeny med: Spill, Favoritt, Arkiver, Slett permanent',
        'Standardvisning i mixtapes og albumer endret til radvisning (Spotify-stil)',
        'Toggle mellom ▦ Kortvisning og ☰ Listevisning',
        'Albumer er nå første tab man ser ved innlasting',
        'Integrasjonssiden oppdatert og ryddet — Google Drive-seksjoner fjernet',
      ],
    },
    {
      version: 'v1.5',
      date: '13. mai 2026',
      label: 'Sletting + opplasternavn',
      color: '#ffaaa3',
      changes: [
        '"Slett sang"-knapp lagt til i alle visninger — kun synlig for admin',
        'Sletting fjerner sangen fra R2, Supabase og lokal state i én operasjon',
        'Brukernavnet til den som laster opp en sang vises på beat-kortet med -ikon',
        'Brukernavnet lagres automatisk fra innloggingssession',
      ],
    },
    {
      version: 'v1.4',
      date: '13. mai 2026',
      label: 'Nytt innloggingssystem',
      color: '#d68155',
      changes: [
        'Passordlåsskjermen erstattet med brukernavn/passord-innlogging via Supabase',
        'To moduser på innloggingsskjermen: Admin og Visningsmodus',
        'Visningsmodus: kun mixtapes synlig, ingen tekster, ingen opplasting eller redigering',
        'Admin-tilgang kobler til Supabase-profil med role = "admin"',
        'Brukernavn mappes til Supabase-epost i koden — passordet er aldri synlig i repo',
        'Kun admin kan laste opp lydfiler',
        'Støtte for flere admin-brukere (f.eks. marcus og erik)',
      ],
    },
    {
      version: 'v1.3',
      date: '13. mai 2026',
      label: 'Cloudflare R2 + Supabase-synk',
      color: '#bfb2a6',
      changes: [
        'Cloudflare R2 integrert for lagring av lydfiler (10GB gratis, ingen egress-kostnad)',
        'Lydfiler organiseres i active/ og archived/ mapper i R2',
        'Arkivering av sang flytter lydfilen mellom mapper i R2 automatisk',
        'Supabase-database synker metadata (beats, albumer, mixtapes) på tvers av enheter',
        'saveState() pusher automatisk til Supabase ved alle endringer',
        'R2-lagringswidget i Integrasjoner viser brukt plass med progress-bar',
        'Cloudflare Worker fungerer som sikker proxy mellom appen og R2',
      ],
    },
    {
      version: 'v1.2',
      date: '13. mai 2026',
      label: 'Prosjektstruktur splitt',
      color: '#818cf8',
      changes: [
        'Én stor HTML-fil (2MB) splittet til organisert prosjektstruktur',
        'css/: main.css, ui.css, track-cards.css, archive.css, mixtape.css',
        'js/: lock.js, db.js, app.js, track-cards.js, archive.js, mixtape.js, supabase.js',
        'assets/: favicon.png, crate-back.png, crate-front.png, crate-empty.png, vinyl-label.png',
        'Base64-bilder (~1.5MB) ekstrahert til egne PNG-filer',
        'Cache-busting versjonsnummer på alle CSS- og JS-lenker',
        'README.md med dokumentasjon og oppsettguide lagt til',
      ],
    },
    {
      version: 'v1.1',
      date: '13. mai 2026',
      label: 'Stor kode-opprydding (runde 2)',
      color: '#d68155',
      changes: [
        '3 konkurrerende mixtape-søk-scripts (hotfix, single, visibility) slettet — erstattet av performance-versjon',
        'Duplikat @keyframes vinylSpin fjernet',
        'Ubrukte window-exports (advancedTrackFilter, advancedTrackSearch, advancedOpenCurrentTrack) renset',
        '10 CSS-blokker fusjonert til færre og mer logiske filer',
        '25 funksjoner i dead-code-blokk slettet (final-archive-experience-js)',
        'Totalt: 70 navngitte blokker redusert til 39 — over halvparten borte',
      ],
    },
    {
      version: 'v1.0',
      date: '13. mai 2026',
      label: 'Første versjon (denne chatten)',
      color: '#94a3b8',
      changes: [
        'Music Vault lansert som én portabel HTML-fil',
        'Mixtapes med kassett-grensesnitt, albumer med vinyl-animasjoner, pipeline og arkiv',
        'Supabase admin-innlogging og synk-funksjonalitet',
        'Arkiv-tab med trekasse-animasjoner og samlinger',
        'Bottom player med kø, seek og volum',
        'Lyrics-editor med fargemarkering',
        'Rating og ferdigstillelsesprosent per beat',
      ],
    },
  ];

  function renderChangelog() {
    const el = document.getElementById('changelogPanel');
    if (!el) return;
    const latest = VERSIONS[0];
    el.innerHTML = `
      <div class="cl-header">
        <div>
          <h2 style="margin:0 0 4px">Endringslogg</h2>
          <p class="hint" style="margin:0">Siste: <strong style="color:var(--accent-ink)">${latest.version} — ${latest.label}</strong> · ${latest.date}</p>
        </div>
        <button class="ghost-btn cl-toggle" onclick="changelogToggle()" id="clToggleBtn">
          Vis alle versjoner ▾
        </button>
      </div>
      <div id="clBody" style="display:none;margin-top:16px">
        ${VERSIONS.map((v, i) => `
          <div class="cl-version ${i === 0 ? 'cl-latest' : ''}">
            <div class="cl-version-header">
              <span class="cl-badge" style="background:${v.color}22;color:${v.color};border-color:${v.color}44">${v.version}</span>
              <strong class="cl-label">${v.label}</strong>
              <span class="cl-date">${v.date}</span>
            </div>
            <ul class="cl-list">
              ${v.changes.map(c => `<li>${c}</li>`).join('')}
            </ul>
          </div>
        `).join('')}
      </div>
    `;
  }

  window.changelogToggle = function () {
    const body = document.getElementById('clBody');
    const btn = document.getElementById('clToggleBtn');
    if (!body || !btn) return;
    const open = body.style.display === 'none';
    body.style.display = open ? 'block' : 'none';
    btn.textContent = open ? 'Skjul ▴' : 'Vis alle versjoner ▾';
  };

  // «Hva er nytt» i tannhjulmenyen: eget vindu (før sendte den deg ned i Integrasjoner)
  window.mvShowChangelog = function () {
    { const gm = document.getElementById('mvGearMenu'); if (gm) { gm.classList.remove('open'); gm.style.display = 'none'; } }
    document.getElementById('mvChangelog')?.remove();
    const ret = document.activeElement, w = document.createElement('div');
    w.id = 'mvChangelog'; w.className = 'mv-confirm mv-cl-sheet';
    const ver = (v, open) => `<details class="mv-cl-ver"${open ? ' open' : ''}><summary><span class="mv-cl-v">${v.version}</span><b>${v.label}</b><span class="mv-cl-d">${v.date}</span></summary><ul>${v.changes.map(c => `<li>${c}</li>`).join('')}</ul></details>`;
    w.innerHTML = `<div class="mv-confirm-card mv-cl-card" role="dialog" aria-modal="true" aria-labelledby="mvClT">
      <div class="mv-cl-hd"><h2 id="mvClT">Hva er nytt</h2><button type="button" class="mv-cl-x" data-close aria-label="Lukk">✕</button></div>
      <div class="mv-cl-body">${VERSIONS.slice(0, 3).map(v => ver(v, true)).join('')}${VERSIONS.length > 3 ? `<details class="mv-cl-older"><summary>Eldre versjoner (${VERSIONS.length - 3})</summary>${VERSIONS.slice(3).map(v => ver(v, false)).join('')}</details>` : ''}</div></div>`;
    const done = () => { w.remove(); removeEventListener('keydown', key, true); ret && ret.focus && ret.focus(); };
    const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(); } };
    w.addEventListener('click', e => { if (e.target === w || e.target.closest('[data-close]')) done(); });
    addEventListener('keydown', key, true);
    document.body.appendChild(w);
    w.querySelector('[data-close]').focus();
  };

  function install() {
    const panel = document.querySelector('#integrationsTab .content-panel');
    if (!panel || document.getElementById('changelogPanel')) return;
    const card = document.createElement('div');
    card.className = 'settings-card';
    card.id = 'changelogPanel';
    panel.appendChild(card);
    renderChangelog();
    if (document.getElementById('cl-style')) return;
    const style = document.createElement('style');
    style.id = 'cl-style';
    style.textContent = `
      .cl-header { display:flex; justify-content:space-between; align-items:flex-start; gap:12px; flex-wrap:wrap; }
      .cl-toggle { font-size:12px !important; padding:6px 12px !important; white-space:nowrap; }
      .cl-version { padding: 14px 0; border-bottom: 1px solid rgb(var(--ink-rgb) / .06); }
      .cl-version:last-child { border-bottom: none; padding-bottom: 0; }
      .cl-latest { padding-top: 0; }
      .cl-version-header { display:flex; align-items:center; gap:10px; margin-bottom:8px; flex-wrap:wrap; }
      .cl-badge { font-size:11px; font-weight:900; letter-spacing:.06em; padding:3px 10px; border-radius:999px; border:1px solid; flex-shrink:0; }
      .cl-label { font-size:14px; font-weight:800; }
      .cl-date { font-size:11px; color:var(--muted); margin-left:auto; white-space:nowrap; }
      .cl-list { margin:0; padding-left:18px; display:flex; flex-direction:column; gap:4px; }
      .cl-list li { font-size:12px; color:var(--muted); line-height:1.55; list-style:disc; }
    `;
    document.head.appendChild(style);
  }

  document.addEventListener('click', e => {
    if (e.target.closest('.tab-btn[data-tab="integrations"]')) setTimeout(install, 80);
  });

  if (document.readyState !== 'loading') setTimeout(install, 800);
  else document.addEventListener('DOMContentLoaded', () => setTimeout(install, 800));
})();
