import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from './supabase';

const pageSize = 500;

export default function useRentals(channelName) {
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const requestId = useRef(0);

  const refresh = useCallback(async () => {
    const currentRequest = ++requestId.current;
    const records = [];
    let page;

    do {
      const { data, error } = await supabase.from('locacoes')
        .select('*')
        .order('data_locacao')
        .order('id')
        .range(records.length, records.length + pageSize - 1);

      if (currentRequest !== requestId.current) return;
      if (error) {
        setLoadError(true);
        setLoading(false);
        return;
      }

      page = data;
      records.push(...page);
    } while (page.length === pageSize);

    setRentals(records);
    setLoadError(false);
    setLoading(false);
  }, []);

  useEffect(() => {
    const channel = supabase.channel(channelName)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'locacoes' }, refresh)
      .subscribe();

    refresh();
    return () => {
      requestId.current += 1;
      supabase.removeChannel(channel);
    };
  }, [channelName, refresh]);

  const updateRental = (updated) => {
    setRentals((current) => current.map((rental) => rental.id === updated.id ? updated : rental));
    refresh();
  };

  const removeRental = (id) => {
    setRentals((current) => current.filter((rental) => rental.id !== id));
    refresh();
  };

  return { rentals, loading, loadError, refresh, updateRental, removeRental };
}
