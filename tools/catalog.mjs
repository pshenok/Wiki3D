// Regenerate the repository index directly from the same metadata used in the app.
import { writeFile,readFile } from 'node:fs/promises'
import { sections,database,bridges } from '../docs/sections.js'
import { routes } from '../docs/journeys.js'
import { ui } from '../docs/locale.js'

const output=new URL('../CATALOG.md',import.meta.url)
const count=value=>Object.keys(value).length
const lines=[
  '# Wiki3D catalog','',
  count(sections)+' models · '+count(database)+' articles · '+bridges.length+' cross-topic connections · '+routes.length+' journeys','',
  'Use this index to find the source for a scene or edit an article. To explore the models, [start the app](README.md#run-locally) and search for a title.','',
  '## Guided journeys','',
  'Each row follows one question across the atlas. See the [itineraries](docs/journeys.js) and [prompts and quizzes](docs/locales/en/journeys.js).','',
  '| Journey | Models in order | Stops |',
  '| --- | --- | ---: |'
]
for(const route of routes){
  const names=route.steps.map(k=>sections[database[k].group].title)
  const path=names.filter((n,i)=>n!==names[i-1]).join(' → ')
  lines.push('| **'+route.title+'** | '+path+' | '+route.steps.length+' |')
}
for(const [id,label] of Object.entries(ui.discover.filters)){
  const topics=Object.entries(sections).filter(([,s])=>s.category===id)
  if(!topics.length)continue
  topics.sort((a,b)=>a[1].title.localeCompare(b[1].title,'en'))
  lines.push('', '## '+label,'','| Preview | Model source | Field | English articles |','| --- | --- | --- | ---: |')
  for(const [key,s] of topics){
    const source=key==='human'?'human.js':key+'/index.js'
    lines.push('| <img width="84" alt="" src="docs/covers/'+key+'.webp"> | ['+s.title+'](docs/'+source+') | '+s.field+' | ['+count(s.articles)+'](docs/locales/en/'+key+'.js) |')
  }
}
lines.push('','Generated with `npm run catalog`. See [credits](CREDITS.md) for image attribution.','')
const result=lines.join('\n')
if(process.argv.includes('--check')){
  if(result!==await readFile(output,'utf8'))throw Error('Index needs a refresh. Run npm run catalog.')
  console.log('Catalog is up to date')
}else{
  await writeFile(output,result)
  console.log('Wrote CATALOG.md')
}

// Keep the release numbers in the README in step with the public index.
const root=new URL('../README.md',import.meta.url)
const source=await readFile(root,'utf8')
const {version}=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'))
const summary=[
  '<!-- catalog:start -->',
  'Version '+version+' includes **'+count(sections)+' interactive models, '+count(database)+' articles, '+bridges.length+' two-way connections and '+routes.length+' guided journeys**. [Browse the illustrated catalog](CATALOG.md) to find a topic and its source files.',
  '', '| Subject | Models | Articles | Examples |', '| --- | ---: | ---: | --- |'
]
for(const [id,title] of Object.entries(ui.discover.filters)){
  const group=Object.values(sections).filter(s=>s.category===id)
  if(!group.length)continue
  const articles=group.reduce((sum,s)=>sum+count(s.articles),0)
  summary.push('| '+[title,group.length,articles,group.slice(0,3).map(s=>s.title).join(', ')].join(' | ')+' |')
}
summary.push('<!-- catalog:end -->')
const region=/<!-- catalog:start -->[\s\S]*?<!-- catalog:end -->/
if(!region.test(source))throw Error('Missing README catalog markers')
const current=source.replace(region,()=>summary.join('\n'))
if(process.argv.includes('--check')){
  if(current!==source)throw Error('Run npm run catalog to update the README.')
  console.log('README figures are up to date')
}else if(current!==source)await writeFile(root,current)
