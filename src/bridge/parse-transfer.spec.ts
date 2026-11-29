import { parseProviderTransfer } from './parse-transfer.js';

describe('Bridge transfer parsing', () => {
  it('reads the Stellar deposit memo, memoless address, destination memo and return instructions', () => {
    const transfer = parseProviderTransfer({
      id: 'transfer_123',
      state: 'awaiting_funds',
      amount: '10.0',
      on_behalf_of: 'cust_alice',
      source: { payment_rail: 'stellar', currency: 'usdc', from_address: 'GSENDER' },
      destination: { payment_rail: 'ach', currency: 'usd', external_account_id: 'ext_1' },
      source_deposit_instructions: {
        payment_rail: 'stellar',
        amount: '10.0',
        currency: 'usdc',
        from_address: 'GSENDER',
        to_address: 'GDUY7JSBRIDGESTELLARDEPOSITADDRESS',
        blockchain_memo: '123456',
        memoless_to_address: 'MDUY7JSBRIDGEMUXEDADDRESS',
      },
      return_instructions: { address: 'GRETURN', memo: 'refund-1' },
    });
    expect(transfer.depositInstructions?.blockchain_memo).toBe('123456');
    expect(transfer.depositInstructions?.memoless_to_address).toBe('MDUY7JSBRIDGEMUXEDADDRESS');
    expect(transfer.returnInstructions).toEqual({ address: 'GRETURN', memo: 'refund-1' });
    expect(transfer.destination.blockchainMemo).toBeNull();
  });

  it('reads destination.blockchain_memo on a Stellar destination', () => {
    const transfer = parseProviderTransfer({
      id: 'transfer_456',
      state: 'awaiting_funds',
      amount: '10.0',
      on_behalf_of: 'cust_alice',
      source: { payment_rail: 'wire', currency: 'usd' },
      destination: { payment_rail: 'stellar', currency: 'usdc', to_address: 'GDEST', blockchain_memo: '4891237045' },
    });
    expect(transfer.destination.blockchainMemo).toBe('4891237045');
    expect(transfer.returnInstructions).toBeNull();
  });
});
