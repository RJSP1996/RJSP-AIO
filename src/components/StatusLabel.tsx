import {
  AlertTriangle,
  ArrowUpCircle,
  Ban,
  CheckCircle2,
  Circle,
  HelpCircle,
  Wrench,
} from 'lucide-react';
import type { RuntimeStatus } from '../shared/types';

interface StatusLabelProps {
  status: RuntimeStatus;
}

const STATUS_STYLE: Record<
  RuntimeStatus,
  { icon: typeof CheckCircle2; color: string; text: string }
> = {
  Installed: { icon: CheckCircle2, color: 'text-emerald-400', text: 'Installed' },
  'Not Installed': { icon: Circle, color: 'text-[#8b95a5]', text: 'Not Installed' },
  Outdated: { icon: ArrowUpCircle, color: 'text-amber-400', text: 'Outdated' },
  'Update Available': { icon: ArrowUpCircle, color: 'text-amber-400', text: 'Update Available' },
  'Repair Recommended': { icon: Wrench, color: 'text-amber-400', text: 'Repair Recommended' },
  'Not Compatible': { icon: Ban, color: 'text-[#707a88]', text: 'Not Compatible' },
  'Installation Required': { icon: AlertTriangle, color: 'text-rose-400', text: 'Installation Required' },
  'Not Scanned': { icon: HelpCircle, color: 'text-[#707a88]', text: 'Pending Scan' },
};

export function StatusLabel({ status }: StatusLabelProps) {
  const cfg = STATUS_STYLE[status] ?? STATUS_STYLE['Not Scanned'];
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${cfg.color}`}>
      <Icon size={13} strokeWidth={2} className="shrink-0" aria-hidden="true" />
      <span>{cfg.text}</span>
    </span>
  );
}
