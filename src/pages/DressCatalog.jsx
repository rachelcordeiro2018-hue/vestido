import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Search, Share2, Trash2, Edit2, ShoppingBag, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatCurrency } from '../lib/utils';
import { Link } from 'react-router-dom';

const DressCatalog = () => {
  const [vestidos, setVestidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchDresses = async () => {
    setLoading(true);
    const { data } = await supabase.from('vestidos').select('*').order('created_at', { ascending: false });
    if (data) setVestidos(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchDresses();
    const ch = supabase.channel('v-catalog').on('postgres_changes', { event: '*', schema: 'public', table: 'vestidos' }, () => fetchDresses()).subscribe();
    return () => supabase.removeChannel(ch);
  }, []);

  const handleDelete = async (id) => {
    if (confirm('Excluir este vestido do catálogo?')) {
      await supabase.from('vestidos').delete().eq('id', id);
    }
  };

  const shareWhatsApp = (vestido) => {
    const publicUrl = `${window.location.origin}/vestido/${vestido.id}/ver`;
    const text = `Olá! Veja este vestido: *${vestido.nome}*\n${vestido.descricao || ''}\nPreço: ${formatCurrency(vestido.preco_base)}\nConfira mais detalhes e fotos aqui: ${publicUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const shareFullCatalog = () => {
    const publicUrl = `${window.location.origin}/catalogo/ver`;
    const text = `Olá! Confira nosso catálogo completo de vestidos online:\n${publicUrl}\n\nAgende sua prova e escolha o modelo perfeito! 👗✨`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const filtered = vestidos.filter(v => v.nome.toLowerCase().includes(search.toLowerCase()));

  const getFotoCapa = (v) => (v.fotos && v.fotos.length > 0) ? v.fotos[0] : v.foto_url;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Catálogo de <span className="text-red-700">Vestidos</span></h2>
          <p className="text-slate-500 font-light mt-1">Gerencie seu inventário e compartilhe com clientes.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
           <button onClick={shareFullCatalog} className="bg-emerald-50 text-emerald-600 px-5 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-emerald-100 transition-all text-sm">
             <Share2 className="w-5 h-5" /> Compartilhar Catálogo
           </button>
           <Link to="/catalogo/ver" target="_blank" className="bg-amber-50 text-red-700 px-5 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-amber-100 transition-all text-sm">
             <ExternalLink className="w-5 h-5" /> Ver Vitrine
           </Link>
           <Link to="/novo-vestido" className="btn-primary px-5 py-3">
             <Plus className="w-5 h-5" /> Novo Vestido
           </Link>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
        <input 
          className="input-field pl-12" 
          placeholder="Buscar no catálogo..." 
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="text-center py-20 text-slate-400">Carregando catálogo...</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          <AnimatePresence>
            {filtered.map((v, idx) => (
              <motion.div 
                layout 
                initial={{ opacity: 0, x: idx % 2 === 0 ? -30 : 30, y: 20 }}
                whileInView={{ opacity: 1, x: 0, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                key={v.id} 
                className="relative group"
              >
                {/* Aura Luminosa de Fundo (Luz) */}
                <div className="absolute inset-0 bg-gradient-to-tr from-red-600/20 to-amber-500/25 rounded-2xl sm:rounded-[2.5rem] opacity-0 group-hover:opacity-100 blur-xl transition-all duration-700 pointer-events-none -z-10" />

                <div className="bg-white rounded-2xl sm:rounded-[2.5rem] border border-slate-100 shadow-md sm:shadow-xl overflow-hidden relative h-full flex flex-col justify-between">
                  <div className="aspect-[3/4] overflow-hidden relative">
                    <img src={getFotoCapa(v)} alt={v.nome} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                    
                    {/* Brilho Varrendo a Foto */}
                    <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />

                    <div className="absolute top-2 right-2 sm:top-4 sm:right-4 flex flex-col gap-1.5 sm:gap-2 z-10">
                      <button onClick={() => shareWhatsApp(v)} className="bg-emerald-500 text-white p-1.5 sm:p-2.5 rounded-lg sm:rounded-xl shadow-lg hover:bg-emerald-600 transition-colors tooltip" title="Enviar WhatsApp">
                        <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </button>
                      <Link to={`/vestido/${v.id}/ver`} target="_blank" className="bg-white text-red-700 p-1.5 sm:p-2.5 rounded-lg sm:rounded-xl shadow-lg hover:bg-amber-50 transition-colors">
                        <ExternalLink className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </Link>
                    </div>
                  </div>
                  <div className="p-3 sm:p-6 space-y-2 sm:space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1 sm:gap-2">
                        <h3 className="font-bold text-slate-800 text-sm sm:text-lg leading-tight line-clamp-1 sm:line-clamp-none">{v.nome}</h3>
                        <span className="text-red-700 font-bold text-xs sm:text-base whitespace-nowrap">{formatCurrency(v.preco_base)}</span>
                      </div>
                      <p className="text-slate-500 text-[10px] sm:text-sm line-clamp-2">{v.descricao || 'Sem descrição'}</p>
                    </div>
                    <div className="pt-2 flex items-center justify-between border-t border-slate-50">
                      <Link to={`/editar-vestido/${v.id}`} className="text-slate-400 hover:text-red-700 transition-colors p-1 sm:p-2"><Edit2 className="w-4 h-4 sm:w-5 h-5" /></Link>
                      <button onClick={() => handleDelete(v.id)} className="text-slate-400 hover:text-red-500 transition-colors p-1 sm:p-2"><Trash2 className="w-4 h-4 sm:w-5 h-5" /></button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default DressCatalog;
