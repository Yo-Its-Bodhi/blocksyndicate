import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
if (!existsSync(root)) throw new Error('dist/ is missing. Run npm run build first.');

const walk = directory => readdirSync(directory,{withFileTypes:true}).flatMap(entry => {
  const path=join(directory,entry.name);
  return entry.isDirectory()?walk(path):[path];
});
const files=walk(root);
const records=files.map(path=>{
  const bytes=statSync(path).size;
  const extension=extname(path);
  const gzip=['.js','.css','.html','.svg','.json','.webmanifest'].includes(extension)
    ? gzipSync(readFileSync(path)).length
    : bytes;
  return {path:relative(root,path).replaceAll('\\','/'),bytes,gzip,extension};
});
const total=records.reduce((sum,file)=>sum+file.bytes,0);
const javascript=records.filter(file=>file.extension==='.js').reduce((sum,file)=>sum+file.gzip,0);
const css=records.filter(file=>file.extension==='.css').reduce((sum,file)=>sum+file.gzip,0);
const title=records.find(file=>file.path==='new-carthage-title.png')?.bytes??0;
const budgets=[
  ['total raw build',total,4_000_000],
  ['JavaScript gzip',javascript,120_000],
  ['CSS gzip',css,30_000],
  ['title artwork',title,2_500_000],
];
let failed=false;
for(const [name,value,limit] of budgets){
  const passes=value<=limit;
  failed ||= !passes;
  process.stdout.write(`${passes?'PASS':'FAIL'} ${name}: ${(value/1024).toFixed(1)} KiB / ${(limit/1024).toFixed(1)} KiB\n`);
}
if(failed)process.exitCode=1;
