import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Search, ShoppingBag, Scissors, PhoneOutgoing, ExternalLink, ArrowRight, Share2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatCurrency } from '../lib/utils';
import { Link } from 'react-router-dom';
import BrandIcon from '../components/BrandIcon';

const PublicCatalogView = () => {
  const [vestidos, setVestidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isScrolling, setIsScrolling] = useState(false);

  const fetchDresses = async () => {
    setLoading(true);
    const { data } = await supabase.from('vestidos').select('*').eq('disponivel', true).order('created_at', { ascending: false });
    if (data) setVestidos(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchDresses();
  }, []);

  useEffect(() => {
    let timeoutId;
    const handleScroll = () => {
      setIsScrolling(true);
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        setIsScrolling(false);
      }, 150);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearTimeout(timeoutId);
    };
  }, []);

  const filtered = vestidos.filter(v => v.nome.toLowerCase().includes(search.toLowerCase()));
  const getFotoCapa = (v) => (v.fotos && v.fotos.length > 0) ? v.fotos[0] : v.foto_url;

  const shareCatalog = () => {
    const url = window.location.href;
    const text = `Confira esse catálogo incrível de vestidos de festa! 👗✨\n\nVeja todos os modelos aqui:\n${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-slate-50"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-red-700"></div></div>;

  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* Header Profissional */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 px-6 py-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-red-700 p-1.5 rounded-xl block"><BrandIcon className="text-white w-5 h-5" /></div>
            <span className="font-bold text-xl text-slate-900 tracking-tight">Vitrine da Moda <span className="text-red-700">LC</span></span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={shareCatalog}
              className="flex items-center gap-2 bg-emerald-50 text-emerald-600 font-bold hover:bg-emerald-100 px-4 py-2 rounded-xl transition-all text-sm sm:text-base"
            >
              <Share2 className="w-4 h-4 sm:w-5 sm:h-5" /> <span className="hidden min-[400px]:inline">Compartilhar</span>
            </button>
            <button
              onClick={() => window.open(`https://wa.me/5538998401668?text=${encodeURIComponent('Olá! Gostaria de conhecer seu catálogo completo de vestidos.')}`, '_blank')}
              className="hidden sm:flex items-center gap-2 text-red-700 font-bold hover:bg-amber-50 px-4 py-2 rounded-xl transition-all"
            >
              Falar com Consultora <PhoneOutgoing className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-white px-6 py-16 md:py-24 text-center border-b border-slate-100">
        <div className="max-w-4xl mx-auto space-y-6">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-block text-red-700 font-bold tracking-[0.2em] uppercase text-sm bg-amber-50 px-6 py-2 rounded-full"
          >
            Coleção 2024/2025
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight leading-tight"
          >
            Encontre o Vestido dos Seus <span className="text-red-700 underline decoration-amber-200 underline-offset-8">Sonhos</span>.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-slate-500 text-lg md:text-xl font-light max-w-2xl mx-auto"
          >
            Explore nossa curadoria de vestidos exclusivos para festas, casamentos e eventos de gala.
          </motion.p>
        </div>
      </section>

      {/* Filtros e Busca */}
      <div className="max-w-7xl mx-auto px-6 -mt-8 relative z-10">
        <div className="bg-white p-4 rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 max-w-2xl mx-auto flex items-center">
          <Search className="text-slate-400 w-6 h-6 ml-4" />
          <input
            type="text"
            placeholder="Qual modelo você procura? (ex: Sereia, Marsala...)"
            className="flex-1 px-4 py-4 focus:outline-none text-slate-700 font-medium placeholder:font-light"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Lista de Vestidos */}
      <main className="max-w-7xl mx-auto px-6 py-16">
        {filtered.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-[3rem] border border-dashed border-slate-200">
            <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"><Search className="text-slate-300 w-10 h-10" /></div>
            <p className="text-slate-400 text-lg font-medium">Ops! Nenhum modelo encontrado com esse termo.</p>
            <button onClick={() => setSearch('')} className="text-red-700 font-bold mt-4">Ver Todos</button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-8">
            <AnimatePresence>
              {filtered.map((v, idx) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, x: idx % 2 === 0 ? -30 : 30, y: 20 }}
                  whileInView={{ opacity: 1, x: 0, y: 0 }}
                  viewport={{ once: false, amount: 0.1 }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  key={v.id}
                  className="relative group"
                >
                  {/* Aura Luminosa de Fundo (Luz) */}
                  <div className={`absolute inset-0 bg-gradient-to-tr from-red-600/20 to-amber-500/25 rounded-2xl sm:rounded-[2.5rem] blur-xl transition-all duration-700 pointer-events-none -z-10 ${isScrolling ? 'opacity-100 scale-105' : 'opacity-0 group-hover:opacity-100'}`} />
                  
                  <div className={`bg-white rounded-2xl sm:rounded-[2.5rem] overflow-hidden border shadow-md sm:shadow-lg shadow-slate-200/40 transition-all duration-500 relative h-full flex flex-col ${isScrolling ? 'scale-[1.02] shadow-2xl shadow-red-100/50 border-red-200/50' : 'border-slate-100 group-hover:shadow-2xl group-hover:shadow-amber-100/50'}`}>
                    <Link to={`/vestido/${v.id}/ver`} className="flex flex-col h-full">
                      <div className="aspect-[3/4] overflow-hidden relative">
                        <img src={getFotoCapa(v)} alt={v.nome} className={`w-full h-full object-cover transition-transform duration-700 ${isScrolling ? 'scale-105' : 'group-hover:scale-110'}`} />
                        
                        {/* Brilho Varrendo a Foto */}
                        <div className={`absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none ${isScrolling ? 'animate-shimmer-scroll' : 'group-hover:translate-x-full transition-transform duration-1000'}`} />
                        
                        <div className="absolute inset-0 bg-linear-to-t from-slate-900/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4 sm:p-8">
                          <span className="text-white text-xs sm:text-base font-bold flex items-center gap-1 sm:gap-2">Ver detalhes <ArrowRight className="w-4 h-4 sm:w-5 h-5" /></span>
                        </div>
                      </div>
                      <div className="p-3 sm:p-8 space-y-2 sm:space-y-4 flex-1 flex flex-col justify-between">
                        <div className="space-y-2">
                          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1 sm:gap-4">
                            <h3 className="text-sm sm:text-xl font-bold text-slate-800 leading-tight group-hover:text-red-700 transition-colors line-clamp-1 sm:line-clamp-none">{v.nome}</h3>
                            <p className="text-red-700 font-extrabold text-xs sm:text-lg whitespace-nowrap">{formatCurrency(v.preco_base)}</p>
                          </div>
                          <p className="text-slate-400 text-[10px] sm:text-sm font-light line-clamp-2 leading-relaxed">{v.descricao || 'Este modelo é exclusivo da nossa nova coleção. Agende uma prova e encante-se.'}</p>
                        </div>
                        <div className="pt-1 sm:pt-2 flex items-center gap-1.5 sm:gap-2 text-red-600 text-[9px] sm:text-xs font-bold uppercase tracking-wider">
                          <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-500 animate-pulse"></span> Disponível
                        </div>
                      </div>
                    </Link>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* Footer Público */}
      <footer className="bg-white border-t border-slate-100 py-20 px-6">
        <div className="max-w-7xl mx-auto flex flex-col items-center space-y-8 text-center">
          <div className="flex items-center gap-2">
            <div className="bg-red-700 p-2 rounded-2xl"><BrandIcon className="text-white w-6 h-6" /></div>
            <span className="font-bold text-2xl text-slate-900 tracking-tight leading-none italic">Vitrine da Moda <span className="text-red-700">LC</span></span>
          </div>
          <p className="text-slate-400 max-w-md mx-auto leading-relaxed">Sua melhor opção para aluguel de vestidos de luxo. Viva seu momento especial com elegância.</p>
          <div className="flex gap-4">
            <button onClick={() => window.open('https://wa.me/5538998401668', '_blank')} className="bg-emerald-50 text-emerald-600 px-8 py-3 rounded-full font-bold flex items-center gap-2 hover:bg-emerald-100 transition-colors">WhatsApp <PhoneOutgoing className="w-5 h-5" /></button>
          </div>
          <p className="text-slate-300 text-xs pt-10">© 2024 Vitrine da Moda LC. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
};

export default PublicCatalogView;
