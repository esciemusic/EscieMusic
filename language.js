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

function applyEscieInterfaceTranslations(language = "en") {
  const normalized = ["en","fr","es"].includes(String(language).toLowerCase()) ? String(language).toLowerCase() : "en";
  const table = Object.assign({}, ESCIE_INTERFACE_TRANSLATIONS.en, ESCIE_INTERFACE_EXTRA.en, ESCIE_INTERFACE_RUNTIME.en, ESCIE_INTERFACE_TRANSLATIONS[normalized] || {}, ESCIE_INTERFACE_EXTRA[normalized] || {}, ESCIE_INTERFACE_RUNTIME[normalized] || {}, ESCIE_WORLD_TRANSLATIONS[normalized] || {}, ESCIE_VOICE_TRANSLATIONS[normalized] || {});
  const ignored = new Set(["SCRIPT","STYLE","NOSCRIPT","TEXTAREA","INPUT","SELECT","OPTION"]);
  if (!document.body) return;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  let node;
  while ((node = walker.nextNode())) nodes.push(node);
  nodes.forEach((textNode) => {
    if (!textNode.parentElement || ignored.has(textNode.parentElement.tagName)) return; if (textNode.parentElement.closest("[data-no-translate],.escie-proper,.personal-info,.personal-data,.record-identity,.world-place-copy h3,.world-card h3,.world-detail h3,.music-card-body h3,.art-record-copy h4,.archive-record h3,.investigation-case h3")) return;
    const source = textNode.__escieI18nSource ?? textNode.nodeValue;
    if (!source || !source.trim()) return;
    textNode.__escieI18nSource = source;
    const key = source.trim();
    const lookup = table[key] || table[key.toUpperCase()];
    if (lookup) { const startIndex = source.indexOf(key); textNode.nodeValue = source.slice(0,startIndex) + lookup + source.slice(startIndex + key.length); return; }
    let translated = source; Object.keys(table).sort((a,b)=>b.length-a.length).forEach((phrase)=>{ if(!phrase || phrase.length<3) return; const replacement=table[phrase]; if(!replacement || replacement===phrase) return; translated=translated.split(phrase).join(replacement); }); if (translated !== source) textNode.nodeValue = translated;
  });
  document.querySelectorAll("[aria-label],[title],[placeholder],[alt]").forEach((element) => { if (element.matches("[data-no-translate],.escie-proper,.personal-info,.personal-data,.record-identity")) return;
    ["aria-label","title","placeholder","alt"].forEach((attribute) => {
      if (!element.hasAttribute(attribute)) return;
      const storeKey = "escieI18nSource_" + attribute.replace(/-/g, "_");
      const source = element.dataset[storeKey] ?? element.getAttribute(attribute) ?? "";
      element.dataset[storeKey] = source;
      const key = source.trim(); const lookup = table[key] || table[key.toUpperCase()];
      if (lookup) { element.setAttribute(attribute, lookup); return; }
      let translated = source; Object.keys(table).sort((a,b)=>b.length-a.length).forEach((phrase)=>{ if(!phrase || phrase.length<3) return; const replacement=table[phrase]; if(!replacement || replacement===phrase) return; translated=translated.split(phrase).join(replacement); }); if (translated !== source) element.setAttribute(attribute, translated);
    });
  });
}




function observeEscieInterfaceTranslations() {
  if (typeof MutationObserver === "undefined" || !document.body || ESCIE_I18N_OBSERVER) return;
  ESCIE_I18N_OBSERVER = new MutationObserver(function() {
    if (ESCIE_I18N_APPLYING) return;
    const language = (window.ESCIE_STATE && window.ESCIE_STATE.language) || "en";
    ESCIE_I18N_APPLYING = true;
    try { applyEscieInterfaceTranslations(language); } finally { ESCIE_I18N_APPLYING = false; }
  });
  ESCIE_I18N_OBSERVER.observe(document.body, {childList:true,subtree:true});
}

const ESCIE_INTERFACE_EXTRA = Object.freeze({
  en: {
    "OPEN INDEX":"OPEN INDEX","CLOSE INDEX":"CLOSE INDEX","RETURN TO TOP":"RETURN TO TOP",
    "SITE PREFERENCES":"SITE PREFERENCES","EXTERNAL SIGNAL":"EXTERNAL SIGNAL","RAPPER · ARTIST · MONTRÉAL":"RAPPER · ARTIST · MONTRÉAL","BOOK / CONTACT":"BOOK / CONTACT","BOOKING / CONTACT — escie.mgmt@gmail.com":"BOOKING / CONTACT — escie.mgmt@gmail.com","SCROLL":"SCROLL","WORDS":"WORDS","VISUAL":"VISUAL","MEET":"MEET","SONGS · RECORDINGS · PERFORMANCE":"SONGS · RECORDINGS · PERFORMANCE","POETRY · WRITING · LYRICS":"POETRY · WRITING · LYRICS","DRAWING · PAINTING · PHOTOGRAPHY · FILM · IMAGE":"DRAWING · PAINTING · PHOTOGRAPHY · FILM · IMAGE","BODIES OF WORK · COLLABORATIONS · CROSS-MEDIUM WORK":"BODIES OF WORK · COLLABORATIONS · CROSS-MEDIUM WORK","STILL IN THE LAB.":"STILL IN THE LAB.","PEOPLE, PLACES AND MOMENTS — MONTRÉAL FIRST, THEN EVERYWHERE THE SIGNAL REACHES.":"PEOPLE, PLACES AND MOMENTS — MONTRÉAL FIRST, THEN EVERYWHERE THE SIGNAL REACHES.","Expand player":"Expand player","Collapse player":"Collapse player","Choose track":"Choose track","Previous":"Previous","Next":"Next","Play or pause":"Play or pause","ESCIE player":"ESCIE player","Listen and booking":"Listen and booking","Scroll to NOW":"Scroll to NOW",
    "LIGHT":"LIGHT","DARK":"DARK","NEXT TRANSMISSION":"NEXT TRANSMISSION",
    "WHAT IS ALIVE RIGHT NOW. THE WORK AND EVENTS BEING PUSHED INTO THE PRESENT.":"WHAT IS ALIVE RIGHT NOW. THE WORK AND EVENTS BEING PUSHED INTO THE PRESENT.","NOTHING IS BEING PUSHED HERE YET.":"NOTHING IS BEING PUSHED HERE YET.","ENTER THE WORK":"ENTER THE WORK",
    "THE CONNECTIONS BETWEEN PEOPLE, PLACES, MOMENTS, RECORDS AND SIGNALS.":"THE CONNECTIONS BETWEEN PEOPLE, PLACES, MOMENTS, RECORDS AND SIGNALS.",
    "WHAT WAS LEFT BEHIND. RECORDS, FRAGMENTS, SOURCES, IMAGES AND TRACES.":"WHAT WAS LEFT BEHIND. RECORDS, FRAGMENTS, SOURCES, IMAGES AND TRACES.",
    "OPEN ART":"OPEN ART","CLOSE ART":"CLOSE ART","OPEN THE WORLD":"OPEN MY WORLD","CLOSE THE WORLD":"CLOSE MY WORLD",
    "OPEN TRACE":"OPEN TRACE","CLOSE TRACE":"CLOSE TRACE","OPEN THE ARCHIVES":"OPEN THE ARCHIVES","CLOSE THE ARCHIVES":"CLOSE THE ARCHIVES",
    "OPEN THE CASE FILES":"OPEN THE CASE FILES","CLOSE THE CASE FILES":"CLOSE THE CASE FILES",
    "OPEN GLASS EYE":"OPEN GLASS EYE","CLOSE GLASS EYE":"CLOSE GLASS EYE","OPEN ESCIE":"OPEN ESCIE","CLOSE ESCIE":"CLOSE ESCIE",
    "MONTRÉAL / THE WORLD":"MONTRÉAL / THE WORLD","THE WORLD STARTS HERE.":"THE WORLD STARTS HERE.","THE CITY ANCHOR.":"THE CITY ANCHOR.","CURRENT":"CURRENT","THE CITY RECORD":"THE CITY RECORD","PEOPLE":"PEOPLE","MOMENTS":"MOMENTS","FRAGMENTS":"FRAGMENTS","PROOF":"PROOF","PRESERVED TRACE /":"PRESERVED TRACE /","OPEN THE RECORD TO FOLLOW ITS TRACE.":"OPEN THE RECORD TO FOLLOW ITS TRACE.","RECORD":"RECORD",
  },
  fr: {
    "OPEN INDEX":"OUVRIR L’INDEX","CLOSE INDEX":"FERMER L’INDEX","RETURN TO TOP":"RETOURNER EN HAUT",
    "SITE PREFERENCES":"PRÉFÉRENCES DU SITE","EXTERNAL SIGNAL":"SIGNAL EXTERNE","RAPPER · ARTIST · MONTRÉAL":"RAPPEUR · ARTISTE · MONTRÉAL","BOOK / CONTACT":"RÉSERVER / CONTACT","BOOKING / CONTACT — escie.mgmt@gmail.com":"RÉSERVATION / CONTACT — escie.mgmt@gmail.com","SCROLL":"DÉFILER","WORDS":"MOTS","VISUAL":"VISUEL","MEET":"RENCONTRER","SONGS · RECORDINGS · PERFORMANCE":"CHANSONS · ENREGISTREMENTS · PERFORMANCE","POETRY · WRITING · LYRICS":"POÉSIE · ÉCRITURE · PAROLES","DRAWING · PAINTING · PHOTOGRAPHY · FILM · IMAGE":"DESSIN · PEINTURE · PHOTOGRAPHIE · FILM · IMAGE","BODIES OF WORK · COLLABORATIONS · CROSS-MEDIUM WORK":"CORPUS D’ŒUVRES · COLLABORATIONS · TRAVAIL TRANSMÉDIA","STILL IN THE LAB.":"TOUJOURS DANS LE LABO.","PEOPLE, PLACES AND MOMENTS — MONTRÉAL FIRST, THEN EVERYWHERE THE SIGNAL REACHES.":"PERSONNES, LIEUX ET MOMENTS — MONTRÉAL D’ABORD, PUIS PARTOUT OÙ LE SIGNAL SE REND.","Expand player":"Ouvrir le lecteur","Collapse player":"Fermer le lecteur","Choose track":"Choisir le morceau","Previous":"Précédent","Next":"Suivant","Play or pause":"Lecture ou pause","ESCIE player":"Lecteur ESCIE","Listen and booking":"Écoute et réservation","Scroll to NOW":"Défiler vers MAINTENANT",
    "LIGHT":"CLAIR","DARK":"SOMBRE","NEXT TRANSMISSION":"PROCHAINE TRANSMISSION",
    "WHAT IS ALIVE RIGHT NOW. THE WORK AND EVENTS BEING PUSHED INTO THE PRESENT.":"CE QUI EST VIVANT EN CE MOMENT. LES ŒUVRES ET LES ÉVÉNEMENTS QUI SONT POUSSÉS DANS LE PRÉSENT.","NOTHING IS BEING PUSHED HERE YET.":"RIEN N’EST POUSSÉ ICI POUR L’INSTANT.","ENTER THE WORK":"ENTRER DANS L’ŒUVRE",
    "THE CONNECTIONS BETWEEN PEOPLE, PLACES, MOMENTS, RECORDS AND SIGNALS.":"LES LIENS ENTRE LES PERSONNES, LES LIEUX, LES MOMENTS, LES REGISTRES ET LES SIGNAUX.",
    "WHAT WAS LEFT BEHIND. RECORDS, FRAGMENTS, SOURCES, IMAGES AND TRACES.":"CE QUI A ÉTÉ LAISSÉ DERRIÈRE. REGISTRES, FRAGMENTS, SOURCES, IMAGES ET TRACES.",
    "OPEN ART":"OUVRIR ART","CLOSE ART":"FERMER ART","OPEN THE WORLD":"OUVRIR MON MONDE","CLOSE THE WORLD":"FERMER MON MONDE",
    "OPEN TRACE":"OUVRIR LA TRACE","CLOSE TRACE":"FERMER LA TRACE","OPEN THE ARCHIVES":"OUVRIR LES ARCHIVES","CLOSE THE ARCHIVES":"FERMER LES ARCHIVES",
    "OPEN THE CASE FILES":"OUVRIR LES DOSSIERS","CLOSE THE CASE FILES":"FERMER LES DOSSIERS",
    "OPEN GLASS EYE":"OUVRIR ŒIL DE VERRE","CLOSE GLASS EYE":"FERMER ŒIL DE VERRE","OPEN ESCIE":"OUVRIR ESCIE","CLOSE ESCIE":"FERMER ESCIE",
    "MONTRÉAL / THE WORLD":"MONTRÉAL / LE MONDE","THE WORLD STARTS HERE.":"LE MONDE COMMENCE ICI.","THE CITY ANCHOR.":"L’ANCRAGE DE LA VILLE.","CURRENT":"ACTUEL","THE CITY RECORD":"LE REGISTRE DE LA VILLE","PEOPLE":"PERSONNES","MOMENTS":"MOMENTS","FRAGMENTS":"FRAGMENTS","PROOF":"PREUVES","PRESERVED TRACE /":"TRACE PRÉSERVÉE /","OPEN THE RECORD TO FOLLOW ITS TRACE.":"OUVREZ LE REGISTRE POUR SUIVRE SA TRACE.","RECORD":"REGISTRE",
  },
  es: {
    "OPEN INDEX":"ABRIR ÍNDICE","CLOSE INDEX":"CERRAR ÍNDICE","RETURN TO TOP":"VOLVER ARRIBA",
    "SITE PREFERENCES":"PREFERENCIAS DEL SITIO","EXTERNAL SIGNAL":"SEÑAL EXTERNA","RAPPER · ARTIST · MONTRÉAL":"RAPERO · ARTISTA · MONTRÉAL","BOOK / CONTACT":"RESERVAR / CONTACTO","BOOKING / CONTACT — escie.mgmt@gmail.com":"RESERVAS / CONTACTO — escie.mgmt@gmail.com","SCROLL":"DESLIZA","WORDS":"PALABRAS","VISUAL":"VISUAL","MEET":"CONOCER","SONGS · RECORDINGS · PERFORMANCE":"CANCIONES · GRABACIONES · ACTUACIÓN","POETRY · WRITING · LYRICS":"POESÍA · ESCRITURA · LETRAS","DRAWING · PAINTING · PHOTOGRAPHY · FILM · IMAGE":"DIBUJO · PINTURA · FOTOGRAFÍA · CINE · IMAGEN","BODIES OF WORK · COLLABORATIONS · CROSS-MEDIUM WORK":"OBRAS · COLABORACIONES · TRABAJO TRANSMEDIA","STILL IN THE LAB.":"SIGUE EN EL LABORATORIO.","PEOPLE, PLACES AND MOMENTS — MONTRÉAL FIRST, THEN EVERYWHERE THE SIGNAL REACHES.":"PERSONAS, LUGARES Y MOMENTOS — MONTREAL PRIMERO, DESPUÉS DONDE LLEGUE LA SEÑAL.","Expand player":"Abrir el reproductor","Collapse player":"Cerrar el reproductor","Choose track":"Elegir pista","Previous":"Anterior","Next":"Siguiente","Play or pause":"Reproducir o pausar","ESCIE player":"Reproductor ESCIE","Listen and booking":"Escuchar y reservar","Scroll to NOW":"Desliza hasta AHORA",
    "LIGHT":"CLARO","DARK":"OSCURO","NEXT TRANSMISSION":"PRÓXIMA TRANSMISIÓN",
    "WHAT IS ALIVE RIGHT NOW. THE WORK AND EVENTS BEING PUSHED INTO THE PRESENT.":"LO QUE ESTÁ VIVO AHORA MISMO. LAS OBRAS Y LOS EVENTOS QUE SE IMPULSAN EN EL PRESENTE.","NOTHING IS BEING PUSHED HERE YET.":"TODAVÍA NO SE ESTÁ IMPULSANDO NADA AQUÍ.","ENTER THE WORK":"ENTRAR EN LA OBRA",
    "THE CONNECTIONS BETWEEN PEOPLE, PLACES, MOMENTS, RECORDS AND SIGNALS.":"LAS CONEXIONES ENTRE PERSONAS, LUGARES, MOMENTOS, REGISTROS Y SEÑALES.",
    "WHAT WAS LEFT BEHIND. RECORDS, FRAGMENTS, SOURCES, IMAGES AND TRACES.":"LO QUE QUEDÓ ATRÁS. REGISTROS, FRAGMENTOS, FUENTES, IMÁGENES Y HUELLAS.",
    "OPEN ART":"ABRIR ARTE","CLOSE ART":"CERRAR ARTE","OPEN THE WORLD":"ABRIR MI MUNDO","CLOSE THE WORLD":"CERRAR MI MUNDO",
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
  en: {"WHAT IS HERE RIGHT NOW.":"WHAT IS HERE RIGHT NOW.","PEOPLE, PLACES AND MOMENTS — AND HOW THEY CONNECT.":"PEOPLE, PLACES AND MOMENTS — AND HOW THEY CONNECT.","QUESTIONS AND THREADS STILL OPEN. FOLLOW WHAT IS HERE.":"QUESTIONS AND THREADS STILL OPEN. FOLLOW WHAT IS HERE.","Nothing is here yet.":"Nothing is here yet.","Art categories":"Art categories","Creative forms":"Creative forms","ESCIE summary":"ESCIE summary","Enter Glass Eye":"Enter Glass Eye","Enter Montréal, Home":"Enter Montréal, Home","Enter Parc-Extension":"Enter Parc-Extension","Enter music":"Enter music","Enter places":"Enter places","Enter the Archives":"Enter the Archives","Enter the Case Files":"Enter the Case Files","Explore Montréal":"Explore Montréal","External signal":"External signal","Follow traces":"Follow traces","Go to ESCIE bio":"Go to ESCIE bio","Hear audio work":"Hear audio work","Index":"Index","Language":"Language","Meet people":"Meet people","Montréal skyline doorway":"Montréal skyline doorway","Next art category":"Next art category","Open NOW":"Open NOW","Open THE WORLD":"Open MY WORLD","Open index":"Open index","Previous art category":"Previous art category","Read writing":"Read writing","See visual work":"See visual work","Site preferences":"Site preferences","Switch to light mode":"Switch to light mode","Switch to dark mode":"Switch to dark mode","The Glass Eye":"The Glass Eye","The World":"My World","Three-dimensional globe representing THE WORLD":"Three-dimensional globe representing MY WORLD","World entry doors":"World entry doors","Authored Montréal district index":"Montréal district index","Celestial context":"Sky context","Close record":"Close record","Close symbol":"Close symbol","Close":"Close","Connected places":"Connected places","Connected places, swipe sideways":"Connected places, swipe sideways","Deeper World discovery field":"More places to discover","Deeper record context":"More about this record","ESCIE Index":"ESCIE Index","ESCIE identity facets":"ESCIE identity","ESCIE social links":"ESCIE social links","Expand player — drag to move":"Expand player — drag to move","Audio player":"Audio player","Video player":"Video player","Open video player — drag to move":"Open video player — drag to move","Close video player":"Close video player","Fullscreen":"Fullscreen","Seek":"Seek","Video screen":"Video screen","Glass Eye actions":"Glass Eye actions","Glass Eye information":"Glass Eye information","Glass Eye sequence":"Glass Eye sequence","Go back":"Go back","Minimize player":"Minimize player","Next archive record":"Next archive record","Next case file":"Next case file","Next place":"Next place","Next track":"Next track","Play":"Play","Previous archive record":"Previous archive record","Previous case file":"Previous case file","Previous place":"Previous place","Previous track":"Previous track","Public World presence":"Places in the World","Recent personal trace":"Your recent path","The world beyond Montréal":"The world beyond Montréal","Track list":"Track list","What is being pushed right now":"What is here right now","World atlas":"World map","World discovery field":"Places to discover","World now":"World now","Still in the lab":"Still in the lab","STILL IN THE LAB":"STILL IN THE LAB","Nothing has been opened here yet.":"Still in the lab.","Nothing is public here yet.":"Still in the lab.","NOTHING IS PUBLIC HERE YET.":"STILL IN THE LAB.","The physical layer only shows garments that have a defined production path.":"Still in the lab.","Return":"Return","This door isn't on the map.":"This door isn't on the map.","RETURN TO ESCIE":"RETURN TO ESCIE"},
  fr: {"WHAT IS HERE RIGHT NOW.":"CE QUI EST ICI EN CE MOMENT.","PEOPLE, PLACES AND MOMENTS — AND HOW THEY CONNECT.":"PERSONNES, LIEUX ET MOMENTS — ET COMMENT ILS SE CONNECTENT.","QUESTIONS AND THREADS STILL OPEN. FOLLOW WHAT IS HERE.":"QUESTIONS ET FILS ENCORE OUVERTS. SUIVEZ CE QUI EST ICI.","Nothing is here yet.":"Rien n’est encore ici.","Art categories":"Catégories d’art","Creative forms":"Formes créatives","ESCIE summary":"Résumé ESCIE","Enter Glass Eye":"Entrer dans l’Œil de verre","Enter Montréal, Home":"Entrer dans Montréal, accueil","Enter Parc-Extension":"Entrer dans Parc-Extension","Enter music":"Entrer dans la musique","Enter places":"Entrer dans les lieux","Enter the Archives":"Entrer dans les archives","Enter the Case Files":"Entrer dans les dossiers","Explore Montréal":"Explorer Montréal","External signal":"Signal externe","Follow traces":"Suivre les traces","Go to ESCIE bio":"Aller à la bio d’ESCIE","Hear audio work":"Écouter les œuvres audio","Index":"Index","Language":"Langue","Meet people":"Rencontrer les personnes","Montréal skyline doorway":"Entrée avec la silhouette de Montréal","Next art category":"Catégorie d’art suivante","Open NOW":"Ouvrir MAINTENANT","Open THE WORLD":"Ouvrir MON MONDE","Open index":"Ouvrir l’index","Previous art category":"Catégorie d’art précédente","Read writing":"Lire les écrits","See visual work":"Voir les œuvres visuelles","Site preferences":"Préférences du site","Switch to light mode":"Passer au mode clair","Switch to dark mode":"Passer au mode sombre","The Glass Eye":"L’Œil de verre","The World":"Mon monde","Three-dimensional globe representing THE WORLD":"Globe tridimensionnel représentant MON MONDE","World entry doors":"Entrées du monde","Authored Montréal district index":"Index des quartiers de Montréal","Celestial context":"Contexte du ciel","Close record":"Fermer le registre","Close symbol":"Fermer le symbole","Close":"Fermer","Connected places":"Lieux connectés","Connected places, swipe sideways":"Lieux connectés, balayer sur le côté","Deeper World discovery field":"Plus de lieux à découvrir","Deeper record context":"Plus sur ce registre","ESCIE Index":"Index ESCIE","ESCIE identity facets":"Identité ESCIE","ESCIE social links":"Liens sociaux ESCIE","Expand player — drag to move":"Ouvrir le lecteur — glisser pour déplacer","Audio player":"Lecteur audio","Video player":"Lecteur vidéo","Open video player — drag to move":"Ouvrir le lecteur vidéo — glisser pour déplacer","Close video player":"Fermer le lecteur vidéo","Fullscreen":"Plein écran","Seek":"Avancer","Video screen":"Écran vidéo","Glass Eye actions":"Actions de l’Œil de verre","Glass Eye information":"Informations de l’Œil de verre","Glass Eye sequence":"Séquence de l’Œil de verre","Go back":"Retourner","Minimize player":"Réduire le lecteur","Next archive record":"Registre d’archive suivant","Next case file":"Dossier suivant","Next place":"Lieu suivant","Next track":"Morceau suivant","Play":"Lecture","Previous archive record":"Registre d’archive précédent","Previous case file":"Dossier précédent","Previous place":"Lieu précédent","Previous track":"Morceau précédent","Public World presence":"Lieux dans le monde","Recent personal trace":"Votre parcours récent","The world beyond Montréal":"Le monde au-delà de Montréal","Track list":"Liste des morceaux","What is being pushed right now":"Ce qui est ici en ce moment","World atlas":"Carte du monde","World discovery field":"Lieux à découvrir","World now":"Monde maintenant","Still in the lab":"Toujours dans le labo","STILL IN THE LAB":"TOUJOURS DANS LE LABO","Nothing has been opened here yet.":"Toujours dans le labo.","Nothing is public here yet.":"Toujours dans le labo.","NOTHING IS PUBLIC HERE YET.":"TOUJOURS DANS LE LABO.","The physical layer only shows garments that have a defined production path.":"Toujours dans le labo.","Return":"Retour","This door isn't on the map.":"Cette porte n’est pas sur la carte.","RETURN TO ESCIE":"RETOURNER À ESCIE"},
  es: {"WHAT IS HERE RIGHT NOW.":"LO QUE ESTÁ AQUÍ AHORA.","PEOPLE, PLACES AND MOMENTS — AND HOW THEY CONNECT.":"PERSONAS, LUGARES Y MOMENTOS — Y CÓMO SE CONECTAN.","QUESTIONS AND THREADS STILL OPEN. FOLLOW WHAT IS HERE.":"PREGUNTAS E HILOS AÚN ABIERTOS. SIGUE LO QUE ESTÁ AQUÍ.","Nothing is here yet.":"Aún no hay nada aquí.","Art categories":"Categorías de arte","Creative forms":"Formas creativas","ESCIE summary":"Resumen de ESCIE","Enter Glass Eye":"Entrar en el Ojo de vidrio","Enter Montréal, Home":"Entrar en Montreal, inicio","Enter Parc-Extension":"Entrar en Parc-Extension","Enter music":"Entrar en la música","Enter places":"Entrar en los lugares","Enter the Archives":"Entrar en los archivos","Enter the Case Files":"Entrar en los expedientes","Explore Montréal":"Explorar Montreal","External signal":"Señal externa","Follow traces":"Seguir las huellas","Go to ESCIE bio":"Ir a la bio de ESCIE","Hear audio work":"Escuchar obras de audio","Index":"Índice","Language":"Idioma","Meet people":"Conocer personas","Montréal skyline doorway":"Entrada con el horizonte de Montreal","Next art category":"Categoría de arte siguiente","Open NOW":"Abrir AHORA","Open THE WORLD":"Abrir MI MUNDO","Open index":"Abrir índice","Previous art category":"Categoría de arte anterior","Read writing":"Leer escritos","See visual work":"Ver obras visuales","Site preferences":"Preferencias del sitio","Switch to light mode":"Cambiar al modo claro","Switch to dark mode":"Cambiar al modo oscuro","The Glass Eye":"El Ojo de vidrio","The World":"Mi mundo","Three-dimensional globe representing THE WORLD":"Globo tridimensional que representa MI MUNDO","World entry doors":"Entradas del mundo","Authored Montréal district index":"Índice de barrios de Montreal","Celestial context":"Contexto del cielo","Close record":"Cerrar registro","Close symbol":"Cerrar símbolo","Close":"Cerrar","Connected places":"Lugares conectados","Connected places, swipe sideways":"Lugares conectados, desliza de lado","Deeper World discovery field":"Más lugares por descubrir","Deeper record context":"Más sobre este registro","ESCIE Index":"Índice ESCIE","ESCIE identity facets":"Identidad ESCIE","ESCIE social links":"Enlaces sociales de ESCIE","Expand player — drag to move":"Abrir el reproductor — arrastra para mover","Audio player":"Reproductor de audio","Video player":"Reproductor de video","Open video player — drag to move":"Abrir el reproductor de video — arrastra para mover","Close video player":"Cerrar el reproductor de video","Fullscreen":"Pantalla completa","Seek":"Buscar","Video screen":"Pantalla de video","Glass Eye actions":"Acciones del Ojo de vidrio","Glass Eye information":"Información del Ojo de vidrio","Glass Eye sequence":"Secuencia del Ojo de vidrio","Go back":"Volver","Minimize player":"Minimizar el reproductor","Next archive record":"Registro de archivo siguiente","Next case file":"Expediente siguiente","Next place":"Lugar siguiente","Next track":"Pista siguiente","Play":"Reproducir","Previous archive record":"Registro de archivo anterior","Previous case file":"Expediente anterior","Previous place":"Lugar anterior","Previous track":"Pista anterior","Public World presence":"Lugares en el mundo","Recent personal trace":"Tu recorrido reciente","The world beyond Montréal":"El mundo más allá de Montreal","Track list":"Lista de pistas","What is being pushed right now":"Lo que está aquí ahora","World atlas":"Mapa del mundo","World discovery field":"Lugares por descubrir","World now":"Mundo ahora","Still in the lab":"Sigue en el laboratorio","STILL IN THE LAB":"SIGUE EN EL LABORATORIO","Nothing has been opened here yet.":"Sigue en el laboratorio.","Nothing is public here yet.":"Sigue en el laboratorio.","NOTHING IS PUBLIC HERE YET.":"SIGUE EN EL LABORATORIO.","The physical layer only shows garments that have a defined production path.":"Sigue en el laboratorio.","Return":"Volver","This door isn't on the map.":"Esta puerta no está en el mapa.","RETURN TO ESCIE":"VOLVER A ESCIE"}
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
    "THE SIGNAL REMAINS DISTORTED.": "THE SIGNAL REMAINS DISTORTED.",
    "WHERE LIFE BECOMES THE MEDIUM.": "WHERE LIFE BECOMES THE MEDIUM.",
    "BROAD STROKES AND FINE LINES — THE THINGS ESCIE MAKES FROM LIFE.": "BROAD STROKES AND FINE LINES — THE THINGS ESCIE MAKES FROM LIFE.",
    "QUESTIONS, EVIDENCE, CONTRADICTIONS AND UNRESOLVED THREADS — FOLLOW WHAT THE RECORD CAN SUPPORT.": "QUESTIONS, EVIDENCE, CONTRADICTIONS AND UNRESOLVED THREADS — FOLLOW WHAT THE RECORD CAN SUPPORT.",
    "SEE · HEAR · FOLLOW · MISS · RETURN": "SEE · HEAR · FOLLOW · MISS · RETURN",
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
    "ESCIE THE ARTIST. THE ART SPEAKS FOR ITSELF.": "ESCIE THE ARTIST. THE ART SPEAKS FOR ITSELF.",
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
    "THE SIGNAL REMAINS DISTORTED.": "LE SIGNAL RESTE DÉFORMÉ.",
    "WHERE LIFE BECOMES THE MEDIUM.": "LÀ OÙ LA VIE DEVIENT LE MÉDIUM.",
    "BROAD STROKES AND FINE LINES — THE THINGS ESCIE MAKES FROM LIFE.": "GRANDS TRAITS ET LIGNES FINES — CE QU'ESCIE FAIT DE LA VIE.",
    "QUESTIONS, EVIDENCE, CONTRADICTIONS AND UNRESOLVED THREADS — FOLLOW WHAT THE RECORD CAN SUPPORT.": "QUESTIONS, PREUVES, CONTRADICTIONS ET FILS NON RÉSOLUS — SUIVEZ CE QUE LE REGISTRE PEUT ÉTABLIR.",
    "SEE · HEAR · FOLLOW · MISS · RETURN": "VOIR · ENTENDRE · SUIVRE · MANQUER · REVENIR",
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
    "ESCIE THE ARTIST. THE ART SPEAKS FOR ITSELF.": "ESCIE EST L’ARTISTE. L’ART PARLE DE LUI-MÊME.",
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
    "THE SIGNAL REMAINS DISTORTED.": "LA SEÑAL SIGUE DISTORSIONADA.",
    "WHERE LIFE BECOMES THE MEDIUM.": "DONDE LA VIDA SE CONVIERTE EN EL MEDIO.",
    "BROAD STROKES AND FINE LINES — THE THINGS ESCIE MAKES FROM LIFE.": "TRAZOS AMPLIOS Y LÍNEAS FINAS — LO QUE ESCIE HACE CON LA VIDA.",
    "QUESTIONS, EVIDENCE, CONTRADICTIONS AND UNRESOLVED THREADS — FOLLOW WHAT THE RECORD CAN SUPPORT.": "PREGUNTAS, PRUEBAS, CONTRADICCIONES E HILOS SIN RESOLVER — SIGUE LO QUE EL REGISTRO PUEDE SOSTENER.",
    "SEE · HEAR · FOLLOW · MISS · RETURN": "VER · OÍR · SEGUIR · PERDER · VOLVER",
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
    "ESCIE THE ARTIST. THE ART SPEAKS FOR ITSELF.": "ESCIE ES EL ARTISTA. EL ARTE HABLA POR SÍ MISMO.",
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
    "ESCIE WORLD ENGINE":"MOTOR DEL MUNDO ESCIE","THE WORLD BEHIND THE WORK.":"EL MUNDO DETRÁS DE LA OBRA.","Explore the universe. Follow the signal. Decide what you believe.":"Explora el universo. Sigue la señal. Decide qué crees.",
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
    const table = Object.assign({}, ESCIE_INTERFACE_TRANSLATIONS.en, ESCIE_INTERFACE_EXTRA.en, ESCIE_INTERFACE_RUNTIME.en, ESCIE_WORLD_TRANSLATIONS.en, ESCIE_INTERFACE_TRANSLATIONS[language] || {}, ESCIE_INTERFACE_EXTRA[language] || {}, ESCIE_INTERFACE_RUNTIME[language] || {}, ESCIE_WORLD_TRANSLATIONS[language] || {});
    return this.speak(table[key] || key);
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
window.ESCIE_LANGUAGE = ESCIE_LANGUAGE;
window.ESCIE_LANGUAGE_ENGINE = ESCIE_LANGUAGE_ENGINE;