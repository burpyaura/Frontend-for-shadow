/* ============================================================
   SHADOW PLAY — interactions
   ============================================================ */
(function () {
  'use strict';

  var app = document.getElementById('app');

  /* ---------------- Search ---------------- */
  var searchToggle = document.getElementById('searchToggle');
  var searchBar = document.getElementById('searchBar');
  var searchInput = document.getElementById('searchInput');
  var noResults = document.getElementById('noResults');

  function openSearch(open) {
    app.classList.toggle('is-search', open);
    searchToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      window.setTimeout(function () { searchInput.focus(); }, 220);
    } else {
      searchInput.value = '';
      applyFilter('');
    }
  }

  searchToggle.addEventListener('click', function () {
    openSearch(!app.classList.contains('is-search'));
  });

  searchInput.addEventListener('input', function () {
    applyFilter(searchInput.value);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && app.classList.contains('is-search')) {
      openSearch(false);
    }
  });

  function applyFilter(raw) {
    var q = raw.trim().toLowerCase();

    var movies = document.querySelectorAll('.movie-card');
    var cats = document.querySelectorAll('.cat-card');
    var anyMovie = false;
    var anyCat = false;

    movies.forEach(function (card) {
      var hit = !q || (card.dataset.title || '').indexOf(q) !== -1;
      card.style.display = hit ? '' : 'none';
      if (hit) anyMovie = true;
    });

    cats.forEach(function (card) {
      var hit = !q || (card.dataset.name || '').indexOf(q) !== -1;
      card.style.display = hit ? '' : 'none';
      if (hit) anyCat = true;
    });

    document.getElementById('trendingRow').classList.toggle('is-empty', q !== '' && !anyMovie);
    document.getElementById('catGrid').style.display = (q !== '' && !anyCat) ? 'none' : '';
    noResults.hidden = !(q !== '' && !anyMovie && !anyCat);
  }

  /* ---------------- Category pills (sort trending row) ---------------- */
  var pills = document.querySelectorAll('.pill');
  var row = document.getElementById('trendingRow');
  var cards = Array.prototype.slice.call(row.querySelectorAll('.movie-card'));

  pills.forEach(function (pill) {
    pill.addEventListener('click', function () {
      pills.forEach(function (p) { p.classList.remove('is-active'); });
      pill.classList.add('is-active');

      var mode = pill.dataset.sort;
      var sorted = cards.slice().sort(function (a, b) {
        switch (mode) {
          case 'top': return Number(b.dataset.rating) - Number(a.dataset.rating);
          case 'recent': return Number(b.dataset.year) - Number(a.dataset.year);
          case 'watched': return Number(b.dataset.pop) - Number(a.dataset.pop);
          default: return Number(a.dataset.idx) - Number(b.dataset.idx);
        }
      });

      sorted.forEach(function (card) { row.appendChild(card); });
      row.scrollTo({ left: 0, behavior: 'smooth' });
    });
  });

  /* ---------------- Hero carousel ---------------- */
  var slides = [
    {
      title: 'JOHN WICK', sub: 'CHAPTER 4', year: '2023', rating: '8.1',
      desc: 'Baba Yaga returns in a brutal fight for freedom.', art: 1
    },
    {
      title: 'DUNE', sub: 'PART TWO', year: '2024', rating: '8.7',
      desc: 'Paul Atreides rises among the Fremen of Arrakis.', art: 2
    },
    {
      title: 'THE BATMAN', sub: 'VENGEANCE', year: '2022', rating: '7.8',
      desc: "Gotham's darkest detective hunts a serial killer.", art: 3
    },
    {
      title: 'AVENGERS', sub: 'ENDGAME', year: '2019', rating: '8.4',
      desc: 'The final stand to restore the universe.', art: 4
    }
  ];

  var cur = 0;
  var heroArt = document.getElementById('heroArt');
  var heroInfo = document.getElementById('heroInfo');
  var dots = Array.prototype.slice.call(document.querySelectorAll('#heroDots .dot'));
  var els = {
    title: document.getElementById('heroTitle'),
    sub: document.getElementById('heroSub'),
    year: document.getElementById('heroYear'),
    rating: document.getElementById('heroRating'),
    desc: document.getElementById('heroDesc')
  };
  var timer = null;

  function render(i) {
    var s = slides[i];
    els.title.textContent = s.title;
    els.sub.textContent = s.sub;
    els.year.textContent = s.year;
    els.rating.textContent = s.rating;
    els.desc.textContent = s.desc;
    heroArt.className = 'hero-art hero-art--' + s.art;

    dots.forEach(function (d, j) {
      d.classList.toggle('is-active', j === i);
    });

    heroInfo.classList.remove('swap');
    heroArt.classList.remove('swap');
    void heroInfo.offsetWidth;
    heroInfo.classList.add('swap');
    heroArt.classList.add('swap');
  }

  function go(i) {
    cur = (i + slides.length) % slides.length;
    render(cur);
    restart();
  }

  function restart() {
    if (timer) window.clearInterval(timer);
    timer = window.setInterval(function () { go(cur + 1); }, 6000);
  }

  dots.forEach(function (dot, i) {
    dot.addEventListener('click', function () { go(i); });
  });

  render(0);
  restart();

  /* ---------------- Misc navigation ---------------- */
  document.querySelectorAll('.see-all').forEach(function (link) {
    link.addEventListener('click', function (e) { e.preventDefault(); });
  });

  document.querySelectorAll('.bottom-nav .nav-item').forEach(function (item) {
    item.addEventListener('click', function () {
      document.querySelectorAll('.bottom-nav .nav-item').forEach(function (n) {
        n.classList.remove('is-active');
      });
      item.classList.add('is-active');
    });
  });
})();
