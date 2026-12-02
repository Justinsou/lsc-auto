// Calcul des ratios de contraste WCAG 2.x
const lin = c => { c/=255; return c<=0.03928? c/12.92 : Math.pow((c+0.055)/1.055,2.4); };
const L = h => { const n=parseInt(h.slice(1),16); return 0.2126*lin(n>>16&255)+0.7152*lin(n>>8&255)+0.0722*lin(n&255); };
export const ratio = (a,b) => { const x=L(a), y=L(b); const [hi,lo]=x>y?[x,y]:[y,x]; return (hi+0.05)/(lo+0.05); };
const P = {
 papier: { fond:'#F6F2E9', surface:'#EBE5D6', encre:'#15202B', encreDouce:'#55606B', accent:'#1D4B9C', succes:'#1F6A47', erreur:'#A93226', nuit:'#101923', accentSombre:'#9DBBF2', succesSombre:'#7FCB9F', erreurSombre:'#F09A8F'},
 atelier: { fond:'#EDEAE3', surface:'#DAD7CF', atelier:'#1E2328', acier:'#2E353C', laiton:'#E8A91A', succes:'#1F7243', erreur:'#B3261E', texteDouxClair:'#555C63', texteDouxSombre:'#B9BEC2'},
 loupe: { verre:'#F3F7F8', brume:'#E1EAEC', encre:'#0F1C24', grisBleu:'#4E636E', vert:'#0B6B58', erreur:'#B3261E', vertSombre:'#6FD3B8', nuit:'#0B141A'}
};
const pairs = [
 ['papier','encre','fond'],['papier','encre','surface'],['papier','encreDouce','fond'],['papier','encreDouce','surface'],['papier','accent','fond'],['papier','accent','surface'],['papier','succes','fond'],['papier','erreur','fond'],['papier','fond','accent'],['papier','fond','encre'],
 ['papier','fond','nuit'],['papier','accentSombre','nuit'],['papier','succesSombre','nuit'],['papier','erreurSombre','nuit'],['papier','fond','succes'],['papier','fond','erreur'],
 ['atelier','atelier','fond'],['atelier','atelier','surface'],['atelier','texteDouxClair','fond'],['atelier','texteDouxClair','surface'],['atelier','atelier','laiton'],['atelier','laiton','atelier'],['atelier','laiton','acier'],['atelier','fond','atelier'],['atelier','fond','acier'],['atelier','texteDouxSombre','atelier'],['atelier','succes','fond'],['atelier','erreur','fond'],['atelier','laiton','fond'],['atelier','fond','succes'],['atelier','fond','erreur'],
 ['loupe','encre','verre'],['loupe','encre','brume'],['loupe','grisBleu','verre'],['loupe','grisBleu','brume'],['loupe','vert','verre'],['loupe','vert','brume'],['loupe','erreur','verre'],['loupe','verre','vert'],['loupe','verre','encre'],['loupe','vertSombre','nuit'],['loupe','verre','nuit']
];
for (const [p,a,b] of pairs){ console.log(p.padEnd(7), (a+' sur '+b).padEnd(28), P[p][a], P[p][b], ratio(P[p][a],P[p][b]).toFixed(2)); }
