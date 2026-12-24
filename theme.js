// Commun à toutes les pages : la version claire ou sombre, puis les réactions des boutons (en bas).
// Version claire ou sombre : suit le réglage du téléphone, puis le choix du visiteur (gardé dans son navigateur).
// Se charge dans l'en-tête de chaque page, avant l'affichage : la page s'ouvre tout de suite dans la bonne version.
// Les couleurs sont dans style.css (partie « Version claire »).
(() => {
  const CLE = 'maison2k-theme', racine = document.documentElement, clairDemande = matchMedia('(prefers-color-scheme: light)');
  const reglage = () => clairDemande.matches ? 'clair' : 'sombre';
  const lire = () => { try { return localStorage.getItem(CLE); } catch (e) { return null; } };   // navigation privée : le choix vaut pour la page
  let choix = lire();

  function appliquer() {
    const theme = choix === 'clair' || choix === 'sombre' ? choix : reglage(), clair = theme === 'clair';
    const change = racine.dataset.theme && racine.dataset.theme !== theme;
    racine.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content = clair ? '#F3EFE7' : '#111111';
    document.querySelectorAll('source[data-clair]').forEach(s => { s.media = clair ? 'all' : 'not all'; });
    document.querySelectorAll('.theme-btn').forEach(b => {
      b.title = 'Passer en version ' + (clair ? 'sombre' : 'claire');
      b.setAttribute('aria-label', b.title);
    });
    if (change) document.dispatchEvent(new Event('theme'));   // écouté par les vitrines 3D de l'accueil
  }

  function basculer() {
    const voulu = racine.dataset.theme === 'clair' ? 'sombre' : 'clair';
    choix = voulu === reglage() ? null : voulu;   // revenu au réglage du téléphone : le site le suit de nouveau
    try { if (choix) localStorage.setItem(CLE, choix); else localStorage.removeItem(CLE); } catch (e) {}
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(appliquer);
    else appliquer();
  }

  appliquer();
  document.addEventListener('DOMContentLoaded', () => {
    appliquer();
    document.querySelectorAll('.theme-btn').forEach(b => b.addEventListener('click', basculer));
  });
  clairDemande.addEventListener('change', appliquer);
  addEventListener('storage', e => { if (e.key === CLE || e.key === null) { choix = lire(); appliquer(); } });   // changé dans un autre onglet
  addEventListener('pageshow', e => { if (e.persisted) { choix = lire(); appliquer(); } });   // page retrouvée avec le bouton Retour
})();

// Boutons
document.addEventListener('DOMContentLoaded', () => {
  // Safari sur iPhone n'affiche l'enfoncement d'un bouton (:active) que si la page écoute le doigt
  document.body.addEventListener('touchstart', () => {}, { passive: true });

  // Bouton WhatsApp flottant (téléphones et tablettes) : il s'efface là où un bouton équivalent est déjà à l'écran
  const wa = document.querySelector('.wa-float'), vus = new Set();
  if (!wa || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => {
    es.forEach(e => e.isIntersecting ? vus.add(e.target) : vus.delete(e.target));
    wa.classList.toggle('efface', vus.size > 0);
  }, { rootMargin: `-${document.querySelector('.header').offsetHeight}px 0px -16px` });   // caché derrière l'en-tête = pas à l'écran
  document.querySelectorAll('.hero-actions, .marques-phares, #catalogue .outils, #produits, main .btn[href*="wa.me"]').forEach(el => io.observe(el));
});
