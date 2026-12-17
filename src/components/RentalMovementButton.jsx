import { useId, useRef, useState } from 'react';
import { storeDate } from '../lib/rentalDates';
import { supabase } from '../lib/supabase';

export default function RentalMovementButton({ rental, today, onSaved }) {
  const dialog = useRef(null);
  const submitting = useRef(false);
  const titleId = useId();
  const [date, setDate] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!rental.devolucao_prevista || rental.devolvido_em) return null;

  const isReturn = Boolean(rental.entregue_em);
  const actionLabel = isReturn ? 'Registrar devolução' : 'Confirmar entrega';

  const open = () => {
    setDate(storeDate());
    setError('');
    dialog.current.showModal();
  };

  const save = async (event) => {
    event.preventDefault();
    if (submitting.current) return;
    if (!date || date > storeDate() || (isReturn && date < rental.entregue_em)) {
      setError(isReturn ? 'Informe uma data entre a entrega e hoje.' : 'Informe uma data de entrega até hoje.');
      return;
    }

    submitting.current = true;
    setSaving(true);
    setError('');

    try {
      const field = isReturn ? 'devolvido_em' : 'entregue_em';
      const update = supabase.from('locacoes')
        .update({ [field]: date })
        .eq('id', rental.id)
        .is('devolvido_em', null)
        .not('devolucao_prevista', 'is', null);

      const { data, error: updateError } = await (isReturn
        ? update.eq('entregue_em', rental.entregue_em)
        : update.is('entregue_em', null)
      ).select().maybeSingle();

      if (updateError) throw updateError;
      if (!data) {
        setError('A locação já foi alterada. Atualize a página para conferir o registro.');
        return;
      }

      dialog.current?.close();
      onSaved(data);
    } catch {
      setError('Não foi possível salvar. Confira a conexão e tente novamente.');
    } finally {
      submitting.current = false;
      setSaving(false);
    }
  };

  const buttonClass = isReturn
    ? 'bg-violet-50 text-violet-800 hover:bg-violet-100'
    : 'bg-amber-50 text-red-800 hover:bg-amber-100';

  return (
    <>
      <button type="button" onClick={open} className={`rounded-xl px-3 py-2 text-xs font-bold ${buttonClass}`}>
        {actionLabel}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-white p-6 text-slate-800 shadow-xl backdrop:bg-slate-900/40"
        onCancel={(event) => { if (submitting.current) event.preventDefault(); }}
      >
        <form className="space-y-4" onSubmit={save}>
          <div>
            <h3 id={titleId} className="text-lg font-bold">{actionLabel}</h3>
            <p className="text-sm text-slate-600">{rental.nome}</p>
          </div>
          <label className="block space-y-1 text-sm font-semibold">
            <span>{isReturn ? 'Data da devolução' : 'Data da entrega'}</span>
            <input
              type="date"
              required
              min={isReturn ? rental.entregue_em : undefined}
              max={today}
              value={date}
              onChange={(event) => setDate(event.target.value)}
              disabled={saving}
              className="input-field"
            />
          </label>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => dialog.current.close()} disabled={saving} className="px-3 text-sm font-semibold text-slate-600">
              Cancelar
            </button>
            <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
              {saving ? 'Salvando…' : 'Confirmar'}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
