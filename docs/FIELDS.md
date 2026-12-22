# waterx-config field reference

> Generated from [`schema/waterx-config.schema.json`](../schema/waterx-config.schema.json) by `scripts/gen-fields-doc.mjs` — do not edit by hand.

## Top level

| field | type | notes |
|---|---|---|
| `schema_version` | 2 | Format discriminator. This repo serves only version 2 (the consolidated shape); parsers reject anything else. |
| `network` | "mainnet" \| "testnet" |  |
| `chain_id` | string |  |
| `symbols` | map<string, object> | The single symbol universe: the ONLY place a symbol is introduced. Every symbol-keyed map elsewhere must reference a key from here (CI-enforced). |
| `objects` | object |  |
| `oracle_rules` | object |  |
| `evm` | object | EVM-side bridge deployment ledger (chains, core/vault addresses, tokens); source of truth for trusted emitters at DEPLOY time — no runtime consumer. |

## Packages

Every package carries the same identity block (the map is uniform — new packages need no schema change):

| field | type | required | notes |
|---|---|---|---|
| `published_at` | suiId | ✓ | Package id of the current latest version — the tx-call target. Changes on every upgrade. |
| `original_id` | suiId | ✓ | Package id of the FIRST publish. Never changes across upgrades; used to build type tags (<original_id>::module::Type). |
| `version` | integer | ✓ | On-chain package version: 1 at first publish, +1 per upgrade. |
| `upgrade_capability` | suiId |  | UpgradeCap object id. Deploy-time artifact; no runtime consumer. |
| `mvr` | object |  | Move Registry (MVR) registration for this package. Mainnet only today. |


## objects

### `objects.oracle`

| field | type | required | notes |
|---|---|---|---|
| `oracle` | suiId | ✓ |  |
| `listing_cap` | suiId | ✓ | ListingCap object id. Deploy-time artifact (asset-listing tooling); no runtime consumer. |
| `aggregators` | map<string, suiId> | ✓ | Per-symbol on-chain Aggregator object id — the cross-rule weighted-median aggregation point. |

### `objects.perp`

| field | type | required | notes |
|---|---|---|---|
| `global_config` | suiId | ✓ |  |
| `admin_cap` | suiId | ✓ | Admin capability object id. |
| `market_registry_wlp` | suiId | ✓ |  |
| `markets` | map<string, object> | ✓ | Per-symbol perp market: market + config object ids. |

#### `objects.perp.markets` — each entry

| field | type | required | notes |
|---|---|---|---|
| `market` | suiId | ✓ |  |
| `config` | suiId | ✓ |  |

### `objects.wlp`

| field | type | required | notes |
|---|---|---|---|
| `pool` | suiId | ✓ |  |
| `aum` | suiId | ✓ |  |
| `currency_type` | suiId | ✓ |  |
| `metadata_cap` | suiId | ✓ |  |
| `pool_tokens` | map<string, suiType> | ✓ |  |

### `objects.staking`

| field | type | required | notes |
|---|---|---|---|
| `admin_cap` | suiId | ✓ | Admin capability object id. |
| `pools` | map<string, suiId> | ✓ |  |
| `rewarders` | map<string, map<string, object>> | ✓ |  |

### `objects.account`

| field | type | required | notes |
|---|---|---|---|
| `registry` | suiId | ✓ |  |
| `admin_cap` | suiId | ✓ | Admin capability object id. |

### `objects.referral`

| field | type | required | notes |
|---|---|---|---|
| `table` | suiId | ✓ |  |

### `objects.credit`

| field | type | required | notes |
|---|---|---|---|
| `registry` | suiId | ✓ |  |
| `credit_type` | suiType | ✓ |  |
| `registries` | map<string, object> | ✓ | Per-credit CreditRegistry<CREDIT> map keyed by the credit's short name (USD, SUI, DEEP, WAL). The USD entry mirrors the singular registry / credit_type; the other credits are NativeCustody-only (no Wormhole leg). Every credit coin is 6-decimal — native_custody scales each backing asset to 6 decimals. |

#### `objects.credit.registries` — each entry

| field | type | required | notes |
|---|---|---|---|
| `registry` | suiId | ✓ | Shared CreditRegistry<CREDIT> for this credit. |
| `credit_type` | suiType | ✓ | Fully-qualified CREDIT coin type, <original_id>::<asset>::<ASSET> (e.g. …::sui::SUI). |
| `decimals` | integer | ✓ | Decimals of the credit coin itself (always 6; the backing asset's decimals live on the custody vault's asset row). |
| `metadata_cap` | suiId | ✓ | coin_registry::MetadataCap for the credit coin (the USD entry duplicates objects.usd.metadata_cap). |

### `objects.custody`

| field | type | required | notes |
|---|---|---|---|
| `vault` | suiId | ✓ |  |
| `assets` | array<object> | ✓ | Native-custody asset rows. mint_fee_scaled / burn_fee_scaled are u128 1e9-scaled (0 = no fee; 1_000_000 = 0.1%; 1_000_000_000 = 100%). min_burn_amount is the dust floor in the asset's smallest unit. |
| `vaults` | map<string, object> | ✓ | Per-credit CustodyVault<CREDIT> map keyed by credit name; the USD entry mirrors the singular vault / assets. assets[].decimal is the BACKING asset's decimals — a deposit of any amount mints the 6-decimal floor and the remainder below that grain stays in the vault as surplus (native_custody v4). |

#### `objects.custody.vaults` — each entry

| field | type | required | notes |
|---|---|---|---|
| `vault` | suiId | ✓ | Shared CustodyVault<CREDIT> for this credit. |
| `assets` | array<object> | ✓ | Native-custody asset rows for this credit's vault (same shape and units as objects.custody.assets). |

### `objects.bridge`

| field | type | required | notes |
|---|---|---|---|
| `state` | suiId | ✓ |  |
| `emitter_cap` | suiId | ✓ |  |
| `wormhole_state` | suiId | ✓ |  |
| `limits` | object | ✓ | Bridge limit values recorded at deploy; runtime reads live limits from chain (getBridgeLimits RPC) — no runtime consumer. |

### `objects.withdrawal_queue`

| field | type | required | notes |
|---|---|---|---|
| `queue` | suiId | ✓ |  |
| `executors` | array<suiId> | ✓ |  |
| `queues` | map<string, object> | ✓ | Per-credit withdrawal Queue<CREDIT> map keyed by credit name, written from live chain state; the USD entry mirrors the singular queue / executors. This map is the authoritative executor allowlist — the singular executors field is a best-effort legacy mirror. |

#### `objects.withdrawal_queue.queues` — each entry

| field | type | required | notes |
|---|---|---|---|
| `queue` | suiId | ✓ | Shared Queue<CREDIT> for this credit. |
| `executors` | array<suiId> | ✓ | Executor allowlist of this queue (keepers that may run execute_native / execute_wormhole), read off the on-chain Queue. |

### `objects.prediction`

| field | type | required | notes |
|---|---|---|---|
| `global_config` | suiId | ✓ |  |
| `admin_cap` | suiId | ✓ | Admin capability object id. |
| `market_registries` | map<string, suiId> | ✓ |  |
| `settlement_coin_types` | map<string, suiType> | ✓ |  |
| `claimable_link_config` | suiId | ✓ |  |
| `voucher_type_origins` | array<suiId> | ✓ | Defining package ids of Predict Voucher event types, used by event indexers. These are immutable type origins, not necessarily the first package original_id or the latest published_at. Required on both networks now that Voucher is deployed on both; the list must be non-empty. Publication checkpoints belong in the deployment ledger, not this runtime field. |
| `parlay_type_origins` | array<suiId> | ✓ | Immutable defining package IDs for Parlay, SystemBet, and VoucherParlayPositionSettled events. Publication checkpoints belong in the deployment ledger. |
| `gift_admin_cap` | suiId | ✓ |  |

### `objects.usd`

| field | type | required | notes |
|---|---|---|---|
| `metadata_cap` | suiId | ✓ |  |

### `objects.faucet`

| field | type | required | notes |
|---|---|---|---|
| `faucet` | suiId | ✓ |  |
| `whitelist` | array<suiId> | ✓ |  |

### `objects.mock_usdsui`

| field | type | required | notes |
|---|---|---|---|
| `currency_type` | suiId | ✓ |  |
| `metadata_cap` | suiId | ✓ |  |
| `treasury_cap` | suiId | ✓ |  |


## oracle_rules

### `oracle_rules.waterx`

| field | type | required | notes |
|---|---|---|---|
| `package` | string | ✓ | Key into packages: waterx_rule for enclave V1 or waterx_rule_v2 for the raw-key V2 ABI. The package version number is not this discriminator. |
| `rule_config_object` | suiId | ✓ | Trusted shared Config object for the selected WaterX package, not the package ID. V2 leaf.config_id must match this value; never discover it from a signed response. |
| `enclave` | object |  | Required for legacy waterx_rule only. waterx_rule_v2 authenticates against the keys on its shared Config, not enclave objects. |
| `feeds` | map<string, object> | ✓ | Per-symbol quote-center feed list — the waterx_rule build knob. A symbol builds a `waterx_rule` leg (and a quote-center fetch) iff it is listed here, exactly as `oracle_rules.pyth_lazer.lazer_feed_ids` gates the Lazer leg. Required on every network: an empty map (`{}`) keeps the rule published but fed nowhere; omitting the key fails validation. Keys ⊆ `symbols`; entries carry no fields yet. |

#### `oracle_rules.waterx.feeds` — each entry

| field | type | required | notes |
|---|---|---|---|

### `oracle_rules.pyth_lazer`

| field | type | required | notes |
|---|---|---|---|
| `package` | string | ✓ |  |
| `lazer_state_object` | suiId | ✓ |  |
| `lazer_config_object` | suiId | ✓ |  |
| `lazer_feed_ids` | map<string, integer> | ✓ | Per-symbol Pyth Lazer numeric feed id, as used by the keeper's Lazer WS subscription. |

### `oracle_rules.constant`

| field | type | required | notes |
|---|---|---|---|
| `package` | string | ✓ |  |
| `rule_config_object` | suiId | ✓ |  |
| `constant_prices` | map<string, object> | ✓ | Per-symbol constant price, 1e9-scaled decimal string (e.g. "1000000000" = 1.0). |

#### `oracle_rules.constant.constant_prices` — each entry

| field | type | required | notes |
|---|---|---|---|
| `price` | decString | ✓ |  |

### `oracle_rules.supra`

| field | type | required | notes |
|---|---|---|---|
| `package` | string | ✓ |  |
| `rule_config_object` | suiId | ✓ |  |
| `pair_ids` | map<string, integer> | ✓ |  |

## Shared definitions

| def | pattern | meaning |
|---|---|---|
| `suiId` | `^0x[0-9a-fA-F]{64}$` | 32-byte Sui object/package id. |
| `suiType` | `^0x[0-9a-fA-F]{1,64}::[A-Za-z_][A-Za-z0-9_]*::[A-Za-z_][A-Za-z0-9_]*$` | Fully-qualified Move type tag. |
| `decString` | `^[0-9]+$` | Unsigned integer as a decimal string — used where values may exceed 2^53 (u64/u128 amounts, 1e9-scaled prices). |
