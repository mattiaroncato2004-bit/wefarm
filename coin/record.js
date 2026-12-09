// Rebuilds the public record (wefarm-coin.json) from the chain itself, failed transactions included.
const fs=require('fs');const S=require('@stellar/stellar-sdk');const {key}=require('./keys');
const H=new S.Horizon.Server('https://horizon-testnet.stellar.org');
const K={};for(const n of ['issuer','treasury','mattia','kenji','irene','giulia','giulia_new','outsider'])K[n]=key(n);
const ex=h=>`https://stellar.expert/explorer/testnet/tx/${h}`;
const out={network:'Stellar testnet',asset:'FARM',name:'WeFarm Coin',issuer:K.issuer.publicKey(),accounts:{},tx:[]};for(const n in K)out.accounts[n]=K[n].publicKey();
(async()=>{
  // Public record, rebuilt from the chain itself (Horizon), including the failed theft attempt.
  const seen=new Set();
  for(const n of ['issuer','treasury','mattia','irene','giulia']){
    const r=await H.transactions().forAccount(K[n].publicKey()).includeFailed(true).limit(50).order('asc').call();
    for(const t of r.records){if(seen.has(t.hash))continue;seen.add(t.hash);out.tx.push({at:t.created_at,from:Object.keys(K).find(k=>K[k].publicKey()===t.source_account),memo:t.memo||'',ok:t.successful,hash:t.hash,link:ex(t.hash)})}}
  out.tx.sort((a,b)=>a.at.localeCompare(b.at));
  out.asset_page=`https://stellar.expert/explorer/testnet/asset/FARM-${K.issuer.publicKey()}`;
  fs.writeFileSync(__dirname+'/wefarm-coin.json',JSON.stringify(out,null,2));
  out.tx.forEach(t=>console.log(t.at,t.ok?'ok  ':'FAIL',(t.from||'').padEnd(10),t.memo));console.log(out.asset_page);
  out.balances={};for(const n in K){const a=await H.loadAccount(K[n].publicKey());const b=a.balances.find(x=>x.asset_code==='FARM');out.balances[n]=b?{farm:b.balance,authorized:b.is_authorized}:null}
  fs.writeFileSync(__dirname+'/wefarm-coin.json',JSON.stringify(out,null,2));console.log(JSON.stringify(out.balances,null,1));
})().catch(e=>{console.error('ERROR',e.message);process.exit(1)});
