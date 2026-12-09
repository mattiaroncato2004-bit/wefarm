// WeFarm Coin (FARM) on the Stellar test network.
// Re-runnable: same keys -> same addresses, so after a testnet reset just run it again.
const fs=require('fs');const S=require('@stellar/stellar-sdk');const {key}=require('./keys');
const H=new S.Horizon.Server('https://horizon-testnet.stellar.org');const NET=S.Networks.TESTNET;
const K={issuer:key('issuer'),treasury:key('treasury'),mattia:key('mattia'),kenji:key('kenji'),irene:key('irene'),giulia:key('giulia'),giulia_new:key('giulia_new'),outsider:key('outsider')};
const FARM=new S.Asset('FARM',K.issuer.publicKey());
const out={network:'Stellar testnet',asset:'FARM',name:'WeFarm Coin',issuer:K.issuer.publicKey(),accounts:{},tx:[]};
for(const n in K)out.accounts[n]=K[n].publicKey();
const ex=h=>`https://stellar.expert/explorer/testnet/tx/${h}`;
async function exists(pk){try{await H.loadAccount(pk);return true}catch{return false}}
async function fund(pk){if(await exists(pk))return;const r=await fetch('https://friendbot.stellar.org/?addr='+pk);if(!r.ok)throw new Error('friendbot '+r.status+' '+(await r.text()).slice(0,200))}
async function send(src,ops,memo,label,{expectFail=false,signer}={}){
  const acc=await H.loadAccount(src.publicKey());let b=new S.TransactionBuilder(acc,{fee:'1000',networkPassphrase:NET});
  ops.forEach(o=>b.addOperation(o));if(memo)b.addMemo(S.Memo.text(memo));const tx=b.setTimeout(60).build();tx.sign(signer||src);
  try{const r=await H.submitTransaction(tx);out.tx.push({label,hash:r.hash,ok:true,link:ex(r.hash)});console.log('OK  ',label,r.hash);return r}
  catch(e){const rc=e?.response?.data?.extras?.result_codes;const h=Buffer.from(tx.hash()).toString('hex');
    out.tx.push({label,hash:h,ok:false,codes:rc,link:ex(h)});console.log(expectFail?'FAIL (expected)':'FAIL',label,JSON.stringify(rc),h);if(!expectFail)throw e}}
const pay=(to,amt,src)=>S.Operation.payment({destination:to,asset:FARM,amount:amt,source:src});
const auth=(pk,on)=>S.Operation.setTrustLineFlags({trustor:pk,asset:FARM,flags:{authorized:on}});
(async()=>{
  for(const n in K){await fund(K[n].publicKey());}console.log('accounts funded with test XLM');
  // 1. Issuer rules: approval required, can freeze, can claw back.
  await send(K.issuer,[S.Operation.setOptions({setFlags:S.AuthRequiredFlag|S.AuthRevocableFlag|S.AuthClawbackEnabledFlag})],'WeFarm Coin rules','Issuer sets the rules: approval required, freeze, clawback');
  // 2. Every wallet asks to hold FARM (trustline).
  for(const n of ['treasury','mattia','kenji','irene','giulia','giulia_new','outsider'])
    await send(K[n],[S.Operation.changeTrust({asset:FARM})],null,`${n} asks to hold FARM`);
  // 3. Issuer approves verified campus members only. The outsider is never approved.
  await send(K.issuer,['treasury','mattia','kenji','irene','giulia'].map(n=>auth(K[n].publicKey(),true)),'Verified H-FARM members','Issuer approves 5 verified campus wallets');
  // 4. Issue 100,000 FARM to the treasury, then 50 to each student.
  await send(K.issuer,[pay(K.treasury.publicKey(),'100000')],'WeFarm Coin issuance','Issue 100,000 FARM to the treasury');
  await send(K.treasury,['mattia','kenji','irene','giulia'].map(n=>pay(K[n].publicKey(),'50')),'Welcome to WeFarm','Treasury sends 50 FARM to 4 students');
  // 5. Everyday use between friends.
  await send(K.mattia,[pay(K.kenji.publicKey(),'6.5')],'Lunch at the Bistrot','Mattia pays Kenji 6.50 FARM for lunch');
  await send(K.irene,[pay(K.mattia.publicKey(),'2.5')],'Coffee, thanks','Irene sends Mattia 2.50 FARM');
  // 6. Theft: someone steals Giulia's phone and tries to move her coins to an outside wallet.
  await send(K.giulia,[pay(K.outsider.publicKey(),'50')],'withdraw','Thief tries to send Giulia\'s 50 FARM to an outside wallet: rejected',{expectFail:true});
  // 7. Giulia reports it: WeFarm freezes the wallet, claws the coins back, re-issues them to her new phone.
  await send(K.issuer,[auth(K.giulia.publicKey(),false)],'Frozen: phone stolen','Giulia reports the theft: wallet frozen');
  await send(K.issuer,[S.Operation.clawback({asset:FARM,from:K.giulia.publicKey(),amount:'50'})],'Clawback after theft report','Her 50 FARM are clawed back');
  await send(K.issuer,[auth(K.giulia_new.publicKey(),true)],'Giulia new phone approved','Giulia\'s new wallet is approved');
  await send(K.treasury,[pay(K.giulia_new.publicKey(),'50')],'Refund after theft','Treasury refunds 50 FARM to her new wallet');
  console.log('now run: node record.js');
  console.log('\nasset:',`https://stellar.expert/explorer/testnet/asset/FARM-${K.issuer.publicKey()}`);
})().catch(e=>{console.error('ERROR',e?.response?.data?.extras?.result_codes||e.message);fs.writeFileSync(__dirname+'/wefarm-coin.json',JSON.stringify(out,null,2));process.exit(1)});
