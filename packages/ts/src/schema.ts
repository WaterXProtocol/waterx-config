import { z } from "zod";

export default z
  .object({
    schema_version: z
      .literal(2)
      .describe(
        "Format discriminator. This repo serves only version 2 (the consolidated shape); parsers reject anything else.",
      ),
    network: z.enum(["mainnet", "testnet"]),
    chain_id: z.string().min(4),
    symbols: z
      .record(
        z.object({
          kind: z.enum([
            "perp",
            "spot",
            "xstock",
            "commodity",
            "fx",
            "prediction",
          ]),
        }),
      )
      .describe(
        "The single symbol universe: the ONLY place a symbol is introduced. Every symbol-keyed map elsewhere must reference a key from here (CI-enforced).",
      ),
    packages: z.record(
      z.object({
        published_at: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe(
            "Package id of the current latest version — the tx-call target. Changes on every upgrade.",
          ),
        original_id: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe(
            "Package id of the FIRST publish. Never changes across upgrades; used to build type tags (<original_id>::module::Type).",
          ),
        version: z
          .number()
          .int()
          .gte(1)
          .describe(
            "On-chain package version: 1 at first publish, +1 per upgrade.",
          ),
        upgrade_capability: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe(
            "UpgradeCap object id. Deploy-time artifact; no runtime consumer.",
          )
          .optional(),
        mvr: z
          .object({
            name: z.string(),
            package_info_id: z
              .string()
              .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
              .describe("32-byte Sui object/package id."),
            app_cap_id: z
              .string()
              .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
              .describe("32-byte Sui object/package id."),
            git: z
              .object({
                repo: z.string(),
                path: z.string(),
                version: z.number().int(),
              })
              .optional(),
          })
          .describe(
            "Move Registry (MVR) registration for this package. Mainnet only today.",
          )
          .optional(),
      }),
    ),
    objects: z.object({
      oracle: z.object({
        oracle: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe("32-byte Sui object/package id."),
        listing_cap: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe(
            "ListingCap object id. Deploy-time artifact (asset-listing tooling); no runtime consumer.",
          ),
        aggregators: z
          .record(
            z
              .string()
              .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
              .describe("32-byte Sui object/package id."),
          )
          .describe(
            "Per-symbol on-chain Aggregator object id — the cross-rule weighted-median aggregation point.",
          ),
      }),
      perp: z.object({
        global_config: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe("32-byte Sui object/package id."),
        admin_cap: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe("Admin capability object id."),
        market_registry_wlp: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe("32-byte Sui object/package id."),
        markets: z
          .record(
            z.object({
              market: z
                .string()
                .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
                .describe("32-byte Sui object/package id."),
              config: z
                .string()
                .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
                .describe("32-byte Sui object/package id."),
            }),
          )
          .describe("Per-symbol perp market: market + config object ids."),
      }),
      wlp: z.object({
        pool: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe("32-byte Sui object/package id."),
        aum: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe("32-byte Sui object/package id."),
        currency_type: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe("32-byte Sui object/package id."),
        metadata_cap: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe("32-byte Sui object/package id."),
        pool_tokens: z.record(
          z
            .string()
            .regex(
              new RegExp(
                "^0x[0-9a-fA-F]{1,64}::[A-Za-z_][A-Za-z0-9_]*::[A-Za-z_][A-Za-z0-9_]*$",
              ),
            )
            .describe("Fully-qualified Move type tag."),
        ),
      }),
      staking: z.object({
        admin_cap: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe("Admin capability object id."),
        pools: z.record(
          z
            .string()
            .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
            .describe("32-byte Sui object/package id."),
        ),
        rewarders: z.record(
          z.record(
            z.object({
              rewarder_id: z
                .string()
                .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
                .describe("32-byte Sui object/package id."),
              coin_type: z
                .string()
                .regex(
                  new RegExp(
                    "^0x[0-9a-fA-F]{1,64}::[A-Za-z_][A-Za-z0-9_]*::[A-Za-z_][A-Za-z0-9_]*$",
                  ),
                )
                .describe("Fully-qualified Move type tag."),
              decimals: z.number().int(),
            }),
          ),
        ),
      }),
      account: z.object({
        registry: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe("32-byte Sui object/package id."),
        admin_cap: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe("Admin capability object id."),
      }),
      referral: z.object({
        table: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe("32-byte Sui object/package id."),
      }),
      credit: z.object({
        registry: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe("32-byte Sui object/package id."),
        credit_type: z
          .string()
          .regex(
            new RegExp(
              "^0x[0-9a-fA-F]{1,64}::[A-Za-z_][A-Za-z0-9_]*::[A-Za-z_][A-Za-z0-9_]*$",
            ),
          )
          .describe("Fully-qualified Move type tag."),
        registries: z
          .record(
            z.object({
              registry: z
                .string()
                .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
                .describe("Shared CreditRegistry<CREDIT> for this credit."),
              credit_type: z
                .string()
                .regex(
                  new RegExp(
                    "^0x[0-9a-fA-F]{1,64}::[A-Za-z_][A-Za-z0-9_]*::[A-Za-z_][A-Za-z0-9_]*$",
                  ),
                )
                .describe(
                  "Fully-qualified CREDIT coin type, <original_id>::<asset>::<ASSET> (e.g. …::sui::SUI).",
                ),
              decimals: z
                .number()
                .int()
                .describe(
                  "Decimals of the credit coin itself (always 6; the backing asset's decimals live on the custody vault's asset row).",
                ),
              metadata_cap: z
                .string()
                .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
                .describe(
                  "coin_registry::MetadataCap for the credit coin (the USD entry duplicates objects.usd.metadata_cap).",
                ),
            }),
          )
          .describe(
            "Per-credit CreditRegistry<CREDIT> map keyed by the credit's short name (USD, SUI, DEEP, WAL). The USD entry mirrors the singular registry / credit_type; the other credits are NativeCustody-only (no Wormhole leg). Every credit coin is 6-decimal — native_custody scales each backing asset to 6 decimals.",
          ),
      }),
      custody: z.object({
        vault: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe("32-byte Sui object/package id."),
        assets: z
          .array(
            z.object({
              name: z.string(),
              type: z
                .string()
                .regex(
                  new RegExp(
                    "^0x[0-9a-fA-F]{1,64}::[A-Za-z_][A-Za-z0-9_]*::[A-Za-z_][A-Za-z0-9_]*$",
                  ),
                )
                .describe("Fully-qualified Move type tag."),
              decimal: z.number().int(),
              mint_fee_scaled: z
                .string()
                .regex(new RegExp("^[0-9]+$"))
                .describe(
                  "Unsigned integer as a decimal string — used where values may exceed 2^53 (u64/u128 amounts, 1e9-scaled prices).",
                ),
              burn_fee_scaled: z
                .string()
                .regex(new RegExp("^[0-9]+$"))
                .describe(
                  "Unsigned integer as a decimal string — used where values may exceed 2^53 (u64/u128 amounts, 1e9-scaled prices).",
                ),
              min_burn_amount: z
                .string()
                .regex(new RegExp("^[0-9]+$"))
                .describe(
                  "Unsigned integer as a decimal string — used where values may exceed 2^53 (u64/u128 amounts, 1e9-scaled prices).",
                ),
            }),
          )
          .describe(
            "Native-custody asset rows. mint_fee_scaled / burn_fee_scaled are u128 1e9-scaled (0 = no fee; 1_000_000 = 0.1%; 1_000_000_000 = 100%). min_burn_amount is the dust floor in the asset's smallest unit.",
          ),
        vaults: z
          .record(
            z.object({
              vault: z
                .string()
                .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
                .describe("Shared CustodyVault<CREDIT> for this credit."),
              assets: z
                .array(
                  z.object({
                    name: z.string(),
                    type: z
                      .string()
                      .regex(
                        new RegExp(
                          "^0x[0-9a-fA-F]{1,64}::[A-Za-z_][A-Za-z0-9_]*::[A-Za-z_][A-Za-z0-9_]*$",
                        ),
                      )
                      .describe("Fully-qualified Move type tag."),
                    decimal: z.number().int(),
                    mint_fee_scaled: z
                      .string()
                      .regex(new RegExp("^[0-9]+$"))
                      .describe(
                        "Unsigned integer as a decimal string — used where values may exceed 2^53 (u64/u128 amounts, 1e9-scaled prices).",
                      ),
                    burn_fee_scaled: z
                      .string()
                      .regex(new RegExp("^[0-9]+$"))
                      .describe(
                        "Unsigned integer as a decimal string — used where values may exceed 2^53 (u64/u128 amounts, 1e9-scaled prices).",
                      ),
                    min_burn_amount: z
                      .string()
                      .regex(new RegExp("^[0-9]+$"))
                      .describe(
                        "Unsigned integer as a decimal string — used where values may exceed 2^53 (u64/u128 amounts, 1e9-scaled prices).",
                      ),
                  }),
                )
                .describe(
                  "Native-custody asset rows for this credit's vault (same shape and units as objects.custody.assets).",
                ),
            }),
          )
          .describe(
            "Per-credit CustodyVault<CREDIT> map keyed by credit name; the USD entry mirrors the singular vault / assets. assets[].decimal is the BACKING asset's decimals — a deposit of any amount mints the 6-decimal floor and the remainder below that grain stays in the vault as surplus (native_custody v4).",
          ),
      }),
      bridge: z.object({
        state: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe("32-byte Sui object/package id."),
        emitter_cap: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe("32-byte Sui object/package id."),
        wormhole_state: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe("32-byte Sui object/package id."),
        limits: z
          .object({
            max_mint_per_tx: z
              .string()
              .regex(new RegExp("^[0-9]+$"))
              .describe(
                "Unsigned integer as a decimal string — used where values may exceed 2^53 (u64/u128 amounts, 1e9-scaled prices).",
              ),
            max_burn_per_tx: z
              .string()
              .regex(new RegExp("^[0-9]+$"))
              .describe(
                "Unsigned integer as a decimal string — used where values may exceed 2^53 (u64/u128 amounts, 1e9-scaled prices).",
              ),
            daily_mint: z
              .string()
              .regex(new RegExp("^[0-9]+$"))
              .describe(
                "Unsigned integer as a decimal string — used where values may exceed 2^53 (u64/u128 amounts, 1e9-scaled prices).",
              ),
            daily_burn: z
              .string()
              .regex(new RegExp("^[0-9]+$"))
              .describe(
                "Unsigned integer as a decimal string — used where values may exceed 2^53 (u64/u128 amounts, 1e9-scaled prices).",
              ),
            personal_burn: z.object({
              cap_amount: z
                .string()
                .regex(new RegExp("^[0-9]+$"))
                .describe(
                  "Unsigned integer as a decimal string — used where values may exceed 2^53 (u64/u128 amounts, 1e9-scaled prices).",
                ),
              window_ms: z
                .string()
                .regex(new RegExp("^[0-9]+$"))
                .describe(
                  "Unsigned integer as a decimal string — used where values may exceed 2^53 (u64/u128 amounts, 1e9-scaled prices).",
                ),
            }),
          })
          .describe(
            "Bridge limit values recorded at deploy; runtime reads live limits from chain (getBridgeLimits RPC) — no runtime consumer.",
          ),
      }),
      withdrawal_queue: z.object({
        queue: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe("32-byte Sui object/package id."),
        executors: z.array(
          z
            .string()
            .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
            .describe("32-byte Sui object/package id."),
        ),
        queues: z
          .record(
            z.object({
              queue: z
                .string()
                .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
                .describe("Shared Queue<CREDIT> for this credit."),
              executors: z
                .array(
                  z
                    .string()
                    .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
                    .describe("32-byte Sui object/package id."),
                )
                .describe(
                  "Executor allowlist of this queue (keepers that may run execute_native / execute_wormhole), read off the on-chain Queue.",
                ),
            }),
          )
          .describe(
            "Per-credit withdrawal Queue<CREDIT> map keyed by credit name, written from live chain state; the USD entry mirrors the singular queue / executors. This map is the authoritative executor allowlist — the singular executors field is a best-effort legacy mirror.",
          ),
      }),
      prediction: z.object({
        global_config: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe("32-byte Sui object/package id."),
        admin_cap: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe("Admin capability object id."),
        market_registries: z.record(
          z
            .string()
            .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
            .describe("32-byte Sui object/package id."),
        ),
        settlement_coin_types: z.record(
          z
            .string()
            .regex(
              new RegExp(
                "^0x[0-9a-fA-F]{1,64}::[A-Za-z_][A-Za-z0-9_]*::[A-Za-z_][A-Za-z0-9_]*$",
              ),
            )
            .describe("Fully-qualified Move type tag."),
        ),
        claimable_link_config: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe("32-byte Sui object/package id."),
        voucher_type_origins: z
          .array(
            z
              .string()
              .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
              .describe("32-byte Sui object/package id."),
          )
          .min(1)
          .describe(
            "Defining package ids of Predict Voucher event types, used by event indexers. These are immutable type origins, not necessarily the first package original_id or the latest published_at. Required on both networks now that Voucher is deployed on both; the list must be non-empty. Publication checkpoints belong in the deployment ledger, not this runtime field.",
          ),
        parlay_type_origins: z
          .array(
            z
              .string()
              .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
              .describe("32-byte Sui object/package id."),
          )
          .min(1)
          .describe(
            "Immutable defining package IDs for Parlay, SystemBet, and VoucherParlayPositionSettled events. Publication checkpoints belong in the deployment ledger.",
          ),
        gift_admin_cap: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe("32-byte Sui object/package id."),
      }),
      usd: z.object({
        metadata_cap: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe("32-byte Sui object/package id."),
      }),
      faucet: z
        .object({
          faucet: z
            .string()
            .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
            .describe("32-byte Sui object/package id."),
          whitelist: z.array(
            z
              .string()
              .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
              .describe("32-byte Sui object/package id."),
          ),
        })
        .optional(),
      mock_usdsui: z
        .object({
          currency_type: z
            .string()
            .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
            .describe("32-byte Sui object/package id."),
          metadata_cap: z
            .string()
            .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
            .describe("32-byte Sui object/package id."),
          treasury_cap: z
            .string()
            .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
            .describe("32-byte Sui object/package id."),
        })
        .optional(),
    }),
    oracle_rules: z.object({
      waterx: z.object({
        package: z
          .string()
          .describe(
            "Key into packages: waterx_rule for enclave V1 or waterx_rule_v2 for the raw-key V2 ABI. The package version number is not this discriminator.",
          ),
        rule_config_object: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe(
            "Trusted shared Config object for the selected WaterX package, not the package ID. V2 leaf.config_id must match this value; never discover it from a signed response.",
          ),
        enclave: z
          .object({
            object: z
              .string()
              .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
              .describe("32-byte Sui object/package id."),
            cap: z
              .string()
              .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
              .describe("32-byte Sui object/package id."),
            config: z
              .string()
              .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
              .describe("32-byte Sui object/package id."),
            pubkey: z
              .string()
              .regex(new RegExp("^[0-9a-fA-F]{64}$"))
              .describe(
                "Registered enclave ed25519 pubkey (hex, no 0x). The SOLE config home; k8s-infra pins an independent env copy by design (boot-without-enclave).",
              ),
          })
          .describe(
            "Required for legacy waterx_rule only. waterx_rule_v2 authenticates against the keys on its shared Config, not enclave objects.",
          )
          .optional(),
        feeds: z
          .record(z.object({}))
          .describe(
            "Per-symbol quote-center feed list — the waterx_rule build knob. A symbol builds a `waterx_rule` leg (and a quote-center fetch) iff it is listed here, exactly as `oracle_rules.pyth_lazer.lazer_feed_ids` gates the Lazer leg. Required on every network: an empty map (`{}`) keeps the rule published but fed nowhere; omitting the key fails validation. Keys ⊆ `symbols`; entries carry no fields yet.",
          ),
      }),
      pyth_lazer: z
        .object({
          package: z.string(),
          lazer_state_object: z
            .string()
            .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
            .describe("32-byte Sui object/package id."),
          lazer_config_object: z
            .string()
            .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
            .describe("32-byte Sui object/package id."),
          lazer_feed_ids: z
            .record(z.number().int())
            .describe(
              "Per-symbol Pyth Lazer numeric feed id, as used by the keeper's Lazer WS subscription.",
            ),
        })
        .optional(),
      constant: z.object({
        package: z.string(),
        rule_config_object: z
          .string()
          .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
          .describe("32-byte Sui object/package id."),
        constant_prices: z
          .record(
            z.object({
              price: z
                .string()
                .regex(new RegExp("^[0-9]+$"))
                .describe(
                  "Unsigned integer as a decimal string — used where values may exceed 2^53 (u64/u128 amounts, 1e9-scaled prices).",
                ),
            }),
          )
          .describe(
            'Per-symbol constant price, 1e9-scaled decimal string (e.g. "1000000000" = 1.0).',
          ),
      }),
      supra: z
        .object({
          package: z.string(),
          rule_config_object: z
            .string()
            .regex(new RegExp("^0x[0-9a-fA-F]{64}$"))
            .describe("32-byte Sui object/package id."),
          pair_ids: z.record(z.number().int()),
        })
        .describe(
          "Dormant rule: kept as deployment ledger — no runtime consumer. Activating Supra needs schema additions first (enabled/oracle_holder have no v2 home).",
        )
        .optional(),
    }),
    evm: z
      .object({
        bridge: z.object({
          chains: z.record(
            z.object({
              chain_id: z.number().int(),
              wormhole_chain_id: z.number().int(),
              wormhole_core: z
                .string()
                .regex(new RegExp("^0x[0-9a-fA-F]{1,64}$"))
                .describe(
                  "Wormhole core contract address on this EVM chain (20-byte, 0x + 40 hex).",
                ),
              wormhole_executor: z
                .string()
                .regex(new RegExp("^0x[0-9a-fA-F]{1,64}$"))
                .describe(
                  "0x-prefixed hex id/address (Sui short-form or EVM).",
                ),
              block_explorer: z.string(),
              deposit_vault: z
                .string()
                .regex(new RegExp("^0x[0-9a-fA-F]{1,64}$"))
                .describe(
                  "Deposit vault contract address on this EVM chain (20-byte, 0x + 40 hex).",
                ),
              tokens: z.record(
                z
                  .string()
                  .regex(new RegExp("^0x[0-9a-fA-F]{1,64}$"))
                  .describe(
                    "0x-prefixed hex id/address (Sui short-form or EVM).",
                  ),
              ),
            }),
          ),
        }),
      })
      .describe(
        "EVM-side bridge deployment ledger (chains, core/vault addresses, tokens); source of truth for trusted emitters at DEPLOY time — no runtime consumer.",
      ),
  })
  .describe(
    "One WaterX network deployment in the consolidated shape: one symbol universe, uniform package identity, domain-grouped shared objects, and a named per-rule oracle registry. See docs/FIELDS.md.",
  );
