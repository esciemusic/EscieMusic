/*
  ESCIE LANGUAGE ENGINE

  RULES:

  1. CC ORTHOGRAPHY IS PERMANENT.
  2. THE SITE NEVER EXPLAINS THAT RULE.
  3. NARRATION CAN SHIFT BETWEEN MODES.
  4. THE SITE KNOWS MORE THAN THE VISITOR.
  5. THE SOURCE OF THAT KNOWLEDGE IS NEVER IDENTIFIED.
  6. MEMORY, PSYCHOLOGY, STREET, MYTH AND SIGNAL
     MAY BLEED INTO EACH OTHER.
  7. THE INTERFACE NEVER CALLS ATTENTION TO ITSELF.
*/

const ESCIE_ORTHOGRAPHY = {

  transform(text) {

    if (typeof text !== "string") {
      return text;
    }

    return text.replace(/ck/gi, (match) => {

      if (match === "CK") {
        return "CC";
      }

      if (match === "Ck") {
        return "Cc";
      }

      return "cc";
    });
  }

};


let ESCIE_I18N_OBSERVER = null;
let ESCIE_I18N_APPLYING = false;
const ESCIE_I18N_TABLE_CACHE = {};
const ESCIE_I18N_REGEX_CACHE = new WeakMap();

function escieTranslationTable(language = "en") {
  const normalized = ["en","fr","es"].includes(String(language).toLowerCase()) ? String(language).toLowerCase() : "en";
  if (!ESCIE_I18N_TABLE_CACHE[normalized]) {
    ESCIE_I18N_TABLE_CACHE[normalized] = Object.assign({},
      ESCIE_INTERFACE_TRANSLATIONS.en, ESCIE_INTERFACE_EXTRA.en, ESCIE_INTERFACE_RUNTIME.en,
      ESCIE_WORLD_TRANSLATIONS.en, ESCIE_VOICE_TRANSLATIONS.en, ESCIE_DEEP_TRANSLATIONS.en,
      ESCIE_INTERFACE_TRANSLATIONS[normalized] || {}, ESCIE_INTERFACE_EXTRA[normalized] || {},
      ESCIE_INTERFACE_RUNTIME[normalized] || {}, ESCIE_WORLD_TRANSLATIONS[normalized] || {},
      ESCIE_VOICE_TRANSLATIONS[normalized] || {}, ESCIE_DEEP_TRANSLATIONS[normalized] || {});
  }
  return ESCIE_I18N_TABLE_CACHE[normalized];
}

/*
  Phrase fallback is word-boundary only, longest-first, single pass:
  - exact whole-string matches win before any phrase work;
  - a phrase never matches inside a larger word (ART inside START,
    GLASS EYE leaving a stray THE in THE GLASS EYE is prevented by the
    longer exact phrase winning first);
  - identity entries (known copy with no FR/ES yet) still match, so a
    known line stays whole instead of half-translating;
  - replacements are never re-scanned, so translated text cannot be
    translated again into a mangled hybrid.
*/
function escieTranslateText(source, table) {
  if (typeof source !== "string" || !source.trim()) return source;
  const key = source.trim();
  const lookup = table[key] || table[key.toUpperCase()];
  if (lookup) {
    const startIndex = source.indexOf(key);
    return source.slice(0, startIndex) + lookup + source.slice(startIndex + key.length);
  }
  let regex = ESCIE_I18N_REGEX_CACHE.get(table);
  if (!regex) {
    const phrases = Object.keys(table)
      .filter((phrase) => phrase && phrase.length >= 2 && table[phrase])
      .sort((a, b) => b.length - a.length)
      .map((phrase) => phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    regex = new RegExp("(?<![\\p{L}\\p{N}])(" + phrases.join("|") + ")(?![\\p{L}\\p{N}])", "gu");
    ESCIE_I18N_REGEX_CACHE.set(table, regex);
  }
  regex.lastIndex = 0;
  return source.replace(regex, (match) => table[match] || match);
}

function applyEscieInterfaceTranslations(language = "en") {
  const normalized = ["en","fr","es"].includes(String(language).toLowerCase()) ? String(language).toLowerCase() : "en";
  const table = escieTranslationTable(normalized);
  // The document title follows the chosen language too; it lives in
  // <head>, outside the body text walker below.
  const titleSource = "ESCIE — the Father / the Man / the Monster";
  const translatedTitle = escieTranslateText(titleSource, table);
  if (typeof document !== "undefined" && document.title !== translatedTitle) document.title = translatedTitle;
  const ignored = new Set(["SCRIPT","STYLE","NOSCRIPT","TEXTAREA","INPUT","SELECT"]);
  if (!document.body) return;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  let node;
  while ((node = walker.nextNode())) nodes.push(node);
  nodes.forEach((textNode) => {
    if (!textNode.parentElement || ignored.has(textNode.parentElement.tagName)) return; if (textNode.parentElement.closest("[data-no-translate],.escie-proper,.personal-info,.personal-data,.record-identity,.world-place-copy h3,.world-card h3,.world-detail h3,.music-card-body h3,.art-record-copy h4,.archive-record h3,.investigation-case h3")) return;
    let source = textNode.__escieI18nSource ?? textNode.nodeValue;
    // A stored source is the canonical English line. The node may currently
    // show its FR or ES rendering; that must never be adopted as the new
    // source, or switching back to EN would keep the last language.
    // Only adopt the current text when it matches no known rendering,
    // which means the app wrote genuinely new copy into this node.
    if (source && textNode.nodeValue !== source && !["en","fr","es"].some((code) => textNode.nodeValue === escieTranslateText(source, escieTranslationTable(code)))) source = textNode.nodeValue;
    if (!source || !source.trim()) return;
    textNode.__escieI18nSource = source;
    const translated = escieTranslateText(source, table);
    if (translated !== textNode.nodeValue) textNode.nodeValue = translated;
  });
  document.querySelectorAll("[aria-label],[title],[placeholder],[alt],[data-node-label]").forEach((element) => { if (element.matches("[data-no-translate],.escie-proper,.personal-info,.personal-data,.record-identity")) return;
    ["aria-label","title","placeholder","alt","data-node-label"].forEach((attribute) => {
      if (!element.hasAttribute(attribute)) return;
      const storeKey = "escieI18nSource_" + attribute.replace(/-/g, "_");
      let source = element.dataset[storeKey] ?? element.getAttribute(attribute) ?? "";
      const current = element.getAttribute(attribute) ?? "";
      if (source && current !== source && !["en","fr","es"].some((code) => current === escieTranslateText(source, escieTranslationTable(code)))) source = current;
      element.dataset[storeKey] = source;
      const translated = escieTranslateText(source, table);
      if (translated !== element.getAttribute(attribute)) element.setAttribute(attribute, translated);
    });
  });
}


function observeEscieInterfaceTranslations() {
  if (typeof MutationObserver === "undefined" || !document.body || ESCIE_I18N_OBSERVER) return;
  const observe = function() {
    ESCIE_I18N_OBSERVER.observe(document.body, {childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["aria-label","title","placeholder","alt","data-node-label"]});
  };
  ESCIE_I18N_OBSERVER = new MutationObserver(function() {
    if (ESCIE_I18N_APPLYING) return;
    const language = (window.ESCIE_STATE && window.ESCIE_STATE.language) || "en";
    ESCIE_I18N_APPLYING = true;
    ESCIE_I18N_OBSERVER.disconnect();
    try { applyEscieInterfaceTranslations(language); } finally { ESCIE_I18N_APPLYING = false; observe(); }
  });
  observe();
}

const ESCIE_INTERFACE_EXTRA = Object.freeze({
  en: {
    "OPEN INDEX":"OPEN INDEX","CLOSE INDEX":"CLOSE INDEX","RETURN TO TOP":"RETURN TO TOP","PLAY THE SIGNAL":"PLAY THE SIGNAL","COMMENT":"COMMENT","THEORY":"THEORY","FINDING":"FINDING","MENTION":"MENTION",
    "SITE PREFERENCES":"SITE PREFERENCES","EXTERNAL SIGNAL":"EXTERNAL SIGNAL","RAPPER · ARTIST · MONTRÉAL":"RAPPER · ARTIST · MONTRÉAL","BOOK / CONTACT":"BOOK / CONTACT","BOOKING / CONTACT — escie.mgmt@gmail.com":"BOOKING / CONTACT — escie.mgmt@gmail.com","SCROLL":"SCROLL","WORDS":"WORDS","VISUAL":"VISUAL","MEET":"MEET","SONGS · RECORDINGS · PERFORMANCE":"SONGS · RECORDINGS · PERFORMANCE","POETRY · WRITING · LYRICS":"POETRY · WRITING · LYRICS","DRAWING · PAINTING · PHOTOGRAPHY · FILM · IMAGE":"DRAWING · PAINTING · PHOTOGRAPHY · FILM · IMAGE","BODIES OF WORK · COLLABORATIONS · CROSS-MEDIUM WORK":"BODIES OF WORK · COLLABORATIONS · CROSS-MEDIUM WORK","STILL IN THE LAB.":"STILL IN THE LAB.","Montréal places in the music.":"Montréal places in the music.","CHILDHOOD":"CHILDHOOD","TEEN YEARS":"TEEN YEARS","Swipe — more Montréal places unlock as their content lands.":"Swipe — more Montréal places unlock as their content lands.","Expand player":"Expand player","Collapse player":"Collapse player","Choose track":"Choose track","Previous":"Previous","Next":"Next","Play or pause":"Play or pause","ESCIE player":"ESCIE player","Listen and booking":"Listen and booking","WATCH":"WATCH","LISTEN":"LISTEN","BOOKING":"BOOKING","Watch":"Watch","Listen":"Listen","Booking":"Booking","Watch, listen and booking":"Watch, listen and booking","Scroll to NOW":"Scroll to NOW","Scroll to THE WORLD":"Scroll to THE WORLD","Scroll to ART":"Scroll to ART","Enter TRACE":"Enter TRACE","Enter art":"Enter art","PLACES":"PLACES","GLASS EYE":"GLASS EYE","ABOUT ESCIE":"ABOUT ESCIE","COPY":"COPY","COPIED":"COPIED","Copy booking email":"Copy booking email","Footer":"Footer","The first transmission lands here. Follow @officialescie until it does.":"The first transmission lands here. Follow @officialescie until it does.","NOTIFY ME":"NOTIFY ME","AUDIO · VIDEO":"AUDIO · VIDEO","INDEX":"INDEX","Nothing is connected here yet. Still in the lab.":"Nothing is connected here yet. Still in the lab.","Connected.":"Connected.","Not connected yet.":"Not connected yet.","Start with a place. Follow what is here.":"Start with a place. Follow what is here.","PRESS / BOOKING":"PRESS / BOOKING","ESCIE — Montréal rapper, FR/EN. A good person. I'm just not nice.":"ESCIE — Montréal rapper, FR/EN. A good person. I'm just not nice.","FOLLOW @officialescie":"FOLLOW @officialescie","COPY FAILED":"COPY FAILED","That door isn't on the map. You are home.":"That door isn't on the map. You are home.","ESCIE — the Father / the Man / the Monster":"ESCIE — the Father / the Man / the Monster","OPENING YOUR MAIL APP — escie.mgmt@gmail.com":"OPENING YOUR MAIL APP — escie.mgmt@gmail.com",
    "LIGHT":"LIGHT","DARK":"DARK","NEXT TRANSMISSION":"NEXT TRANSMISSION",
    "WHAT IS ALIVE RIGHT NOW. THE WORK AND EVENTS BEING PUSHED INTO THE PRESENT.":"WHAT IS ALIVE RIGHT NOW. THE WORK AND EVENTS BEING PUSHED INTO THE PRESENT.","NOTHING IS BEING PUSHED HERE YET.":"NOTHING IS BEING PUSHED HERE YET.","ENTER THE WORK":"ENTER THE WORK",
    "THE CONNECTIONS BETWEEN PEOPLE, PLACES, MOMENTS, RECORDS AND SIGNALS.":"THE CONNECTIONS BETWEEN PEOPLE, PLACES, MOMENTS, RECORDS AND SIGNALS.",
    "WHAT WAS LEFT BEHIND. RECORDS, FRAGMENTS, SOURCES, IMAGES AND TRACES.":"WHAT WAS LEFT BEHIND. RECORDS, FRAGMENTS, SOURCES, IMAGES AND TRACES.",
    "OPEN ART":"OPEN ART","CLOSE ART":"CLOSE ART","OPEN THE WORLD":"OPEN THE WORLD","CLOSE THE WORLD":"CLOSE THE WORLD",
    "OPEN TRACE":"OPEN TRACE","CLOSE TRACE":"CLOSE TRACE","OPEN THE ARCHIVES":"OPEN THE ARCHIVES","CLOSE THE ARCHIVES":"CLOSE THE ARCHIVES",
    "OPEN THE CASE FILES":"OPEN THE CASE FILES","CLOSE THE CASE FILES":"CLOSE THE CASE FILES",
    "OPEN GLASS EYE":"OPEN GLASS EYE","CLOSE GLASS EYE":"CLOSE GLASS EYE","OPEN ESCIE":"OPEN ESCIE","CLOSE ESCIE":"CLOSE ESCIE",
    "MONTRÉAL / THE WORLD":"MONTRÉAL / THE WORLD","THE WORLD STARTS HERE.":"THE WORLD STARTS HERE.","THE CITY ANCHOR.":"THE CITY ANCHOR.","CURRENT":"CURRENT","THE CITY RECORD":"THE CITY RECORD","PEOPLE":"PEOPLE","MOMENTS":"MOMENTS","FRAGMENTS":"FRAGMENTS","PROOF":"PROOF","PRESERVED TRACE /":"PRESERVED TRACE /","OPEN THE RECORD TO FOLLOW ITS TRACE.":"OPEN THE RECORD TO FOLLOW ITS TRACE.","RECORD":"RECORD",
  },
  fr: {
    "OPEN INDEX":"OUVRIR L’INDEX","CLOSE INDEX":"FERMER L’INDEX","RETURN TO TOP":"RETOURNER EN HAUT","PLAY THE SIGNAL":"ÉCOUTER LE SIGNAL","COMMENT":"COMMENTAIRE","THEORY":"THÉORIE","FINDING":"DÉCOUVERTE","MENTION":"MENTION",
    "SITE PREFERENCES":"PRÉFÉRENCES DU SITE","EXTERNAL SIGNAL":"SIGNAL EXTERNE","RAPPER · ARTIST · MONTRÉAL":"RAPPEUR · ARTISTE · MONTRÉAL","BOOK / CONTACT":"RÉSERVER / CONTACT","BOOKING / CONTACT — escie.mgmt@gmail.com":"RÉSERVATION / CONTACT — escie.mgmt@gmail.com","SCROLL":"DÉFILER","WORDS":"MOTS","VISUAL":"VISUEL","MEET":"RENCONTRER","SONGS · RECORDINGS · PERFORMANCE":"CHANSONS · ENREGISTREMENTS · PERFORMANCE","POETRY · WRITING · LYRICS":"POÉSIE · ÉCRITURE · PAROLES","DRAWING · PAINTING · PHOTOGRAPHY · FILM · IMAGE":"DESSIN · PEINTURE · PHOTOGRAPHIE · FILM · IMAGE","BODIES OF WORK · COLLABORATIONS · CROSS-MEDIUM WORK":"CORPUS D’ŒUVRES · COLLABORATIONS · TRAVAIL TRANSMÉDIA","STILL IN THE LAB.":"TOUJOURS DANS LE LABO.","Montréal places in the music.":"Les lieux de Montréal dans la musique.","CHILDHOOD":"ENFANCE","TEEN YEARS":"ADOLESCENCE","Swipe — more Montréal places unlock as their content lands.":"Balaye — d’autres lieux de Montréal s’ouvriront quand leur contenu arrivera.","Expand player":"Ouvrir le lecteur","Collapse player":"Fermer le lecteur","Choose track":"Choisir le morceau","Previous":"Précédent","Next":"Suivant","Play or pause":"Lecture ou pause","ESCIE player":"Lecteur ESCIE","Listen and booking":"Écoute et réservation","WATCH":"REGARDER","LISTEN":"ÉCOUTER","BOOKING":"RÉSERVER","Watch":"Regarder","Listen":"Écouter","Booking":"Réserver","Watch, listen and booking":"Regarder, écouter et réserver","Scroll to NOW":"Défiler vers MAINTENANT","Scroll to THE WORLD":"Défiler vers LE MONDE","Scroll to ART":"Défiler vers ART","Enter TRACE":"Entrer dans TRACE","Enter art":"Entrer dans l’art","PLACES":"LIEUX","GLASS EYE":"ŒIL DE VERRE","ABOUT ESCIE":"À PROPOS D’ESCIE","COPY":"COPIER","COPIED":"COPIÉ","Copy booking email":"Copier le courriel de réservation","Footer":"Pied de page","The first transmission lands here. Follow @officialescie until it does.":"La première transmission arrive ici. Suivez @officialescie en attendant.","NOTIFY ME":"ME PRÉVENIR","AUDIO · VIDEO":"AUDIO · VIDÉO","INDEX":"INDEX","Nothing is connected here yet. Still in the lab.":"Rien n’est encore relié ici. Toujours dans le labo.","Connected.":"Relié.","Not connected yet.":"Pas encore relié.","Start with a place. Follow what is here.":"Commence par un lieu. Suis ce qui est ici.","PRESS / BOOKING":"PRESSE / RÉSERVATION","ESCIE — Montréal rapper, FR/EN. A good person. I'm just not nice.":"ESCIE — rappeur de Montréal, FR/EN. A good person. I'm just not nice.","FOLLOW @officialescie":"SUIVRE @officialescie","COPY FAILED":"COPIE ÉCHOUÉE","That door isn't on the map. You are home.":"Cette porte n’est pas sur la carte. Vous êtes à la maison.","ESCIE — the Father / the Man / the Monster":"ESCIE — le Père / l’Homme / le Monstre","OPENING YOUR MAIL APP — escie.mgmt@gmail.com":"OUVERTURE DE VOTRE COURRIEL — escie.mgmt@gmail.com",
    "LIGHT":"CLAIR","DARK":"SOMBRE","NEXT TRANSMISSION":"PROCHAINE TRANSMISSION",
    "WHAT IS ALIVE RIGHT NOW. THE WORK AND EVENTS BEING PUSHED INTO THE PRESENT.":"CE QUI EST VIVANT EN CE MOMENT. LES ŒUVRES ET LES ÉVÉNEMENTS QUI SONT POUSSÉS DANS LE PRÉSENT.","NOTHING IS BEING PUSHED HERE YET.":"RIEN N’EST POUSSÉ ICI POUR L’INSTANT.","ENTER THE WORK":"ENTRER DANS L’ŒUVRE",
    "THE CONNECTIONS BETWEEN PEOPLE, PLACES, MOMENTS, RECORDS AND SIGNALS.":"LES LIENS ENTRE LES PERSONNES, LES LIEUX, LES MOMENTS, LES REGISTRES ET LES SIGNAUX.",
    "WHAT WAS LEFT BEHIND. RECORDS, FRAGMENTS, SOURCES, IMAGES AND TRACES.":"CE QUI A ÉTÉ LAISSÉ DERRIÈRE. REGISTRES, FRAGMENTS, SOURCES, IMAGES ET TRACES.",
    "OPEN ART":"OUVRIR ART","CLOSE ART":"FERMER ART","OPEN THE WORLD":"OUVRIR LE MONDE","CLOSE THE WORLD":"FERMER LE MONDE",
    "OPEN TRACE":"OUVRIR LA TRACE","CLOSE TRACE":"FERMER LA TRACE","OPEN THE ARCHIVES":"OUVRIR LES ARCHIVES","CLOSE THE ARCHIVES":"FERMER LES ARCHIVES",
    "OPEN THE CASE FILES":"OUVRIR LES DOSSIERS","CLOSE THE CASE FILES":"FERMER LES DOSSIERS",
    "OPEN GLASS EYE":"OUVRIR ŒIL DE VERRE","CLOSE GLASS EYE":"FERMER ŒIL DE VERRE","OPEN ESCIE":"OUVRIR ESCIE","CLOSE ESCIE":"FERMER ESCIE",
    "MONTRÉAL / THE WORLD":"MONTRÉAL / LE MONDE","THE WORLD STARTS HERE.":"LE MONDE COMMENCE ICI.","THE CITY ANCHOR.":"L’ANCRAGE DE LA VILLE.","CURRENT":"ACTUEL","THE CITY RECORD":"LE REGISTRE DE LA VILLE","PEOPLE":"PERSONNES","MOMENTS":"MOMENTS","FRAGMENTS":"FRAGMENTS","PROOF":"PREUVES","PRESERVED TRACE /":"TRACE PRÉSERVÉE /","OPEN THE RECORD TO FOLLOW ITS TRACE.":"OUVREZ LE REGISTRE POUR SUIVRE SA TRACE.","RECORD":"REGISTRE",
  },
  es: {
    "OPEN INDEX":"ABRIR ÍNDICE","CLOSE INDEX":"CERRAR ÍNDICE","RETURN TO TOP":"VOLVER ARRIBA","PLAY THE SIGNAL":"REPRODUCIR LA SEÑAL","COMMENT":"COMENTARIO","THEORY":"TEORÍA","FINDING":"HALLAZGO","MENTION":"MENCIÓN",
    "SITE PREFERENCES":"PREFERENCIAS DEL SITIO","EXTERNAL SIGNAL":"SEÑAL EXTERNA","RAPPER · ARTIST · MONTRÉAL":"RAPERO · ARTISTA · MONTRÉAL","BOOK / CONTACT":"RESERVAR / CONTACTO","BOOKING / CONTACT — escie.mgmt@gmail.com":"RESERVAS / CONTACTO — escie.mgmt@gmail.com","SCROLL":"DESLIZA","WORDS":"PALABRAS","VISUAL":"VISUAL","MEET":"CONOCER","SONGS · RECORDINGS · PERFORMANCE":"CANCIONES · GRABACIONES · ACTUACIÓN","POETRY · WRITING · LYRICS":"POESÍA · ESCRITURA · LETRAS","DRAWING · PAINTING · PHOTOGRAPHY · FILM · IMAGE":"DIBUJO · PINTURA · FOTOGRAFÍA · CINE · IMAGEN","BODIES OF WORK · COLLABORATIONS · CROSS-MEDIUM WORK":"OBRAS · COLABORACIONES · TRABAJO TRANSMEDIA","STILL IN THE LAB.":"SIGUE EN EL LABORATORIO.","Montréal places in the music.":"Lugares de Montreal en la música.","CHILDHOOD":"INFANCIA","TEEN YEARS":"ADOLESCENCIA","Swipe — more Montréal places unlock as their content lands.":"Desliza — más lugares de Montréal se abrirán cuando llegue su contenido.","Expand player":"Abrir el reproductor","Collapse player":"Cerrar el reproductor","Choose track":"Elegir pista","Previous":"Anterior","Next":"Siguiente","Play or pause":"Reproducir o pausar","ESCIE player":"Reproductor ESCIE","Listen and booking":"Escuchar y reservar","WATCH":"MIRAR","LISTEN":"ESCUCHAR","BOOKING":"RESERVAR","Watch":"Mirar","Listen":"Escuchar","Booking":"Reservar","Watch, listen and booking":"Mirar, escuchar y reservar","Scroll to NOW":"Desliza hasta AHORA","Scroll to THE WORLD":"Desliza hasta EL MUNDO","Scroll to ART":"Desliza hasta ARTE","Enter TRACE":"Entrar en HUELLA","Enter art":"Entrar en el arte","PLACES":"LUGARES","GLASS EYE":"OJO DE VIDRIO","ABOUT ESCIE":"SOBRE ESCIE","COPY":"COPIAR","COPIED":"COPIADO","Copy booking email":"Copiar el correo de reservas","Footer":"Pie de página","The first transmission lands here. Follow @officialescie until it does.":"La primera transmisión llega aquí. Sigue a @officialescie hasta entonces.","NOTIFY ME":"AVÍSAME","AUDIO · VIDEO":"AUDIO · VIDEO","INDEX":"ÍNDICE","Nothing is connected here yet. Still in the lab.":"Todavía no hay nada conectado aquí. Sigue en el laboratorio.","Connected.":"Conectado.","Not connected yet.":"Todavía no está conectado.","Start with a place. Follow what is here.":"Empieza por un lugar. Sigue lo que hay aquí.","PRESS / BOOKING":"PRENSA / RESERVAS","ESCIE — Montréal rapper, FR/EN. A good person. I'm just not nice.":"ESCIE — rapero de Montreal, FR/EN. A good person. I'm just not nice.","FOLLOW @officialescie":"SEGUIR A @officialescie","COPY FAILED":"COPIA FALLIDA","That door isn't on the map. You are home.":"Esta puerta no está en el mapa. Estás en casa.","ESCIE — the Father / the Man / the Monster":"ESCIE — el Padre / el Hombre / el Monstruo","OPENING YOUR MAIL APP — escie.mgmt@gmail.com":"ABRIENDO TU CORREO — escie.mgmt@gmail.com",
    "LIGHT":"CLARO","DARK":"OSCURO","NEXT TRANSMISSION":"PRÓXIMA TRANSMISIÓN",
    "WHAT IS ALIVE RIGHT NOW. THE WORK AND EVENTS BEING PUSHED INTO THE PRESENT.":"LO QUE ESTÁ VIVO AHORA MISMO. LAS OBRAS Y LOS EVENTOS QUE SE IMPULSAN EN EL PRESENTE.","NOTHING IS BEING PUSHED HERE YET.":"TODAVÍA NO SE ESTÁ IMPULSANDO NADA AQUÍ.","ENTER THE WORK":"ENTRAR EN LA OBRA",
    "THE CONNECTIONS BETWEEN PEOPLE, PLACES, MOMENTS, RECORDS AND SIGNALS.":"LAS CONEXIONES ENTRE PERSONAS, LUGARES, MOMENTOS, REGISTROS Y SEÑALES.",
    "WHAT WAS LEFT BEHIND. RECORDS, FRAGMENTS, SOURCES, IMAGES AND TRACES.":"LO QUE QUEDÓ ATRÁS. REGISTROS, FRAGMENTOS, FUENTES, IMÁGENES Y HUELLAS.",
    "OPEN ART":"ABRIR ARTE","CLOSE ART":"CERRAR ARTE","OPEN THE WORLD":"ABRIR EL MUNDO","CLOSE THE WORLD":"CERRAR EL MUNDO",
    "OPEN TRACE":"ABRIR LA HUELLA","CLOSE TRACE":"CERRAR LA HUELLA","OPEN THE ARCHIVES":"ABRIR LOS ARCHIVOS","CLOSE THE ARCHIVES":"CERRAR LOS ARCHIVOS",
    "OPEN THE CASE FILES":"ABRIR LOS EXPEDIENTES","CLOSE THE CASE FILES":"CERRAR LOS EXPEDIENTES",
    "OPEN GLASS EYE":"ABRIR OJO DE VIDRIO","CLOSE GLASS EYE":"CERRAR OJO DE VIDRIO","OPEN ESCIE":"ABRIR ESCIE","CLOSE ESCIE":"CERRAR ESCIE",
    "MONTRÉAL / THE WORLD":"MONTRÉAL / EL MUNDO","THE WORLD STARTS HERE.":"EL MUNDO COMIENZA AQUÍ.","THE CITY ANCHOR.":"EL ANCLA DE LA CIUDAD.","CURRENT":"ACTUAL","THE CITY RECORD":"EL REGISTRO DE LA CIUDAD","PEOPLE":"PERSONAS","MOMENTS":"MOMENTOS","FRAGMENTS":"FRAGMENTOS","PROOF":"PRUEBAS","PRESERVED TRACE /":"HUELLA PRESERVADA /","OPEN THE RECORD TO FOLLOW ITS TRACE.":"ABRE EL REGISTRO PARA SEGUIR SU HUELLA.","RECORD":"REGISTRO"
  }
});


const ESCIE_INTERFACE_RUNTIME = Object.freeze({
  en: {
    "CURRENT TRANSMISSION /":"CURRENT TRANSMISSION /","ACTIVE SIGNAL":"ACTIVE SIGNAL","SIGNAL QUIET":"SIGNAL QUIET","The signal is quiet. The record remains.":"The signal is quiet. The record remains.","NIGHTLIGHT":"NIGHTLIGHT","DISCOVER BY METADATA":"DISCOVER BY METADATA","NO PUBLIC WORK RECORDS YET.":"NO PUBLIC WORK RECORDS YET.","CLEAR":"CLEAR","STILL IN THE LAB.":"STILL IN THE LAB.","NO PUBLIC WORK MATCHES THIS TRACE.":"NO PUBLIC WORK MATCHES THIS TRACE.","THE WORK IS BEING PREPARED.":"THE WORK IS BEING PREPARED.","PUBLIC WORK RECORD":"PUBLIC WORK RECORD","RECORDS":"RECORDS",
    "ESCIE — return to top":"ESCIE — return to top","English":"English","Français":"Français","Español":"Español",
    "Filter work":"Filter work","OPEN RECORD":"OPEN RECORD","CLOSE RECORD":"CLOSE RECORD",
    "PREV":"PREV","NEXT":"NEXT","PLAY":"PLAY","PAUSE":"PAUSE","WAIT":"WAIT","TRANSMISSION PLAYER":"TRANSMISSION PLAYER",
    "NO TRANSMISSION LOADED":"NO TRANSMISSION LOADED","Playback position":"Playback position","Close player":"Close player",
    "YOUR MEMORY":"YOUR MEMORY","LOCAL / PRIVATE / NON-CANONICAL":"LOCAL / PRIVATE / NON-CANONICAL","OBSERVED":"OBSERVED",
    "DISCOVERED":"DISCOVERED","MISSED":"MISSED","UNKNOWN":"UNKNOWN","VISITED":"VISITED","RECENT PATH":"RECENT PATH",
    "NO OBSERVATIONS YET.":"NO OBSERVATIONS YET.","CLEAR MY MEMORY":"CLEAR MY MEMORY",
    "A SUBMISSION IS ALREADY BEING SENT.":"A SUBMISSION IS ALREADY BEING SENT.","INVALID SUBMISSION TYPE.":"INVALID SUBMISSION TYPE.",
    "ADD A COMMENT, THEORY, FINDING OR FILE FIRST.":"ADD A COMMENT, THEORY, FINDING OR FILE FIRST.",
    "FILE IS TOO LARGE. MAXIMUM 10 MB.":"FILE IS TOO LARGE. MAXIMUM 10 MB.",
    "ONLY PHOTO, VIDEO OR AUDIO FILES ARE ACCEPTED.":"ONLY PHOTO, VIDEO OR AUDIO FILES ARE ACCEPTED.",
    "THE FILE COULD NOT BE UPLOADED. TRY AGAIN.":"THE FILE COULD NOT BE UPLOADED. TRY AGAIN.",
    "THE SUBMISSION COULD NOT BE SAVED. TRY AGAIN.":"THE SUBMISSION COULD NOT BE SAVED. TRY AGAIN.",
    "OPEN THE TRANSMISSION":"OPEN THE TRANSMISSION","CLOSE THE TRANSMISSION":"CLOSE THE TRANSMISSION",
    "NO RESULTS":"NO RESULTS","SHOW MORE":"SHOW MORE","READ MORE":"READ MORE","CLOSE":"CLOSE","OPEN":"OPEN",
    "Observed. Recorded. Filed.":"Observed. Recorded. Filed.",
    "Remembered differently each time.":"Remembered differently each time.",
    "The evidence may not be outside the mind.":"The evidence may not be outside the mind.",
    "No distance between the event and the observer.":"No distance between the event and the observer.",
    "What happened may have become something else.":"What happened may have become something else.",
    "Only part of the transmission survived.":"Only part of the transmission survived.",
    "The source cannot be established.":"The source cannot be established.",
    "NOTHING IS HERE YET.":"NOTHING IS HERE YET.","SOME THINGS WERE LEFT BEHIND.":"SOME THINGS WERE LEFT BEHIND.",
    "THE RECORD IS INCOMPLETE.":"THE RECORD IS INCOMPLETE.","NOT EVERYTHING WAS KEPT.":"NOT EVERYTHING WAS KEPT.",
    "SOME INFORMATION REMAINS OUT OF REACH.":"SOME INFORMATION REMAINS OUT OF REACH.","THE RECORD DOES NOT END HERE.":"THE RECORD DOES NOT END HERE.",
    "SOMETHING IS MISSING.":"SOMETHING IS MISSING.","THE GAP REMAINS.":"THE GAP REMAINS.","NO COMPLETE RECORD EXISTS.":"NO COMPLETE RECORD EXISTS.",
    "SEALED.":"SEALED.","NOT FOR RELEASE.":"NOT FOR RELEASE.","THE RECORD REMAINS CLOSED.":"THE RECORD REMAINS CLOSED.",
    "NOT YET.":"NOT YET.","THE TIME HAS NOT COME.":"THE TIME HAS NOT COME.","THIS HAS NOT HAPPENED YET.":"THIS HAS NOT HAPPENED YET.",
    "THE RECORD REMAINS.":"THE RECORD REMAINS.","ARCHIVED.":"ARCHIVED.","LEFT WHERE IT WAS FOUND.":"LEFT WHERE IT WAS FOUND.",
    "INCOMPLETE.":"INCOMPLETE.","PART OF THE RECORD IS MISSING.":"PART OF THE RECORD IS MISSING.",
    "THE REMAINING PIECES DO NOT AGREE.":"THE REMAINING PIECES DO NOT AGREE.",
    "THE QUESTION REMAINS OPEN.":"THE QUESTION REMAINS OPEN.","THE RECORD CONTINUES.":"THE RECORD CONTINUES.",
    "SOME ANSWERS ARRIVED BEFORE THE QUESTIONS.":"SOME ANSWERS ARRIVED BEFORE THE QUESTIONS.",
    "TRANSMISSION INTERRUPTED.":"TRANSMISSION INTERRUPTED.","SIGNAL DETECTED.":"SIGNAL DETECTED.",
    "PARTIAL TRANSMISSION.":"PARTIAL TRANSMISSION.","SIGNAL LOST.":"SIGNAL LOST.",
  },
  es: {
    "CURRENT TRANSMISSION /":"TRANSMISIÓN ACTUAL /","ACTIVE SIGNAL":"SEÑAL ACTIVA","SIGNAL QUIET":"SEÑAL EN SILENCIO","The signal is quiet. The record remains.":"La señal está en silencio. El registro permanece.","NIGHTLIGHT":"NIGHTLIGHT",
    "ESCIE — return to top":"ESCIE — volver arriba","English":"Inglés","Français":"Francés","Español":"Español",
    "Filter work":"Filtrar obra","OPEN RECORD":"ABRIR REGISTRO","CLOSE RECORD":"CERRAR REGISTRO",
    "PREV":"ANT.","NEXT":"SIG.","PLAY":"REPRODUCIR","PAUSE":"PAUSA","WAIT":"ESPERAR","TRANSMISSION PLAYER":"REPRODUCTOR DE TRANSMISIÓN",
    "NO TRANSMISSION LOADED":"NO HAY TRANSMISIÓN CARGADA","Playback position":"Posición de reproducción","Close player":"Cerrar reproductor",
    "YOUR MEMORY":"TU MEMORIA","LOCAL / PRIVATE / NON-CANONICAL":"LOCAL / PRIVADA / NO CANÓNICA","OBSERVED":"OBSERVADO",
    "DISCOVERED":"DESCUBIERTO","MISSED":"PERDIDO","UNKNOWN":"DESCONOCIDO","VISITED":"VISITADO","RECENT PATH":"RECORRIDO RECIENTE",
    "NO OBSERVATIONS YET.":"AÚN NO HAY OBSERVACIONES.","CLEAR MY MEMORY":"BORRAR MI MEMORIA",
    "A SUBMISSION IS ALREADY BEING SENT.":"YA SE ESTÁ ENVIANDO UNA CONTRIBUCIÓN.","INVALID SUBMISSION TYPE.":"TIPO DE CONTRIBUCIÓN NO VÁLIDO.",
    "ADD A COMMENT, THEORY, FINDING OR FILE FIRST.":"AÑADE PRIMERO UN COMENTARIO, UNA TEORÍA, UN HALLAZGO O UN ARCHIVO.",
    "FILE IS TOO LARGE. MAXIMUM 10 MB.":"EL ARCHIVO ES DEMASIADO GRANDE. MÁXIMO 10 MB.",
    "ONLY PHOTO, VIDEO OR AUDIO FILES ARE ACCEPTED.":"SOLO SE ACEPTAN ARCHIVOS DE FOTO, VIDEO O AUDIO.",
    "THE FILE COULD NOT BE UPLOADED. TRY AGAIN.":"NO SE PUDO SUBIR EL ARCHIVO. INTÉNTALO DE NUEVO.",
    "THE SUBMISSION COULD NOT BE SAVED. TRY AGAIN.":"NO SE PUDO GUARDAR LA CONTRIBUCIÓN. INTÉNTALO DE NUEVO.",
    "OPEN THE TRANSMISSION":"ABRIR LA TRANSMISIÓN","CLOSE THE TRANSMISSION":"CERRAR LA TRANSMISIÓN",
    "NO RESULTS":"SIN RESULTADOS","SHOW MORE":"MOSTRAR MÁS","READ MORE":"LEER MÁS","CLOSE":"CERRAR","OPEN":"ABRIR",
    "Observed. Recorded. Filed.":"Observado. Registrado. Archivado.",
    "Remembered differently each time.":"Recordado de forma distinta cada vez.",
    "The evidence may not be outside the mind.":"La evidencia puede no estar fuera de la mente.",
    "No distance between the event and the observer.":"No hay distancia entre el evento y quien observa.",
    "What happened may have become something else.":"Lo ocurrido puede haberse convertido en otra cosa.",
    "Only part of the transmission survived.":"Solo sobrevivió una parte de la transmisión.",
    "The source cannot be established.":"No se puede establecer la fuente.",
    "NOTHING IS HERE YET.":"TODAVÍA NO HAY NADA AQUÍ.","SOME THINGS WERE LEFT BEHIND.":"ALGUNAS COSAS QUEDARON ATRÁS.",
    "THE RECORD IS INCOMPLETE.":"EL REGISTRO ESTÁ INCOMPLETO.","NOT EVERYTHING WAS KEPT.":"NO SE CONSERVÓ TODO.",
    "SOME INFORMATION REMAINS OUT OF REACH.":"PARTE DE LA INFORMACIÓN SIGUE FUERA DE ALCANCE.","THE RECORD DOES NOT END HERE.":"EL REGISTRO NO TERMINA AQUÍ.",
    "SOMETHING IS MISSING.":"FALTA ALGO.","THE GAP REMAINS.":"EL VACÍO PERMANECE.","NO COMPLETE RECORD EXISTS.":"NO EXISTE UN REGISTRO COMPLETO.",
    "SEALED.":"SELLADO.","NOT FOR RELEASE.":"NO ES PARA DIFUSIÓN.","THE RECORD REMAINS CLOSED.":"EL REGISTRO PERMANECE CERRADO.",
    "NOT YET.":"AÚN NO.","THE TIME HAS NOT COME.":"EL MOMENTO NO HA LLEGADO.","THIS HAS NOT HAPPENED YET.":"ESTO AÚN NO HA OCURRIDO.",
    "THE RECORD REMAINS.":"EL REGISTRO PERMANECE.","ARCHIVED.":"ARCHIVADO.","LEFT WHERE IT WAS FOUND.":"DEJADO DONDE FUE ENCONTRADO.",
    "INCOMPLETE.":"INCOMPLETO.","PART OF THE RECORD IS MISSING.":"FALTA PARTE DEL REGISTRO.","THE REMAINING PIECES DO NOT AGREE.":"LAS PIEZAS RESTANTES NO COINCIDEN.",
    "THE QUESTION REMAINS OPEN.":"LA PREGUNTA SIGUE ABIERTA.","THE RECORD CONTINUES.":"EL REGISTRO CONTINÚA.","SOME ANSWERS ARRIVED BEFORE THE QUESTIONS.":"ALGUNAS RESPUESTAS LLEGARON ANTES QUE LAS PREGUNTAS.",
    "TRANSMISSION INTERRUPTED.":"TRANSMISIÓN INTERRUMPIDA.","SIGNAL DETECTED.":"SEÑAL DETECTADA.","PARTIAL TRANSMISSION.":"TRANSMISIÓN PARCIAL.","SIGNAL LOST.":"SEÑAL PERDIDA.",
    "DISCOVER BY METADATA":"DESCUBRIR POR METADATOS","NO PUBLIC WORK RECORDS YET.":"AÚN NO HAY REGISTROS DE OBRAS PÚBLICAS.","CLEAR":"BORRAR","STILL IN THE LAB.":"SIGUE EN EL LABORATORIO.","THE WORK IS BEING PREPARED.":"LA OBRA ESTÁ EN PREPARACIÓN.","PUBLIC WORK RECORD":"REGISTRO DE OBRA PÚBLICA","RECORDS":"REGISTROS",
    "TRACE / CONNECTION LEDGER":"REGISTRO DE CONEXIONES / TRACE","EXPLORE THE NETWORK":"EXPLORAR LA RED","ALL CONNECTED RECORDS":"TODOS LOS REGISTROS CONECTADOS","ALL CONNECTION TYPES":"TODOS LOS TIPOS DE CONEXIÓN","ALL CATEGORIES":"TODAS LAS CATEGORÍAS","SEARCH THE PUBLIC RECORD":"BUSCAR EN EL REGISTRO PÚBLICO","BROWSE RECORD TYPE":"EXPLORAR POR TIPO DE REGISTRO","ALL PUBLIC RECORDS":"TODOS LOS REGISTROS PÚBLICOS","CONNECTED":"CONECTADO","UNCONNECTED":"SIN CONEXIÓN","ESTABLISHED CONNECTION":"CONEXIÓN ESTABLECIDA","NODES":"NODOS","NO MATCHES.":"SIN COINCIDENCIAS.","NO PUBLIC CONNECTIONS YET":"AÚN NO HAY CONEXIONES PÚBLICAS","TRACE IS WAITING.":"TRACE ESTÁ ESPERANDO.","ADD A FINDING THROUGH GLASS EYE":"AÑADIR UN HALLAZGO DESDE GLASS EYE","NO PUBLIC WORK MATCHES THIS TRACE.":"NINGUNA OBRA PÚBLICA COINCIDE CON ESTA HUELLA",
  },
  fr: {
    "CURRENT TRANSMISSION /":"TRANSMISSION ACTUELLE /","ACTIVE SIGNAL":"SIGNAL ACTIF","SIGNAL QUIET":"SIGNAL SILENCIEUX","The signal is quiet. The record remains.":"Le signal est silencieux. Le registre demeure.","NIGHTLIGHT":"VEILLEUSE","DISCOVER BY METADATA":"DÉCOUVRIR PAR MÉTADONNÉES","NO PUBLIC WORK RECORDS YET.":"AUCUN REGISTRE D’ŒUVRE PUBLIQUE POUR L’INSTANT.","CLEAR":"EFFACER","STILL IN THE LAB.":"TOUJOURS DANS LE LABO.","THE WORK IS BEING PREPARED.":"L’ŒUVRE EST EN PRÉPARATION.","PUBLIC WORK RECORD":"REGISTRE D’ŒUVRE PUBLIQUE","RECORDS":"REGISTRES","TRACE / CONNECTION LEDGER":"REGISTRE DES CONNEXIONS / TRACE","EXPLORE THE NETWORK":"EXPLORER LE RÉSEAU","ALL CONNECTED RECORDS":"TOUS LES REGISTRES CONNECTÉS","ALL CONNECTION TYPES":"TOUS LES TYPES DE CONNEXION","ALL CATEGORIES":"TOUTES LES CATÉGORIES","SEARCH THE PUBLIC RECORD":"RECHERCHER DANS LE REGISTRE PUBLIC","BROWSE RECORD TYPE":"PARCOURIR PAR TYPE DE REGISTRE","ALL PUBLIC RECORDS":"TOUS LES REGISTRES PUBLICS","CONNECTED":"CONNECTÉ","UNCONNECTED":"NON CONNECTÉ","ESTABLISHED CONNECTION":"CONNEXION ÉTABLIE","NODES":"NŒUDS","NO MATCHES.":"AUCUNE CORRESPONDANCE.","NO PUBLIC CONNECTIONS YET":"AUCUNE CONNEXION PUBLIQUE POUR L’INSTANT","TRACE IS WAITING.":"TRACE ATTEND.","ADD A FINDING THROUGH GLASS EYE":"AJOUTER UNE DÉCOUVERTE VIA L’ŒIL DE VERRE",
    "ESCIE — return to top":"ESCIE — retourner en haut","English":"Anglais","Français":"Français","Español":"Espagnol","Filter work":"Filtrer les œuvres","OPEN RECORD":"OUVRIR LE REGISTRE","CLOSE RECORD":"FERMER LE REGISTRE","PREV":"PRÉC.","NEXT":"SUIV.","PLAY":"LECTURE","PAUSE":"PAUSE","WAIT":"ATTENDRE","TRANSMISSION PLAYER":"LECTEUR DE TRANSMISSION","NO TRANSMISSION LOADED":"AUCUNE TRANSMISSION CHARGÉE","Playback position":"Position de lecture","Close player":"Fermer le lecteur",
    "YOUR MEMORY":"VOTRE MÉMOIRE","LOCAL / PRIVATE / NON-CANONICAL":"LOCAL / PRIVÉ / NON CANONIQUE","OBSERVED":"OBSERVÉ","DISCOVERED":"DÉCOUVERT","MISSED":"MANQUÉ","UNKNOWN":"INCONNU","VISITED":"VISITÉ","RECENT PATH":"PARCOURS RÉCENT","NO OBSERVATIONS YET.":"AUCUNE OBSERVATION POUR L’INSTANT.","CLEAR MY MEMORY":"EFFACER MA MÉMOIRE",
    "A SUBMISSION IS ALREADY BEING SENT.":"UNE CONTRIBUTION EST DÉJÀ ENVOYÉE.","INVALID SUBMISSION TYPE.":"TYPE DE CONTRIBUTION INVALIDE.","ADD A COMMENT, THEORY, FINDING OR FILE FIRST.":"AJOUTEZ D’ABORD UN COMMENTAIRE, UNE THÉORIE, UNE DÉCOUVERTE OU UN FICHIER.","FILE IS TOO LARGE. MAXIMUM 10 MB.":"LE FICHIER EST TROP VOLUMINEUX. MAXIMUM 10 MO.","ONLY PHOTO, VIDEO OR AUDIO FILES ARE ACCEPTED.":"SEULS LES FICHIERS PHOTO, VIDÉO OU AUDIO SONT ACCEPTÉS.","THE FILE COULD NOT BE UPLOADED. TRY AGAIN.":"LE FICHIER N’A PAS PU ÊTRE TÉLÉVERSÉ. RÉESSAYEZ.","THE SUBMISSION COULD NOT BE SAVED. TRY AGAIN.":"LA CONTRIBUTION N’A PAS PU ÊTRE ENREGISTRÉE. RÉESSAYEZ.",
    "OPEN THE TRANSMISSION":"OUVRIR LA TRANSMISSION","CLOSE THE TRANSMISSION":"FERMER LA TRANSMISSION","NO RESULTS":"AUCUN RÉSULTAT","SHOW MORE":"AFFICHER PLUS","READ MORE":"LIRE PLUS","CLOSE":"FERMER","OPEN":"OUVRIR",
    "Observed. Recorded. Filed.":"Observé. Enregistré. Classé.","Remembered differently each time.":"Souvenu différemment à chaque fois.","The evidence may not be outside the mind.":"La preuve n’est peut-être pas hors de l’esprit.","No distance between the event and the observer.":"Aucune distance entre l’événement et l’observateur.","What happened may have become something else.":"Ce qui s’est passé est peut-être devenu autre chose.","Only part of the transmission survived.":"Seule une partie de la transmission a survécu.","The source cannot be established.":"La source ne peut pas être établie.",
    "NOTHING IS HERE YET.":"RIEN N’EST ENCORE ICI.","SOME THINGS WERE LEFT BEHIND.":"CERTAINES CHOSES ONT ÉTÉ LAISSÉES DERRIÈRE.","THE RECORD IS INCOMPLETE.":"LE REGISTRE EST INCOMPLET.","NOT EVERYTHING WAS KEPT.":"TOUT N’A PAS ÉTÉ CONSERVÉ.","SOME INFORMATION REMAINS OUT OF REACH.":"CERTAINES INFORMATIONS RESTENT HORS D’ATTEINTE.","THE RECORD DOES NOT END HERE.":"LE REGISTRE NE S’ARRÊTE PAS ICI.","SOMETHING IS MISSING.":"QUELQUE CHOSE MANQUE.","THE GAP REMAINS.":"LE VIDE DEMEURE.","NO COMPLETE RECORD EXISTS.":"AUCUN REGISTRE COMPLET N’EXISTE.","SEALED.":"SCELLÉ.","NOT FOR RELEASE.":"NON DESTINÉ À LA DIFFUSION.","THE RECORD REMAINS CLOSED.":"LE REGISTRE RESTE FERMÉ.","NOT YET.":"PAS ENCORE.","THE TIME HAS NOT COME.":"LE MOMENT N’EST PAS VENU.","THIS HAS NOT HAPPENED YET.":"CELA NE S’EST PAS ENCORE PRODUIT.","THE RECORD REMAINS.":"LE REGISTRE DEMEURE.","ARCHIVED.":"ARCHIVÉ.","LEFT WHERE IT WAS FOUND.":"LAISSÉ LÀ OÙ IL A ÉTÉ TROUVÉ.","INCOMPLETE.":"INCOMPLET.","PART OF THE RECORD IS MISSING.":"UNE PARTIE DU REGISTRE MANQUE.","THE REMAINING PIECES DO NOT AGREE.":"LES PIÈCES RESTANTES NE CORRESPONDENT PAS.","THE QUESTION REMAINS OPEN.":"LA QUESTION RESTE OUVERTE.","THE RECORD CONTINUES.":"LE REGISTRE CONTINUE.","SOME ANSWERS ARRIVED BEFORE THE QUESTIONS.":"CERTAINES RÉPONSES SONT ARRIVÉES AVANT LES QUESTIONS.","TRANSMISSION INTERRUPTED.":"TRANSMISSION INTERROMPUE.","SIGNAL DETECTED.":"SIGNAL DÉTECTÉ.","PARTIAL TRANSMISSION.":"TRANSMISSION PARTIELLE.","SIGNAL LOST.":"SIGNAL PERDU.",
    "NO PUBLIC WORK MATCHES THIS TRACE.":"AUCUNE ŒUVRE PUBLIQUE NE CORRESPOND À CETTE TRACE."
  },
});


const ESCIE_VOICE_TRANSLATIONS = Object.freeze({
  en: {"WHAT IS HERE RIGHT NOW.":"WHAT IS HERE RIGHT NOW.","See how a place, a person, or a song connects.":"See how a place, a person, or a song connects.","QUESTIONS AND THREADS STILL OPEN. FOLLOW WHAT IS HERE.":"QUESTIONS AND THREADS STILL OPEN. FOLLOW WHAT IS HERE.","Nothing is here yet.":"Nothing is here yet.","Art categories":"Art categories","Creative forms":"Creative forms","ESCIE summary":"ESCIE summary","Enter Glass Eye":"Enter Glass Eye","Enter Montréal, Home":"Enter Montréal, Home","Enter Parc-Extension":"Enter Parc-Extension","Enter music":"Enter music","Enter places":"Enter places","Enter the Archives":"Enter the Archives","Enter the Case Files":"Enter the Case Files","Explore Montréal":"Explore Montréal","External signal":"External signal","Follow traces":"Follow traces","Go to ESCIE bio":"Go to ESCIE bio","Hear audio work":"Hear audio work","Index":"Index","Language":"Language","Meet people":"Meet people","Montréal skyline doorway":"Montréal skyline doorway","Next art category":"Next art category","Open NOW":"Open NOW","Open THE WORLD":"Open THE WORLD","Open index":"Open index","Previous art category":"Previous art category","Read writing":"Read writing","See visual work":"See visual work","Site preferences":"Site preferences","Switch to light mode":"Switch to light mode","Switch to dark mode":"Switch to dark mode","The Glass Eye":"The Glass Eye","The World":"The World","Three-dimensional globe representing THE WORLD":"Three-dimensional globe representing THE WORLD","World entry doors":"World entry doors","Authored Montréal district index":"Montréal district index","Celestial context":"Sky context","Close record":"Close record","Close symbol":"Close symbol","Close":"Close","Connected places":"Connected places","Connected places, swipe sideways":"Connected places, swipe sideways","Deeper World discovery field":"More places to discover","Deeper record context":"More about this record","ESCIE Index":"ESCIE Index","ESCIE identity facets":"ESCIE identity","ESCIE social links":"ESCIE social links","Expand player — drag to move":"Expand player — drag to move","Player expanded — drag to move":"Player expanded — drag to move","Audio player":"Audio player","Video player":"Video player","Open video player — drag to move":"Open video player — drag to move","Close video player":"Close video player","Fullscreen":"Fullscreen","Seek":"Seek","Video screen":"Video screen","Glass Eye actions":"Glass Eye actions","Glass Eye information":"Glass Eye information","Glass Eye sequence":"Glass Eye sequence","Go back":"Go back","Minimize player":"Minimize player","Next archive record":"Next archive record","Next case file":"Next case file","Next place":"Next place","Next track":"Next track","Play":"Play","Previous archive record":"Previous archive record","Previous case file":"Previous case file","Previous place":"Previous place","Previous track":"Previous track","Public World presence":"Places in the World","Recent personal trace":"Your recent path","The world beyond Montréal":"The world beyond Montréal","Track list":"Track list","What is being pushed right now":"What is here right now","World atlas":"World map","World discovery field":"Places to discover","World now":"World now","Still in the lab":"Still in the lab","STILL IN THE LAB":"STILL IN THE LAB","Nothing has been opened here yet.":"Still in the lab.","Nothing is public here yet.":"Still in the lab.","NOTHING IS PUBLIC HERE YET.":"STILL IN THE LAB.","The physical layer only shows garments that have a defined production path.":"Still in the lab.","Return":"Return","This door isn't on the map.":"This door isn't on the map.","RETURN TO ESCIE":"RETURN TO ESCIE"},
  fr: {"WHAT IS HERE RIGHT NOW.":"CE QUI EST ICI EN CE MOMENT.","See how a place, a person, or a song connects.":"Vois comment un lieu, une personne ou une chanson se relie.","QUESTIONS AND THREADS STILL OPEN. FOLLOW WHAT IS HERE.":"QUESTIONS ET FILS ENCORE OUVERTS. SUIVEZ CE QUI EST ICI.","Nothing is here yet.":"Rien n’est encore ici.","Art categories":"Catégories d’art","Creative forms":"Formes créatives","ESCIE summary":"Résumé ESCIE","Enter Glass Eye":"Entrer dans l’Œil de verre","Enter Montréal, Home":"Entrer dans Montréal, accueil","Enter Parc-Extension":"Entrer dans Parc-Extension","Enter music":"Entrer dans la musique","Enter places":"Entrer dans les lieux","Enter the Archives":"Entrer dans les archives","Enter the Case Files":"Entrer dans les dossiers","Explore Montréal":"Explorer Montréal","External signal":"Signal externe","Follow traces":"Suivre les traces","Go to ESCIE bio":"Aller à la bio d’ESCIE","Hear audio work":"Écouter les œuvres audio","Index":"Index","Language":"Langue","Meet people":"Rencontrer les personnes","Montréal skyline doorway":"Entrée avec la silhouette de Montréal","Next art category":"Catégorie d’art suivante","Open NOW":"Ouvrir MAINTENANT","Open THE WORLD":"Ouvrir LE MONDE","Open index":"Ouvrir l’index","Previous art category":"Catégorie d’art précédente","Read writing":"Lire les écrits","See visual work":"Voir les œuvres visuelles","Site preferences":"Préférences du site","Switch to light mode":"Passer au mode clair","Switch to dark mode":"Passer au mode sombre","The Glass Eye":"L’Œil de verre","The World":"Le monde","Three-dimensional globe representing THE WORLD":"Globe tridimensionnel représentant LE MONDE","World entry doors":"Entrées du monde","Authored Montréal district index":"Index des quartiers de Montréal","Celestial context":"Contexte du ciel","Close record":"Fermer le registre","Close symbol":"Fermer le symbole","Close":"Fermer","Connected places":"Lieux connectés","Connected places, swipe sideways":"Lieux connectés, balayer sur le côté","Deeper World discovery field":"Plus de lieux à découvrir","Deeper record context":"Plus sur ce registre","ESCIE Index":"Index ESCIE","ESCIE identity facets":"Identité ESCIE","ESCIE social links":"Liens sociaux ESCIE","Expand player — drag to move":"Ouvrir le lecteur — glisser pour déplacer","Player expanded — drag to move":"Lecteur ouvert — glisser pour déplacer","Audio player":"Lecteur audio","Video player":"Lecteur vidéo","Open video player — drag to move":"Ouvrir le lecteur vidéo — glisser pour déplacer","Close video player":"Fermer le lecteur vidéo","Fullscreen":"Plein écran","Seek":"Avancer","Video screen":"Écran vidéo","Glass Eye actions":"Actions de l’Œil de verre","Glass Eye information":"Informations de l’Œil de verre","Glass Eye sequence":"Séquence de l’Œil de verre","Go back":"Retourner","Minimize player":"Réduire le lecteur","Next archive record":"Registre d’archive suivant","Next case file":"Dossier suivant","Next place":"Lieu suivant","Next track":"Morceau suivant","Play":"Lecture","Previous archive record":"Registre d’archive précédent","Previous case file":"Dossier précédent","Previous place":"Lieu précédent","Previous track":"Morceau précédent","Public World presence":"Lieux dans le monde","Recent personal trace":"Votre parcours récent","The world beyond Montréal":"Le monde au-delà de Montréal","Track list":"Liste des morceaux","What is being pushed right now":"Ce qui est ici en ce moment","World atlas":"Carte du monde","World discovery field":"Lieux à découvrir","World now":"Monde maintenant","Still in the lab":"Toujours dans le labo","STILL IN THE LAB":"TOUJOURS DANS LE LABO","Nothing has been opened here yet.":"Toujours dans le labo.","Nothing is public here yet.":"Toujours dans le labo.","NOTHING IS PUBLIC HERE YET.":"TOUJOURS DANS LE LABO.","The physical layer only shows garments that have a defined production path.":"Toujours dans le labo.","Return":"Retour","This door isn't on the map.":"Cette porte n’est pas sur la carte.","RETURN TO ESCIE":"RETOURNER À ESCIE"},
  es: {"WHAT IS HERE RIGHT NOW.":"LO QUE ESTÁ AQUÍ AHORA.","See how a place, a person, or a song connects.":"Mira cómo se conecta un lugar, una persona o una canción.","QUESTIONS AND THREADS STILL OPEN. FOLLOW WHAT IS HERE.":"PREGUNTAS E HILOS AÚN ABIERTOS. SIGUE LO QUE ESTÁ AQUÍ.","Nothing is here yet.":"Aún no hay nada aquí.","Art categories":"Categorías de arte","Creative forms":"Formas creativas","ESCIE summary":"Resumen de ESCIE","Enter Glass Eye":"Entrar en el Ojo de vidrio","Enter Montréal, Home":"Entrar en Montreal, inicio","Enter Parc-Extension":"Entrar en Parc-Extension","Enter music":"Entrar en la música","Enter places":"Entrar en los lugares","Enter the Archives":"Entrar en los archivos","Enter the Case Files":"Entrar en los expedientes","Explore Montréal":"Explorar Montreal","External signal":"Señal externa","Follow traces":"Seguir las huellas","Go to ESCIE bio":"Ir a la bio de ESCIE","Hear audio work":"Escuchar obras de audio","Index":"Índice","Language":"Idioma","Meet people":"Conocer personas","Montréal skyline doorway":"Entrada con el horizonte de Montreal","Next art category":"Categoría de arte siguiente","Open NOW":"Abrir AHORA","Open THE WORLD":"Abrir EL MUNDO","Open index":"Abrir índice","Previous art category":"Categoría de arte anterior","Read writing":"Leer escritos","See visual work":"Ver obras visuales","Site preferences":"Preferencias del sitio","Switch to light mode":"Cambiar al modo claro","Switch to dark mode":"Cambiar al modo oscuro","The Glass Eye":"El Ojo de vidrio","The World":"El mundo","Three-dimensional globe representing THE WORLD":"Globo tridimensional que representa EL MUNDO","World entry doors":"Entradas del mundo","Authored Montréal district index":"Índice de barrios de Montreal","Celestial context":"Contexto del cielo","Close record":"Cerrar registro","Close symbol":"Cerrar símbolo","Close":"Cerrar","Connected places":"Lugares conectados","Connected places, swipe sideways":"Lugares conectados, desliza de lado","Deeper World discovery field":"Más lugares por descubrir","Deeper record context":"Más sobre este registro","ESCIE Index":"Índice ESCIE","ESCIE identity facets":"Identidad ESCIE","ESCIE social links":"Enlaces sociales de ESCIE","Expand player — drag to move":"Abrir el reproductor — arrastra para mover","Player expanded — drag to move":"Reproductor abierto — arrastra para mover","Audio player":"Reproductor de audio","Video player":"Reproductor de video","Open video player — drag to move":"Abrir el reproductor de video — arrastra para mover","Close video player":"Cerrar el reproductor de video","Fullscreen":"Pantalla completa","Seek":"Buscar","Video screen":"Pantalla de video","Glass Eye actions":"Acciones del Ojo de vidrio","Glass Eye information":"Información del Ojo de vidrio","Glass Eye sequence":"Secuencia del Ojo de vidrio","Go back":"Volver","Minimize player":"Minimizar el reproductor","Next archive record":"Registro de archivo siguiente","Next case file":"Expediente siguiente","Next place":"Lugar siguiente","Next track":"Pista siguiente","Play":"Reproducir","Previous archive record":"Registro de archivo anterior","Previous case file":"Expediente anterior","Previous place":"Lugar anterior","Previous track":"Pista anterior","Public World presence":"Lugares en el mundo","Recent personal trace":"Tu recorrido reciente","The world beyond Montréal":"El mundo más allá de Montreal","Track list":"Lista de pistas","What is being pushed right now":"Lo que está aquí ahora","World atlas":"Mapa del mundo","World discovery field":"Lugares por descubrir","World now":"Mundo ahora","Still in the lab":"Sigue en el laboratorio","STILL IN THE LAB":"SIGUE EN EL LABORATORIO","Nothing has been opened here yet.":"Sigue en el laboratorio.","Nothing is public here yet.":"Sigue en el laboratorio.","NOTHING IS PUBLIC HERE YET.":"SIGUE EN EL LABORATORIO.","The physical layer only shows garments that have a defined production path.":"Sigue en el laboratorio.","Return":"Volver","This door isn't on the map.":"Esta puerta no está en el mapa.","RETURN TO ESCIE":"VOLVER A ESCIE"}
});

/* Deep copy: WORLD atlas, TRACE, CASE, GLASS, kickers, hero doors,
   date conditions, index descriptions. Empty states speak with one
   voice; dashboard jargon is plain in every language, English too. */
const ESCIE_DEEP_TRANSLATIONS = Object.freeze({
  en: {
    "SEE":"SEE", "HEAR":"HEAR", "READ":"READ", "GO":"GO",
    "CONNECT":"CONNECT", "MUSIC":"MUSIC", "PROJECTS":"PROJECTS", "ARCHIVES":"ARCHIVES",
    "CASE FILES":"CASE FILES", "HOME · MONTRÉAL":"HOME · MONTRÉAL", "THE WORLD PLAYER":"THE WORLD PLAYER", "PLAYER":"PLAYER",
    "ESCIE — rapper and artist from Montréal, Québec, Canada. A good person. I'm just not nice. The art speaks for itself. Still in the lab.":"ESCIE — rapper and artist from Montréal, Québec, Canada. A good person. I'm just not nice. The art speaks for itself. Still in the lab.", "THE PRESENT":"THE PRESENT", "CREATION":"CREATION", "THE SHARED WORLD":"THE SHARED WORLD", "What is happening now.":"What is happening now.", "Music, images and film.":"Music, images and film.", "Places and people around Montréal.":"Places and people around Montréal.", "Follow how things connect.":"Follow how things connect.", "What was kept.":"What was kept.", "Look into it.":"Look into it.", "Look closer. Bring a finding.":"Look closer. Bring a finding.", "Who ESCIE is.":"Who ESCIE is.",
    "PRESERVED MEMORY":"PRESERVED MEMORY", "EXAMINATION":"EXAMINATION", "PERCEPTION":"PERCEPTION", "IDENTITY":"IDENTITY",
    "A FIELD GUIDE TO THE WORLD":"A FIELD GUIDE TO THE WORLD", "entries":"entries", "Open":"Open", "Close":"Close",
    "Return to":"Return to", "The current public signal.":"The current public signal.", "Photography, writing, sound, film, drawing, painting, objects and experiments made from life.":"Photography, writing, sound, film, drawing, painting, objects and experiments made from life.", "The living geographic record. Montréal first; locations appear as the world progresses.":"The living geographic record. Montréal first; locations appear as the world progresses.",
    "See, hear, follow, miss, return — and leave something behind.":"See, hear, follow, miss, return — and leave something behind.", "The visible network connecting public records, people, places and signals.":"The visible network connecting public records, people, places and signals.", "Preserved traces, sources, images and records.":"Preserved traces, sources, images and records.", "Open questions, approved evidence, contradictions and unresolved threads.":"Open questions, approved evidence, contradictions and unresolved threads.",
    "The shared place where people, places, moments, objects, and art meet.":"The shared place where people, places, moments, objects, and art meet.", "HOME / THE PLACE WHERE THE WORLD IS HERE.":"HOME / THE PLACE WHERE THE WORLD IS HERE.", "The people inside the World.":"The people inside the World.", "Places with memory, presence, and connection.":"Places with memory, presence, and connection.",
    "Moments that give the World its time.":"Moments that give the World its time.", "Physical things that carry meaning.":"Physical things that carry meaning.", "Where life becomes the medium.":"Where life becomes the medium.", "DEEPER":"DEEPER",
    "The layers beneath the first view.":"The layers beneath the first view.", "Pieces that do not tell the whole story alone.":"Pieces that do not tell the whole story alone.", "Records, sources, and things that can be examined.":"Records, sources, and things that can be examined.", "The physical and human record.":"The physical and human record.",
    "What has been preserved.":"What has been preserved.", "Where separate records begin to touch.":"Where separate records begin to touch.", "The thread you build by moving through what you find.":"The thread you build by moving through what you find.", "Your path through the World.":"Your path through the World.",
    "WORLD THREADS":"WORLD THREADS", "Connections already present between records.":"Connections already present between records.", "CONNECTED RECORDS":"CONNECTED RECORDS", "What becomes related as you discover it.":"What becomes related as you discover it.",
    "DISCOVERIES":"DISCOVERIES", "The marks your passage leaves behind.":"The marks your passage leaves behind.", "Different forms of the same life.":"Different forms of the same life.", "Sound, tracks, and musical work.":"Sound, tracks, and musical work.",
    "Writing, poetry, and language.":"Writing, poetry, and language.", "Drawings, painting, photography, and film.":"Drawings, painting, photography, and film.", "Larger bodies of work.":"Larger bodies of work.", "The forms the World can take when something is kept.":"The forms the World can take when something is kept.",
    "THE EYE":"THE EYE", "The part of the World that lets you look, listen, respond, and return.":"The part of the World that lets you look, listen, respond, and return.", "The screen as an active point of contact.":"The screen as an active point of contact.", "OBSERVE":"OBSERVE",
    "FOLLOW":"FOLLOW", "RETURN":"RETURN", "Questions, evidence, and records that may not resolve cleanly.":"Questions, evidence, and records that may not resolve cleanly.", "EVIDENCE":"EVIDENCE",
    "QUESTIONS":"QUESTIONS", "UNRESOLVED":"UNRESOLVED", "Preserved material that gives the World a memory.":"Preserved material that gives the World a memory.", "DOCUMENTS":"DOCUMENTS",
    "PHOTOGRAPHS":"PHOTOGRAPHS", "AUDIO":"AUDIO", "VIDEO":"VIDEO", "PRESERVED RECORDS":"PRESERVED RECORDS",
    "START HERE":"START HERE", "HOME / PLACE":"HOME / PLACE", "WHERE HOME AND THE WORLD INTERTWINE.":"WHERE HOME AND THE WORLD INTERTWINE.", "WHAT’S HERE":"WHAT’S HERE",
    "Look around first. People, places, moments, objects and art can enter through what is actually here.":"Look around first. People, places, moments, objects and art can enter through what is actually here.", "WANDER":"WANDER", "Return to Montréal home.":"Return to Montréal home.", "Leave the immediate thread and see what exists beyond Home.":"Leave the immediate thread and see what exists beyond Home.",
    "The World gets deeper as you move through it. Nothing here asks you to solve it.":"The World gets deeper as you move through it. Nothing here asks you to solve it.", "ATLAS // THE WORLD":"ATLAS // THE WORLD", "HOME IS A CENTER, NOT AN EDGE.":"HOME IS A CENTER, NOT AN EDGE.", "The globe is the first view. This is what its signal becomes when you enter it: a living set of places, people, moments and things connected around what you chose to notice.":"The globe is the first view. This is what its signal becomes when you enter it: a living set of places, people, moments and things connected around what you chose to notice.",
    "PUBLIC RECORDS":"PUBLIC RECORDS", "PUBLIC LINKS":"PUBLIC LINKS", "HOME LINKS":"HOME LINKS", "direct connections":"direct connections",
    "HOME LINK":"HOME LINK", "OBJECTS":"OBJECTS", "CONNECTIONS":"CONNECTIONS", "LOOK CLOSER":"LOOK CLOSER",
    "PERSON":"PERSON", "LOCATION":"LOCATION", "OBJECT":"OBJECT", "BODY":"BODY",
    "OPEN SPACE":"OPEN SPACE", "The World does not end at Montréal. It simply has not been filled in here yet.":"The World does not end at Montréal. It simply has not been filled in here yet.", "Places enter this threshold as they become part of the public World.":"Places enter this threshold as they become part of the public World.", "BEYOND HOME":"BEYOND HOME",
    "THE WORLD OUTSIDE":"THE WORLD OUTSIDE", "Montréal is where the World is entered from. It is not where the World ends.":"Montréal is where the World is entered from. It is not where the World ends.", "A place beyond Home.":"A place beyond Home.", "THE WORLD KEPT GOING.":"THE WORLD KEPT GOING.",
    "Things may be different from the last time you were here.":"Things may be different from the last time you were here.", "WHILE YOU WERE GONE":"WHILE YOU WERE GONE", "SOMETHING NEW IS HERE.":"SOMETHING NEW IS HERE.", "The World has a new public presence to discover.":"The World has a new public presence to discover.",
    "SEE WHAT CHANGED":"SEE WHAT CHANGED", "YOUR LAST THREAD":"YOUR LAST THREAD", "You can continue from where you left off, or wander somewhere else.":"You can continue from where you left off, or wander somewhere else.", "RETURN TO IT":"RETURN TO IT",
    "OR WANDER":"OR WANDER", "You do not have to follow the thread you left behind.":"You do not have to follow the thread you left behind.", "WANDER THE WORLD":"WANDER THE WORLD", "ANOTHER THREAD":"ANOTHER THREAD",
    "Not everything needs a reason. You can follow this one simply because it is here.":"Not everything needs a reason. You can follow this one simply because it is here.", "FOLLOW IT":"FOLLOW IT", "THE WORLD MOVED.":"THE WORLD MOVED.", "changed since your last visit.":"changed since your last visit.",
    "Weather":"Weather", "Temperature":"Temperature", "Season":"Season", "Light":"Light",
    "Signal":"Signal", "UNDER THIS SKY":"UNDER THIS SKY", "DAYLIGHT":"DAYLIGHT", "NIGHT SKY":"NIGHT SKY",
    "STARS":"STARS", "NEW MOON":"NEW MOON", "WAXING CRESCENT":"WAXING CRESCENT", "FIRST QUARTER":"FIRST QUARTER",
    "WAXING GIBBOUS":"WAXING GIBBOUS", "FULL MOON":"FULL MOON", "WANING GIBBOUS":"WANING GIBBOUS", "LAST QUARTER":"LAST QUARTER",
    "WANING CRESCENT":"WANING CRESCENT", "WINTER":"WINTER", "SPRING":"SPRING", "SUMMER":"SUMMER",
    "AUTUMN":"AUTUMN", "FALL":"FALL", "Winter":"Winter", "Spring":"Spring",
    "Summer":"Summer", "Autumn":"Autumn", "CLOUDY":"CLOUDY", "SNOW":"SNOW",
    "RAIN":"RAIN", "FOG":"FOG", "Monday":"Monday", "Tuesday":"Tuesday",
    "Wednesday":"Wednesday", "Thursday":"Thursday", "Friday":"Friday", "Saturday":"Saturday",
    "Sunday":"Sunday", "January":"January", "February":"February", "March":"March",
    "April":"April", "May":"May", "June":"June", "July":"July",
    "August":"August", "September":"September", "October":"October", "November":"November",
    "December":"December", "Live Montréal clock":"Live Montréal clock", "MONTRÉAL / HERE":"MONTRÉAL / HERE", "THE WORLD IS HERE.":"THE WORLD IS HERE.",
    "MONTRÉAL / DISTRICTS":"MONTRÉAL / DISTRICTS", "DISTRICT":"DISTRICT", "DISTRICTS":"DISTRICTS", "LINKS":"LINKS",
    "YOUR THREAD":"YOUR THREAD", "BACK ONE STEP":"BACK ONE STEP", "CLEAR THREAD":"CLEAR THREAD", "THREAD MAP":"THREAD MAP",
    "DIRECT":"DIRECT", "CONNECTED BY":"CONNECTED BY", "PUBLIC RELATIONSHIPS":"PUBLIC RELATIONSHIPS", "START ANYWHERE.":"START ANYWHERE.",
    "PUBLIC WEB":"PUBLIC WEB", "CONFLICTING RECORDS":"CONFLICTING RECORDS", "THREAD UNRESOLVED":"THREAD UNRESOLVED", "UNKNOWN CONNECTION":"UNKNOWN CONNECTION",
    "THE RECORD CONNECTS THESE TWO POINTS. THE REASON REMAINS OPEN.":"THE RECORD CONNECTS THESE TWO POINTS. THE REASON REMAINS OPEN.", "WHERE THIS THREAD CAN GO":"WHERE THIS THREAD CAN GO", "NO NEXT PUBLIC CONNECTION IS ESTABLISHED YET.":"NO NEXT PUBLIC CONNECTION IS ESTABLISHED YET.", "WHY THIS CONNECTION EXISTS":"WHY THIS CONNECTION EXISTS",
    "FOLLOW THREAD":"FOLLOW THREAD", "FOLLOW THE THREAD.":"FOLLOW THE THREAD.", "THE SPACE BETWEEN THINGS. START WITH ONE RECORD. FOLLOW WHERE IT LEADS.":"THE SPACE BETWEEN THINGS. START WITH ONE RECORD. FOLLOW WHERE IT LEADS.", "FIND A THREAD":"FIND A THREAD",
    "People, places, moments, fragments…":"People, places, moments, fragments…", "ALL CONNECTIONS":"ALL CONNECTIONS", "PUBLIC CONNECTIONS":"PUBLIC CONNECTIONS", "BRING A FINDING THROUGH GLASS EYE":"BRING A FINDING THROUGH GLASS EYE",
    "EVERYTHING CAN CONNECT. NOTHING CONNECTS WITHOUT A REASON.":"EVERYTHING CAN CONNECT. NOTHING CONNECTS WITHOUT A REASON.", "NO CONNECTIONS YET":"NO CONNECTIONS YET", "VERIFIED":"VERIFIED", "UNVERIFIED":"UNVERIFIED",
    "place":"place", "person":"person", "moment":"moment", "object":"object",
    "fragment":"fragment", "body":"body", "proof":"proof", "record":"record",
    "archive":"archive", "investigation":"investigation", "THE CASE FILES / OPEN":"THE CASE FILES / OPEN", "QUESTIONS BEFORE ANSWERS.":"QUESTIONS BEFORE ANSWERS.",
    "This is the place for questions that matter. A case can gather evidence, contradictions, sources, context and unresolved material without forcing a conclusion.":"This is the place for questions that matter. A case can gather evidence, contradictions, sources, context and unresolved material without forcing a conclusion.", "CHECK":"CHECK", "LEAVE":"LEAVE", "What does the record still not explain?":"What does the record still not explain?",
    "What can be documented, sourced or reviewed?":"What can be documented, sourced or reviewed?", "What remains open without being turned into fact?":"What remains open without being turned into fact?", "OPEN CASE FILE":"OPEN CASE FILE", "OPEN CASE FILES":"OPEN CASE FILES",
    "QUESTIONS STAY OPEN UNTIL THE RECORD CAN SUPPORT AN ANSWER.":"QUESTIONS STAY OPEN UNTIL THE RECORD CAN SUPPORT AN ANSWER.", "CONTRADICTIONS":"CONTRADICTIONS", "THE GLASS EYE":"THE GLASS EYE", "What you notice, hear and follow belongs to your journey here.":"What you notice, hear and follow belongs to your journey here.",
    "SEE WHAT I SAW":"SEE WHAT I SAW", "FOLLOW MY THREAD":"FOLLOW MY THREAD", "RETURN TO THE WORLD":"RETURN TO THE WORLD", "ⓘ INFO":"ⓘ INFO",
    "LAST SIGNAL":"LAST SIGNAL", "YOUR PATH":"YOUR PATH", "The Glass Eye is the audience eye: a place to look through the screen, follow what catches you, and leave with your own path.":"The Glass Eye is the audience eye: a place to look through the screen, follow what catches you, and leave with your own path.", "PLAY THE SIGNAL":"PLAY THE SIGNAL",
    "YOU ARE BACK. YOUR PATH IS STILL HERE.":"YOU ARE BACK. YOUR PATH IS STILL HERE.", "YOUR PATH IS STILL HERE.":"YOUR PATH IS STILL HERE.", "YOU ARE HERE. NOTHING HAS BEEN DECIDED FOR YOU.":"YOU ARE HERE. NOTHING HAS BEEN DECIDED FOR YOU.", "NONE RECORDED":"NONE RECORDED",
    "NO THREAD YET":"NO THREAD YET", "YOU LOOKED":"YOU LOOKED", "YOU LISTENED":"YOU LISTENED", "YOU FOLLOWED":"YOU FOLLOWED",
    "YOU RETURNED":"YOU RETURNED", "YOU MOVED":"YOU MOVED", "VIEWER STATE IS LOCAL. PUBLIC RECORD IS APPROVED SEPARATELY.":"VIEWER STATE IS LOCAL. PUBLIC RECORD IS APPROVED SEPARATELY.", "PARTICIPATION / THE RECORD IS OPEN":"PARTICIPATION / THE RECORD IS OPEN",
    "LEAVE SOMETHING BEHIND.":"LEAVE SOMETHING BEHIND.", "Post a comment, fan theory, finding, mention or media. Submissions are reviewed before anything enters the public record.":"Post a comment, fan theory, finding, mention or media. Submissions are reviewed before anything enters the public record.", "YOU NOTICE":"YOU NOTICE", "YOU SEND":"YOU SEND",
    "WE REVIEW":"WE REVIEW", "CONTRIBUTE":"CONTRIBUTE", "Something catches your eye, ear or memory.":"Something catches your eye, ear or memory.", "Leave a theory, finding, mention, comment or media.":"Leave a theory, finding, mention, comment or media.",
    "Approved material can enter the public record and create new connections.":"Approved material can enter the public record and create new connections.", "SUBMISSION TYPE":"SUBMISSION TYPE", "NAME / ALIAS":"NAME / ALIAS", "LOCATION / CONTEXT":"LOCATION / CONTEXT",
    "YOUR CONTRIBUTION":"YOUR CONTRIBUTION", "UPLOAD PHOTO / VIDEO / AUDIO":"UPLOAD PHOTO / VIDEO / AUDIO", "What did you see, hear, find or think?":"What did you see, hear, find or think?", "SUBMIT TO THE GLASS EYE":"SUBMIT TO THE GLASS EYE",
    "APPROVED PUBLIC CONTRIBUTIONS":"APPROVED PUBLIC CONTRIBUTIONS", "LOADING…":"LOADING…", "OPEN APPROVED MEDIA":"OPEN APPROVED MEDIA", "SENDING…":"SENDING…",
    "Approved Glass Eye contribution":"Approved Glass Eye contribution", "Glass Eye primary YouTube window":"Glass Eye primary YouTube window", "Start with a place. See what it is connected to.":"Start with a place. See what it is connected to.", "Start in Parc-Extension":"Start in Parc-Extension","Snow on balconies, métro stairs in slush, French and English switching mid-sentence.":"Snow on balconies, métro stairs in slush, French and English switching mid-sentence.","Saint-Laurent under the arch, Jean-Talon market crates, espresso cups and bakery boxes on the walk home.":"Saint-Laurent under the arch, Jean-Talon market crates, espresso cups and bakery boxes on the walk home.","Hutchison and Jean-Talon, walk-ups and spiral stairs, many languages on one winter block.":"Hutchison and Jean-Talon, walk-ups and spiral stairs, many languages on one winter block.","Saint-Laurent and Bernard, the bagel line, alley studios and bikes locked through snow.":"Saint-Laurent and Bernard, the bagel line, alley studios and bikes locked through snow.","Beaubien and Masson, family streets, balconies and corner dépanneurs under early dark.":"Beaubien and Masson, family streets, balconies and corner dépanneurs under early dark.","Songs and recordings.":"Songs and recordings.","Writing and lyrics.":"Writing and lyrics.","Images and film.":"Images and film.","Projects and collaborations.":"Projects and collaborations.","Follow the connections.":"Follow the connections.","Neighbourhoods, corners, and rooms.":"Neighbourhoods, corners, and rooms.","Snow, métro stairs, French and English.":"Snow, métro stairs, French and English.",
    "PLAYBACK STARTED. LISTEN.":"PLAYBACK STARTED. LISTEN.", "PLAYBACK PAUSED.":"PLAYBACK PAUSED.", "STARTING PLAYBACK. LISTEN.":"STARTING PLAYBACK. LISTEN.", "PLAYBACK COULD NOT START.":"PLAYBACK COULD NOT START.",
    "YOU LOOKED. THAT IS NOW PART OF YOUR PATH.":"YOU LOOKED. THAT IS NOW PART OF YOUR PATH.", "YOU CHOSE A THREAD. FOLLOW IT OR LEAVE IT.":"YOU CHOSE A THREAD. FOLLOW IT OR LEAVE IT.", "YOU LEFT. THE EYE REMEMBERS YOUR SIDE OF THE SCREEN.":"YOU LEFT. THE EYE REMEMBERS YOUR SIDE OF THE SCREEN.", "Nothing is here yet.":"Still in the lab.",
    "Nothing has been opened yet.":"Still in the lab.", "THE PUBLIC WEB IS QUIET":"STILL IN THE LAB", "NO PUBLIC THREADS HAVE BEEN ESTABLISHED HERE YET.":"STILL IN THE LAB.", "The system stays honest when a connection does not exist. Public findings can enter through Glass Eye and become a thread only after they earn a place in the record.":"Nothing is invented here. A finding can enter through Glass Eye and become a thread only after it earns a place in the record.",
    "THE ARCHIVE IS BEING PRESERVED. PUBLIC TRACES WILL APPEAR WHEN THEY ENTER THE ARCHIVE.":"STILL IN THE LAB.", "NO APPROVED CONTRIBUTIONS YET.":"STILL IN THE LAB.", "NO APPROVED AUDIO IS AVAILABLE YET.":"STILL IN THE LAB.", "THE WORK EXISTS. IT HAS NOT BEEN TRANSMITTED HERE YET.":"STILL IN THE LAB.",
    "THE WORDS EXIST. THEY HAVE NOT BEEN TRANSMITTED HERE YET.":"STILL IN THE LAB.", "THE VISUAL WORK EXISTS. IT HAS NOT BEEN TRANSMITTED HERE YET.":"STILL IN THE LAB.", "THE WORK IS BEING PREPARED.":"STILL IN THE LAB.", "NO PUBLIC WORK RECORDS YET.":"STILL IN THE LAB.",
    "Nothing is visibly present yet.":"Still in the lab.", "NETWORK DENSITY":"HOW CONNECTED IT IS", "SELECT A NODE TO ENTER IT":"CHOOSE ONE TO ENTER", "ANY CONNECTED NODE":"ANYTHING CONNECTED",
    "STARTING NODE":"WHERE YOU START", "Select a connected node to see its immediate neighbours. The map only draws relationships that the public record actually establishes.":"Choose something connected to see what sits beside it. The map only draws links the public record actually establishes.", "MONTRÉAL / SIGNAL FIELD / HERE":"MONTRÉAL / THE SIGNAL / HERE", "DISCOVER BY METADATA":"LOOK CLOSER",
    "TRACE / CONNECTION LEDGER":"TRACE / THE CONNECTIONS", "EXPLORE THE NETWORK":"FOLLOW THE CONNECTIONS", "NODES":"POINTS", "LOCAL / PRIVATE / NON-CANONICAL":"YOURS ONLY · NOT PART OF THE RECORD",
    "LOCAL · PRIVATE · NON-CANONICAL":"YOURS ONLY · NOT PART OF THE RECORD", "LOCAL MEMORY / NON-CANONICAL":"YOUR MEMORY · NOT PART OF THE RECORD", "VIEWER LAYER / LOCAL MEMORY":"YOUR SIDE / YOUR MEMORY", "GLASS EYE / PRIMARY WINDOW":"GLASS EYE / WATCH",
    "ESCIE WORLD ENGINE":"THE WORLD", "PLAYER DISCOVERY · NOT CANONICAL PROOF":"YOU FOUND THIS · NOT PROOF", "NO CANON":"NOT PART OF THE RECORD", "NO CENTRAL HISTORY":"NO SINGLE HISTORY",
    "RECEIVED. HELD FOR REVIEW — NOT CANON.":"RECEIVED. HELD FOR REVIEW.",
    "INDEX":"INDEX",
    "What is here right now":"What is here right now",
    "WORK":"WORK",
    "START":"START",
    "MISS":"MISS",
    "FRAGMENT":"FRAGMENT",
    "Home.":"Home.",
    "Return to the surface":"Return to the surface",
    "Follow the thread":"Follow the thread",
    "INVESTIGATIONS":"INVESTIGATIONS",
    "MONTRÉAL / NOW":"MONTRÉAL / NOW",
    "THE PARTICIPANT EYE":"THE PARTICIPANT EYE",
    "PUBLIC TRACE":"PUBLIC TRACE",
    "OPEN QUESTIONS":"OPEN QUESTIONS",
    "THE FATHER / THE MAN / THE MONSTER":"THE FATHER / THE MAN / THE MONSTER",
    "EXISTENCE":"EXISTENCE",
    "PRESENCE":"PRESENCE",
    "TIME":"TIME",
    "LIFE":"LIFE",
    "EXPERIENCE":"EXPERIENCE",
    "INTERPRETATION":"INTERPRETATION",
    "PERSPECTIVE":"PERSPECTIVE",
    "VISITOR":"VISITOR",
    "PARTICIPATION":"PARTICIPATION",
    "MEMORY":"MEMORY",
    "OUTSIDE WORLD":"OUTSIDE WORLD",
    "CURRENT STATE":"CURRENT STATE",
  },
  fr: {
    "SEE":"VOIR", "HEAR":"ENTENDRE", "READ":"LIRE", "GO":"ALLER",
    "CONNECT":"SE CONNECTER", "MUSIC":"MUSIQUE", "PROJECTS":"PROJETS", "ARCHIVES":"ARCHIVES",
    "CASE FILES":"DOSSIERS", "HOME · MONTRÉAL":"ACCUEIL · MONTRÉAL", "THE WORLD PLAYER":"LE LECTEUR DU MONDE", "PLAYER":"LECTEUR",
    "ESCIE — rapper and artist from Montréal, Québec, Canada. A good person. I'm just not nice. The art speaks for itself. Still in the lab.":"ESCIE — rappeur et artiste de Montréal, Québec, Canada. Une bonne personne. Je ne suis simplement pas gentil. L’art parle de lui-même. Toujours dans le labo.", "THE PRESENT":"LE PRÉSENT", "CREATION":"CRÉATION", "THE SHARED WORLD":"LE MONDE PARTAGÉ", "What is happening now.":"Ce qui se passe maintenant.", "Music, images and film.":"Musique, images et film.", "Places and people around Montréal.":"Lieux et gens autour de Montréal.", "Follow how things connect.":"Suis comment les choses se relient.", "What was kept.":"Ce qui a été gardé.", "Look into it.":"Examine-le.", "Look closer. Bring a finding.":"Regarde de plus près. Apporte une trouvaille.", "Who ESCIE is.":"Qui est ESCIE.",
    "PRESERVED MEMORY":"MÉMOIRE PRÉSERVÉE", "EXAMINATION":"EXAMEN", "PERCEPTION":"PERCEPTION", "IDENTITY":"IDENTITÉ",
    "A FIELD GUIDE TO THE WORLD":"UN GUIDE DU MONDE", "entries":"entrées", "Open":"Ouvrir", "Close":"Fermer",
    "Return to":"Retourner à", "The current public signal.":"Le signal public actuel.", "Photography, writing, sound, film, drawing, painting, objects and experiments made from life.":"Photographie, écriture, son, film, dessin, peinture, objets et expériences faits à partir de la vie.", "The living geographic record. Montréal first; locations appear as the world progresses.":"Le registre vivant des lieux. Montréal d’abord; les lieux apparaissent à mesure que le monde avance.",
    "See, hear, follow, miss, return — and leave something behind.":"Voir, entendre, suivre, manquer, revenir — et laisser quelque chose derrière.", "The visible network connecting public records, people, places and signals.":"Le réseau visible qui relie registres publics, personnes, lieux et signaux.", "Preserved traces, sources, images and records.":"Traces, sources, images et registres préservés.", "Open questions, approved evidence, contradictions and unresolved threads.":"Questions ouvertes, preuves approuvées, contradictions et fils non résolus.",
    "The shared place where people, places, moments, objects, and art meet.":"Le lieu partagé où personnes, lieux, moments, objets et art se rencontrent.", "HOME / THE PLACE WHERE THE WORLD IS HERE.":"ACCUEIL / LE LIEU OÙ LE MONDE EST ICI.", "The people inside the World.":"Les personnes dans le monde.", "Places with memory, presence, and connection.":"Des lieux avec mémoire, présence et liens.",
    "Moments that give the World its time.":"Les moments qui donnent son temps au monde.", "Physical things that carry meaning.":"Des choses physiques qui portent un sens.", "Where life becomes the medium.":"Là où la vie devient le médium.", "DEEPER":"PLUS LOIN",
    "The layers beneath the first view.":"Les couches sous le premier regard.", "Pieces that do not tell the whole story alone.":"Des pièces qui, seules, ne racontent pas toute l’histoire.", "Records, sources, and things that can be examined.":"Registres, sources et choses qu’on peut examiner.", "The physical and human record.":"Le registre physique et humain.",
    "What has been preserved.":"Ce qui a été préservé.", "Where separate records begin to touch.":"Là où des registres séparés commencent à se toucher.", "The thread you build by moving through what you find.":"Le fil que vous construisez en avançant dans ce que vous trouvez.", "Your path through the World.":"Votre parcours dans le monde.",
    "WORLD THREADS":"FILS DU MONDE", "Connections already present between records.":"Les liens déjà présents entre les registres.", "CONNECTED RECORDS":"REGISTRES CONNECTÉS", "What becomes related as you discover it.":"Ce qui se relie à mesure que vous le découvrez.",
    "DISCOVERIES":"DÉCOUVERTES", "The marks your passage leaves behind.":"Les marques que votre passage laisse derrière.", "Different forms of the same life.":"Différentes formes de la même vie.", "Sound, tracks, and musical work.":"Son, morceaux et travail musical.",
    "Writing, poetry, and language.":"Écriture, poésie et langue.", "Drawings, painting, photography, and film.":"Dessins, peinture, photographie et film.", "Larger bodies of work.":"Des corpus d’œuvres plus vastes.", "The forms the World can take when something is kept.":"Les formes que le monde peut prendre quand quelque chose est gardé.",
    "THE EYE":"L’ŒIL", "The part of the World that lets you look, listen, respond, and return.":"La partie du monde qui vous laisse regarder, écouter, répondre et revenir.", "The screen as an active point of contact.":"L’écran comme point de contact actif.", "OBSERVE":"OBSERVER",
    "FOLLOW":"SUIVRE", "RETURN":"RETOUR", "Questions, evidence, and records that may not resolve cleanly.":"Questions, preuves et registres qui ne se résolvent peut-être pas nettement.", "EVIDENCE":"PREUVES",
    "QUESTIONS":"QUESTIONS", "UNRESOLVED":"NON RÉSOLU", "Preserved material that gives the World a memory.":"Le matériel préservé qui donne une mémoire au monde.", "DOCUMENTS":"DOCUMENTS",
    "PHOTOGRAPHS":"PHOTOGRAPHIES", "AUDIO":"AUDIO", "VIDEO":"VIDÉO", "PRESERVED RECORDS":"REGISTRES PRÉSERVÉS",
    "START HERE":"COMMENCER ICI", "HOME / PLACE":"ACCUEIL / LIEU", "WHERE HOME AND THE WORLD INTERTWINE.":"LÀ OÙ L’ACCUEIL ET LE MONDE S’ENTRECROISENT.", "WHAT’S HERE":"CE QUI EST ICI",
    "Look around first. People, places, moments, objects and art can enter through what is actually here.":"Regardez d’abord autour de vous. Personnes, lieux, moments, objets et art peuvent entrer par ce qui est vraiment ici.", "WANDER":"ERRER", "Return to Montréal home.":"Retourner à l’accueil de Montréal.", "Leave the immediate thread and see what exists beyond Home.":"Quittez le fil immédiat et voyez ce qui existe au-delà de l’accueil.",
    "The World gets deeper as you move through it. Nothing here asks you to solve it.":"Le monde devient plus profond à mesure que vous y avancez. Rien ici ne vous demande de le résoudre.", "ATLAS // THE WORLD":"ATLAS // LE MONDE", "HOME IS A CENTER, NOT AN EDGE.":"L’ACCUEIL EST UN CENTRE, PAS UN BORD.", "The globe is the first view. This is what its signal becomes when you enter it: a living set of places, people, moments and things connected around what you chose to notice.":"Le globe est le premier regard. Voici ce que son signal devient quand vous y entrez : un ensemble vivant de lieux, de personnes, de moments et de choses reliés autour de ce que vous avez choisi de remarquer.",
    "PUBLIC RECORDS":"REGISTRES PUBLICS", "PUBLIC LINKS":"LIENS PUBLICS", "HOME LINKS":"LIENS À L’ACCUEIL", "direct connections":"liens directs",
    "HOME LINK":"LIEN À L’ACCUEIL", "OBJECTS":"OBJETS", "CONNECTIONS":"CONNEXIONS", "LOOK CLOSER":"REGARDER DE PLUS PRÈS",
    "PERSON":"PERSONNE", "LOCATION":"LIEU", "OBJECT":"OBJET", "BODY":"ENSEMBLE",
    "OPEN SPACE":"ESPACE OUVERT", "The World does not end at Montréal. It simply has not been filled in here yet.":"Le monde ne s’arrête pas à Montréal. Il n’a simplement pas encore été rempli ici.", "Places enter this threshold as they become part of the public World.":"Les lieux entrent par ce seuil à mesure qu’ils font partie du monde public.", "BEYOND HOME":"AU-DELÀ DE L’ACCUEIL",
    "THE WORLD OUTSIDE":"LE MONDE DEHORS", "Montréal is where the World is entered from. It is not where the World ends.":"C’est depuis Montréal qu’on entre dans le monde. Ce n’est pas là que le monde se termine.", "A place beyond Home.":"Un lieu au-delà de l’accueil.", "THE WORLD KEPT GOING.":"LE MONDE A CONTINUÉ.",
    "Things may be different from the last time you were here.":"Les choses ont peut-être changé depuis votre dernière visite.", "WHILE YOU WERE GONE":"PENDANT VOTRE ABSENCE", "SOMETHING NEW IS HERE.":"QUELQUE CHOSE DE NOUVEAU EST ICI.", "The World has a new public presence to discover.":"Le monde a une nouvelle présence publique à découvrir.",
    "SEE WHAT CHANGED":"VOIR CE QUI A CHANGÉ", "YOUR LAST THREAD":"VOTRE DERNIER FIL", "You can continue from where you left off, or wander somewhere else.":"Vous pouvez continuer là où vous vous étiez arrêté, ou errer ailleurs.", "RETURN TO IT":"Y RETOURNER",
    "OR WANDER":"OU ERRER", "You do not have to follow the thread you left behind.":"Vous n’avez pas à suivre le fil que vous avez laissé derrière.", "WANDER THE WORLD":"ERRER DANS LE MONDE", "ANOTHER THREAD":"UN AUTRE FIL",
    "Not everything needs a reason. You can follow this one simply because it is here.":"Tout n’a pas besoin d’une raison. Vous pouvez suivre celui-ci simplement parce qu’il est ici.", "FOLLOW IT":"LE SUIVRE", "THE WORLD MOVED.":"LE MONDE A BOUGÉ.", "changed since your last visit.":"a changé depuis votre dernière visite.",
    "Weather":"Météo", "Temperature":"Température", "Season":"Saison", "Light":"Lumière",
    "Signal":"Signal", "UNDER THIS SKY":"SOUS CE CIEL", "DAYLIGHT":"LUMIÈRE DU JOUR", "NIGHT SKY":"CIEL DE NUIT",
    "STARS":"ÉTOILES", "NEW MOON":"NOUVELLE LUNE", "WAXING CRESCENT":"PREMIER CROISSANT", "FIRST QUARTER":"PREMIER QUARTIER",
    "WAXING GIBBOUS":"GIBBEUSE CROISSANTE", "FULL MOON":"PLEINE LUNE", "WANING GIBBOUS":"GIBBEUSE DÉCROISSANTE", "LAST QUARTER":"DERNIER QUARTIER",
    "WANING CRESCENT":"DERNIER CROISSANT", "WINTER":"HIVER", "SPRING":"PRINTEMPS", "SUMMER":"ÉTÉ",
    "AUTUMN":"AUTOMNE", "FALL":"AUTOMNE", "Winter":"Hiver", "Spring":"Printemps",
    "Summer":"Été", "Autumn":"Automne", "CLOUDY":"NUAGEUX", "SNOW":"NEIGE",
    "RAIN":"PLUIE", "FOG":"BROUILLARD", "Monday":"lundi", "Tuesday":"mardi",
    "Wednesday":"mercredi", "Thursday":"jeudi", "Friday":"vendredi", "Saturday":"samedi",
    "Sunday":"dimanche", "January":"janvier", "February":"février", "March":"mars",
    "April":"avril", "May":"mai", "June":"juin", "July":"juillet",
    "August":"août", "September":"septembre", "October":"octobre", "November":"novembre",
    "December":"décembre", "Live Montréal clock":"Horloge de Montréal en direct", "MONTRÉAL / HERE":"MONTRÉAL / ICI", "THE WORLD IS HERE.":"LE MONDE EST ICI.",
    "MONTRÉAL / DISTRICTS":"MONTRÉAL / QUARTIERS", "DISTRICT":"QUARTIER", "DISTRICTS":"QUARTIERS", "LINKS":"LIENS",
    "YOUR THREAD":"VOTRE FIL", "BACK ONE STEP":"RECULER D’UN PAS", "CLEAR THREAD":"EFFACER LE FIL", "THREAD MAP":"CARTE DU FIL",
    "DIRECT":"DIRECTES", "CONNECTED BY":"RELIÉ PAR", "PUBLIC RELATIONSHIPS":"LIENS PUBLICS", "START ANYWHERE.":"COMMENCEZ N’IMPORTE OÙ.",
    "PUBLIC WEB":"TOILE PUBLIQUE", "CONFLICTING RECORDS":"REGISTRES CONTRADICTOIRES", "THREAD UNRESOLVED":"FIL NON RÉSOLU", "UNKNOWN CONNECTION":"LIEN INCONNU",
    "THE RECORD CONNECTS THESE TWO POINTS. THE REASON REMAINS OPEN.":"LE REGISTRE RELIE CES DEUX POINTS. LA RAISON RESTE OUVERTE.", "WHERE THIS THREAD CAN GO":"OÙ CE FIL PEUT ALLER", "NO NEXT PUBLIC CONNECTION IS ESTABLISHED YET.":"AUCUN PROCHAIN LIEN PUBLIC N’EST ENCORE ÉTABLI.", "WHY THIS CONNECTION EXISTS":"POURQUOI CE LIEN EXISTE",
    "FOLLOW THREAD":"SUIVRE LE FIL", "FOLLOW THE THREAD.":"SUIVEZ LE FIL.", "THE SPACE BETWEEN THINGS. START WITH ONE RECORD. FOLLOW WHERE IT LEADS.":"L’ESPACE ENTRE LES CHOSES. COMMENCEZ PAR UN REGISTRE. SUIVEZ OÙ IL MÈNE.", "FIND A THREAD":"TROUVER UN FIL",
    "People, places, moments, fragments…":"Personnes, lieux, moments, fragments…", "ALL CONNECTIONS":"TOUTES LES CONNEXIONS", "PUBLIC CONNECTIONS":"LIENS PUBLICS", "BRING A FINDING THROUGH GLASS EYE":"APPORTER UNE DÉCOUVERTE VIA L’ŒIL DE VERRE",
    "EVERYTHING CAN CONNECT. NOTHING CONNECTS WITHOUT A REASON.":"TOUT PEUT SE RELIER. RIEN NE SE RELIE SANS RAISON.", "NO CONNECTIONS YET":"AUCUN LIEN POUR L’INSTANT", "VERIFIED":"VÉRIFIÉ", "UNVERIFIED":"NON VÉRIFIÉ",
    "place":"lieu", "person":"personne", "moment":"moment", "object":"objet",
    "fragment":"fragment", "body":"ensemble", "proof":"preuve", "record":"registre",
    "archive":"archive", "investigation":"dossier", "THE CASE FILES / OPEN":"LES DOSSIERS / OUVERTS", "QUESTIONS BEFORE ANSWERS.":"LES QUESTIONS AVANT LES RÉPONSES.",
    "This is the place for questions that matter. A case can gather evidence, contradictions, sources, context and unresolved material without forcing a conclusion.":"C’est le lieu des questions qui comptent. Un dossier peut rassembler preuves, contradictions, sources, contexte et matériel non résolu sans forcer de conclusion.", "CHECK":"VÉRIFIER", "LEAVE":"LAISSER", "What does the record still not explain?":"Qu’est-ce que le registre n’explique toujours pas?",
    "What can be documented, sourced or reviewed?":"Qu’est-ce qui peut être documenté, sourcé ou examiné?", "What remains open without being turned into fact?":"Qu’est-ce qui reste ouvert sans devenir un fait?", "OPEN CASE FILE":"DOSSIER OUVERT", "OPEN CASE FILES":"DOSSIERS OUVERTS",
    "QUESTIONS STAY OPEN UNTIL THE RECORD CAN SUPPORT AN ANSWER.":"LES QUESTIONS RESTENT OUVERTES JUSQU’À CE QUE LE REGISTRE PUISSE SOUTENIR UNE RÉPONSE.", "CONTRADICTIONS":"CONTRADICTIONS", "THE GLASS EYE":"L’ŒIL DE VERRE", "What you notice, hear and follow belongs to your journey here.":"Ce que vous remarquez, entendez et suivez appartient à votre parcours ici.",
    "SEE WHAT I SAW":"VOIR CE QUE J’AI VU", "FOLLOW MY THREAD":"SUIVRE MON FIL", "RETURN TO THE WORLD":"RETOURNER AU MONDE", "ⓘ INFO":"ⓘ INFOS",
    "LAST SIGNAL":"DERNIER SIGNAL", "YOUR PATH":"VOTRE PARCOURS", "The Glass Eye is the audience eye: a place to look through the screen, follow what catches you, and leave with your own path.":"L’Œil de verre est l’œil du public : un lieu pour regarder à travers l’écran, suivre ce qui vous attrape et repartir avec votre propre parcours.", "PLAY THE SIGNAL":"ÉCOUTER LE SIGNAL",
    "YOU ARE BACK. YOUR PATH IS STILL HERE.":"VOUS ÊTES DE RETOUR. VOTRE PARCOURS EST TOUJOURS ICI.", "YOUR PATH IS STILL HERE.":"VOTRE PARCOURS EST TOUJOURS ICI.", "YOU ARE HERE. NOTHING HAS BEEN DECIDED FOR YOU.":"VOUS ÊTES ICI. RIEN N’A ÉTÉ DÉCIDÉ POUR VOUS.", "NONE RECORDED":"RIEN D’ENREGISTRÉ",
    "NO THREAD YET":"AUCUN FIL POUR L’INSTANT", "YOU LOOKED":"VOUS AVEZ REGARDÉ", "YOU LISTENED":"VOUS AVEZ ÉCOUTÉ", "YOU FOLLOWED":"VOUS AVEZ SUIVI",
    "YOU RETURNED":"VOUS ÊTES REVENU", "YOU MOVED":"VOUS AVEZ BOUGÉ", "VIEWER STATE IS LOCAL. PUBLIC RECORD IS APPROVED SEPARATELY.":"VOTRE PARCOURS RESTE SUR CET APPAREIL. LE REGISTRE PUBLIC EST APPROUVÉ SÉPARÉMENT.", "PARTICIPATION / THE RECORD IS OPEN":"PARTICIPATION / LE REGISTRE EST OUVERT",
    "LEAVE SOMETHING BEHIND.":"LAISSEZ QUELQUE CHOSE DERRIÈRE.", "Post a comment, fan theory, finding, mention or media. Submissions are reviewed before anything enters the public record.":"Publiez un commentaire, une théorie, une découverte, une mention ou un média. Les contributions sont examinées avant que quoi que ce soit entre dans le registre public.", "YOU NOTICE":"VOUS REMARQUEZ", "YOU SEND":"VOUS ENVOYEZ",
    "WE REVIEW":"NOUS EXAMINONS", "CONTRIBUTE":"CONTRIBUER", "Something catches your eye, ear or memory.":"Quelque chose attrape votre œil, votre oreille ou votre mémoire.", "Leave a theory, finding, mention, comment or media.":"Laissez une théorie, une découverte, une mention, un commentaire ou un média.",
    "Approved material can enter the public record and create new connections.":"Le matériel approuvé peut entrer dans le registre public et créer de nouveaux liens.", "SUBMISSION TYPE":"TYPE DE CONTRIBUTION", "NAME / ALIAS":"NOM / ALIAS", "LOCATION / CONTEXT":"LIEU / CONTEXTE",
    "YOUR CONTRIBUTION":"VOTRE CONTRIBUTION", "UPLOAD PHOTO / VIDEO / AUDIO":"TÉLÉVERSER PHOTO / VIDÉO / AUDIO", "What did you see, hear, find or think?":"Qu’avez-vous vu, entendu, trouvé ou pensé?", "SUBMIT TO THE GLASS EYE":"ENVOYER À L’ŒIL DE VERRE",
    "APPROVED PUBLIC CONTRIBUTIONS":"CONTRIBUTIONS PUBLIQUES APPROUVÉES", "LOADING…":"CHARGEMENT…", "OPEN APPROVED MEDIA":"OUVRIR LE MÉDIA APPROUVÉ", "SENDING…":"ENVOI…",
    "Approved Glass Eye contribution":"Contribution approuvée de l’Œil de verre", "Glass Eye primary YouTube window":"Fenêtre YouTube principale de l’Œil de verre", "Start with a place. See what it is connected to.":"Commencez par un lieu. Voyez à quoi il est relié.", "Start in Parc-Extension":"Commencer à Parc-Extension","Snow on balconies, métro stairs in slush, French and English switching mid-sentence.":"Neige sur les balcons, escaliers du métro dans la sloche, français et anglais qui se croisent en pleine phrase.","Saint-Laurent under the arch, Jean-Talon market crates, espresso cups and bakery boxes on the walk home.":"Saint-Laurent sous l’arche, caisses du marché Jean-Talon, espressos et boîtes de boulangerie sur le chemin du retour.","Hutchison and Jean-Talon, walk-ups and spiral stairs, many languages on one winter block.":"Hutchison et Jean-Talon, immeubles et escaliers en spirale, plusieurs langues sur un même pâté de maisons en hiver.","Saint-Laurent and Bernard, the bagel line, alley studios and bikes locked through snow.":"Saint-Laurent et Bernard, la file pour les bagels, studios de ruelle et vélos cadenassés dans la neige.","Beaubien and Masson, family streets, balconies and corner dépanneurs under early dark.":"Beaubien et Masson, rues familiales, balcons et dépanneurs de coin à la tombée du jour.","Songs and recordings.":"Chansons et enregistrements.","Writing and lyrics.":"Écriture et paroles.","Images and film.":"Images et film.","Projects and collaborations.":"Projets et collaborations.","Follow the connections.":"Suis les liens.","Neighbourhoods, corners, and rooms.":"Quartiers, coins de rue et pièces.","Snow, métro stairs, French and English.":"Neige, escaliers du métro, français et anglais.",
    "PLAYBACK STARTED. LISTEN.":"LECTURE COMMENCÉE. ÉCOUTEZ.", "PLAYBACK PAUSED.":"LECTURE EN PAUSE.", "STARTING PLAYBACK. LISTEN.":"DÉBUT DE LA LECTURE. ÉCOUTEZ.", "PLAYBACK COULD NOT START.":"LA LECTURE N’A PAS PU COMMENCER.",
    "YOU LOOKED. THAT IS NOW PART OF YOUR PATH.":"VOUS AVEZ REGARDÉ. CELA FAIT MAINTENANT PARTIE DE VOTRE PARCOURS.", "YOU CHOSE A THREAD. FOLLOW IT OR LEAVE IT.":"VOUS AVEZ CHOISI UN FIL. SUIVEZ-LE OU LAISSEZ-LE.", "YOU LEFT. THE EYE REMEMBERS YOUR SIDE OF THE SCREEN.":"VOUS ÊTES PARTI. L’ŒIL SE SOUVIENT DE VOTRE CÔTÉ DE L’ÉCRAN.", "Nothing is here yet.":"Toujours dans le labo.",
    "Nothing has been opened yet.":"Toujours dans le labo.", "THE PUBLIC WEB IS QUIET":"TOUJOURS DANS LE LABO", "NO PUBLIC THREADS HAVE BEEN ESTABLISHED HERE YET.":"TOUJOURS DANS LE LABO.", "The system stays honest when a connection does not exist. Public findings can enter through Glass Eye and become a thread only after they earn a place in the record.":"Rien n’est inventé ici. Une découverte peut entrer par l’Œil de verre et devenir un fil seulement après avoir gagné sa place dans le registre.",
    "THE ARCHIVE IS BEING PRESERVED. PUBLIC TRACES WILL APPEAR WHEN THEY ENTER THE ARCHIVE.":"TOUJOURS DANS LE LABO.", "NO APPROVED CONTRIBUTIONS YET.":"TOUJOURS DANS LE LABO.", "NO APPROVED AUDIO IS AVAILABLE YET.":"TOUJOURS DANS LE LABO.", "THE WORK EXISTS. IT HAS NOT BEEN TRANSMITTED HERE YET.":"TOUJOURS DANS LE LABO.",
    "THE WORDS EXIST. THEY HAVE NOT BEEN TRANSMITTED HERE YET.":"TOUJOURS DANS LE LABO.", "THE VISUAL WORK EXISTS. IT HAS NOT BEEN TRANSMITTED HERE YET.":"TOUJOURS DANS LE LABO.", "THE WORK IS BEING PREPARED.":"TOUJOURS DANS LE LABO.", "NO PUBLIC WORK RECORDS YET.":"TOUJOURS DANS LE LABO.",
    "Nothing is visibly present yet.":"Toujours dans le labo.", "NETWORK DENSITY":"À QUEL POINT TOUT EST RELIÉ", "SELECT A NODE TO ENTER IT":"CHOISISSEZ-EN UN POUR ENTRER", "ANY CONNECTED NODE":"TOUT CE QUI EST RELIÉ",
    "STARTING NODE":"POINT DE DÉPART", "Select a connected node to see its immediate neighbours. The map only draws relationships that the public record actually establishes.":"Choisissez quelque chose de relié pour voir ce qui se trouve à côté. La carte ne trace que les liens que le registre public établit vraiment.", "MONTRÉAL / SIGNAL FIELD / HERE":"MONTRÉAL / LE SIGNAL / ICI", "DISCOVER BY METADATA":"REGARDER DE PLUS PRÈS",
    "TRACE / CONNECTION LEDGER":"TRACE / LES LIENS", "EXPLORE THE NETWORK":"SUIVRE LES LIENS", "NODES":"POINTS", "LOCAL / PRIVATE / NON-CANONICAL":"À VOUS SEUL · HORS DU REGISTRE",
    "LOCAL · PRIVATE · NON-CANONICAL":"À VOUS SEUL · HORS DU REGISTRE", "LOCAL MEMORY / NON-CANONICAL":"VOTRE MÉMOIRE · HORS DU REGISTRE", "VIEWER LAYER / LOCAL MEMORY":"VOTRE CÔTÉ / VOTRE MÉMOIRE", "GLASS EYE / PRIMARY WINDOW":"ŒIL DE VERRE / REGARDER",
    "ESCIE WORLD ENGINE":"LE MONDE", "PLAYER DISCOVERY · NOT CANONICAL PROOF":"VOUS AVEZ TROUVÉ CECI · PAS UNE PREUVE", "NO CANON":"HORS DU REGISTRE", "NO CENTRAL HISTORY":"AUCUNE HISTOIRE UNIQUE",
    "RECEIVED. HELD FOR REVIEW — NOT CANON.":"REÇU. EN ATTENTE DE RÉVISION.",
    "INDEX":"INDEX",
    "What is here right now":"Ce qui est ici en ce moment",
    "WORK":"ŒUVRE",
    "START":"DÉPART",
    "MISS":"MANQUER",
    "FRAGMENT":"FRAGMENT",
    "Home.":"Chez nous.",
    "Return to the surface":"Retourner à la surface",
    "Follow the thread":"Suivre le fil",
    "INVESTIGATIONS":"DOSSIERS",
    "MONTRÉAL / NOW":"MONTRÉAL / MAINTENANT",
    "THE PARTICIPANT EYE":"L’ŒIL DU PUBLIC",
    "PUBLIC TRACE":"TRACE PUBLIQUE",
    "OPEN QUESTIONS":"QUESTIONS OUVERTES",
    "THE FATHER / THE MAN / THE MONSTER":"LE PÈRE / L’HOMME / LE MONSTRE",
    "EXISTENCE":"EXISTENCE",
    "PRESENCE":"PRÉSENCE",
    "TIME":"TEMPS",
    "LIFE":"VIE",
    "EXPERIENCE":"EXPÉRIENCE",
    "INTERPRETATION":"INTERPRÉTATION",
    "PERSPECTIVE":"PERSPECTIVE",
    "VISITOR":"VISITEUR",
    "PARTICIPATION":"PARTICIPATION",
    "MEMORY":"MÉMOIRE",
    "OUTSIDE WORLD":"MONDE EXTÉRIEUR",
    "CURRENT STATE":"ÉTAT ACTUEL",
  },
  es: {
    "SEE":"VER", "HEAR":"OÍR", "READ":"LEER", "GO":"IR",
    "CONNECT":"CONECTAR", "MUSIC":"MÚSICA", "PROJECTS":"PROYECTOS", "ARCHIVES":"ARCHIVOS",
    "CASE FILES":"EXPEDIENTES", "HOME · MONTRÉAL":"HOGAR · MONTRÉAL", "THE WORLD PLAYER":"EL REPRODUCTOR DEL MUNDO", "PLAYER":"REPRODUCTOR",
    "ESCIE — rapper and artist from Montréal, Québec, Canada. A good person. I'm just not nice. The art speaks for itself. Still in the lab.":"ESCIE — rapero y artista de Montréal, Québec, Canadá. Una buena persona. Simplemente no soy amable. El arte habla por sí mismo. Sigue en el laboratorio.", "THE PRESENT":"EL PRESENTE", "CREATION":"CREACIÓN", "THE SHARED WORLD":"EL MUNDO COMPARTIDO", "What is happening now.":"Lo que pasa ahora.", "Music, images and film.":"Música, imágenes y cine.", "Places and people around Montréal.":"Lugares y gente alrededor de Montréal.", "Follow how things connect.":"Sigue cómo se conecta todo.", "What was kept.":"Lo que se guardó.", "Look into it.":"Míralo de cerca.", "Look closer. Bring a finding.":"Acércate. Trae un hallazgo.", "Who ESCIE is.":"Quién es ESCIE.",
    "PRESERVED MEMORY":"MEMORIA PRESERVADA", "EXAMINATION":"EXAMEN", "PERCEPTION":"PERCEPCIÓN", "IDENTITY":"IDENTIDAD",
    "A FIELD GUIDE TO THE WORLD":"UNA GUÍA DEL MUNDO", "entries":"entradas", "Open":"Abrir", "Close":"Cerrar",
    "Return to":"Volver a", "The current public signal.":"La señal pública actual.", "Photography, writing, sound, film, drawing, painting, objects and experiments made from life.":"Fotografía, escritura, sonido, cine, dibujo, pintura, objetos y experimentos hechos desde la vida.", "The living geographic record. Montréal first; locations appear as the world progresses.":"El registro vivo de los lugares. Montréal primero; los lugares aparecen a medida que el mundo avanza.",
    "See, hear, follow, miss, return — and leave something behind.":"Ver, oír, seguir, perder, volver — y dejar algo atrás.", "The visible network connecting public records, people, places and signals.":"La red visible que conecta registros públicos, personas, lugares y señales.", "Preserved traces, sources, images and records.":"Huellas, fuentes, imágenes y registros preservados.", "Open questions, approved evidence, contradictions and unresolved threads.":"Preguntas abiertas, pruebas aprobadas, contradicciones e hilos sin resolver.",
    "The shared place where people, places, moments, objects, and art meet.":"El lugar compartido donde se encuentran personas, lugares, momentos, objetos y arte.", "HOME / THE PLACE WHERE THE WORLD IS HERE.":"HOGAR / EL LUGAR DONDE EL MUNDO ESTÁ AQUÍ.", "The people inside the World.":"Las personas dentro del mundo.", "Places with memory, presence, and connection.":"Lugares con memoria, presencia y conexión.",
    "Moments that give the World its time.":"Los momentos que le dan su tiempo al mundo.", "Physical things that carry meaning.":"Cosas físicas que cargan significado.", "Where life becomes the medium.":"Donde la vida se convierte en el medio.", "DEEPER":"MÁS PROFUNDO",
    "The layers beneath the first view.":"Las capas bajo la primera mirada.", "Pieces that do not tell the whole story alone.":"Piezas que solas no cuentan toda la historia.", "Records, sources, and things that can be examined.":"Registros, fuentes y cosas que se pueden examinar.", "The physical and human record.":"El registro físico y humano.",
    "What has been preserved.":"Lo que se ha preservado.", "Where separate records begin to touch.":"Donde registros separados empiezan a tocarse.", "The thread you build by moving through what you find.":"El hilo que construyes al moverte por lo que encuentras.", "Your path through the World.":"Tu recorrido por el mundo.",
    "WORLD THREADS":"HILOS DEL MUNDO", "Connections already present between records.":"Las conexiones ya presentes entre registros.", "CONNECTED RECORDS":"REGISTROS CONECTADOS", "What becomes related as you discover it.":"Lo que se conecta a medida que lo descubres.",
    "DISCOVERIES":"DESCUBRIMIENTOS", "The marks your passage leaves behind.":"Las marcas que deja tu paso.", "Different forms of the same life.":"Formas distintas de la misma vida.", "Sound, tracks, and musical work.":"Sonido, pistas y trabajo musical.",
    "Writing, poetry, and language.":"Escritura, poesía y lenguaje.", "Drawings, painting, photography, and film.":"Dibujos, pintura, fotografía y cine.", "Larger bodies of work.":"Obras más grandes.", "The forms the World can take when something is kept.":"Las formas que el mundo puede tomar cuando algo se guarda.",
    "THE EYE":"EL OJO", "The part of the World that lets you look, listen, respond, and return.":"La parte del mundo que te deja mirar, escuchar, responder y volver.", "The screen as an active point of contact.":"La pantalla como punto de contacto activo.", "OBSERVE":"OBSERVAR",
    "FOLLOW":"SEGUIR", "RETURN":"VOLVER", "Questions, evidence, and records that may not resolve cleanly.":"Preguntas, pruebas y registros que quizá no se resuelvan limpiamente.", "EVIDENCE":"PRUEBAS",
    "QUESTIONS":"PREGUNTAS", "UNRESOLVED":"SIN RESOLVER", "Preserved material that gives the World a memory.":"El material preservado que le da memoria al mundo.", "DOCUMENTS":"DOCUMENTOS",
    "PHOTOGRAPHS":"FOTOGRAFÍAS", "AUDIO":"AUDIO", "VIDEO":"VIDEO", "PRESERVED RECORDS":"REGISTROS PRESERVADOS",
    "START HERE":"EMPEZAR AQUÍ", "HOME / PLACE":"HOGAR / LUGAR", "WHERE HOME AND THE WORLD INTERTWINE.":"DONDE EL HOGAR Y EL MUNDO SE ENTRELAZAN.", "WHAT’S HERE":"LO QUE HAY AQUÍ",
    "Look around first. People, places, moments, objects and art can enter through what is actually here.":"Mira primero a tu alrededor. Personas, lugares, momentos, objetos y arte pueden entrar por lo que realmente está aquí.", "WANDER":"VAGAR", "Return to Montréal home.":"Volver al hogar de Montréal.", "Leave the immediate thread and see what exists beyond Home.":"Deja el hilo inmediato y mira lo que existe más allá del hogar.",
    "The World gets deeper as you move through it. Nothing here asks you to solve it.":"El mundo se hace más profundo a medida que lo recorres. Nada aquí te pide resolverlo.", "ATLAS // THE WORLD":"ATLAS // EL MUNDO", "HOME IS A CENTER, NOT AN EDGE.":"EL HOGAR ES UN CENTRO, NO UN BORDE.", "The globe is the first view. This is what its signal becomes when you enter it: a living set of places, people, moments and things connected around what you chose to notice.":"El globo es la primera mirada. Esto es lo que su señal se vuelve cuando entras: un conjunto vivo de lugares, personas, momentos y cosas conectados alrededor de lo que elegiste notar.",
    "PUBLIC RECORDS":"REGISTROS PÚBLICOS", "PUBLIC LINKS":"ENLACES PÚBLICOS", "HOME LINKS":"ENLACES AL HOGAR", "direct connections":"conexiones directas",
    "HOME LINK":"ENLACE AL HOGAR", "OBJECTS":"OBJETOS", "CONNECTIONS":"CONEXIONES", "LOOK CLOSER":"MIRAR DE CERCA",
    "PERSON":"PERSONA", "LOCATION":"UBICACIÓN", "OBJECT":"OBJETO", "BODY":"CUERPO",
    "OPEN SPACE":"ESPACIO ABIERTO", "The World does not end at Montréal. It simply has not been filled in here yet.":"El mundo no termina en Montréal. Simplemente aún no se ha llenado aquí.", "Places enter this threshold as they become part of the public World.":"Los lugares entran por este umbral a medida que forman parte del mundo público.", "BEYOND HOME":"MÁS ALLÁ DEL HOGAR",
    "THE WORLD OUTSIDE":"EL MUNDO DE AFUERA", "Montréal is where the World is entered from. It is not where the World ends.":"Montréal es desde donde se entra al mundo. No es donde el mundo termina.", "A place beyond Home.":"Un lugar más allá del hogar.", "THE WORLD KEPT GOING.":"EL MUNDO SIGUIÓ.",
    "Things may be different from the last time you were here.":"Las cosas pueden ser distintas desde la última vez que estuviste aquí.", "WHILE YOU WERE GONE":"MIENTRAS NO ESTABAS", "SOMETHING NEW IS HERE.":"ALGO NUEVO ESTÁ AQUÍ.", "The World has a new public presence to discover.":"El mundo tiene una nueva presencia pública por descubrir.",
    "SEE WHAT CHANGED":"VER QUÉ CAMBIÓ", "YOUR LAST THREAD":"TU ÚLTIMO HILO", "You can continue from where you left off, or wander somewhere else.":"Puedes seguir desde donde lo dejaste, o vagar a otro lugar.", "RETURN TO IT":"VOLVER A ÉL",
    "OR WANDER":"O VAGAR", "You do not have to follow the thread you left behind.":"No tienes que seguir el hilo que dejaste atrás.", "WANDER THE WORLD":"VAGAR POR EL MUNDO", "ANOTHER THREAD":"OTRO HILO",
    "Not everything needs a reason. You can follow this one simply because it is here.":"No todo necesita una razón. Puedes seguir este simplemente porque está aquí.", "FOLLOW IT":"SEGUIRLO", "THE WORLD MOVED.":"EL MUNDO SE MOVIÓ.", "changed since your last visit.":"cambió desde tu última visita.",
    "Weather":"Clima", "Temperature":"Temperatura", "Season":"Estación", "Light":"Luz",
    "Signal":"Señal", "UNDER THIS SKY":"BAJO ESTE CIELO", "DAYLIGHT":"LUZ DEL DÍA", "NIGHT SKY":"CIELO NOCTURNO",
    "STARS":"ESTRELLAS", "NEW MOON":"LUNA NUEVA", "WAXING CRESCENT":"LUNA CRECIENTE", "FIRST QUARTER":"CUARTO CRECIENTE",
    "WAXING GIBBOUS":"GIBOSA CRECIENTE", "FULL MOON":"LUNA LLENA", "WANING GIBBOUS":"GIBOSA MENGUANTE", "LAST QUARTER":"CUARTO MENGUANTE",
    "WANING CRESCENT":"LUNA MENGUANTE", "WINTER":"INVIERNO", "SPRING":"PRIMAVERA", "SUMMER":"VERANO",
    "AUTUMN":"OTOÑO", "FALL":"OTOÑO", "Winter":"Invierno", "Spring":"Primavera",
    "Summer":"Verano", "Autumn":"Otoño", "CLOUDY":"NUBLADO", "SNOW":"NIEVE",
    "RAIN":"LLUVIA", "FOG":"NIEBLA", "Monday":"lunes", "Tuesday":"martes",
    "Wednesday":"miércoles", "Thursday":"jueves", "Friday":"viernes", "Saturday":"sábado",
    "Sunday":"domingo", "January":"enero", "February":"febrero", "March":"marzo",
    "April":"abril", "May":"mayo", "June":"junio", "July":"julio",
    "August":"agosto", "September":"septiembre", "October":"octubre", "November":"noviembre",
    "December":"diciembre", "Live Montréal clock":"Reloj de Montréal en vivo", "MONTRÉAL / HERE":"MONTRÉAL / AQUÍ", "THE WORLD IS HERE.":"EL MUNDO ESTÁ AQUÍ.",
    "MONTRÉAL / DISTRICTS":"MONTRÉAL / BARRIOS", "DISTRICT":"BARRIO", "DISTRICTS":"BARRIOS", "LINKS":"ENLACES",
    "YOUR THREAD":"TU HILO", "BACK ONE STEP":"RETROCEDER UN PASO", "CLEAR THREAD":"BORRAR EL HILO", "THREAD MAP":"MAPA DEL HILO",
    "DIRECT":"DIRECTAS", "CONNECTED BY":"CONECTADO POR", "PUBLIC RELATIONSHIPS":"RELACIONES PÚBLICAS", "START ANYWHERE.":"EMPIEZA DONDE QUIERAS.",
    "PUBLIC WEB":"RED PÚBLICA", "CONFLICTING RECORDS":"REGISTROS EN CONFLICTO", "THREAD UNRESOLVED":"HILO SIN RESOLVER", "UNKNOWN CONNECTION":"CONEXIÓN DESCONOCIDA",
    "THE RECORD CONNECTS THESE TWO POINTS. THE REASON REMAINS OPEN.":"EL REGISTRO CONECTA ESTOS DOS PUNTOS. LA RAZÓN SIGUE ABIERTA.", "WHERE THIS THREAD CAN GO":"ADÓNDE PUEDE IR ESTE HILO", "NO NEXT PUBLIC CONNECTION IS ESTABLISHED YET.":"AÚN NO HAY UN PRÓXIMO ENLACE PÚBLICO ESTABLECIDO.", "WHY THIS CONNECTION EXISTS":"POR QUÉ EXISTE ESTA CONEXIÓN",
    "FOLLOW THREAD":"SEGUIR EL HILO", "FOLLOW THE THREAD.":"SIGUE EL HILO.", "THE SPACE BETWEEN THINGS. START WITH ONE RECORD. FOLLOW WHERE IT LEADS.":"EL ESPACIO ENTRE LAS COSAS. EMPIEZA CON UN REGISTRO. SIGUE ADÓNDE LLEVA.", "FIND A THREAD":"ENCONTRAR UN HILO",
    "People, places, moments, fragments…":"Personas, lugares, momentos, fragmentos…", "ALL CONNECTIONS":"TODAS LAS CONEXIONES", "PUBLIC CONNECTIONS":"CONEXIONES PÚBLICAS", "BRING A FINDING THROUGH GLASS EYE":"TRAER UN HALLAZGO DESDE EL OJO DE VIDRIO",
    "EVERYTHING CAN CONNECT. NOTHING CONNECTS WITHOUT A REASON.":"TODO PUEDE CONECTARSE. NADA SE CONECTA SIN UNA RAZÓN.", "NO CONNECTIONS YET":"AÚN NO HAY CONEXIONES", "VERIFIED":"VERIFICADO", "UNVERIFIED":"SIN VERIFICAR",
    "place":"lugar", "person":"persona", "moment":"momento", "object":"objeto",
    "fragment":"fragmento", "body":"cuerpo", "proof":"prueba", "record":"registro",
    "archive":"archivo", "investigation":"expediente", "THE CASE FILES / OPEN":"LOS EXPEDIENTES / ABIERTOS", "QUESTIONS BEFORE ANSWERS.":"LAS PREGUNTAS ANTES QUE LAS RESPUESTAS.",
    "This is the place for questions that matter. A case can gather evidence, contradictions, sources, context and unresolved material without forcing a conclusion.":"Este es el lugar de las preguntas que importan. Un expediente puede reunir pruebas, contradicciones, fuentes, contexto y material sin resolver sin forzar una conclusión.", "CHECK":"REVISAR", "LEAVE":"DEJAR", "What does the record still not explain?":"¿Qué sigue sin explicar el registro?",
    "What can be documented, sourced or reviewed?":"¿Qué se puede documentar, respaldar o revisar?", "What remains open without being turned into fact?":"¿Qué permanece abierto sin convertirse en hecho?", "OPEN CASE FILE":"EXPEDIENTE ABIERTO", "OPEN CASE FILES":"EXPEDIENTES ABIERTOS",
    "QUESTIONS STAY OPEN UNTIL THE RECORD CAN SUPPORT AN ANSWER.":"LAS PREGUNTAS SIGUEN ABIERTAS HASTA QUE EL REGISTRO PUEDA SOSTENER UNA RESPUESTA.", "CONTRADICTIONS":"CONTRADICCIONES", "THE GLASS EYE":"EL OJO DE VIDRIO", "What you notice, hear and follow belongs to your journey here.":"Lo que notas, oyes y sigues pertenece a tu recorrido aquí.",
    "SEE WHAT I SAW":"VER LO QUE VI", "FOLLOW MY THREAD":"SEGUIR MI HILO", "RETURN TO THE WORLD":"VOLVER AL MUNDO", "ⓘ INFO":"ⓘ INFO",
    "LAST SIGNAL":"ÚLTIMA SEÑAL", "YOUR PATH":"TU RECORRIDO", "The Glass Eye is the audience eye: a place to look through the screen, follow what catches you, and leave with your own path.":"El Ojo de vidrio es el ojo del público: un lugar para mirar a través de la pantalla, seguir lo que te atrapa y salir con tu propio recorrido.", "PLAY THE SIGNAL":"ESCUCHAR LA SEÑAL",
    "YOU ARE BACK. YOUR PATH IS STILL HERE.":"VOLVISTE. TU RECORRIDO SIGUE AQUÍ.", "YOUR PATH IS STILL HERE.":"TU RECORRIDO SIGUE AQUÍ.", "YOU ARE HERE. NOTHING HAS BEEN DECIDED FOR YOU.":"ESTÁS AQUÍ. NADA SE HA DECIDIDO POR TI.", "NONE RECORDED":"NADA REGISTRADO",
    "NO THREAD YET":"AÚN NO HAY HILO", "YOU LOOKED":"MIRASTE", "YOU LISTENED":"ESCUCHASTE", "YOU FOLLOWED":"SEGUISTE",
    "YOU RETURNED":"VOLVISTE", "YOU MOVED":"TE MOVISTE", "VIEWER STATE IS LOCAL. PUBLIC RECORD IS APPROVED SEPARATELY.":"TU RECORRIDO QUEDA EN ESTE DISPOSITIVO. EL REGISTRO PÚBLICO SE APRUEBA POR SEPARADO.", "PARTICIPATION / THE RECORD IS OPEN":"PARTICIPACIÓN / EL REGISTRO ESTÁ ABIERTO",
    "LEAVE SOMETHING BEHIND.":"DEJA ALGO ATRÁS.", "Post a comment, fan theory, finding, mention or media. Submissions are reviewed before anything enters the public record.":"Publica un comentario, una teoría, un hallazgo, una mención o un medio. Las contribuciones se revisan antes de que algo entre en el registro público.", "YOU NOTICE":"NOTAS", "YOU SEND":"ENVÍAS",
    "WE REVIEW":"REVISAMOS", "CONTRIBUTE":"CONTRIBUIR", "Something catches your eye, ear or memory.":"Algo atrapa tu ojo, tu oído o tu memoria.", "Leave a theory, finding, mention, comment or media.":"Deja una teoría, un hallazgo, una mención, un comentario o un medio.",
    "Approved material can enter the public record and create new connections.":"El material aprobado puede entrar en el registro público y crear nuevas conexiones.", "SUBMISSION TYPE":"TIPO DE CONTRIBUCIÓN", "NAME / ALIAS":"NOMBRE / ALIAS", "LOCATION / CONTEXT":"LUGAR / CONTEXTO",
    "YOUR CONTRIBUTION":"TU CONTRIBUCIÓN", "UPLOAD PHOTO / VIDEO / AUDIO":"SUBIR FOTO / VIDEO / AUDIO", "What did you see, hear, find or think?":"¿Qué viste, oíste, encontraste o pensaste?", "SUBMIT TO THE GLASS EYE":"ENVIAR AL OJO DE VIDRIO",
    "APPROVED PUBLIC CONTRIBUTIONS":"CONTRIBUCIONES PÚBLICAS APROBADAS", "LOADING…":"CARGANDO…", "OPEN APPROVED MEDIA":"ABRIR EL MEDIO APROBADO", "SENDING…":"ENVIANDO…",
    "Approved Glass Eye contribution":"Contribución aprobada del Ojo de vidrio", "Glass Eye primary YouTube window":"Ventana principal de YouTube del Ojo de vidrio", "Start with a place. See what it is connected to.":"Empieza por un lugar. Mira con qué está conectado.", "Start in Parc-Extension":"Empezar en Parc-Extension","Snow on balconies, métro stairs in slush, French and English switching mid-sentence.":"Nieve en los balcones, escaleras del metro en aguanieve, francés e inglés cambiando a media frase.","Saint-Laurent under the arch, Jean-Talon market crates, espresso cups and bakery boxes on the walk home.":"Saint-Laurent bajo el arco, cajas del mercado Jean-Talon, espressos y cajas de panadería de camino a casa.","Hutchison and Jean-Talon, walk-ups and spiral stairs, many languages on one winter block.":"Hutchison y Jean-Talon, edificios y escaleras de caracol, muchos idiomas en una misma cuadra de invierno.","Saint-Laurent and Bernard, the bagel line, alley studios and bikes locked through snow.":"Saint-Laurent y Bernard, la fila de los bagels, estudios de callejón y bicis encadenadas en la nieve.","Beaubien and Masson, family streets, balconies and corner dépanneurs under early dark.":"Beaubien y Masson, calles familiares, balcones y dépanneurs de esquina al caer la noche.","Songs and recordings.":"Canciones y grabaciones.","Writing and lyrics.":"Escritura y letras.","Images and film.":"Imágenes y cine.","Projects and collaborations.":"Proyectos y colaboraciones.","Follow the connections.":"Sigue las conexiones.","Neighbourhoods, corners, and rooms.":"Barrios, esquinas y habitaciones.","Snow, métro stairs, French and English.":"Nieve, escaleras del metro, francés e inglés.",
    "PLAYBACK STARTED. LISTEN.":"REPRODUCCIÓN INICIADA. ESCUCHA.", "PLAYBACK PAUSED.":"REPRODUCCIÓN EN PAUSA.", "STARTING PLAYBACK. LISTEN.":"INICIANDO LA REPRODUCCIÓN. ESCUCHA.", "PLAYBACK COULD NOT START.":"LA REPRODUCCIÓN NO PUDO INICIAR.",
    "YOU LOOKED. THAT IS NOW PART OF YOUR PATH.":"MIRASTE. ESO AHORA FORMA PARTE DE TU RECORRIDO.", "YOU CHOSE A THREAD. FOLLOW IT OR LEAVE IT.":"ELEGISTE UN HILO. SÍGUELO O DÉJALO.", "YOU LEFT. THE EYE REMEMBERS YOUR SIDE OF THE SCREEN.":"TE FUISTE. EL OJO RECUERDA TU LADO DE LA PANTALLA.", "Nothing is here yet.":"Sigue en el laboratorio.",
    "Nothing has been opened yet.":"Sigue en el laboratorio.", "THE PUBLIC WEB IS QUIET":"SIGUE EN EL LABORATORIO", "NO PUBLIC THREADS HAVE BEEN ESTABLISHED HERE YET.":"SIGUE EN EL LABORATORIO.", "The system stays honest when a connection does not exist. Public findings can enter through Glass Eye and become a thread only after they earn a place in the record.":"Nada se inventa aquí. Un hallazgo puede entrar por el Ojo de vidrio y convertirse en hilo solo después de ganarse un lugar en el registro.",
    "THE ARCHIVE IS BEING PRESERVED. PUBLIC TRACES WILL APPEAR WHEN THEY ENTER THE ARCHIVE.":"SIGUE EN EL LABORATORIO.", "NO APPROVED CONTRIBUTIONS YET.":"SIGUE EN EL LABORATORIO.", "NO APPROVED AUDIO IS AVAILABLE YET.":"SIGUE EN EL LABORATORIO.", "THE WORK EXISTS. IT HAS NOT BEEN TRANSMITTED HERE YET.":"SIGUE EN EL LABORATORIO.",
    "THE WORDS EXIST. THEY HAVE NOT BEEN TRANSMITTED HERE YET.":"SIGUE EN EL LABORATORIO.", "THE VISUAL WORK EXISTS. IT HAS NOT BEEN TRANSMITTED HERE YET.":"SIGUE EN EL LABORATORIO.", "THE WORK IS BEING PREPARED.":"SIGUE EN EL LABORATORIO.", "NO PUBLIC WORK RECORDS YET.":"SIGUE EN EL LABORATORIO.",
    "Nothing is visibly present yet.":"Sigue en el laboratorio.", "NETWORK DENSITY":"QUÉ TAN CONECTADO ESTÁ", "SELECT A NODE TO ENTER IT":"ELIGE UNO PARA ENTRAR", "ANY CONNECTED NODE":"TODO LO CONECTADO",
    "STARTING NODE":"DONDE EMPIEZAS", "Select a connected node to see its immediate neighbours. The map only draws relationships that the public record actually establishes.":"Elige algo conectado para ver lo que está a su lado. El mapa solo dibuja los enlaces que el registro público realmente establece.", "MONTRÉAL / SIGNAL FIELD / HERE":"MONTRÉAL / LA SEÑAL / AQUÍ", "DISCOVER BY METADATA":"MIRAR DE CERCA",
    "TRACE / CONNECTION LEDGER":"HUELLA / LAS CONEXIONES", "EXPLORE THE NETWORK":"SEGUIR LAS CONEXIONES", "NODES":"PUNTOS", "LOCAL / PRIVATE / NON-CANONICAL":"SOLO TUYO · FUERA DEL REGISTRO",
    "LOCAL · PRIVATE · NON-CANONICAL":"SOLO TUYO · FUERA DEL REGISTRO", "LOCAL MEMORY / NON-CANONICAL":"TU MEMORIA · FUERA DEL REGISTRO", "VIEWER LAYER / LOCAL MEMORY":"TU LADO / TU MEMORIA", "GLASS EYE / PRIMARY WINDOW":"OJO DE VIDRIO / MIRAR",
    "ESCIE WORLD ENGINE":"EL MUNDO", "PLAYER DISCOVERY · NOT CANONICAL PROOF":"ENCONTRASTE ESTO · NO ES UNA PRUEBA", "NO CANON":"FUERA DEL REGISTRO", "NO CENTRAL HISTORY":"SIN UNA SOLA HISTORIA",
    "RECEIVED. HELD FOR REVIEW — NOT CANON.":"RECIBIDO. EN REVISIÓN.",
    "INDEX":"ÍNDICE",
    "What is here right now":"Lo que está aquí ahora",
    "WORK":"OBRA",
    "START":"INICIO",
    "MISS":"PERDER",
    "FRAGMENT":"FRAGMENTO",
    "Home.":"Hogar.",
    "Return to the surface":"Volver a la superficie",
    "Follow the thread":"Seguir el hilo",
    "INVESTIGATIONS":"EXPEDIENTES",
    "MONTRÉAL / NOW":"MONTRÉAL / AHORA",
    "THE PARTICIPANT EYE":"EL OJO DEL PÚBLICO",
    "PUBLIC TRACE":"HUELLA PÚBLICA",
    "OPEN QUESTIONS":"PREGUNTAS ABIERTAS",
    "THE FATHER / THE MAN / THE MONSTER":"EL PADRE / EL HOMBRE / EL MONSTRUO",
    "EXISTENCE":"EXISTENCIA",
    "PRESENCE":"PRESENCIA",
    "TIME":"TIEMPO",
    "LIFE":"VIDA",
    "EXPERIENCE":"EXPERIENCIA",
    "INTERPRETATION":"INTERPRETACIÓN",
    "PERSPECTIVE":"PERSPECTIVA",
    "VISITOR":"VISITANTE",
    "PARTICIPATION":"PARTICIPACIÓN",
    "MEMORY":"MEMORIA",
    "OUTSIDE WORLD":"MUNDO EXTERIOR",
    "CURRENT STATE":"ESTADO ACTUAL",
  },
});

const ESCIE_LANGUAGE_MODES = {

  documentary: {
    tone: "cold",
    certainty: "high",
    description: "Observed. Recorded. Filed."
  },

  memory: {
    tone: "fragmented",
    certainty: "unstable",
    description: "Remembered differently each time."
  },

  psychological: {
    tone: "internal",
    certainty: "contradictory",
    description: "The evidence may not be outside the mind."
  },

  street: {
    tone: "direct",
    certainty: "immediate",
    description: "No distance between the event and the observer."
  },

  myth: {
    tone: "symbolic",
    certainty: "distorted",
    description: "What happened may have become something else."
  },

  signal: {
    tone: "fragmented",
    certainty: "partial",
    description: "Only part of the transmission survived."
  },

  unknown: {
    tone: "ambiguous",
    certainty: "unknown",
    description: "The source cannot be established."
  }

};




const ESCIE_INTERFACE_TRANSLATIONS = Object.freeze({
  "en": {
    "OPEN INDEX": "OPEN INDEX",
    "CLOSE INDEX": "CLOSE INDEX",
    "LANGUAGE": "LANGUAGE",
    "LIGHT MODE": "LIGHT MODE",
    "DARK MODE": "DARK MODE",
    "SKIP TO CONTENT": "SKIP TO CONTENT",
    "ENTER THE WORLD": "ENTER THE WORLD",
    "NOW": "NOW",
    "ART": "ART",
    "THE WORLD": "THE WORLD",
    "TRACE": "TRACE",
    "THE ARCHIVES": "THE ARCHIVES",
    "THE CASE FILES": "THE CASE FILES",
    "HEART ON MY SLEEVE": "HEART ON MY SLEEVE",
    "GLASS EYE": "GLASS EYE",
    "ESCIE": "ESCIE",
    "DAWN": "DAWN", "DAY": "DAY", "DUSK": "DUSK", "NIGHT": "NIGHT",
    "CURRENT SIGNAL": "CURRENT SIGNAL",
    "MONTRÉAL, QUÉBEC, CANADA": "MONTRÉAL, QUÉBEC, CANADA",
    "REALITY WITH THE SIGNAL DISTORTED.": "REALITY WITH THE SIGNAL DISTORTED.",
    "A GOOD PERSON. I'M JUST NOT NICE.": "A GOOD PERSON. I'M JUST NOT NICE.",
    "Montréal, after dark.": "Montréal, after dark.",
    "SONGS, IMAGES AND FILM.": "SONGS, IMAGES AND FILM.",
    "Nothing out yet — still in the lab.": "Nothing out yet — still in the lab.",
    "QUESTIONS, EVIDENCE, CONTRADICTIONS AND UNRESOLVED THREADS — FOLLOW WHAT THE RECORD CAN SUPPORT.": "QUESTIONS, EVIDENCE, CONTRADICTIONS AND UNRESOLVED THREADS — FOLLOW WHAT THE RECORD CAN SUPPORT.",
    "Look closer. Tell ESCIE what you noticed.": "Look closer. Tell ESCIE what you noticed.",
    "CURRENT STATE": "CURRENT STATE",
    "OPEN TRANSMISSION": "OPEN TRANSMISSION",
    "LISTEN": "LISTEN",
    "AUDIO PENDING": "AUDIO PENDING",
    "ALL TYPES": "ALL TYPES",
    "ALL STATUS": "ALL STATUS",
    "ALL PROJECTS": "ALL PROJECTS",
    "ALL LOCATIONS": "ALL LOCATIONS",
    "ALL MOTIFS": "ALL MOTIFS",
    "ENTER CHECKOUT": "ENTER CHECKOUT",
    "OPEN THE STORE": "OPEN THE STORE",
    "THE WORLD YOU CAN OWN": "THE WORLD YOU CAN OWN",
    "CONNECTED": "CONNECTED",
    "UNCONNECTED": "UNCONNECTED",
    "CONNECTION": "CONNECTION",
    "PUBLIC": "PUBLIC",
    "PRIVATE": "PRIVATE",
    "WITHHELD": "WITHHELD",
    "LIMITED": "LIMITED",
    "UNTITLED": "UNTITLED",
    "ARCHIVE": "ARCHIVE",
    "RECORD": "RECORD",
    "UNPLACED": "UNPLACED",
    "COMMENT": "COMMENT",
    "THEORY": "THEORY",
    "FINDING": "FINDING",
    "MENTION": "MENTION",
    "ANONYMOUS": "ANONYMOUS",
    "OPTIONAL": "OPTIONAL",
    "SUBMISSION FAILED.": "SUBMISSION FAILED.",
    "RECEIVED. HELD FOR REVIEW — NOT CANON.": "RECEIVED. HELD FOR REVIEW — NOT CANON.",
    "NO PATH YET": "NO PATH YET",
    "NO CANON": "NO CANON",
    "NO CENTRAL HISTORY": "NO CENTRAL HISTORY",
    "THE ARCHIVE IS BEING PRESERVED. PUBLIC TRACES WILL APPEAR WHEN THEY ENTER THE ARCHIVE.": "THE ARCHIVE IS BEING PRESERVED. PUBLIC TRACES WILL APPEAR WHEN THEY ENTER THE ARCHIVE.",
    "ESCIE — Montréal rapper and artist.": "ESCIE — Montréal rapper and artist.",
    "THIS IS YOUR SIDE OF THE SCREEN.": "THIS IS YOUR SIDE OF THE SCREEN."
  },
  "fr": {
    "OPEN INDEX": "OUVRIR L'INDEX",
    "CLOSE INDEX": "FERMER L'INDEX",
    "LANGUAGE": "LANGUE",
    "LIGHT MODE": "MODE CLAIR",
    "DARK MODE": "MODE SOMBRE",
    "SKIP TO CONTENT": "ALLER AU CONTENU",
    "ENTER THE WORLD": "ENTRER DANS LE MONDE",
    "NOW": "MAINTENANT",
    "ART": "ART",
    "THE WORLD": "LE MONDE",
    "TRACE": "TRACE",
    "THE ARCHIVES": "LES ARCHIVES",
    "THE CASE FILES": "LES DOSSIERS",
    "HEART ON MY SLEEVE": "HEART ON MY SLEEVE",
    "GLASS EYE": "ŒIL DE VERRE",
    "ESCIE": "ESCIE",
    "DAWN": "AUBE", "DAY": "JOUR", "DUSK": "CRÉPUSCULE", "NIGHT": "NUIT",
    "CURRENT SIGNAL": "SIGNAL ACTUEL",
    "A GOOD PERSON. I'M JUST NOT NICE.": "UNE BONNE PERSONNE. JE NE SUIS SIMPLEMENT PAS GENTIL.",
    "MONTRÉAL, QUÉBEC, CANADA": "MONTRÉAL, QUÉBEC, CANADA",
    "REALITY WITH THE SIGNAL DISTORTED.": "LA RÉALITÉ AVEC LE SIGNAL DÉFORMÉ.",
    "Montréal, after dark.": "Montréal, après la tombée du jour.",
    "SONGS, IMAGES AND FILM.": "CHANSONS, IMAGES ET FILM.",
    "Nothing out yet — still in the lab.": "Rien de sorti encore — toujours dans le labo.",
    "QUESTIONS, EVIDENCE, CONTRADICTIONS AND UNRESOLVED THREADS — FOLLOW WHAT THE RECORD CAN SUPPORT.": "QUESTIONS, PREUVES, CONTRADICTIONS ET FILS NON RÉSOLUS — SUIVEZ CE QUE LE REGISTRE PEUT ÉTABLIR.",
    "Look closer. Tell ESCIE what you noticed.": "Regarde de plus près. Dis à ESCIE ce que tu as remarqué.",
    "CURRENT STATE": "ÉTAT ACTUEL",
    "OPEN TRANSMISSION": "OUVRIR LA TRANSMISSION",
    "LISTEN": "ÉCOUTER",
    "AUDIO PENDING": "AUDIO EN ATTENTE",
    "ALL TYPES": "TOUS LES TYPES",
    "ALL STATUS": "TOUS LES STATUTS",
    "ALL PROJECTS": "TOUS LES PROJETS",
    "ALL LOCATIONS": "TOUS LES LIEUX",
    "ALL MOTIFS": "TOUS LES MOTIFS",
    "ENTER CHECKOUT": "ACCÉDER AU PAIEMENT",
    "OPEN THE STORE": "OUVRIR LA BOUTIQUE",
    "THE WORLD YOU CAN OWN": "LE MONDE QUE VOUS POUVEZ POSSÉDER",
    "CONNECTED": "CONNECTÉ",
    "UNCONNECTED": "NON CONNECTÉ",
    "CONNECTION": "CONNEXION",
    "PUBLIC": "PUBLIC",
    "PRIVATE": "PRIVÉ",
    "WITHHELD": "RETENU",
    "LIMITED": "LIMITÉ",
    "UNTITLED": "SANS TITRE",
    "ARCHIVE": "ARCHIVE",
    "RECORD": "REGISTRE",
    "UNPLACED": "NON CLASSÉ",
    "COMMENT": "COMMENTAIRE",
    "THEORY": "THÉORIE",
    "FINDING": "DÉCOUVERTE",
    "MENTION": "MENTION",
    "ANONYMOUS": "ANONYME",
    "OPTIONAL": "OPTIONNEL",
    "SUBMISSION FAILED.": "ÉCHEC DE L’ENVOI.",
    "RECEIVED. HELD FOR REVIEW — NOT CANON.": "REÇU. EN ATTENTE DE RÉVISION — NON CANONIQUE.",
    "NO PATH YET": "AUCUN PARCOURS POUR L’INSTANT",
    "NO CANON": "AUCUN CANON",
    "NO CENTRAL HISTORY": "AUCUN HISTORIQUE CENTRAL",
    "THE ARCHIVE IS BEING PRESERVED. PUBLIC TRACES WILL APPEAR WHEN THEY ENTER THE ARCHIVE.": "L’ARCHIVE EST PRÉSERVÉE. LES TRACES PUBLIQUES APPARAÎTRONT LORSQU’ELLES ENTRERONT DANS L’ARCHIVE.",
    "ESCIE — Montréal rapper and artist.": "ESCIE — rappeur et artiste de Montréal.",
    "THIS IS YOUR SIDE OF THE SCREEN.": "C’EST VOTRE CÔTÉ DE L’ÉCRAN."
  },
  "es": {
    "OPEN INDEX": "ABRIR ÍNDICE",
    "CLOSE INDEX": "CERRAR ÍNDICE",
    "LANGUAGE": "IDIOMA",
    "LIGHT MODE": "MODO CLARO",
    "DARK MODE": "MODO OSCURO",
    "SKIP TO CONTENT": "IR AL CONTENIDO",
    "ENTER THE WORLD": "ENTRAR AL MUNDO",
    "NOW": "AHORA",
    "ART": "ARTE",
    "THE WORLD": "EL MUNDO",
    "TRACE": "HUELLA",
    "THE ARCHIVES": "LOS ARCHIVOS",
    "THE CASE FILES": "LOS EXPEDIENTES",
    "HEART ON MY SLEEVE": "HEART ON MY SLEEVE",
    "GLASS EYE": "OJO DE VIDRIO",
    "ESCIE": "ESCIE",
    "DAWN": "AMANECER", "DAY": "DÍA", "DUSK": "ANOCHECER", "NIGHT": "NOCHE",
    "CURRENT SIGNAL": "SEÑAL ACTUAL",
    "MONTRÉAL, QUÉBEC, CANADA": "MONTRÉAL, QUÉBEC, CANADÁ",
    "REALITY WITH THE SIGNAL DISTORTED.": "LA REALIDAD CON LA SEÑAL DISTORSIONADA.",
    "A GOOD PERSON. I'M JUST NOT NICE.": "UNA BUENA PERSONA. SIMPLEMENTE NO SOY AMABLE.",
    "Montréal, after dark.": "Montréal, al caer la noche.",
    "SONGS, IMAGES AND FILM.": "CANCIONES, IMÁGENES Y CINE.",
    "Nothing out yet — still in the lab.": "Nada publicado aún — sigue en el laboratorio.",
    "QUESTIONS, EVIDENCE, CONTRADICTIONS AND UNRESOLVED THREADS — FOLLOW WHAT THE RECORD CAN SUPPORT.": "PREGUNTAS, PRUEBAS, CONTRADICCIONES E HILOS SIN RESOLVER — SIGUE LO QUE EL REGISTRO PUEDE SOSTENER.",
    "Look closer. Tell ESCIE what you noticed.": "Mira de cerca. Dile a ESCIE lo que notaste.",
    "CURRENT STATE": "ESTADO ACTUAL",
    "OPEN TRANSMISSION": "ABRIR LA TRANSMISIÓN",
    "LISTEN": "ESCUCHAR",
    "AUDIO PENDING": "AUDIO PENDIENTE",
    "ALL TYPES": "TODOS LOS TIPOS",
    "ALL STATUS": "TODOS LOS ESTADOS",
    "ALL PROJECTS": "TODOS LOS PROYECTOS",
    "ALL LOCATIONS": "TODAS LAS UBICACIONES",
    "ALL MOTIFS": "TODOS LOS MOTIVOS",
    "ENTER CHECKOUT": "ENTRAR AL PAGO",
    "OPEN THE STORE": "ABRIR LA TIENDA",
    "THE WORLD YOU CAN OWN": "EL MUNDO QUE PUEDES POSEER",
    "CONNECTED": "CONECTADO",
    "UNCONNECTED": "NO CONECTADO",
    "CONNECTION": "CONEXIÓN",
    "PUBLIC": "PÚBLICO",
    "PRIVATE": "PRIVADO",
    "WITHHELD": "RESERVADO",
    "LIMITED": "LIMITADO",
    "UNTITLED": "SIN TÍTULO",
    "ARCHIVE": "ARCHIVO",
    "RECORD": "REGISTRO",
    "UNPLACED": "SIN UBICAR",
    "COMMENT": "COMENTARIO",
    "THEORY": "TEORÍA",
    "FINDING": "HALLAZGO",
    "MENTION": "MENCIÓN",
    "ANONYMOUS": "ANÓNIMO",
    "OPTIONAL": "OPCIONAL",
    "SUBMISSION FAILED.": "ENVÍO FALLIDO.",
    "RECEIVED. HELD FOR REVIEW — NOT CANON.": "RECIBIDO. EN REVISIÓN — NO ES CANON.",
    "NO PATH YET": "AÚN NO HAY RECORRIDO",
    "NO CANON": "SIN CANON",
    "NO CENTRAL HISTORY": "SIN HISTORIAL CENTRAL",
    "THE ARCHIVE IS BEING PRESERVED. PUBLIC TRACES WILL APPEAR WHEN THEY ENTER THE ARCHIVE.": "EL ARCHIVO SE ESTÁ CONSERVANDO. LAS HUELLAS PÚBLICAS APARECERÁN CUANDO ENTREN EN EL ARCHIVO.",
    "ESCIE — Montréal rapper and artist.": "ESCIE — rapero y artista de Montréal.",
    "THIS IS YOUR SIDE OF THE SCREEN.": "ESTE ES TU LADO DE LA PANTALLA."
  }
});


const ESCIE_LANGUAGE = {

  unavailable: [
    "NOTHING IS HERE YET.",
    "SOME THINGS WERE LEFT BEHIND.",
    "THE RECORD IS INCOMPLETE."
  ],

  hidden: [
    "NOT EVERYTHING WAS KEPT.",
    "SOME INFORMATION REMAINS OUT OF REACH.",
    "THE RECORD DOES NOT END HERE."
  ],

  missing: [
    "SOMETHING IS MISSING.",
    "THE GAP REMAINS.",
    "NO COMPLETE RECORD EXISTS."
  ],

  sealed: [
    "SEALED.",
    "NOT FOR RELEASE.",
    "THE RECORD REMAINS CLOSED."
  ],

  upcoming: [
    "NOT YET.",
    "THE TIME HAS NOT COME.",
    "THIS HAS NOT HAPPENED YET."
  ],

  archived: [
    "THE RECORD REMAINS.",
    "ARCHIVED.",
    "LEFT WHERE IT WAS FOUND."
  ],

  incomplete: [
    "INCOMPLETE.",
    "PART OF THE RECORD IS MISSING.",
    "THE REMAINING PIECES DO NOT AGREE."
  ],

  investigation: [
    "THE QUESTION REMAINS OPEN.",
    "THE RECORD CONTINUES.",
    "SOME ANSWERS ARRIVED BEFORE THE QUESTIONS."
  ],

  transmission: [
    "TRANSMISSION INTERRUPTED.",
    "SIGNAL DETECTED.",
    "PARTIAL TRANSMISSION.",
    "SIGNAL LOST."
  ]

};


const ESCIE_WORLD_TRANSLATIONS = Object.freeze({
  en: {
    "ONE WORLD · MANY WAYS IN":"ONE WORLD · MANY WAYS IN","START WITH WHAT PULLS YOU.":"START WITH WHAT PULLS YOU.",
    "There is no correct entrance. Begin with a person, a place, a moment, a piece of art or a trace. The next thing appears through its relationship to what you found.":"There is no correct entrance. Begin with a person, a place, a moment, a piece of art or a trace. The next thing appears through its relationship to what you found.",
    "PLACE":"PLACE","PEOPLE":"PEOPLE","MOMENT":"MOMENT","ART":"ART","WHERE SOMETHING HAPPENED.":"WHERE SOMETHING HAPPENED.","WHO LEFT A TRACE.":"WHO LEFT A TRACE.","WHAT REMAINED.":"WHAT REMAINED.","WHAT ESCIE MADE FROM IT.":"WHAT ESCIE MADE FROM IT.",
    "ATLAS":"ATLAS","PLACES":"PLACES","MOMENTS":"MOMENTS","FRAGMENTS":"FRAGMENTS","BODIES":"BODIES","PROOF":"PROOF","PATH":"PATH","TIMELINE":"TIMELINE","SYMBOLS":"SYMBOLS","TRAILS":"TRAILS",
    "ESCIE WORLD ENGINE":"ESCIE WORLD ENGINE","THE WORLD AS IT IS LIVED.":"THE WORLD AS IT IS LIVED.","Explore the world. Follow what you find. Decide what you believe.":"Explore the world. Follow what you find. Decide what you believe.",
    "SEARCH THE WORLD…":"SEARCH THE WORLD…","ALL TYPES":"ALL TYPES","A MAP WITHOUT BORDERS":"A MAP WITHOUT BORDERS","ENTER ANYWHERE.":"ENTER ANYWHERE.",
    "ONE WORLD. MANY WAYS IN.":"ONE WORLD. MANY WAYS IN.",
    "See what's connected":"See what's connected","Hide these":"Hide these","is part of it":"is part of it","a neighbourhood in":"a neighbourhood in","is anchored here":"is anchored here","anchored in":"anchored in","is in this place":"is in this place","inside":"inside","connected to":"connected to","You came from":"You came from","Go back":"Go back","Search places":"Search places","Copy link":"Copy link","All places":"All places","Start in Parc-Extension":"Start in Parc-Extension","Start with a place. See what it is connected to.":"Start with a place. See what it is connected to.","connected here":"connected here","Places connected to where you are.":"Places connected to where you are.","Previous place":"Previous place","Next place":"Next place","Montréal skyline from Mount Royal at night":"Montréal skyline from Mount Royal at night","Little Italy arch and church at night, memorial portrait faded in the sky":"Little Italy arch and church at night, memorial portrait faded in the sky","Parc métro platform at night":"Parc métro platform at night","Mile End bagel shop corner at night":"Mile End bagel shop corner at night","197 Rosemont bus under the overpass at night":"197 Rosemont bus under the overpass at night","Empty recording corner at night, microphone waiting":"Empty recording corner at night, microphone waiting","Notebook on a gold chess table in a snowy alley at night":"Notebook on a gold chess table in a snowy alley at night","Graffiti piece on a concrete alley wall at night":"Graffiti piece on a concrete alley wall at night","Apartment hallway planning board at night":"Apartment hallway planning board at night","Hutchison Street walk-ups and spiral staircases at night":"Hutchison Street walk-ups and spiral staircases at night","Saint-Laurent Boulevard arch and church in Little Italy at night":"Saint-Laurent Boulevard arch and church in Little Italy at night","Saint-Viateur Street snow sidewalk and storefronts at night":"Saint-Viateur Street snow sidewalk and storefronts at night","Beaubien métro entrance pavilion at night":"Beaubien métro entrance pavilion at night","Sainte-Catherine Street downtown Montréal at night":"Sainte-Catherine Street downtown Montréal at night","Empty alley chess table with two chairs at night":"Empty alley chess table with two chairs at night","Snow falling through gold street light over an empty bench at night":"Snow falling through gold street light over an empty bench at night","Keys, blank cassette, chess pawn and bottle on a dark table at night":"Keys, blank cassette, chess pawn and bottle on a dark table at night","Mirror shards reflecting the Montréal skyline at night":"Mirror shards reflecting the Montréal skyline at night","Sealed envelope and face-down photograph under a gold lamp at night":"Sealed envelope and face-down photograph under a gold lamp at night","Empty winter coats and boots by an apartment door at night":"Empty winter coats and boots by an apartment door at night","Ogilvy Avenue and Parc métro entrance in Parc-Extension at night":"Ogilvy Avenue and Parc métro entrance in Parc-Extension at night","Jean-Talon Street storefront strip in Parc-Extension at night":"Jean-Talon Street storefront strip in Parc-Extension at night","Durocher Street brick duplex in Parc-Extension at night":"Durocher Street brick duplex in Parc-Extension at night","Beaumont Avenue corner building in Parc-Extension at night":"Beaumont Avenue corner building in Parc-Extension at night","Parc métro escalators under the glass pyramid at night":"Parc métro escalators under the glass pyramid at night","Acadie métro entrance pavilion in Parc-Extension at night":"Acadie métro entrance pavilion in Parc-Extension at night","Chess rook walk-up with bandana awnings and spiral staircase under a skull moon at night":"Chess rook walk-up with bandana awnings and spiral staircase under a skull moon at night","Saint-Urbain Street brick corner in Mile End at night":"Saint-Urbain Street brick corner in Mile End at night","Laurier métro canopy in Mile End at night":"Laurier métro canopy in Mile End at night","Kondiaronk Lookout on Mount Royal over Montréal at night":"Kondiaronk Lookout on Mount Royal over Montréal at night","Rosemont Edge viaduct at the Mile End boundary at night":"Rosemont Edge viaduct at the Mile End boundary at night","Iberville Street at the Jean-Talon corner in Rosemont at night":"Iberville Street at the Jean-Talon corner in Rosemont at night","Rosemont métro plaza and boulevard at night":"Rosemont métro plaza and boulevard at night","Saint-Hubert plaza canopy and storefronts at Jean-Talon at night":"Saint-Hubert plaza canopy and storefronts at Jean-Talon at night","Hooded silhouette on a fanged skull throne before the Montréal skyline at night":"Hooded silhouette on a fanged skull throne before the Montréal skyline at night","Hooded silhouette smoking on a skyscraper rooftop over Montréal at night":"Hooded silhouette smoking on a skyscraper rooftop over Montréal at night","Burning Montréal rooftops under a blood moon and gold constellation lines at night":"Burning Montréal rooftops under a blood moon and gold constellation lines at night","Montréal archive vault with tapes, boxes and a gold keystone medallion at night":"Montréal archive vault with tapes, boxes and a gold keystone medallion at night","Montréal apartment room at night, spiral staircase and skyline through the window":"Montréal apartment room at night, spiral staircase and skyline through the window","Montréal street corner at night, lit stone building under a blood moon":"Montréal street corner at night, lit stone building under a blood moon","A real eye dissolved into purple smoke over Montréal at night":"A real eye dissolved into purple smoke over Montréal at night"
  },
  fr: {
    "MY WORLD":"MON MONDE","HOME":"ACCUEIL","Montréal is home. Everything else is still the world.":"Montréal est chez nous. Tout le reste fait toujours partie du monde.","WHERE MY WORLD AND THE WORLD INTERTWINE.":"LÀ OÙ MON MONDE ET LE MONDE S’ENTRECROISENT.","ROOM":"PIÈCE","A room in the Montréal home.":"Une pièce dans la maison montréalaise.","DISCOVER":"DÉCOUVRIR","OPEN THE WORLD":"OUVRIR LE MONDE","THE OUTSIDE WORLD":"LE MONDE EXTÉRIEUR","COME BACK INSIDE":"REVENIR À L’INTÉRIEUR","THE WORLD CONTINUES":"LE MONDE CONTINUE","Everything beyond Montréal can enter here too.":"Tout ce qui est au-delà de Montréal peut aussi entrer ici.","Start anywhere. The World is bigger than the doorway.":"Commencez n’importe où. Le monde est plus grand que l’entrée.","ONE WORLD · MANY WAYS IN":"UN MONDE · PLUSIEURS ENTRÉES","START WITH WHAT PULLS YOU.":"COMMENCEZ PAR CE QUI VOUS ATTIRE.",
    "There is no correct entrance. Begin with a person, a place, a moment, a piece of art or a trace. The next thing appears through its relationship to what you found.":"Il n’y a pas de bonne entrée. Commencez par une personne, un lieu, un moment, une œuvre ou une trace. La suite apparaît par son lien avec ce que vous avez trouvé.",
    "PLACE":"LIEU","PEOPLE":"PERSONNES","MOMENT":"MOMENT","ART":"ART","WHERE SOMETHING HAPPENED.":"LÀ OÙ QUELQUE CHOSE S’EST PASSÉ.","WHO LEFT A TRACE.":"QUI A LAISSÉ UNE TRACE.","WHAT REMAINED.":"CE QUI EST RESTÉ.","WHAT ESCIE MADE FROM IT.":"CE QU’ESCIE EN A FAIT.",
    "ATLAS":"ATLAS","PLACES":"LIEUX","MOMENTS":"MOMENTS","FRAGMENTS":"FRAGMENTS","BODIES":"ENSEMBLES","PROOF":"PREUVES","PATH":"PARCOURS","TIMELINE":"CHRONOLOGIE","SYMBOLS":"SYMBOLES","TRAILS":"TRACES",
    "ESCIE WORLD ENGINE":"MOTEUR DU MONDE ESCIE","THE WORLD AS IT IS LIVED.":"LE MONDE TEL QU’IL EST VÉCU.","Explore the world. Follow what you find. Decide what you believe.":"Explorez le monde. Suivez ce que vous trouvez. Décidez de ce que vous croyez.",
    "SEARCH THE WORLD…":"CHERCHER DANS LE MONDE…","ALL TYPES":"TOUS LES TYPES","A MAP WITHOUT BORDERS":"UNE CARTE SANS FRONTIÈRES","ENTER ANYWHERE.":"ENTREZ N’IMPORTE OÙ.",
    "ONE WORLD. MANY WAYS IN.":"UN MONDE. PLUSIEURS ENTRÉES.",
    "See what's connected":"Voir ce qui est relié","Hide these":"Masquer","is part of it":"en fait partie","a neighbourhood in":"un quartier de","is anchored here":"y est ancré","anchored in":"ancré à","is in this place":"se trouve ici","inside":"à l'intérieur de","connected to":"relié à","You came from":"Vous venez de","Go back":"Retour","Search places":"Chercher un lieu","Copy link":"Copier le lien","All places":"Tous les lieux","Start in Parc-Extension":"Commencer à Parc-Extension","Start with a place. See what it is connected to.":"Commencez par un lieu. Voyez à quoi il est relié.","connected here":"relié ici","Places connected to where you are.":"Lieux reliés à l'endroit où vous êtes.","Previous place":"Lieu précédent","Next place":"Lieu suivant","Montréal skyline from Mount Royal at night":"Silhouette de Montréal depuis le mont Royal, la nuit","Little Italy arch and church at night, memorial portrait faded in the sky":"Arche et église de la Petite Italie la nuit, portrait commémoratif fondu dans le ciel","Parc métro platform at night":"Quai de la station de métro Parc, la nuit","Mile End bagel shop corner at night":"Coin de la boutique de bagels du Mile End, la nuit","197 Rosemont bus under the overpass at night":"Autobus 197 Rosemont sous le viaduc, la nuit","Empty recording corner at night, microphone waiting":"Coin d'enregistrement vide la nuit, micro en attente","Notebook on a gold chess table in a snowy alley at night":"Carnet sur une table d'échecs dorée dans une ruelle enneigée, la nuit","Graffiti piece on a concrete alley wall at night":"Graffiti sur un mur de béton dans une ruelle, la nuit","Apartment hallway planning board at night":"Tableau de planification dans un corridor d'immeuble, la nuit","Hutchison Street walk-ups and spiral staircases at night":"Immeubles et escaliers en spirale de la rue Hutchison la nuit","Saint-Laurent Boulevard arch and church in Little Italy at night":"Arche et église du boulevard Saint-Laurent dans la Petite-Italie la nuit","Saint-Viateur Street snow sidewalk and storefronts at night":"Trottoir enneigé et vitrines de la rue Saint-Viateur la nuit","Beaubien métro entrance pavilion at night":"Pavillon d'entrée de la station de métro Beaubien la nuit","Sainte-Catherine Street downtown Montréal at night":"Rue Sainte-Catherine au centre-ville de Montréal la nuit","Empty alley chess table with two chairs at night":"Table d'échecs vide dans une ruelle avec deux chaises la nuit","Snow falling through gold street light over an empty bench at night":"Neige tombant dans la lumière dorée d'un lampadaire sur un banc vide la nuit","Keys, blank cassette, chess pawn and bottle on a dark table at night":"Clés, cassette vierge, pion d'échecs et bouteille sur une table sombre la nuit","Mirror shards reflecting the Montréal skyline at night":"Éclats de miroir reflétant la silhouette de Montréal la nuit","Sealed envelope and face-down photograph under a gold lamp at night":"Enveloppe scellée et photographie face cachée sous une lampe dorée la nuit","Empty winter coats and boots by an apartment door at night":"Manteaux et bottes d'hiver vides près d'une porte d'appartement la nuit","Ogilvy Avenue and Parc métro entrance in Parc-Extension at night":"Avenue Ogilvy et entrée de la station de métro Parc dans Parc-Extension la nuit","Jean-Talon Street storefront strip in Parc-Extension at night":"Devantures de la rue Jean-Talon dans Parc-Extension la nuit","Durocher Street brick duplex in Parc-Extension at night":"Duplex en brique de la rue Durocher dans Parc-Extension la nuit","Beaumont Avenue corner building in Parc-Extension at night":"Immeuble de coin de l'avenue Beaumont dans Parc-Extension la nuit","Parc métro escalators under the glass pyramid at night":"Escaliers mécaniques de la station de métro Parc sous la pyramide de verre la nuit","Acadie métro entrance pavilion in Parc-Extension at night":"Pavillon d'entrée de la station de métro Acadie dans Parc-Extension la nuit","Chess rook walk-up with bandana awnings and spiral staircase under a skull moon at night":"Immeuble-tour d'échecs avec auvents bandana et escalier en spirale sous une lune crâne la nuit","Saint-Urbain Street brick corner in Mile End at night":"Coin en brique de la rue Saint-Urbain dans le Mile End la nuit","Laurier métro canopy in Mile End at night":"Auvent de la station de métro Laurier dans le Mile End la nuit","Kondiaronk Lookout on Mount Royal over Montréal at night":"Belvédère Kondiaronk sur le mont Royal au-dessus de Montréal la nuit","Rosemont Edge viaduct at the Mile End boundary at night":"Viaduc de Rosemont Edge à la limite du Mile End la nuit","Iberville Street at the Jean-Talon corner in Rosemont at night":"Rue d'Iberville au coin de Jean-Talon dans Rosemont la nuit","Rosemont métro plaza and boulevard at night":"Place et boulevard de la station de métro Rosemont la nuit","Saint-Hubert plaza canopy and storefronts at Jean-Talon at night":"Auvent et devantures de la plaza Saint-Hubert à Jean-Talon la nuit","Hooded silhouette on a fanged skull throne before the Montréal skyline at night":"Silhouette encapuchonnée sur un trône de crânes aux crocs devant la silhouette de Montréal la nuit","Hooded silhouette smoking on a skyscraper rooftop over Montréal at night":"Silhouette encapuchonnée fumant sur le toit d'un gratte-ciel au-dessus de Montréal la nuit","Burning Montréal rooftops under a blood moon and gold constellation lines at night":"Toits de Montréal en flammes sous une lune de sang et des lignes de constellations dorées la nuit","Montréal archive vault with tapes, boxes and a gold keystone medallion at night":"Voûte d'archives de Montréal avec bandes, boîtes et médaillon clé de voûte doré la nuit","Montréal apartment room at night, spiral staircase and skyline through the window":"Pièce d'appartement à Montréal la nuit, escalier en spirale et silhouette de la ville par la fenêtre","Montréal street corner at night, lit stone building under a blood moon":"Coin de rue à Montréal la nuit, immeuble de pierre éclairé sous une lune de sang","A real eye dissolved into purple smoke over Montréal at night":"Un œil réel dissous dans la fumée violette au-dessus de Montréal la nuit"
  },
  es: {
    "MY WORLD":"MI MUNDO","HOME":"HOGAR","Montréal is home. Everything else is still the world.":"Montréal es el hogar. Todo lo demás sigue siendo parte del mundo.","WHERE MY WORLD AND THE WORLD INTERTWINE.":"DONDE MI MUNDO Y EL MUNDO SE ENTRELAZAN.","ROOM":"HABITACIÓN","A room in the Montréal home.":"Una habitación del hogar de Montréal.","DISCOVER":"DESCUBRIR","OPEN THE WORLD":"ABRIR EL MUNDO","THE OUTSIDE WORLD":"EL MUNDO EXTERIOR","COME BACK INSIDE":"VOLVER ADENTRO","THE WORLD CONTINUES":"EL MUNDO CONTINÚA","Everything beyond Montréal can enter here too.":"Todo lo que está más allá de Montréal también puede entrar aquí.","Start anywhere. The World is bigger than the doorway.":"Empieza donde quieras. El mundo es más grande que la entrada.","ONE WORLD · MANY WAYS IN":"UN MUNDO · MUCHAS ENTRADAS","START WITH WHAT PULLS YOU.":"EMPIEZA POR LO QUE TE ATRAE.",
    "There is no correct entrance. Begin with a person, a place, a moment, a piece of art or a trace. The next thing appears through its relationship to what you found.":"No hay una entrada correcta. Empieza por una persona, un lugar, un momento, una obra o una huella. Lo siguiente aparece a través de su relación con lo que encontraste.",
    "PLACE":"LUGAR","PEOPLE":"PERSONAS","MOMENT":"MOMENTO","ART":"ARTE","WHERE SOMETHING HAPPENED.":"DONDE ALGO SUCEDIÓ.","WHO LEFT A TRACE.":"QUIÉN DEJÓ UNA HUELLA.","WHAT REMAINED.":"LO QUE QUEDÓ.","WHAT ESCIE MADE FROM IT.":"LO QUE ESCIE HIZO CON ELLO.",
    "ATLAS":"ATLAS","PLACES":"LUGARES","MOMENTS":"MOMENTOS","FRAGMENTS":"FRAGMENTOS","BODIES":"CUERPOS","PROOF":"PRUEBAS","PATH":"RUTA","TIMELINE":"LÍNEA DE TIEMPO","SYMBOLS":"SÍMBOLOS","TRAILS":"TRAZAS",
    "ESCIE WORLD ENGINE":"MOTOR DEL MUNDO ESCIE","THE WORLD AS IT IS LIVED.":"EL MUNDO TAL COMO SE VIVE.","Explore the world. Follow what you find. Decide what you believe.":"Explora el mundo. Sigue lo que encuentras. Decide qué crees.","THE WORLD BEHIND THE WORK.":"EL MUNDO DETRÁS DE LA OBRA.","Explore the universe. Follow the signal. Decide what you believe.":"Explora el universo. Sigue la señal. Decide qué crees.",
    "SEARCH THE WORLD…":"BUSCAR EN EL MUNDO…","ALL TYPES":"TODOS LOS TIPOS","A MAP WITHOUT BORDERS":"UN MAPA SIN FRONTERAS","ENTER ANYWHERE.":"ENTRA POR CUALQUIER LUGAR.",
    "ONE WORLD. MANY WAYS IN.":"UN MUNDO. MUCHAS ENTRADAS.",
    "See what's connected":"Ver qué está conectado","Hide these":"Ocultar","is part of it":"forma parte de él","a neighbourhood in":"un barrio de","is anchored here":"está anclado aquí","anchored in":"anclado en","is in this place":"está en este lugar","inside":"dentro de","connected to":"conectado con","You came from":"Venías de","Go back":"Volver","Search places":"Buscar lugares","Copy link":"Copiar enlace","All places":"Todos los lugares","Start in Parc-Extension":"Empezar en Parc-Extension","Start with a place. See what it is connected to.":"Empieza por un lugar. Mira con qué está conectado.","connected here":"conectado aquí","Places connected to where you are.":"Lugares conectados con donde estás.","Previous place":"Lugar anterior","Next place":"Lugar siguiente","Montréal skyline from Mount Royal at night":"Silueta de Montréal desde el monte Royal, de noche","Little Italy arch and church at night, memorial portrait faded in the sky":"Arco e iglesia de Little Italy de noche, retrato conmemorativo fundido en el cielo","Parc métro platform at night":"Andén de la estación de metro Parc, de noche","Mile End bagel shop corner at night":"Esquina de la tienda de bagels de Mile End, de noche","197 Rosemont bus under the overpass at night":"Autobús 197 Rosemont bajo el paso elevado, de noche","Empty recording corner at night, microphone waiting":"Rincón de grabación vacío de noche, micrófono en espera","Notebook on a gold chess table in a snowy alley at night":"Cuaderno sobre una mesa de ajedrez dorada en un callejón nevado, de noche","Graffiti piece on a concrete alley wall at night":"Graffiti en una pared de concreto de un callejón, de noche","Apartment hallway planning board at night":"Tablero de planificación en un pasillo de edificio, de noche","Hutchison Street walk-ups and spiral staircases at night":"Edificios y escaleras de caracol de la calle Hutchison de noche","Saint-Laurent Boulevard arch and church in Little Italy at night":"Arco e iglesia del bulevar Saint-Laurent en la Pequeña Italia de noche","Saint-Viateur Street snow sidewalk and storefronts at night":"Acera nevada y escaparates de la calle Saint-Viateur de noche","Beaubien métro entrance pavilion at night":"Pabellón de entrada de la estación de metro Beaubien de noche","Sainte-Catherine Street downtown Montréal at night":"Calle Sainte-Catherine en el centro de Montréal de noche","Empty alley chess table with two chairs at night":"Mesa de ajedrez vacía en un callejón con dos sillas de noche","Snow falling through gold street light over an empty bench at night":"Nieve cayendo en la luz dorada de una farola sobre un banco vacío de noche","Keys, blank cassette, chess pawn and bottle on a dark table at night":"Llaves, casete en blanco, peón de ajedrez y botella sobre una mesa oscura de noche","Mirror shards reflecting the Montréal skyline at night":"Fragmentos de espejo reflejando la silueta de Montréal de noche","Sealed envelope and face-down photograph under a gold lamp at night":"Sobre sellado y fotografía boca abajo bajo una lámpara dorada de noche","Empty winter coats and boots by an apartment door at night":"Abrigos y botas de invierno vacíos junto a la puerta de un apartamento de noche","Ogilvy Avenue and Parc métro entrance in Parc-Extension at night":"Avenida Ogilvy y entrada de la estación de metro Parc en Parc-Extension de noche","Jean-Talon Street storefront strip in Parc-Extension at night":"Escaparates de la calle Jean-Talon en Parc-Extension de noche","Durocher Street brick duplex in Parc-Extension at night":"Dúplex de ladrillo de la calle Durocher en Parc-Extension de noche","Beaumont Avenue corner building in Parc-Extension at night":"Edificio de esquina de la avenida Beaumont en Parc-Extension de noche","Parc métro escalators under the glass pyramid at night":"Escaleras mecánicas de la estación de metro Parc bajo la pirámide de cristal de noche","Acadie métro entrance pavilion in Parc-Extension at night":"Pabellón de entrada de la estación de metro Acadie en Parc-Extension de noche","Chess rook walk-up with bandana awnings and spiral staircase under a skull moon at night":"Edificio torre de ajedrez con toldos bandana y escalera de caracol bajo una luna calavera de noche","Saint-Urbain Street brick corner in Mile End at night":"Esquina de ladrillo de la calle Saint-Urbain en Mile End de noche","Laurier métro canopy in Mile End at night":"Marquesina de la estación de metro Laurier en Mile End de noche","Kondiaronk Lookout on Mount Royal over Montréal at night":"Mirador Kondiaronk en el monte Royal sobre Montréal de noche","Rosemont Edge viaduct at the Mile End boundary at night":"Viaducto de Rosemont Edge en el límite de Mile End de noche","Iberville Street at the Jean-Talon corner in Rosemont at night":"Calle Iberville en la esquina de Jean-Talon en Rosemont de noche","Rosemont métro plaza and boulevard at night":"Plaza y bulevar de la estación de metro Rosemont de noche","Saint-Hubert plaza canopy and storefronts at Jean-Talon at night":"Marquesina y escaparates de la plaza Saint-Hubert en Jean-Talon de noche","Hooded silhouette on a fanged skull throne before the Montréal skyline at night":"Silueta encapuchada en un trono de calaveras con colmillos ante la silueta de Montréal de noche","Hooded silhouette smoking on a skyscraper rooftop over Montréal at night":"Silueta encapuchada fumando en la azotea de un rascacielos sobre Montréal de noche","Burning Montréal rooftops under a blood moon and gold constellation lines at night":"Tejados de Montréal en llamas bajo una luna de sangre y líneas doradas de constelaciones de noche","Montréal archive vault with tapes, boxes and a gold keystone medallion at night":"Bóveda de archivos de Montréal con cintas, cajas y un medallón dorado de clave de arco de noche","Montréal apartment room at night, spiral staircase and skyline through the window":"Habitación de apartamento en Montréal de noche, escalera de caracol y silueta de la ciudad por la ventana","Montréal street corner at night, lit stone building under a blood moon":"Esquina de calle en Montréal de noche, edificio de piedra iluminado bajo una luna de sangre","A real eye dissolved into purple smoke over Montréal at night":"Un ojo real disuelto en humo morado sobre Montreal de noche"
  }
});

const ESCIE_LANGUAGE_ENGINE = {

  /*
    Permanent orthographic transformation.
  */

  speak(text) {
    return ESCIE_ORTHOGRAPHY.transform(text);
  },

  translate(text, language = "en") {
    const key = String(text == null ? "" : text);
    return this.speak(escieTranslateText(key, escieTranslationTable(language)));
  },

  interfaceLabel(text, language = "en") {
    return this.translate(text, language);
  },


  /*
    Return one phrase from the ESCIE vocabulary.
  */

  phrase(category, index = null) {

    const collection = ESCIE_LANGUAGE[category];

    if (!collection || !collection.length) {
      return "";
    }

    if (index === null) {
      const randomIndex = Math.floor(
        Math.random() * collection.length
      );

      return this.translate(collection[randomIndex], window.ESCIE_STATE && window.ESCIE_STATE.language || "en");
    }

    return this.speak(
      collection[index % collection.length]
    );

  },


  /*
    Return information about a narration mode.
  */

  setLanguage(language) {
    const normalized = ["en","fr","es"].includes(String(language || "").toLowerCase()) ? String(language).toLowerCase() : "en";
    if (window.ESCIE_STATE) window.ESCIE_STATE.language = normalized;
    document.documentElement.lang = normalized;
    try { localStorage.setItem("escie-language", normalized); } catch (error) {}
    try { const url = new URL(window.location.href); url.searchParams.set("lang", normalized); history.replaceState(null, "", url.pathname + url.search + url.hash); } catch (error) {}
    document.querySelectorAll("[data-language]").forEach(button => {
      const active = button.getAttribute("data-language") === normalized;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
    const events = window.ESCIE_EVENTS;
    if (events && typeof events.emit === "function") events.emit("language:changed", { language: normalized });
    if (typeof applyEscieInterfaceTranslations === "function") {
      ESCIE_I18N_APPLYING = true;
      try { applyEscieInterfaceTranslations(normalized); } finally { ESCIE_I18N_APPLYING = false; }
      observeEscieInterfaceTranslations();
      if (typeof window.ESCIE_WORLD_CLOCK_REFRESH === "function") window.ESCIE_WORLD_CLOCK_REFRESH();
      Promise.resolve().then(() => applyEscieInterfaceTranslations(normalized));
    }
    return normalized;
  },

  mode(name) {
    const mode = ESCIE_LANGUAGE_MODES[name] || ESCIE_LANGUAGE_MODES.unknown;
    const language = (window.ESCIE_STATE && window.ESCIE_STATE.language) || "en";
    return Object.assign({}, mode, {
      description: this.translate(mode.description, language)
    });
  },


  /*
    Render transformed text into an element.
  */

  render(element, text) {

    if (!element) {
      return;
    }

    element.textContent = this.speak(text);

  },


  /*
    Render transformed human text without interpreting it as HTML.
    The caller can opt into explicit HTML rendering elsewhere when
    that is genuinely required.
  */

  renderText(element, text) {

    if (!element) {
      return;
    }

    element.textContent = this.speak(text);

  },


  /*
    Apply the CC law to visible interface text.

    This deliberately ignores:
    - scripts
    - styles
    - form fields
    - technical attributes
    - URLs
  */

  enforceInterface() {

    const ignoredTags = new Set([
      "SCRIPT",
      "STYLE",
      "NOSCRIPT",
      "TEXTAREA",
      "INPUT",
      "SELECT",
      "OPTION"
    ]);


    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT
    );


    const nodes = [];

    let node;

    while ((node = walker.nextNode())) {

      if (
        !node.parentElement ||
        ignoredTags.has(node.parentElement.tagName)
      ) {
        continue;
      }

      nodes.push(node);

    }


    nodes.forEach((textNode) => {

      const original = textNode.nodeValue;

      if (!original || !original.trim()) {
        return;
      }

      textNode.nodeValue = this.speak(original);

    });


    /*
      Apply the same rule to human-facing accessibility
      labels without touching URLs or technical attributes.
    */

    document
      .querySelectorAll("[aria-label], [title]")
      .forEach((element) => {

        if (element.hasAttribute("aria-label")) {

          element.setAttribute(
            "aria-label",
            this.speak(
              element.getAttribute("aria-label")
            )
          );

        }

        if (element.hasAttribute("title")) {

          element.setAttribute(
            "title",
            this.speak(
              element.getAttribute("title")
            )
          );

        }

      });

  }

};


/*
  Global access.
*/

window.ESCIE_ORTHOGRAPHY = ESCIE_ORTHOGRAPHY;
window.ESCIE_LANGUAGE_MODES = ESCIE_LANGUAGE_MODES;
window.ESCIE_INTERFACE_TRANSLATIONS = ESCIE_INTERFACE_TRANSLATIONS;
window.applyEscieInterfaceTranslations = applyEscieInterfaceTranslations;
window.escieTranslateText = escieTranslateText;
window.escieTranslationTable = escieTranslationTable;
window.ESCIE_DEEP_TRANSLATIONS = ESCIE_DEEP_TRANSLATIONS;
window.ESCIE_LANGUAGE = ESCIE_LANGUAGE;
window.ESCIE_LANGUAGE_ENGINE = ESCIE_LANGUAGE_ENGINE;