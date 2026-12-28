const vm=require('vm'),fs=require('fs');
exports.monta=()=>{ const c={console,Math,Date,JSON}; vm.createContext(c); for(const f of require(__dirname+'/lista.js')(process.env.J)) vm.runInContext(fs.readFileSync(''+(process.env.J||__dirname+'/../jogo/')+''+f+'.js','utf8'),c,{filename:f}); c.run=x=>vm.runInContext(x,c); c.go=x=>c.run('(()=>{'+x+'\n})()'); return c; };
