// Articles publiés par la boutique depuis le CRM (photo, image et description), lus dans la base Supabase.
// Lecture seule : la clé ci-dessous est publique et ne donne accès qu'aux articles publiés.
// Si la base ne répond pas, le site montre son catalogue habituel, sans message d'erreur.
const Nouveautes = (() => {
  const BASE = 'https://uypjpahxwnjnjwsytrxh.supabase.co', CLE = 'sb_publishable_7Y-LhtLd0xAS5UK6u_rxFQ_3WJ1u34J';
  const MEMOIRE = 'maison2k-nouveautes';   // dernière liste reçue : affichée tout de suite à la visite suivante
  const CATS = ['parfums', 'montres', 'lunettes', 'bijoux', 'sacs'];
  // même forme que les lignes de PRODUITS (index.html) ; « distant » porte l'identifiant dans la base
  const propre = l => (Array.isArray(l) ? l : [])
    .filter(a => a && /^[0-9a-f-]{36}$/.test(a.id) && CATS.includes(a.categorie) && a.nom && /^[0-9a-f-]{36}\.(jpg|png)$/.test(a.image))
    .map(a => ({ distant: a.id, cat: a.categorie, marque: String(a.marque || ''), nom: String(a.nom), prix: '',
      photo: `${BASE}/storage/v1/object/public/articles-images/${a.image}`, coll: [], desc: String(a.description || '') }));
  function lire() { try { return propre(JSON.parse(localStorage.getItem(MEMOIRE))); } catch (e) { return []; } }
  // null : base injoignable, on garde ce qui est déjà affiché
  async function charger() {
    const stop = new AbortController(), minuteur = setTimeout(() => stop.abort(), 8000);
    try {
      const r = await fetch(`${BASE}/rest/v1/articles?select=id,marque,nom,categorie,description,image&statut=eq.publie&order=publie_le.desc&limit=200`,
        { headers: { apikey: CLE }, signal: stop.signal });
      if (!r.ok) return null;
      const l = await r.json();
      try { localStorage.setItem(MEMOIRE, JSON.stringify(l)); } catch (e) {}
      return propre(l);
    } catch (e) { return null; } finally { clearTimeout(minuteur); }
  }
  return { lire, charger };
})();
