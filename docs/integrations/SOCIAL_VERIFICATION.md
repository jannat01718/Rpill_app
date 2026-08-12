# Social verification provider

`RPILL_SOCIAL_VERIFICATION_MODULE` must export `createSocialVerificationProvider()`.

The provider receives:

- provider (`x` or `telegram`)
- task ID
- authenticated wallet address
- optional provider-specific evidence

It returns a verification decision and a provider subject. Rpill hashes the provider subject before database persistence, prevents the same social identity from being credited to multiple wallets, and uses a unique reward-ledger key so the same task cannot be credited twice.

Credentials alone are not treated as proof. Rpill does not invent X or Telegram OAuth/account-linking semantics.
