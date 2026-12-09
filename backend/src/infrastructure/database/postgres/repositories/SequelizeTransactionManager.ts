import type { Transaction } from 'sequelize';
import type {
  ITransactionManager,
  TransactionContext,
} from '../../../../domain/repositories/ITransactionManager.js';
import { sequelize } from '../sequelize.js';

export function unwrapSequelizeTransaction(tx?: TransactionContext): Transaction | undefined {
  return tx as unknown as Transaction | undefined;
}

export class SequelizeTransactionManager implements ITransactionManager {
  public async runInTransaction<T>(work: (tx: TransactionContext) => Promise<T>): Promise<T> {
    return sequelize.transaction(async (transaction) => {
      return work(transaction as unknown as TransactionContext);
    });
  }
}
