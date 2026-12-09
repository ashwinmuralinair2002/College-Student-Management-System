export interface TransactionContext {
  readonly __brand: unique symbol;
}

export interface ITransactionManager {
  runInTransaction<T>(work: (tx: TransactionContext) => Promise<T>): Promise<T>;
}
