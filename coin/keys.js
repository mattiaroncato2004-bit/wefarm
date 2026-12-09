// Secret keys live outside the repo (~/.config/wefarm-coin), never in git.
const fs=require('fs'),os=require('os'),path=require('path');const {Keypair}=require('@stellar/stellar-sdk');
const DIR=path.join(os.homedir(),'.config','wefarm-coin');
function key(name){fs.mkdirSync(DIR,{recursive:true,mode:0o700});const f=path.join(DIR,name+'.secret');
  if(!fs.existsSync(f))fs.writeFileSync(f,Keypair.random().secret(),{mode:0o600});
  return Keypair.fromSecret(fs.readFileSync(f,'utf8').trim())}
module.exports={key};
