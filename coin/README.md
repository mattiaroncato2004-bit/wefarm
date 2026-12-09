# WeFarm Coin (FARM)

A real token on the **Stellar test network** (no money involved, test coins only).

**See it:** https://stellar.expert/explorer/testnet/asset/FARM-GCZTUN45A4VFBBBXCDUISBAOT7KSTN7T4MTC3BZDW54KJ2XAB7XHUSND

## Rules written into the coin
- **Approval required**: only wallets approved by WeFarm (verified H-FARM members) can hold FARM.
- **Freeze**: WeFarm can freeze a wallet, e.g. when a phone is reported stolen.
- **Clawback**: WeFarm can take coins back from a frozen wallet and re-issue them.

## What happened on 9 Dec 2026 (all public, see `wefarm-coin.json`)
1. 100,000 FARM issued to the treasury, 50 FARM to four students.
2. Mattia pays Kenji 6.50 FARM for lunch, Irene sends Mattia 2.50 FARM.
3. A thief with Giulia's phone tries to send her 50 FARM to an outside wallet: **rejected by the network** (`op_not_authorized`).
4. Giulia reports it: wallet frozen, 50 FARM clawed back, 50 FARM refunded to her new wallet.

## Run it
`npm install`, then `node create.js` (everything above) and `node record.js` (rebuilds `wefarm-coin.json` from the chain).
Secret keys are created in `~/.config/wefarm-coin/` and are never committed. If the testnet is reset, run `create.js` again: same keys, same addresses.
