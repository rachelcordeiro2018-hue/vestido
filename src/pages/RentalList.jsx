import { useState, useMemo } from 'react';
import { 
  Search, 
  Trash2, 
  Edit3, 
  PlusCircle, 
  RefreshCcw,
  Phone,
  Calendar,
  DollarSign,
  AlertCircle,
  Eye,
  X,
  FileText
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { format, parseISO, isWithinInterval, addDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { motion, AnimatePresence } from 'framer-motion';
import { formatCurrency, cn } from '../lib/utils';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { compareReturnDates, isFinishedRental, isPendingReturn, useStoreDate } from '../lib/rentalDates';
import RentalMovementButton from '../components/RentalMovementButton';
import RentalReturnStatus from '../components/RentalReturnStatus';
import useRentals from '../lib/useRentals';

const tabLabels = {
  ativas: 'Em aberto',
  devolucoes: 'Devoluções pendentes',
  finalizadas: 'Finalizadas',
};

const emptyMessages = {
  ativas: 'Nenhuma locação em aberto',
  devolucoes: 'Nenhuma devolução pendente',
  finalizadas: 'Nenhuma locação finalizada',
};

const RentalList = () => {
  const { rentals: locacoes, loading, loadError, refresh, updateRental, removeRental } = useRentals('locacoes-list-changes');
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedRentalId, setSelectedRentalId] = useState(null);
  const navigate = useNavigate();
  const today = useStoreDate();
  const filter = searchParams.get('filtro');
  const activeTab = Object.hasOwn(tabLabels, filter) ? filter : 'ativas';
  const selectedRental = locacoes.find((rental) => rental.id === selectedRentalId);

  const rentalsByTab = useMemo(() => {
    const filtered = locacoes.filter(loc => 
      loc.nome.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loc.celular.includes(searchQuery)
    );

    return {
      ativas: filtered.filter(loc => !isFinishedRental(loc, today))
        .sort((a, b) => a.data_locacao.localeCompare(b.data_locacao)),
      devolucoes: filtered.filter(loc => isPendingReturn(loc, today)).sort(compareReturnDates),
      finalizadas: filtered.filter(loc => isFinishedRental(loc, today))
        .sort((a, b) => (b.devolvido_em ?? b.data_locacao).localeCompare(a.devolvido_em ?? a.data_locacao)),
    };
  }, [locacoes, searchQuery, today]);

  const currentLocacoes = rentalsByTab[activeTab];

  const handleDelete = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir esta locação?')) return;
    
    setDeletingId(id);
    const { error } = await supabase
      .from('locacoes')
      .delete()
      .eq('id', id);

    if (!error) {
      removeRental(id);
    }
    setDeletingId(null);
  };

  const isCritical = (rental) => {
    if (activeTab !== 'ativas' || rental.entregue_em || isPendingReturn(rental, today)) return false;
    const start = parseISO(today);
    return isWithinInterval(parseISO(rental.data_locacao), { start, end: addDays(start, 3) });
  };

  if (loading && locacoes.length === 0) {
    return (
      <div className="flex items-center justify-center p-20">
        <RefreshCcw className="w-8 h-8 text-red-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Gerenciar <span className="text-red-700 underline decoration-amber-200 underline-offset-8">Locações</span></h2>
          <p className="text-slate-500 mt-2 font-light">Controle e organize todos os seus aluguéis de vestidos.</p>
        </div>

        <Link to="/nova-locacao" className="btn-primary">
          <PlusCircle className="w-5 h-5" />
          Nova Locação
        </Link>
      </div>

      {loadError && (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          Não foi possível atualizar as locações.{' '}
          <button type="button" className="font-bold underline" onClick={refresh}>Tentar novamente</button>
        </p>
      )}

      <div className="bg-white p-4 md:p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40">
        <div className="flex flex-col md:flex-row gap-6 mb-8">
          <div className="relative flex-1 flex items-center">
            <div className="absolute left-4 pointer-events-none">
              <Search className="w-5 h-5 text-slate-400" />
            </div>
            <input
              type="text"
              placeholder="Buscar por cliente ou telefone..."
              className="input-field !pl-12"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="flex flex-wrap bg-slate-50 p-1 rounded-2xl border border-slate-100">
            {Object.entries(tabLabels).map(([tab, label]) => (
              <button
                key={tab}
                type="button"
                aria-pressed={activeTab === tab}
                onClick={() => setSearchParams(tab === 'ativas' ? {} : { filtro: tab })}
                className={cn(
                  'px-3 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2',
                  activeTab === tab ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900',
                  activeTab === tab && tab === 'devolucoes' && 'text-violet-800'
                )}
              >
                {label}
                <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-[10px]">{rentalsByTab[tab].length}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-50">
                <th className="pb-4 pt-2 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Cliente</th>
                <th className="pb-4 pt-2 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Data</th>
                <th className="pb-4 pt-2 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Valor</th>
                <th className="pb-4 pt-2 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Observações</th>
                <th className="pb-4 pt-2 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {currentLocacoes.map((loc, idx) => (
                <motion.tr 
                  key={loc.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="group hover:bg-slate-50 border-b border-slate-50 last:border-0 cursor-pointer"
                  onClick={() => setSelectedRentalId(loc.id)}
                >
                  <td className="py-5 px-4">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <img 
                          src={loc.foto_url || 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=100&h=100&fit=crop'} 
                          className="w-12 h-12 rounded-2xl object-cover border-2 border-white shadow-md ring-1 ring-slate-100"
                          alt={loc.nome}
                        />
                        {isCritical(loc) && (
                          <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 rounded-full ring-2 ring-white animate-pulse" />
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">{loc.nome}</p>
                        <div className="flex items-center gap-1.5 text-xs text-slate-400">
                          <Phone className="w-3 h-3" />
                          {loc.celular}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-5 px-4">
                    <div className="flex flex-col">
                      <p className={cn(
                        "font-medium", 
                        isCritical(loc) ? "text-red-500" : "text-slate-700"
                      )}>
                        {format(parseISO(loc.data_locacao), "dd 'de' MMMM", { locale: ptBR })}
                      </p>
                      <p className={cn(
                        "text-xs font-medium lowercase", 
                        isCritical(loc) ? "text-red-400" : "text-slate-400"
                      )}>
                        {format(parseISO(loc.data_locacao), "EEEE", { locale: ptBR })}
                      </p>
                      <RentalReturnStatus rental={loc} today={today} />
                    </div>
                  </td>
                  <td className="py-5 px-4">
                    <p className="font-bold text-red-700">{formatCurrency(loc.valor)}</p>
                  </td>
                  <td className="py-5 px-4 max-w-xs">
                    <p className="text-sm text-slate-500 truncate">{loc.observacoes || '-'}</p>
                  </td>
                  <td className="py-5 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedRentalId(loc.id);
                        }}
                        className="p-2.5 rounded-xl text-slate-400 hover:text-red-700 hover:bg-amber-50 transition-all"
                        title="Ver Detalhes"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/editar-locacao/${loc.id}`);
                        }}
                        className="p-2.5 rounded-xl text-slate-400 hover:text-red-700 hover:bg-amber-50 transition-all"
                      >
                        <Edit3 className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(loc.id);
                        }}
                        disabled={deletingId === loc.id}
                        className="p-2.5 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all"
                      >
                        {deletingId === loc.id ? (
                          <RefreshCcw className="w-5 h-5 animate-spin" />
                        ) : (
                          <Trash2 className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}

              {!loadError && currentLocacoes.length === 0 && (
                <tr className="animate-in fade-in duration-300">
                  <td colSpan="5" className="py-20 text-center">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <AlertCircle className="w-8 h-8 text-slate-300" />
                    </div>
                    <p className="text-slate-400 font-medium font-lg">
                      {emptyMessages[activeTab]}
                    </p>
                    <p className="text-slate-300 text-sm mt-1">
                      {searchQuery ? 'Tente mudar sua busca.' : 'Seus registros aparecerão aqui.'}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile View */}
        <div className="lg:hidden flex flex-col gap-4">
          {currentLocacoes.map((loc, idx) => (
            <motion.div
              key={loc.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm flex flex-col gap-4 relative overflow-hidden"
              onClick={() => setSelectedRentalId(loc.id)}
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <img 
                      src={loc.foto_url || 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=100&h=100&fit=crop'} 
                      className="w-12 h-12 rounded-xl object-cover border border-slate-100"
                      alt={loc.nome}
                    />
                    {isCritical(loc) && (
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full ring-2 ring-white animate-pulse" />
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 text-sm">{loc.nome}</p>
                    <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                      <Phone className="w-3 h-3" />
                      {loc.celular}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-red-700">{formatCurrency(loc.valor)}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-50">
                <div className="flex flex-col">
                  <p className={cn(
                    "text-sm font-medium", 
                    isCritical(loc) ? "text-red-500" : "text-slate-700"
                  )}>
                    {format(parseISO(loc.data_locacao), "dd 'de' MMMM", { locale: ptBR })}
                  </p>
                  <p className={cn(
                    "text-xs lowercase", 
                    isCritical(loc) ? "text-red-400" : "text-slate-400"
                  )}>
                    {format(parseISO(loc.data_locacao), "EEEE", { locale: ptBR })}
                  </p>
                  <RentalReturnStatus rental={loc} today={today} />
                </div>

                <div className="flex items-center gap-1.5">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedRentalId(loc.id);
                    }}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-700 hover:bg-amber-50 transition-all bg-slate-50"
                    title="Ver Detalhes"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/editar-locacao/${loc.id}`);
                    }}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-700 hover:bg-amber-50 transition-all bg-slate-50"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(loc.id);
                    }}
                    disabled={deletingId === loc.id}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all bg-slate-50"
                  >
                    {deletingId === loc.id ? (
                      <RefreshCcw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          ))}

          {!loadError && currentLocacoes.length === 0 && (
            <div className="animate-in fade-in duration-300 py-12 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto mb-3 shadow-sm">
                <AlertCircle className="w-6 h-6 text-slate-300" />
              </div>
              <p className="text-slate-400 font-medium text-sm">
                {emptyMessages[activeTab]}
              </p>
              <p className="text-slate-300 text-xs mt-1">
                {searchQuery ? 'Tente mudar sua busca.' : 'Seus registros aparecerão aqui.'}
              </p>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {selectedRental && (
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setSelectedRentalId(null)}
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full max-w-2xl max-h-[90vh] flex flex-col rounded-[2.5rem] shadow-2xl relative overflow-hidden"
            >
              <button 
                onClick={() => setSelectedRentalId(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-white/80 backdrop-blur-md text-slate-600 shadow-sm hover:bg-slate-100 transition-colors z-20"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="flex flex-col md:flex-row overflow-y-auto flex-1 w-full">
                {/* Imagem */}
                <div className="w-full md:w-1/2 h-64 md:h-auto bg-slate-50">
                  <img 
                    src={selectedRental.foto_url || 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&h=1000&fit=crop'} 
                    className="w-full h-full object-cover"
                    alt={selectedRental.nome}
                  />
                </div>

                {/* Info */}
                <div className="w-full md:w-1/2 p-8 md:p-10 space-y-8">
                  <div>
                    <h3 className="text-2xl font-black text-slate-800 tracking-tight leading-tight">
                      {selectedRental.nome}
                    </h3>
                    <div className="flex items-center gap-2 mt-2 text-slate-500 font-medium">
                      <Phone className="w-4 h-4 text-red-600" />
                      {selectedRental.celular}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                        <Calendar className="w-5 h-5 text-red-600" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Data da Locação</p>
                        <p className="font-bold text-slate-700">
                          {format(parseISO(selectedRental.data_locacao), "dd 'de' MMMM, yyyy", { locale: ptBR })}
                        </p>
                      </div>
                    </div>

                    {selectedRental.devolucao_prevista && (
                      <div className="space-y-3 rounded-2xl bg-violet-50 p-4">
                        {selectedRental.entregue_em && (
                          <p className="text-xs text-slate-600">
                            Entregue em {format(parseISO(selectedRental.entregue_em), 'dd/MM/yyyy')}
                          </p>
                        )}
                        <RentalReturnStatus rental={selectedRental} today={today} />
                        <RentalMovementButton rental={selectedRental} today={today} onSaved={updateRental} />
                      </div>
                    )}

                    <div className="flex flex-col gap-3 bg-amber-50/50 p-4 rounded-2xl border border-amber-100/50">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                          <DollarSign className="w-5 h-5 text-red-600" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Valor Total</p>
                          <p className="font-black text-red-700 text-lg">
                            {formatCurrency(selectedRental.valor)}
                          </p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 mt-1 border-t border-amber-100/30 pt-3">
                        <div>
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Entrada</p>
                          <p className="font-bold text-emerald-600">
                            {selectedRental.valor_entrada ? formatCurrency(selectedRental.valor_entrada) : '-'}
                          </p>
                        </div>
                        <div>
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Segunda Parte</p>
                          <p className="font-bold text-amber-600">
                            {selectedRental.valor_segunda_parte ? formatCurrency(selectedRental.valor_segunda_parte) : '-'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {selectedRental.observacoes && (
                    <div className="space-y-2">
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                        <FileText className="w-3 h-3" />
                        Observações
                      </p>
                      <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
                        {selectedRental.observacoes}
                      </p>
                    </div>
                  )}

                  <div className="pt-4 flex gap-3">
                    <button 
                      onClick={() => {
                        navigate(`/editar-locacao/${selectedRental.id}`);
                        setSelectedRentalId(null);
                      }}
                      className="flex-1 btn-primary py-3 rounded-2xl text-sm"
                    >
                      <Edit3 className="w-4 h-4" />
                      Editar
                    </button>
                    <button 
                      onClick={() => {
                        handleDelete(selectedRental.id);
                        setSelectedRentalId(null);
                      }}
                      className="px-4 py-3 rounded-2xl bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RentalList;
