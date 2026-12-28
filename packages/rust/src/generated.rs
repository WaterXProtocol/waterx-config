// Example code that deserializes and serializes the model.
// extern crate serde;
// #[macro_use]
// extern crate serde_derive;
// extern crate serde_json;
//
// use generated_module::WaterxConfig;
//
// fn main() {
//     let json = r#"{"answer": 42}"#;
//     let model: WaterxConfig = serde_json::from_str(&json).unwrap();
// }

use serde::{Serialize, Deserialize};
use std::collections::HashMap;

/// One WaterX network deployment in the consolidated shape: one symbol universe, uniform
/// package identity, domain-grouped shared objects, and a named per-rule oracle registry.
/// See docs/FIELDS.md.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct WaterxConfig {
    pub chain_id: String,

    /// EVM-side bridge deployment ledger (chains, core/vault addresses, tokens); source of truth
    /// for trusted emitters at DEPLOY time — no runtime consumer.
    pub evm: Evm,

    pub network: Network,

    pub objects: Objects,

    pub oracle_rules: OracleRules,

    pub packages: HashMap<String, Package>,

    /// Format discriminator. This repo serves only version 2 (the consolidated shape); parsers
    /// reject anything else.
    pub schema_version: i64,

    /// The single symbol universe: the ONLY place a symbol is introduced. Every symbol-keyed map
    /// elsewhere must reference a key from here (CI-enforced).
    pub symbols: HashMap<String, Symbol>,
}

/// EVM-side bridge deployment ledger (chains, core/vault addresses, tokens); source of truth
/// for trusted emitters at DEPLOY time — no runtime consumer.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Evm {
    pub bridge: EvmBridge,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EvmBridge {
    pub chains: HashMap<String, Chain>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Chain {
    pub block_explorer: String,

    pub chain_id: i64,

    /// Deposit vault contract address on this EVM chain (20-byte, 0x + 40 hex).
    pub deposit_vault: String,

    pub tokens: HashMap<String, String>,

    pub wormhole_chain_id: i64,

    /// Wormhole core contract address on this EVM chain (20-byte, 0x + 40 hex).
    pub wormhole_core: String,

    /// 0x-prefixed hex id/address (Sui short-form or EVM).
    pub wormhole_executor: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Network {
    Mainnet,

    Testnet,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Objects {
    pub account: Account,

    pub bridge: ObjectsBridge,

    pub credit: Credit,

    pub custody: Custody,

    #[serde(skip_serializing_if = "Option::is_none")]
    pub faucet: Option<Faucet>,

    #[serde(skip_serializing_if = "Option::is_none")]
    pub mock_usdsui: Option<MockUsdsui>,

    pub oracle: Oracle,

    pub perp: Perp,

    pub prediction: Prediction,

    pub referral: Referral,

    pub staking: Staking,

    pub usd: Usd,

    pub withdrawal_queue: WithdrawalQueue,

    pub wlp: Wlp,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Account {
    /// Admin capability object id.
    pub admin_cap: String,

    pub registry: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ObjectsBridge {
    pub emitter_cap: String,

    /// Bridge limit values recorded at deploy; runtime reads live limits from chain
    /// (getBridgeLimits RPC) — no runtime consumer.
    pub limits: Limits,

    pub state: String,

    pub wormhole_state: String,
}

/// Bridge limit values recorded at deploy; runtime reads live limits from chain
/// (getBridgeLimits RPC) — no runtime consumer.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Limits {
    pub daily_burn: String,

    pub daily_mint: String,

    pub max_burn_per_tx: String,

    pub max_mint_per_tx: String,

    pub personal_burn: PersonalBurn,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PersonalBurn {
    pub cap_amount: String,

    pub window_ms: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Credit {
    pub credit_type: String,

    /// Per-credit CreditRegistry<CREDIT> map keyed by the credit's short name (USD, SUI, DEEP,
    /// WAL). The USD entry mirrors the singular registry / credit_type; the other credits are
    /// NativeCustody-only (no Wormhole leg). Every credit coin is 6-decimal — native_custody
    /// scales each backing asset to 6 decimals.
    pub registries: HashMap<String, Registry>,

    pub registry: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Registry {
    /// Fully-qualified CREDIT coin type, <original_id>::<asset>::<ASSET> (e.g. …::sui::SUI).
    pub credit_type: String,

    /// Decimals of the credit coin itself (always 6; the backing asset's decimals live on the
    /// custody vault's asset row).
    pub decimals: i64,

    /// coin_registry::MetadataCap for the credit coin (the USD entry duplicates
    /// objects.usd.metadata_cap).
    pub metadata_cap: String,

    /// Shared CreditRegistry<CREDIT> for this credit.
    pub registry: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Custody {
    /// Native-custody asset rows. mint_fee_scaled / burn_fee_scaled are u128 1e9-scaled (0 = no
    /// fee; 1_000_000 = 0.1%; 1_000_000_000 = 100%). min_burn_amount is the dust floor in the
    /// asset's smallest unit.
    pub assets: Vec<CustodyAsset>,

    pub vault: String,

    /// Per-credit CustodyVault<CREDIT> map keyed by credit name; the USD entry mirrors the
    /// singular vault / assets. assets[].decimal is the BACKING asset's decimals — a deposit of
    /// any amount mints the 6-decimal floor and the remainder below that grain stays in the
    /// vault as surplus (native_custody v4).
    pub vaults: HashMap<String, Vault>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CustodyAsset {
    pub burn_fee_scaled: String,

    pub decimal: i64,

    pub min_burn_amount: String,

    pub mint_fee_scaled: String,

    pub name: String,

    #[serde(rename = "type")]
    pub asset_type: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Vault {
    /// Native-custody asset rows for this credit's vault (same shape and units as
    /// objects.custody.assets).
    pub assets: Vec<VaultAsset>,

    /// Shared CustodyVault<CREDIT> for this credit.
    pub vault: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct VaultAsset {
    pub burn_fee_scaled: String,

    pub decimal: i64,

    pub min_burn_amount: String,

    pub mint_fee_scaled: String,

    pub name: String,

    #[serde(rename = "type")]
    pub asset_type: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Faucet {
    pub faucet: String,

    pub whitelist: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MockUsdsui {
    pub currency_type: String,

    pub metadata_cap: String,

    pub treasury_cap: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Oracle {
    /// Per-symbol on-chain Aggregator object id — the cross-rule weighted-median aggregation
    /// point.
    pub aggregators: HashMap<String, String>,

    /// ListingCap object id. Deploy-time artifact (asset-listing tooling); no runtime consumer.
    pub listing_cap: String,

    pub oracle: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Perp {
    /// Admin capability object id.
    pub admin_cap: String,

    pub global_config: String,

    pub market_registry_wlp: String,

    /// Per-symbol perp market: market + config object ids.
    pub markets: HashMap<String, Market>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Market {
    pub config: String,

    pub market: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Prediction {
    /// Admin capability object id.
    pub admin_cap: String,

    pub claimable_link_config: String,

    pub gift_admin_cap: String,

    pub global_config: String,

    pub market_registries: HashMap<String, String>,

    /// Immutable defining package IDs for Parlay, SystemBet, and VoucherParlayPositionSettled
    /// events. Publication checkpoints belong in the deployment ledger.
    pub parlay_type_origins: Vec<String>,

    pub settlement_coin_types: HashMap<String, String>,

    /// Defining package ids of Predict Voucher event types, used by event indexers. These are
    /// immutable type origins, not necessarily the first package original_id or the latest
    /// published_at. Required on both networks now that Voucher is deployed on both; the list
    /// must be non-empty. Publication checkpoints belong in the deployment ledger, not this
    /// runtime field.
    pub voucher_type_origins: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Referral {
    pub table: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Staking {
    /// Admin capability object id.
    pub admin_cap: String,

    pub pools: HashMap<String, String>,

    pub rewarders: HashMap<String, HashMap<String, Rewarder>>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Rewarder {
    pub coin_type: String,

    pub decimals: i64,

    pub rewarder_id: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Usd {
    pub metadata_cap: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct WithdrawalQueue {
    pub executors: Vec<String>,

    pub queue: String,

    /// Per-credit withdrawal Queue<CREDIT> map keyed by credit name, written from live chain
    /// state; the USD entry mirrors the singular queue / executors. This map is the
    /// authoritative executor allowlist — the singular executors field is a best-effort legacy
    /// mirror.
    pub queues: HashMap<String, Queue>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Queue {
    /// Executor allowlist of this queue (keepers that may run execute_native /
    /// execute_wormhole), read off the on-chain Queue.
    pub executors: Vec<String>,

    /// Shared Queue<CREDIT> for this credit.
    pub queue: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Wlp {
    pub aum: String,

    pub currency_type: String,

    pub metadata_cap: String,

    pub pool: String,

    pub pool_tokens: HashMap<String, String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct OracleRules {
    pub constant: Constant,

    #[serde(skip_serializing_if = "Option::is_none")]
    pub pyth_lazer: Option<PythLazer>,

    /// Dormant rule: kept as deployment ledger — no runtime consumer. Activating Supra needs
    /// schema additions first (enabled/oracle_holder have no v2 home).
    #[serde(skip_serializing_if = "Option::is_none")]
    pub supra: Option<Supra>,

    pub waterx: Waterx,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Constant {
    /// Per-symbol constant price, 1e9-scaled decimal string (e.g. "1000000000" = 1.0).
    pub constant_prices: HashMap<String, ConstantPrice>,

    pub package: String,

    pub rule_config_object: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ConstantPrice {
    pub price: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PythLazer {
    pub lazer_config_object: String,

    /// Per-symbol Pyth Lazer numeric feed id, as used by the keeper's Lazer WS subscription.
    pub lazer_feed_ids: HashMap<String, i64>,

    pub lazer_state_object: String,

    pub package: String,
}

/// Dormant rule: kept as deployment ledger — no runtime consumer. Activating Supra needs
/// schema additions first (enabled/oracle_holder have no v2 home).
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Supra {
    pub package: String,

    pub pair_ids: HashMap<String, i64>,

    pub rule_config_object: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Waterx {
    /// Required for legacy waterx_rule only. waterx_rule_v2 authenticates against the keys on
    /// its shared Config, not enclave objects.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub enclave: Option<Enclave>,

    /// Per-symbol quote-center feed list — the waterx_rule build knob. A symbol builds a
    /// `waterx_rule` leg (and a quote-center fetch) iff it is listed here, exactly as
    /// `oracle_rules.pyth_lazer.lazer_feed_ids` gates the Lazer leg. Required on every network:
    /// an empty map (`{}`) keeps the rule published but fed nowhere; omitting the key fails
    /// validation. Keys ⊆ `symbols`; entries carry no fields yet.
    pub feeds: HashMap<String, Feed>,

    /// Key into packages: waterx_rule for enclave V1 or waterx_rule_v2 for the raw-key V2 ABI.
    /// The package version number is not this discriminator.
    pub package: String,

    /// Trusted shared Config object for the selected WaterX package, not the package ID. V2
    /// leaf.config_id must match this value; never discover it from a signed response.
    pub rule_config_object: String,
}

/// Required for legacy waterx_rule only. waterx_rule_v2 authenticates against the keys on
/// its shared Config, not enclave objects.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Enclave {
    pub cap: String,

    pub config: String,

    pub object: String,

    /// Registered enclave ed25519 pubkey (hex, no 0x). The SOLE config home; k8s-infra pins an
    /// independent env copy by design (boot-without-enclave).
    pub pubkey: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Feed {
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Package {
    /// Move Registry (MVR) registration for this package. Mainnet only today.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub mvr: Option<Mvr>,

    /// Package id of the FIRST publish. Never changes across upgrades; used to build type tags
    /// (<original_id>::module::Type).
    pub original_id: String,

    /// Package id of the current latest version — the tx-call target. Changes on every upgrade.
    pub published_at: String,

    /// UpgradeCap object id. Deploy-time artifact; no runtime consumer.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub upgrade_capability: Option<String>,

    /// On-chain package version: 1 at first publish, +1 per upgrade.
    pub version: i64,
}

/// Move Registry (MVR) registration for this package. Mainnet only today.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Mvr {
    pub app_cap_id: String,

    #[serde(skip_serializing_if = "Option::is_none")]
    pub git: Option<Git>,

    pub name: String,

    pub package_info_id: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Git {
    pub path: String,

    pub repo: String,

    pub version: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Symbol {
    pub kind: Kind,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Kind {
    Commodity,

    Fx,

    Perp,

    Prediction,

    Spot,

    Xstock,
}
