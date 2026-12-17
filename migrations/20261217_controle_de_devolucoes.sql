begin;

alter table public.locacoes
  add column devolucao_prevista date,
  add column entregue_em date,
  add column devolvido_em date,
  add constraint locacoes_prazo_devolucao_valido
    check (devolucao_prevista is null or devolucao_prevista >= data_locacao),
  add constraint locacoes_entrega_com_prazo
    check (entregue_em is null or devolucao_prevista is not null),
  add constraint locacoes_devolucao_apos_entrega
    check (devolvido_em is null or (entregue_em is not null and devolvido_em >= entregue_em));

commit;
