import { useEffect, useState } from 'react';

const storeDateFormat = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function storeDate(now = new Date()) {
  return storeDateFormat.format(now).split('/').reverse().join('-');
}

export function useStoreDate() {
  const [today, setToday] = useState(storeDate);

  useEffect(() => {
    const refresh = () => setToday(storeDate());
    const timer = window.setInterval(refresh, 1000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  return today;
}

export function isPendingReturn(rental, today) {
  return Boolean(
    rental.devolucao_prevista && !rental.devolvido_em &&
    (rental.entregue_em || rental.devolucao_prevista <= today)
  );
}

export function isFinishedRental(rental, today) {
  // Older rentals without a return deadline keep their original classification.
  return Boolean(rental.devolvido_em || (!rental.devolucao_prevista && rental.data_locacao < today));
}

export function compareReturnDates(first, second) {
  return first.devolucao_prevista.localeCompare(second.devolucao_prevista);
}

export function returnDueLabel(rental, today) {
  if (rental.devolucao_prevista < today) {
    return rental.entregue_em ? 'Em atraso' : 'Prazo vencido';
  }
  if (rental.devolucao_prevista === today) return 'Vence hoje';
  return '';
}
