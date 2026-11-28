// Deterministic Anvil development accounts.
// These private keys are PUBLIC, well-known test keys printed by Anvil.
// They must never be used on a public network or funded with real assets.

export const ANVIL_ACCOUNTS = {
  alice: {
    key: "alice",
    label: "Alice",
    address: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    privateKey: "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80",
    tokens: "100",
  },
  bob: {
    key: "bob",
    label: "Bob",
    address: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    privateKey: "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d",
    tokens: "60",
  },
  charlie: {
    key: "charlie",
    label: "Charlie",
    address: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
    privateKey: "0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a",
    tokens: "40",
  },
  dave: {
    key: "dave",
    label: "Dave",
    address: "0x90F79bf6EB2c4f870365E785982E1f101E93b906",
    privateKey: "0x7c852118294e51e653712a81e05800f419141751be58f605c371e15141b007a6",
    tokens: "0",
  },
  deployer: {
    key: "deployer",
    label: "Local Deployer",
    address: "0xa0Ee7A142d267C1f36714E4a8F75612F20a79720",
    privateKey: "0x2a871d0798f97d79848a013d4936a73bf4cc922c825d33c1cf7073dff6d409c6",
    tokens: "0",
  },
};

export const MEMBER_ACCOUNTS = [
  ANVIL_ACCOUNTS.alice,
  ANVIL_ACCOUNTS.bob,
  ANVIL_ACCOUNTS.charlie,
  ANVIL_ACCOUNTS.dave,
];
