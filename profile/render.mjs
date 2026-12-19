import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const c=JSON.parse(fs.readFileSync(path.join(here,'config.json'),'utf8'));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const palettes={dark:{bg:'#140A0B',border:'#2E1A1C',text:'#FBF3EC',muted:'#A98F8B',empty:'#24100F',accent:'#FF5A5E'},light:{bg:'#FBF3EC',border:'#EAD3CC',text:'#1E0B0C',muted:'#7A5E5A',empty:'#F1E2DD',accent:'#E1141A'}};
function svg(w,h,content,p){return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect x="1" y="1" width="${w-2}" height="${h-2}" rx="18" fill="${p.bg}" stroke="${p.border}" stroke-width="2"/>${content}</svg>`}
function tileGrid(x,y,cols,rows,size,gap,seed,p){let s=''; for(let i=0;i<cols*rows;i++){let on=((i*17+seed*13)%11)<3; s+=`<rect x="${x+(i%cols)*(size+gap)}" y="${y+Math.floor(i/cols)*(size+gap)}" width="${size}" height="${size}" rx="${Math.max(2,size*.22)}" fill="${on?p.accent:p.empty}"/>`;} return s;}
for(const [mode,p] of Object.entries(palettes)){
 const avatar=fs.readFileSync(path.join(here,'avatar-mosaic.png')).toString('base64');
 let h=`<image x="34" y="24" width="160" height="260" preserveAspectRatio="xMidYMid meet" href="data:image/png;base64,${avatar}"/>`+`<text x="215" y="118" font-family="monospace" font-size="54" font-weight="700" fill="${p.text}" letter-spacing="2">${esc(c.name)}</text><text x="220" y="160" font-family="monospace" font-size="17" fill="${p.accent}">■  ${esc(c.role)}</text><text x="220" y="194" font-family="monospace" font-size="15" fill="${p.muted}">⌖  ${esc(c.location)}</text><text x="42" y="310" font-family="monospace" font-size="14" fill="${p.muted}">A SMALL LOG OF WHAT I’M BUILDING</text>`;
 c.about.forEach((a,i)=>{let y=345+i*39; h+=`<rect x="42" y="${y-12}" width="8" height="8" rx="2" fill="${p.accent}"/><text x="64" y="${y}" font-family="monospace" font-size="13" fill="${p.accent}">${esc(a.date)}</text><text x="160" y="${y}" font-family="monospace" font-size="14" fill="${p.text}">${esc(a.message)}</text>`;});
 fs.writeFileSync(path.join(here,'cards',`header-${mode}.svg`),svg(1280,520,h,p));
 let stack=''; c.stack.forEach((t,i)=>{let x=34+(i%8)*151,y=80+Math.floor(i/8)*106;stack+=`<rect x="${x}" y="${y}" width="132" height="78" rx="12" fill="${p.empty}" stroke="${p.border}"/><text x="${x+66}" y="${y+48}" text-anchor="middle" font-family="monospace" font-size="15" fill="${p.text}">${esc(t)}</text>`});
 fs.writeFileSync(path.join(here,'cards',`stack-${mode}.svg`),svg(1280,280,`<text x="36" y="44" font-family="monospace" font-size="16" fill="${p.accent}">TOOLS / IN PROGRESS</text>${stack}`,p));
 c.projects.forEach((project,i)=>{let body=`<text x="28" y="47" font-family="monospace" font-size="13" fill="${p.accent}">PROJECT 0${i+1} / ${esc(project.language.toUpperCase())}</text><text x="28" y="94" font-family="monospace" font-size="24" font-weight="700" fill="${p.text}">${esc(project.name)}</text><text x="28" y="132" font-family="monospace" font-size="14" fill="${p.muted}">${esc(project.description)}</text><text x="28" y="184" font-family="monospace" font-size="12" fill="${p.accent}">${project.tags.map(esc).join('   /   ')}</text><text x="28" y="222" font-family="monospace" font-size="12" fill="${p.text}">OPEN REPOSITORY  ↗</text>`;fs.writeFileSync(path.join(here,'cards',`project-${i+1}-${mode}.svg`),svg(630,260,body,p));});
}
const pic=(file,alt)=>`<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${file}-dark.svg"><img src="profile/cards/${file}-light.svg" width="100%" alt="${alt}"/></picture>`;
let md=`<div align="center">\n\n${pic('header','Rudra Goel profile header and about log')}\n\n${pic('stack','Current technology stack')}\n\n</div>\n\n### PROJECTS / BUILT & SHIPPED\n\n`;
c.projects.forEach((p,i)=>{md+=`<a href="https://github.com/${c.username}/${p.repo}"><picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/project-${i+1}-dark.svg"><img src="profile/cards/project-${i+1}-light.svg" width="49%" alt="${esc(p.name)} — ${esc(p.description)}"/></picture></a> `+(i%2===1?'\n\n':'');});
md+='\n<div align="center">\n\n<a href="https://github.com/'+c.username+'">VIEW ALL REPOSITORIES ↗</a>\n\n</div>\n';
fs.writeFileSync(path.resolve(here,'..','README.md'),md);
console.log('Rendered light/dark cards and README.');
