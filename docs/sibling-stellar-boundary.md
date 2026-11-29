# Direct Stellar boundary

This package does not call, import, or settle the direct Stellar gateway. The fields below are the boundary the separate integration is expected to own. They are not a claim that the two services are wired together, and they are not Bridge transfer fields.

Intent fields:

| Field | Meaning |
| --- | --- |
| `id` | Intent id owned by the Stellar gateway |
| `amount` | Decimal string |
| `assetCode` | Stellar asset code |
| `assetIssuer` | Stellar asset issuer |
| `network` | Stellar network name |
| `destination` | Destination account |
| `memo` | Optional memo |
| `reference` | Optional client reference |
| `expiresAt` | Expiry timestamp |

Normalized events the sibling may emit, named here only so the boundary is visible:

- `intent.created`
- `intent.updated`
- `intent.expired`
- `intent.completed`
- `intent.failed`

No code in this repository produces those events or accepts those intents. Bridge's public route explorer lists Stellar USDC and Stellar EURC. This adapter orchestrates only the Bridge transfer for USD by ACH or wire to USDC on Stellar, and USDC on Stellar to USD by ACH or wire. Every other `stellar` tuple is rejected with `stellar_route_not_orchestrated`.

On those routes, the Stellar leg is still observed by the Stellar service, not by this adapter. For an on-ramp, the destination account (and any `blockchain_memo`) is what the Stellar service watches. For an off-ramp, the Stellar service pays Bridge's `to_address` with the `blockchain_memo` from the deposit instructions, or pays the `memoless_to_address`.
