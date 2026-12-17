import { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  CalendarDays, 
  DollarSign, 
  AlertCircle, 
  ChevronRight,
  RefreshCcw,
  ArrowRight,
  PlusCircle,
  Trophy,
  Share2,
  PackageCheck
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { format, isWithinInterval, addDays, getMonth, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { motion, AnimatePresence } from 'framer-motion';
import { formatCurrency, cn } from '../lib/utils';
import { Link } from 'react-router-dom';
import { compareReturnDates, isPendingReturn, useStoreDate } from '../lib/rentalDates';
import RentalMovementButton from '../components/RentalMovementButton';
import RentalReturnStatus from '../components/RentalReturnStatus';
import useRentals from '../lib/useRentals';

const Dashboard = () => {
  const { rentals: locacoes, loading, loadError, refresh, updateRental } = useRentals('locacoes-changes');
  const [currentMonth, setCurrentMonth] = useState(getMonth(new Date()));
  const [searchQuery] = useState('');
  const today = useStoreDate();

  const shareCatalog = () => {
    const publicUrl = `${window.location.origin}/catalogo/ver`;
    const text = `Confira nosso catálogo completo de vestidos online! 👗✨\n\nVeja todos os modelos aqui:\n${publicUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const months = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const filteredLocacoes = useMemo(() => {
    return locacoes.filter(loc => {
      const date = parseISO(loc.data_locacao);
      const locMonth = getMonth(date);
      const matchesMonth = currentMonth === -1 || locMonth === currentMonth;
      const matchesSearch = loc.nome.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesMonth && matchesSearch;
    });
  }, [locacoes, currentMonth, searchQuery]);

  const stats = useMemo(() => {
    const totalArrecadado = filteredLocacoes.reduce((sum, loc) => sum + Number(loc.valor), 0);
    const qtdLocacoes = filteredLocacoes.length;
    
    const chartData = months.map((m, index) => {
      const monthTotal = locacoes
        .filter(loc => getMonth(parseISO(loc.data_locacao)) === index)
        .reduce((sum, loc) => sum + Number(loc.valor), 0);
        
      return {
        name: m.substring(0, 3),
        valor: monthTotal,
        originalName: m,
        isCurrent: index === currentMonth
      };
    });

    const currentYear = new Date().getFullYear();
    const totalLocacoesAno = locacoes.filter(loc => {
      const date = parseISO(loc.data_locacao);
      return date.getFullYear() === currentYear;
    }).length;

    return { totalArrecadado, qtdLocacoes, chartData, totalLocacoesAno };
  }, [locacoes, filteredLocacoes, currentMonth]);

  const upcomingRentals = useMemo(() => {
    return locacoes
      .filter(loc => !loc.entregue_em && !isPendingReturn(loc, today) &&
        (loc.data_locacao >= today || loc.devolucao_prevista))
      .sort((first, second) => {
        const firstPast = first.data_locacao < today;
        const secondPast = second.data_locacao < today;
        return Number(firstPast) - Number(secondPast) || first.data_locacao.localeCompare(second.data_locacao);
      })
      .slice(0, 5);
  }, [locacoes, today]);

  const pendingReturns = useMemo(() => locacoes
    .filter(loc => isPendingReturn(loc, today))
    .sort(compareReturnDates), [locacoes, today]);

  const COLORS = ['#b91c1c', '#f59e0b', '#10b981', '#6366f1', '#8b5cf6'];

  const topMonthsData = useMemo(() => {
    const monthlyStats = months.map((m, index) => {
      const monthLocacoes = locacoes.filter(loc => {
        const date = parseISO(loc.data_locacao);
        return getMonth(date) === index;
      });
      return {
        name: m,
        value: monthLocacoes.length,
        faturamento: monthLocacoes.reduce((sum, loc) => sum + Number(loc.valor), 0)
      };
    });

    return monthlyStats
      .filter(m => m.value > 0)
      .sort((a, b) => b.value - a.value || b.faturamento - a.faturamento)
      .slice(0, 5);
  }, [locacoes]);

  const isCritical = (dateStr) => {
    const date = parseISO(dateStr);
    const start = parseISO(today);
    return isWithinInterval(date, { start, end: addDays(start, 3) });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-20">
        <RefreshCcw className="w-8 h-8 text-red-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="lg:col-span-4 order-1 flex flex-col md:flex-row md:items-center justify-between gap-6 pb-2">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Painel de <span className="text-red-700 underline decoration-amber-200 underline-offset-8">Controle</span></h2>
          <p className="text-slate-500 mt-2 font-light">Bem-vinda de volta. Veja o desempenho da sua loja hoje.</p>
        </div>

        <div className="flex items-center gap-4">
          <select 
            value={currentMonth}
            onChange={(e) => setCurrentMonth(parseInt(e.target.value))}
            className="input-field max-w-[180px] bg-white border-2 border-amber-50"
          >
            <option value="-1">Todos os meses</option>
            {months.map((m, i) => (
              <option key={i} value={i}>{m}</option>
            ))}
          </select>
          
          <button 
            onClick={shareCatalog}
            className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-5 py-3 rounded-2xl font-bold hover:bg-emerald-100 transition-all text-sm"
          >
            <Share2 className="w-5 h-5" />
            <span className="hidden sm:inline">Compartilhar Catálogo</span>
          </button>
          
          <Link to="/nova-locacao" className="btn-primary">
            <PlusCircle className="w-5 h-5" />
            Nova Locação
          </Link>
        </div>
      </div>

      <section className="lg:col-span-2 order-2 bg-white p-6 md:p-8 rounded-[2.5rem] border border-violet-100 shadow-xl shadow-slate-200/40 flex flex-col">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h3 className="text-xl font-bold text-slate-800">Devoluções pendentes ({pendingReturns.length})</h3>
          <div className="size-10 shrink-0 rounded-full bg-violet-50 flex items-center justify-center">
            <PackageCheck className="size-5 text-violet-700" />
          </div>
        </div>
        <ul className="flex-1 divide-y divide-slate-100">
          {pendingReturns.slice(0, 5).map((rental) => (
            <li key={rental.id} className="flex flex-wrap items-center gap-3 py-3">
              {rental.foto_url && <img src={rental.foto_url} alt="" className="size-12 rounded-xl object-cover" />}
              <div className="min-w-36 flex-1 space-y-1">
                <Link to={`/editar-locacao/${rental.id}`} className="font-bold text-slate-800 hover:text-violet-800">
                  {rental.nome}
                </Link>
                <RentalReturnStatus rental={rental} today={today} />
              </div>
              <RentalMovementButton rental={rental} today={today} onSaved={updateRental} />
            </li>
          ))}
          {!loadError && pendingReturns.length === 0 && <li className="py-6 text-sm text-slate-500">Nenhuma devolução pendente.</li>}
          {loadError && (
            <li role="alert" className="py-3 text-sm text-red-700">
              Não foi possível atualizar as locações.{' '}
              <button type="button" className="font-bold underline" onClick={refresh}>Tentar novamente</button>
            </li>
          )}
        </ul>
        <Link to="/locacoes?filtro=devolucoes" className="mt-6 rounded-2xl bg-violet-50 py-3 text-center text-sm font-bold text-violet-800 hover:bg-violet-100">
          Ver todas as devoluções pendentes
        </Link>
      </section>

      <div className="lg:col-span-2 order-3 bg-white p-6 md:p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 flex flex-col">
        <div className="mb-8 flex items-center justify-between">
          <h3 className="text-xl font-bold text-slate-800">Próximas <br /> Locações</h3>
          <div className="h-10 w-10 rounded-full bg-amber-50 flex items-center justify-center">
            <CalendarDays className="w-5 h-5 text-amber-600" />
          </div>
        </div>

        <div className="flex-1 space-y-6">
          <AnimatePresence>
            {upcomingRentals.map((loc, idx) => (
              <motion.div
                key={loc.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="flex flex-wrap items-center gap-3"
              >
                <Link
                  to={`/editar-locacao/${loc.id}`}
                  className="group flex min-w-40 flex-1 items-center gap-3"
                >
                  <div className="relative">
                    <img 
                      src={loc.foto_url || 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=100&h=100&fit=crop'} 
                      className="w-14 h-14 rounded-2xl object-cover ring-2 ring-slate-100 group-hover:ring-amber-200 transition-all border-2 border-white"
                      alt={loc.nome}
                    />
                    {isCritical(loc.data_locacao) && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full ring-4 ring-white animate-pulse" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h5 className="font-bold text-slate-800 truncate group-hover:text-red-700 transition-colors">{loc.nome}</h5>
                    <p className={cn(
                      "text-xs font-medium",
                      isCritical(loc.data_locacao) ? "text-red-500" : "text-slate-400"
                    )}>
                      {format(parseISO(loc.data_locacao), "dd 'de' MMMM", { locale: ptBR })}
                    </p>
                    {loc.data_locacao < today && <p className="text-xs font-medium text-slate-500">Entrega a confirmar</p>}
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-red-500 transition-colors" />
                </Link>
                <RentalMovementButton rental={loc} today={today} onSaved={updateRental} />
              </motion.div>
            ))}
          </AnimatePresence>

          {upcomingRentals.length === 0 && (
            <div className="text-center py-10">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-slate-300" />
              </div>
              <p className="text-slate-400 font-medium">Nenhuma locação <br /> agendada</p>
            </div>
          )}
        </div>

        <Link to="/locacoes" className="w-full mt-10 py-4 bg-slate-50 rounded-2xl text-slate-500 font-bold text-sm text-center hover:bg-amber-50 hover:text-red-700 transition-all">
          Ver todas as locações
        </Link>
      </div>

      <div className="lg:col-span-4 order-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-amber-50 shadow-xl shadow-slate-200/50 flex flex-col justify-between group transition-all duration-300 hover:shadow-amber-100 hover:translate-y-[-4px]">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-amber-50 p-3 rounded-2xl group-hover:bg-amber-100 transition-colors">
              <DollarSign className="w-6 h-6 text-amber-600" />
            </div>
            <TrendingUp className="w-6 h-6 text-emerald-500 bg-emerald-50 p-1 rounded-full" />
          </div>
          <div>
            <p className="text-slate-500 text-sm font-medium">Recurso Total (Mês)</p>
            <h4 className="text-3xl font-bold text-slate-900 mt-1">{formatCurrency(stats.totalArrecadado)}</h4>
          </div>
        </div>

        <div className="bg-linear-to-br from-red-700 to-red-800 p-6 rounded-3xl shadow-xl shadow-red-200 flex flex-col justify-between group transition-all duration-300 hover:translate-y-[-4px] text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-2xl">
              <CalendarDays className="w-6 h-6 text-white" />
            </div>
            <ArrowRight className="w-5 h-5 text-white/50" />
          </div>
          <div>
            <p className="text-amber-100 text-sm font-medium">Total Locações (Mês)</p>
            <h4 className="text-4xl font-bold mt-1 tracking-tight">{stats.qtdLocacoes} <span className="text-lg font-light opacity-80">vestidos</span></h4>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-amber-50 shadow-xl shadow-slate-200/50 flex flex-col justify-between group transition-all duration-300 hover:translate-y-[-4px]">
           <div className="flex items-center justify-between mb-4">
            <div className="bg-emerald-50 p-3 rounded-2xl">
              <Trophy className="w-6 h-6 text-emerald-600" />
            </div>
          </div>
          <div>
            <p className="text-slate-500 text-sm font-medium">Locações do Ano ({new Date().getFullYear()})</p>
            <h4 className="text-3xl font-bold text-slate-900 mt-1">{stats.totalLocacoesAno} <span className="text-lg font-light opacity-80">unidades</span></h4>
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 order-5 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40">
          <div className="mb-8">
            <h3 className="text-xl font-bold text-slate-800">Crescimento Anual</h3>
            <p className="text-slate-400 text-sm mt-1">Comparativo de faturamento entre os meses do ano</p>
          </div>
          
          <div className="h-[350px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94A3B8', fontSize: 12 }} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94A3B8', fontSize: 12 }}
                  tickFormatter={(val) => `R$${val}`}
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ 
                    borderRadius: '20px', 
                    border: 'none', 
                    boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                    padding: '12px 16px' 
                  }}
                  formatter={(val) => [formatCurrency(val), 'Faturamento']}
                  labelFormatter={(name, payload) => payload[0]?.payload?.originalName || name}
                />
                <Bar 
                  dataKey="valor" 
                  radius={[8, 8, 8, 8]}
                  barSize={40}
                  animationDuration={1500}
                >
                  {stats.chartData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.isCurrent ? '#b91c1c' : '#E2E8F0'} 
                      className="transition-all duration-300 hover:fill-red-400"
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
      </div>
      
      {/* Top 5 Melhores Meses de Locação */}
      <div className="lg:col-span-4 order-6 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40">
        <div className="mb-8">
          <h3 className="text-xl font-bold text-slate-800">Top 5 Melhores Meses</h3>
          <p className="text-slate-400 text-sm mt-1">Os 5 melhores meses do ano com maior volume de locações</p>
        </div>

        {topMonthsData.length === 0 ? (
          <div className="text-center py-10 text-slate-400">
            Nenhuma locação registrada para gerar o ranking.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            {/* Gráfico de Arco */}
            <div className="relative h-[240px] w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={topMonthsData}
                    cx="50%"
                    cy="50%"
                    innerRadius="75%"
                    outerRadius="95%"
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {topMonthsData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} className="focus:outline-none" />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ 
                      borderRadius: '20px', 
                      border: 'none', 
                      boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                      padding: '12px 16px' 
                    }}
                    formatter={(val, name, props) => [
                      `${val} locações (${formatCurrency(props.payload.faturamento)})`, 
                      props.payload.name
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Destaque</span>
                <span className="text-lg font-extrabold text-slate-800 leading-none mt-1">{topMonthsData[0]?.name}</span>
                <span className="text-xs font-semibold text-red-700 bg-red-50 px-2.5 py-0.5 rounded-full mt-1.5">
                  {topMonthsData[0]?.value} locações
                </span>
              </div>
            </div>

            {/* Listagem/Legenda amigável */}
            <div className="space-y-4">
              {topMonthsData.map((item, idx) => (
                <div key={item.name} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50/50 hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100 group/item">
                  <div className="flex items-center gap-3">
                    <span 
                      className="w-3.5 h-3.5 rounded-full shrink-0 transition-transform duration-300 group-hover/item:scale-125" 
                      style={{ backgroundColor: COLORS[idx % COLORS.length] }} 
                    />
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm sm:text-base">{item.name}</h4>
                      <p className="text-slate-400 text-xs font-light">Faturamento: {formatCurrency(item.faturamento)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-extrabold text-slate-700 text-sm sm:text-base">{item.value}</span>
                    <span className="text-[10px] text-slate-400 block font-light">locações</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
