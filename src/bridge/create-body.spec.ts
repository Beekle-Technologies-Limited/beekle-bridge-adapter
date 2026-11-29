import { toBridgeCreateBody } from './create-body.js';

// Randomly generated public keys used only as well-formed fixtures. They hold no funds.
const STELLAR_ACCOUNT = 'GBYF722ZK5CWLW2OZDUHOHMHCZS67EN2LLF4QFLJOXT2JYPL7SCNA6E2';
const STELLAR_MUXED = 'MBYF722ZK5CWLW2OZDUHOHMHCZS67EN2LLF4QFLJOXT2JYPL7SCNAAAAAAAAOW6NCXGFS';

describe('Bridge create body', () => {
  it('maps a fixed-amount ACH push onramp onto the documented request fields', () => {
    expect(
      toBridgeCreateBody({
        outboundIdempotencyKey: 'ignored-here',
        amount: '75.0',
        onBehalfOf: 'cust_alice',
        developerFee: null,
        clientReferenceId: 'client_transfer_id_123',
        source: { paymentRail: 'ach_push', currency: 'usd' },
        destination: {
          paymentRail: 'ethereum',
          currency: 'usdc',
          toAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
        },
      }),
    ).toEqual({
      amount: '75.0',
      on_behalf_of: 'cust_alice',
      client_reference_id: 'client_transfer_id_123',
      source: { payment_rail: 'ach_push', currency: 'usd' },
      destination: {
        payment_rail: 'ethereum',
        currency: 'usdc',
        to_address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
      },
    });
  });

  it('builds a USD to Stellar USDC body with destination.blockchain_memo', () => {
    const body = toBridgeCreateBody({
      outboundIdempotencyKey: 'k',
      amount: '10.00',
      onBehalfOf: 'cust_alice',
      developerFee: null,
      clientReferenceId: null,
      source: { paymentRail: 'wire', currency: 'usd' },
      destination: { paymentRail: 'stellar', currency: 'usdc', toAddress: STELLAR_ACCOUNT, blockchainMemo: '4891237045' },
    });
    expect(body).toEqual({
      amount: '10.00',
      on_behalf_of: 'cust_alice',
      source: { payment_rail: 'wire', currency: 'usd' },
      destination: {
        payment_rail: 'stellar',
        currency: 'usdc',
        to_address: STELLAR_ACCOUNT,
        blockchain_memo: '4891237045',
      },
    });
  });

  it('accepts a muxed Stellar destination and omits an absent memo', () => {
    const body = toBridgeCreateBody({
      outboundIdempotencyKey: 'k',
      amount: '10.00',
      onBehalfOf: 'cust_alice',
      developerFee: null,
      clientReferenceId: null,
      source: { paymentRail: 'ach_push', currency: 'usd' },
      destination: { paymentRail: 'stellar', currency: 'usdc', toAddress: STELLAR_MUXED },
    });
    expect(body.destination).toEqual({ payment_rail: 'stellar', currency: 'usdc', to_address: STELLAR_MUXED });
  });

  it('sends return_instructions with a memo for a Stellar source', () => {
    const body = toBridgeCreateBody({
      outboundIdempotencyKey: 'k',
      amount: '25.00',
      onBehalfOf: 'cust_alice',
      developerFee: null,
      clientReferenceId: null,
      source: { paymentRail: 'stellar', currency: 'usdc', fromAddress: STELLAR_ACCOUNT },
      destination: { paymentRail: 'ach', currency: 'usd', externalAccountId: 'ext_account_1' },
      returnInstructions: { address: STELLAR_ACCOUNT, memo: 'refund-1001' },
    });
    expect(body.return_instructions).toEqual({ address: STELLAR_ACCOUNT, memo: 'refund-1001' });
    expect(body.source).toEqual({ payment_rail: 'stellar', currency: 'usdc', from_address: STELLAR_ACCOUNT });
  });

  it('refuses a Stellar source without a return memo', () => {
    const base = {
      outboundIdempotencyKey: 'k',
      amount: '25.00',
      onBehalfOf: 'cust_alice',
      developerFee: null,
      clientReferenceId: null,
      source: { paymentRail: 'stellar', currency: 'usdc', fromAddress: STELLAR_ACCOUNT },
      destination: { paymentRail: 'wire', currency: 'usd', externalAccountId: 'ext_account_1' },
    };
    expect(() => toBridgeCreateBody(base)).toThrow('stellar_return_memo_required');
    expect(() => toBridgeCreateBody({ ...base, returnInstructions: { address: STELLAR_ACCOUNT } })).toThrow(
      'stellar_return_memo_required',
    );
  });

  it('rejects malformed Stellar addresses and memos, and memo fields on other rails', () => {
    const stellarDestination = {
      outboundIdempotencyKey: 'k',
      amount: '10.00',
      onBehalfOf: 'cust_alice',
      developerFee: null,
      clientReferenceId: null,
      source: { paymentRail: 'ach_push', currency: 'usd' },
    };
    expect(() =>
      toBridgeCreateBody({
        ...stellarDestination,
        destination: { paymentRail: 'stellar', currency: 'usdc', toAddress: 'GABCDEFGHIJKLMNOPQRSTUVWXYZ234567' },
      }),
    ).toThrow('invalid_stellar_address');
    const corrupted = STELLAR_ACCOUNT.slice(0, 55) + (STELLAR_ACCOUNT.endsWith('A') ? 'B' : 'A');
    expect(() =>
      toBridgeCreateBody({ ...stellarDestination, destination: { paymentRail: 'stellar', currency: 'usdc', toAddress: corrupted } }),
    ).toThrow('invalid_stellar_address');
    expect(() =>
      toBridgeCreateBody({
        ...stellarDestination,
        destination: { paymentRail: 'stellar', currency: 'usdc', toAddress: STELLAR_ACCOUNT, blockchainMemo: 'this memo is far too long for stellar' },
      }),
    ).toThrow('invalid_stellar_memo');
    expect(() =>
      toBridgeCreateBody({
        ...stellarDestination,
        destination: {
          paymentRail: 'ethereum',
          currency: 'usdc',
          toAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
          blockchainMemo: '123',
        },
      }),
    ).toThrow('blockchain_memo_not_applicable');
    expect(() =>
      toBridgeCreateBody({
        ...stellarDestination,
        destination: { paymentRail: 'stellar', currency: 'usdc', toAddress: STELLAR_ACCOUNT },
        returnInstructions: { address: STELLAR_ACCOUNT, memo: '1' },
      }),
    ).toThrow('return_instructions_not_applicable');
  });

  it('sends a SEPA reference under the documented field name', () => {
    const body = toBridgeCreateBody({
      outboundIdempotencyKey: 'k',
      amount: '25.00',
      onBehalfOf: 'cust_alice',
      developerFee: '0.10',
      clientReferenceId: null,
      source: { paymentRail: 'ethereum', currency: 'usdc', fromAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F' },
      destination: {
        paymentRail: 'sepa',
        currency: 'eur',
        externalAccountId: 'ext_account_1',
        reference: 'Invoice 1001',
      },
    });
    expect(body.developer_fee).toBe('0.10');
    expect((body.destination as { sepa_reference: string }).sepa_reference).toBe('Invoice 1001');
  });
});
