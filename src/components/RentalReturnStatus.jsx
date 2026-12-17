import { format, parseISO } from 'date-fns';
import { isPendingReturn, returnDueLabel } from '../lib/rentalDates';

export default function RentalReturnStatus({ rental, today }) {
  if (!rental.devolucao_prevista) return null;

  if (rental.devolvido_em) {
    return (
      <p className="text-xs font-medium text-emerald-700">
        Devolvido em {format(parseISO(rental.devolvido_em), 'dd/MM/yyyy')}
      </p>
    );
  }

  const label = isPendingReturn(rental) ? returnDueLabel(rental.devolucao_prevista, today) : '';

  return (
    <div className="space-y-1 text-xs">
      <p className="text-slate-600">
        Devolução até {format(parseISO(rental.devolucao_prevista), 'dd/MM/yyyy')}
      </p>
      {label && (
        <p className="flex items-center gap-2 font-bold text-violet-800">
          <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-violet-600 motion-safe:animate-pulse" />
          {label}
        </p>
      )}
      {!rental.entregue_em && <p className="font-medium text-slate-500">Aguardando entrega</p>}
    </div>
  );
}
