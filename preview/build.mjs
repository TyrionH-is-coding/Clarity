// Run node preview/build.mjs from the project. Keep the existing entry points unchanged.
import {readFileSync,writeFileSync} from 'node:fs';
const file = path => new URL('../'+path,import.meta.url);
const read = path => readFileSync(file(path),'utf8');
const page = read('index.html')
  .replace('<title>Clarity · 元素周期表</title>','<title>Clarity · 周期律交互预览</title>')
  .replace('</head>', '<link rel="stylesheet" href="preview/trends.css">\n</head>')
  .replace('</body>', '<script src="preview/trends.js"></script>\n</body>')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,path)=>'<style>\n'+read(path)+'\n</style>')
  .replace(/<script src="([^"]+)"><\/script>/g,(_,path)=>{
    let js=read(path).replaceAll('clarity:','clarity-preview:');
    if(path==='intro.js')js=js.replace(".get('intro');",".get('intro') ?? '0';");
    if(path==='app.js'){
      const target='preview.innerHTML=previewInfo(e);';
      if(!js.includes(target))throw Error('Check the preview hook in app.js');
      js=js.replace(target,'if (window.showTrend?.(e)) return;\n  '+target);
      js=js.replace(":'点击元素查看知识卡';",":$('#guide-copy').dataset.tip || '点击元素查看知识卡';");
    }
    return '<script>\n'+js+'\n</script>';
  });
writeFileSync(file('Clarity-trends.html'),page);
