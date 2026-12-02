import { ratio } from './contrast.mjs';
export const D = {
 papier: { nom:'Rapport papier', colors:[
  ['Papier','#F6F2E9','Fond'],['Feuille','#EBE5D6','Surface (cartes, tableaux)'],['Encre','#15202B','Texte principal'],['Encre douce','#55606B','Texte secondaire'],['Bleu stylo','#1D4B9C','Accent unique (liens, boutons, coche)'],['Vert sapin','#1F6A47','Succès (conforme)'],['Brique','#A93226','Erreur (défaut constaté)']],
  dark:[['Nuit','#101923','Fond sombre'],['Nuit surface','#1B2735','Surface sombre'],['Bleu clair','#9DBBF2','Accent sur sombre'],['Vert clair','#7FCB9F','Succès sur sombre'],['Rouge clair','#F09A8F','Erreur sur sombre'],['Encre douce clair','#AEB8C2','Texte secondaire sur sombre']],
  pairs:[['Encre','#15202B','Papier','#F6F2E9'],['Encre','#15202B','Feuille','#EBE5D6'],['Encre douce','#55606B','Papier','#F6F2E9'],['Encre douce','#55606B','Feuille','#EBE5D6'],['Bleu stylo (lien)','#1D4B9C','Papier','#F6F2E9'],['Papier (bouton)','#F6F2E9','Bleu stylo','#1D4B9C'],['Vert sapin','#1F6A47','Papier','#F6F2E9'],['Brique','#A93226','Papier','#F6F2E9'],['Papier','#F6F2E9','Nuit','#101923'],['Encre douce clair','#AEB8C2','Nuit','#101923'],['Bleu clair','#9DBBF2','Nuit','#101923'],['Vert clair','#7FCB9F','Nuit','#101923'],['Rouge clair','#F09A8F','Nuit','#101923'],['Papier','#F6F2E9','Nuit surface','#1B2735']]},
 atelier: { nom:"Lumière d'atelier", colors:[
  ['Atelier','#1E2328','Fond sombre / texte sur clair'],['Acier','#2E353C','Surface sombre / texte secondaire sur clair'],['Béton','#EDEAE3','Fond clair / texte sur sombre'],['Brume','#DAD7CF','Surface claire'],['Laiton','#E8A91A','Accent unique (baladeuse)'],['Vert contrôle','#1F7243','Succès'],['Rouge feu','#B3261E','Erreur']],
  dark:[['Vert clair','#6BCB93','Succès sur sombre'],['Rouge clair','#F08B80','Erreur sur sombre']],
  pairs:[['Atelier','#1E2328','Béton','#EDEAE3'],['Atelier','#1E2328','Brume','#DAD7CF'],['Acier (texte doux)','#2E353C','Béton','#EDEAE3'],['Atelier (sur bouton)','#1E2328','Laiton','#E8A91A'],['Laiton','#E8A91A','Atelier','#1E2328'],['Laiton','#E8A91A','Acier','#2E353C'],['Béton','#EDEAE3','Atelier','#1E2328'],['Béton','#EDEAE3','Acier','#2E353C'],['Vert contrôle','#1F7243','Béton','#EDEAE3'],['Rouge feu','#B3261E','Béton','#EDEAE3'],['Vert clair','#6BCB93','Atelier','#1E2328'],['Rouge clair','#F08B80','Atelier','#1E2328'],['Laiton (à ne pas faire)','#E8A91A','Béton','#EDEAE3']]},
 loupe: { nom:'Loupe', colors:[
  ['Verre','#F3F7F8','Fond'],['Brume verre','#E1EAEC','Surface'],['Encre','#0F1C24','Texte principal'],['Gris bleu','#4E636E','Texte secondaire'],['Vert vérifié','#0B6B58','Accent unique et succès'],['Rouge repère','#B3261E','Erreur']],
  dark:[['Nuit','#0B141A','Fond sombre'],['Vert clair','#6FD3B8','Accent sur sombre'],['Rouge clair','#F28F85','Erreur sur sombre'],['Gris bleu clair','#A9BAC4','Texte secondaire sur sombre']],
  pairs:[['Encre','#0F1C24','Verre','#F3F7F8'],['Encre','#0F1C24','Brume verre','#E1EAEC'],['Gris bleu','#4E636E','Verre','#F3F7F8'],['Gris bleu','#4E636E','Brume verre','#E1EAEC'],['Vert vérifié (lien)','#0B6B58','Verre','#F3F7F8'],['Verre (bouton)','#F3F7F8','Vert vérifié','#0B6B58'],['Rouge repère','#B3261E','Verre','#F3F7F8'],['Verre','#F3F7F8','Nuit','#0B141A'],['Gris bleu clair','#A9BAC4','Nuit','#0B141A'],['Vert clair','#6FD3B8','Nuit','#0B141A'],['Rouge clair','#F28F85','Nuit','#0B141A']]}
};
const st = r => r>=7?'AAA':r>=4.5?'AA':r>=3?'AA grand texte et interface seulement':'Échec';
const out = {};
for (const k of Object.keys(D)) { out[k] = D[k].pairs.map(([a,fa,b,fb]) => [a,fa,b,fb,+ratio(fa,fb).toFixed(2),st(ratio(fa,fb))]); }
import { writeFileSync } from 'node:fs';
writeFileSync(new URL('../assets/palettes-contrastes.json', import.meta.url), JSON.stringify({D,out},null,1));
for (const k in out){ console.log('--',k); out[k].forEach(r=>console.log(JSON.stringify(r))); }
