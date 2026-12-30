import sharp from 'sharp';
import {mkdir,cp,readdir,readFile,writeFile,stat} from 'node:fs/promises';
import {dirname} from 'node:path';
await mkdir('dist',{recursive:true});
for(const name of ['index.html','css','pages','js']) await cp(name,'dist/'+name,{recursive:true});
for (const name of await readdir('images',{recursive:true})){
 const path='images/'+name;
 if(!(await stat(path)).isFile())continue;
 await mkdir(dirname('dist/'+path),{recursive:true});
 const bytes=await readFile(path);
 const processed=await sharp(bytes).rotate().resize({width:name==='logo.jpg'?320:1140,withoutEnlargement:true}).jpeg({quality:85,mozjpeg:true}).toBuffer();
 await writeFile('dist/'+path,processed.length<bytes.length?processed:bytes);
}
