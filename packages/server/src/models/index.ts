import { User } from './User';
import { Transaction } from './Transaction';

User.hasMany(Transaction, { foreignKey: 'user_id' });
Transaction.belongsTo(User, { foreignKey: 'user_id' });

export { User, Transaction };
