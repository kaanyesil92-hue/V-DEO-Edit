// Rspack/Webpack'in require.context API'si (projeler/ klasörünü taramak için).
declare const require: {
  context(
    klasor: string,
    altKlasorler?: boolean,
    desen?: RegExp,
  ): { keys(): string[]; (id: string): unknown };
};
