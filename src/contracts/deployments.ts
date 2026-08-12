export const sepoliaDeployment = Object.freeze({
  chainId: 11155111,
  network: "Sepolia",
  factory: "0x8eF25774F5f4df852f1fcAaf1949814F1623aCAa",
  priceOracle: "0x97ecd019BD767AeBe01FefFc886cf9EaF8f6065b",
  dexMigrator: "0xe12a704249B7aE928daaA5906785560101D0EFf1",
  positionLocker: "0x5c49a8fda61daf2439744b0f28116b6a9d7e414e",
  positionManager: "0x1238536071E1c677A632429e3655c799b22cDA52",
  weth: "0xfff9976782d46cc05630d1f6ebab18b2324d6b14",
} as const);

export type RpillSepoliaDeployment = typeof sepoliaDeployment;
