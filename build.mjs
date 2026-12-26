import {readFileSync,writeFileSync} from 'node:fs';
import './brand.js';
const file = path => new URL(path,import.meta.url);
const read = path => readFileSync(file(path),'utf8');
const html = read('index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,path)=>'<style>\n'+read(path)+'\n</style>')
  .replace(/<script src="([^"]+)"><\/script>/g,(_,path)=>'<script>\n'+read(path)+'\n</script>');
writeFileSync(file('Clarity.html'),html);
writeFileSync(file('Clarity.svg'),globalThis.clarityMark('mark'));
writeFileSync(file('Clarity-title.svg'),globalThis.clarityMark('title',true));
