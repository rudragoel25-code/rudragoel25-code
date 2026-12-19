import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const token=process.env.GITHUB_TOKEN;
if(!token){console.log('GITHUB_TOKEN is not set; keeping sample-data labels.');process.exit(0)}
const cfg=JSON.parse(fs.readFileSync(path.join(here,'config.json'),'utf8'));
const q=`query($login:String!){ user(login:$login){ followers{totalCount} repositories(first:100,ownerAffiliations:OWNER, orderBy:{field:UPDATED_AT,direction:DESC}){totalCount nodes{name stargazerCount primaryLanguage{name} languages(first:10, orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}} contributionsCollection(from: "${new Date(Date.now()-365*864e5).toISOString()}",to:"${new Date().toISOString()}"){totalCommitContributions restrictedContributionsCount totalPullRequestContributions totalIssueContributions contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}} } }`;
const res=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:`Bearer ${token}`,Accept:'application/vnd.github+json'},body:JSON.stringify({query:q,variables:{login:cfg.username}})});
if(!res.ok)throw new Error(`GitHub GraphQL returned ${res.status}`);const j=await res.json();if(j.errors)throw new Error(j.errors.map(x=>x.message).join('; '));const u=j.data.user,cc=u.contributionsCollection;
const repos=u.repositories.nodes,stars=repos.reduce((n,r)=>n+r.stargazerCount,0);const lang={};for(const r of repos)for(const e of r.languages.edges)lang[e.node.name]=(lang[e.node.name]||0)+e.size;const total=Object.values(lang).reduce((a,b)=>a+b,0)||1;
const days=cc.contributionCalendar.weeks.flatMap(w=>w.contributionDays),today=new Date().toISOString().slice(0,10);let current=0,longest=0,run=0,start='',bestStart='',bestEnd='';for(const d of days){if(d.contributionCount){if(!run)start=d.date;run++;if(run>longest){longest=run;bestStart=start;bestEnd=d.date}}else run=0;}for(let i=days.length-1;i>=0&&days[i].contributionCount;i--)current++;
const out={fetchedAt:new Date().toISOString(),sample:false,stats:{commits:cc.totalCommitContributions,pullRequests:cc.totalPullRequestContributions,issues:cc.totalIssueContributions,stars,repos:repos.length,followers:u.followers.totalCount},languages:Object.entries(lang).map(([n,b])=>[n,Math.round(b/total*100)]),calendar:days,streak:{total:cc.contributionCalendar.totalContributions,current,longest,start:bestStart,end:bestEnd}};
fs.mkdirSync(path.join(here,'data'),{recursive:true});fs.writeFileSync(path.join(here,'data','github.json'),JSON.stringify(out,null,2));console.log('Saved public GitHub profile data.');
