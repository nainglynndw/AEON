import { TransactionCategory } from '../../domain/entities/Transaction';
import type { Icon } from '../../../../core/components/Icon';

type IconName = React.ComponentProps<typeof Icon>['name'];

export interface CategoryMeta {
  label: string;
  icon: IconName;
  color: string;
}

export const CATEGORY_MAP: Record<TransactionCategory, CategoryMeta> = {
  salary: { label: 'Salary', icon: 'bell', color: '#10B981' },
  invoice: { label: 'Invoice', icon: 'chart', color: '#3B82F6' },
  refund: { label: 'Refund', icon: 'arrow-down-left', color: '#F59E0B' },
  bonus: { label: 'Bonus', icon: 'bell', color: '#10B981' },
  food: { label: 'Food/Dining', icon: 'arrow-up-right', color: '#EC4899' },
  shopping: { label: 'Shopping', icon: 'arrow-up-right', color: '#8B5CF6' },
  bills: { label: 'Bills/Utilities', icon: 'lock', color: '#EF4444' },
  transfer: { label: 'Transfer', icon: 'send', color: '#6B7280' },
};

export const FALLBACK_META: CategoryMeta = {
  label: 'Transfer',
  icon: 'send',
  color: '#6B7280',
};
