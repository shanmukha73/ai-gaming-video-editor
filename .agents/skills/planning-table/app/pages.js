// Which file belongs to which address, and which style is asked for.
const fs=require('fs'),path=require('path'),STYLES={space:'3d',ember:'3d',paper:'flat',terminal:'flat'}
module.exports=(html,first,stop)=>{const start=first||'space';if(!STYLES[start])stop(`There is no style "${start}". Choose one of: ${Object.keys(STYLES).join(', ')}`)
 const read=f=>fs.readFileSync(path.join(__dirname,f))
 return u=>{const p=u.pathname;if(p==='/'){const q=u.searchParams.get('style'),s=Object.hasOwn(STYLES,q||'')?q:start;return['text/html; charset=utf-8',read(html[STYLES[s]]).toString().replace('<html lang="en">',`<html lang="en" data-style="${s}">`)]}
  if(/^\/(styles|model)\.js$/.test(p)||/^\/three\/(build|examples\/jsm)\/[\w\/.-]+\.js$/.test(p)&&!p.includes('..'))return['text/javascript',read(p)];if(p==='/flat.css')return['text/css',read(p)];if(/^\/(Archivo|ZillaSlab-Bold)\.ttf$/.test(p))return['font/ttf',read(p)]}}
