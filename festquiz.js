/* Festtags-Quiz (Weihnachten, Silvester) – läuft komplett im Browser, nichts wird gespeichert oder gesendet.
   Die Fragen stehen in quizfragen.py. */
(function () {
  'use strict';

  var wurzel = document.getElementById('quiz');
  var DATEN = window.FESTQUIZ;
  if (!wurzel || !DATEN) return;

  var schritt, punkte;

  function el(tag, klasse, text) {
    var e = document.createElement(tag);
    if (klasse) e.className = klasse;
    if (text != null) e.textContent = text;
    return e;
  }

  function leeren() {
    while (wurzel.firstChild) wurzel.removeChild(wurzel.firstChild);
  }

  function mischen(liste) {
    var a = liste.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function start(mitFokus) {
    schritt = 0;
    punkte = 0;
    zeigeFrage(mitFokus);
  }

  function zeigeFrage(mitFokus) {
    var f = DATEN.fragen[schritt];
    var richtig = f.antworten[0];
    leeren();

    var balken = el('div', 'quiz-fortschritt');
    balken.setAttribute('aria-hidden', 'true');
    var fuellung = el('span');
    fuellung.style.width = (schritt / DATEN.fragen.length * 100) + '%';
    balken.appendChild(fuellung);
    wurzel.appendChild(balken);

    wurzel.appendChild(el('p', 'quiz-zaehler', 'Frage ' + (schritt + 1) + ' von ' + DATEN.fragen.length));

    var titel = el('h2', 'quiz-frage', f.frage);
    titel.tabIndex = -1;
    wurzel.appendChild(titel);

    var liste = el('ul', 'quiz-antworten');
    var knoepfe = [];
    mischen(f.antworten).forEach(function (text) {
      var li = document.createElement('li');
      var knopf = el('button', 'quiz-antwort', text);
      knopf.type = 'button';
      knopf.addEventListener('click', function () { antwort(knopf, text === richtig); });
      knoepfe.push(knopf);
      li.appendChild(knopf);
      liste.appendChild(li);
    });
    wurzel.appendChild(liste);

    function antwort(gewaehlt, stimmt) {
      if (stimmt) punkte += 1;
      knoepfe.forEach(function (k) {
        k.disabled = true;
        if (k.textContent === richtig) {
          k.className += ' richtig';
          k.textContent = '✓ ' + richtig;
        }
      });
      if (!stimmt) {
        gewaehlt.className += ' falsch';
        gewaehlt.textContent = '✗ ' + gewaehlt.textContent;
      }

      var hinweis = el('p', 'quiz-erklaerung', (stimmt ? 'Richtig! ' : 'Leider nicht. ') + f.erklaerung);
      wurzel.appendChild(hinweis);

      var letzte = schritt === DATEN.fragen.length - 1;
      var weiter = el('button', 'button quiz-weiter', letzte ? 'Ergebnis ansehen' : 'Nächste Frage');
      weiter.type = 'button';
      weiter.addEventListener('click', function () {
        schritt += 1;
        if (letzte) zeigeErgebnis(); else zeigeFrage(true);
      });
      wurzel.appendChild(weiter);
      weiter.focus();
    }

    if (mitFokus) titel.focus();
  }

  function zeigeErgebnis() {
    var stufe = DATEN.stufen.filter(function (s) { return punkte >= s[0]; })[0];
    leeren();

    var box = el('div', 'quiz-ergebnis');
    box.appendChild(el('p', 'quiz-zaehler', punkte + ' von ' + DATEN.fragen.length + ' richtig'));
    var titel = el('h2', null, stufe[1]);
    titel.tabIndex = -1;
    box.appendChild(titel);
    box.appendChild(el('p', 'lead', stufe[2]));
    box.appendChild(el('h3', null, 'Dazu passt aus der Zwergenbibliothek:'));

    var liste = el('div', 'kacheln quiz-liste');
    DATEN.buecher.forEach(function (b) {
      var karte = el('a', 'kachel');
      karte.href = b.link;
      var bild = document.createElement('img');
      bild.src = b.cover;
      bild.alt = '';
      bild.className = 'buchbild';
      var text = el('div', 'kachel-text');
      text.appendChild(el('h3', null, b.titel));
      text.appendChild(el('span', 'mehr', 'Mehr erfahren →'));
      karte.appendChild(bild);
      karte.appendChild(text);
      liste.appendChild(karte);
    });
    box.appendChild(liste);

    var aktionen = el('div', 'quiz-aktionen');
    var neu = el('button', 'quiz-neu', 'Quiz noch einmal spielen');
    neu.type = 'button';
    neu.addEventListener('click', function () { start(true); });
    aktionen.appendChild(neu);
    var zurueck = el('a', null, 'Zu den anderen Quiz');
    zurueck.href = 'quiz.html';
    aktionen.appendChild(zurueck);
    box.appendChild(aktionen);

    wurzel.appendChild(box);
    titel.focus();
  }

  start(false);
})();
