import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  User, Lock, LayoutDashboard, Users, Store, 
  Truck, Package, Tags, ShoppingCart, LogOut, 
  Plus, Edit, Trash2, Save, X, ChevronLeft 
} from 'lucide-react';

// --- CONFIGURAÇÃO ---
const API_BASE_URL = 'http://localhost:3000/api';

// --- DEFINIÇÃO DOS MÓDULOS ---
// Adicionei a propriedade 'ref' e 'refModule' para criar selects automáticos
const MODULES = {
  users: {
    title: 'Usuários',
    endpoint: '/users',
    idField: '_id',
    fields: [
      { name: 'name', label: 'Nome Completo', type: 'text', required: true },
      { name: 'user', label: 'Login', type: 'text', required: true },
      { name: 'contact_email', label: 'E-mail', type: 'email', required: true },
      { name: 'pwd', label: 'Senha', type: 'password', required: true },
      { name: 'level', label: 'Nível', type: 'select', options: ['admin', 'user'], required: true },
      { name: 'status', label: 'Status', type: 'select', options: ['on', 'off'], required: true }
    ]
  },
  supplier: {
    title: 'Fornecedores',
    endpoint: '/supplier',
    idField: '_id',
    displayField: 'supplier_name', // Campo usado para mostrar no select
    fields: [
      { name: 'supplier_name', label: 'Nome', type: 'text', required: true },
      { name: 'supplier_category', label: 'Categoria', type: 'text', required: true },
      { name: 'contact_email', label: 'E-mail', type: 'email', required: true },
      { name: 'phone_number', label: 'Telefone', type: 'text', required: true },
      { name: 'status', label: 'Status', type: 'select', options: ['on', 'off'], required: true }
    ]
  },
  store: {
    title: 'Lojas',
    endpoint: '/store',
    idField: '_id',
    displayField: 'store_name',
    fields: [
      { name: 'store_name', label: 'Nome da Loja', type: 'text', required: true },
      { name: 'cnpj', label: 'CNPJ', type: 'text', required: true },
      { name: 'address', label: 'Endereço', type: 'text', required: true },
      { name: 'phone_number', label: 'Telefone', type: 'text', required: true },
      { name: 'contact_email', label: 'E-mail', type: 'email', required: true },
      { name: 'status', label: 'Status', type: 'select', options: ['on', 'off'], required: true }
    ]
  },
  product: {
    title: 'Produtos',
    endpoint: '/product',
    idField: '_id',
    displayField: 'name',
    fields: [
      { name: 'name', label: 'Nome', type: 'text', required: true },
      { name: 'description', label: 'Descrição', type: 'text' },
      { name: 'price', label: 'Preço', type: 'number', required: true },
      { name: 'stock_quantity', label: 'Estoque', type: 'number', required: true },
      // Agora carrega os fornecedores automaticamente
      { name: 'supplier_id', label: 'Fornecedor', type: 'relation', refModule: 'supplier', required: true },
      { name: 'status', label: 'Status', type: 'select', options: ['on', 'off'], required: true }
    ]
  },
  campaign: {
    title: 'Campanhas',
    endpoint: '/campaign',
    idField: '_id',
    fields: [
      { name: 'name', label: 'Nome Campanha', type: 'text', required: true },
      { name: 'supplier_id', label: 'Fornecedor', type: 'relation', refModule: 'supplier', required: true },
      { name: 'start_date', label: 'Data Início', type: 'date', required: true },
      { name: 'end_date', label: 'Data Fim', type: 'date', required: true },
      { name: 'discount_percentage', label: '% Desconto', type: 'number', required: true }
    ]
  },
  order: {
    title: 'Pedidos',
    endpoint: '/order',
    idField: '_id',
    fields: [
      { name: 'store_id', label: 'Loja Solicitante', type: 'relation', refModule: 'store', required: true },
      { name: 'total_amount', label: 'Total (Auto)', type: 'number', readOnly: true, placeholder: 'Calculado no backend' },
      { name: 'status', label: 'Status', type: 'select', options: ['Pending', 'Shipped', 'Delivered', 'Canceled'], required: true }
      // Nota: Adicionar itens ao pedido exigiria uma interface mestre-detalhe mais complexa. 
      // Para este teste, o pedido será criado "vazio" ou editado via API direta para itens.
    ]
  }
};

// --- TELA DE LOGIN ---
const Login = ({ onLogin }) => {
  const [form, setForm] = useState({ user: '', pwd: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axios.post(`${API_BASE_URL}/users/login`, form);
      if (res.status === 200) onLogin(res.data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Erro de conexão ou credenciais inválidas.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-900 p-4">
      <div className="w-full max-w-md rounded-lg bg-white shadow-xl overflow-hidden">
        <div className="bg-emerald-600 p-6 text-center text-white">
          <h1 className="text-2xl font-bold">Central de Compras</h1>
          <p className="text-emerald-100 text-sm">Acesso Administrativo</p>
        </div>
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && <div className="p-3 bg-red-100 text-red-700 text-sm rounded border-l-4 border-red-500">{error}</div>}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Usuário</label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              <input name="user" type="text" required onChange={e => setForm({...form, user: e.target.value})}
                className="w-full pl-10 p-2 border rounded focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="Ex: andre.ruaro" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Senha</label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              <input name="pwd" type="password" required onChange={e => setForm({...form, pwd: e.target.value})}
                className="w-full pl-10 p-2 border rounded focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="********" />
            </div>
          </div>
          <button type="submit" disabled={loading}
            className="w-full bg-emerald-600 text-white py-2 rounded hover:bg-emerald-700 transition font-bold">
            {loading ? 'Entrando...' : 'Acessar Sistema'}
          </button>
        </form>
      </div>
    </div>
  );
};

// --- GERENCIADOR CRUD ---
const CrudManager = ({ moduleKey, onBack }) => {
  const config = MODULES[moduleKey];
  const [items, setItems] = useState([]);
  const [view, setView] = useState('list');
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [relationOptions, setRelationOptions] = useState({}); // Armazena dados de Fornecedores, Lojas, etc.

  // Busca dados principais
  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}${config.endpoint}`);
      setItems(res.data);
    } catch (err) {
      alert('Erro ao carregar lista: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Busca dados de relacionamento (ex: lista de fornecedores para preencher o select de produtos)
  const fetchRelations = async () => {
    const relationsToFetch = config.fields.filter(f => f.type === 'relation');
    const newOptions = {};
    
    for (const field of relationsToFetch) {
      const refModule = MODULES[field.refModule];
      try {
        const res = await axios.get(`${API_BASE_URL}${refModule.endpoint}`);
        newOptions[field.name] = res.data;
      } catch (err) {
        console.error(`Erro ao carregar relação ${field.name}`, err);
      }
    }
    setRelationOptions(newOptions);
  };

  useEffect(() => {
    fetchItems();
    fetchRelations();
  }, [moduleKey]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (formData[config.idField]) {
        await axios.put(`${API_BASE_URL}${config.endpoint}/${formData[config.idField]}`, formData);
      } else {
        await axios.post(`${API_BASE_URL}${config.endpoint}`, formData);
      }
      setView('list');
      fetchItems();
    } catch (err) {
      alert('Erro ao salvar: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir?')) return;
    try {
      await axios.delete(`${API_BASE_URL}${config.endpoint}/${id}`);
      fetchItems();
    } catch (err) {
      alert('Erro ao deletar: ' + err.message);
    }
  };

  const openForm = (item = {}) => {
    // Se for edição, precisamos extrair o ID do objeto se ele vier populado (ex: supplier_id: { _id: '...', name: '...' })
    const processedItem = { ...item };
    config.fields.forEach(field => {
      if (field.type === 'relation' && typeof processedItem[field.name] === 'object' && processedItem[field.name] !== null) {
        processedItem[field.name] = processedItem[field.name]._id;
      }
    });
    
    setFormData(processedItem);
    setView('form');
  };

  const formatCellValue = (item, field) => {
    const val = item[field.name];
    if (!val) return '-';
    
    // Tratamento de Objetos (Populate do Mongoose)
    if (typeof val === 'object') {
      // Tenta achar um campo de nome comum
      return val.name || val.supplier_name || val.store_name || val._id;
    }
    
    // Tratamento de Data
    if (field.type === 'date') {
      return new Date(val).toLocaleDateString('pt-BR');
    }

    return val;
  };

  if (view === 'form') {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md animate-fade-in">
        <div className="flex justify-between items-center mb-6 border-b pb-2">
          <h2 className="text-2xl font-bold text-gray-800">{formData[config.idField] ? 'Editar' : 'Novo'} {config.title}</h2>
          <button onClick={() => setView('list')} className="text-gray-500 hover:text-red-500"><X /></button>
        </div>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {config.fields.map(field => (
              <div key={field.name}>
                <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
                
                {/* INPUT TIPO SELECT (ENUM) */}
                {field.type === 'select' && (
                  <select 
                    className="w-full border rounded p-2 focus:ring-2 focus:ring-emerald-500 outline-none"
                    value={formData[field.name] || ''}
                    onChange={e => setFormData({...formData, [field.name]: e.target.value})}
                    required={field.required}
                  >
                    <option value="">Selecione...</option>
                    {field.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                )}

                {/* INPUT TIPO RELATION (Carregado do banco) */}
                {field.type === 'relation' && (
                  <select 
                    className="w-full border rounded p-2 focus:ring-2 focus:ring-emerald-500 outline-none"
                    value={formData[field.name] || ''}
                    onChange={e => setFormData({...formData, [field.name]: e.target.value})}
                    required={field.required}
                  >
                    <option value="">Selecione {field.label}...</option>
                    {(relationOptions[field.name] || []).map(opt => {
                      const refModuleConfig = MODULES[field.refModule];
                      return (
                        <option key={opt[refModuleConfig.idField]} value={opt[refModuleConfig.idField]}>
                          {opt[refModuleConfig.displayField]}
                        </option>
                      );
                    })}
                  </select>
                )}

                {/* INPUTS NORMAIS */}
                {(field.type === 'text' || field.type === 'number' || field.type === 'email' || field.type === 'password' || field.type === 'date') && (
                  <input
                    type={field.type}
                    className={`w-full border rounded p-2 focus:ring-2 focus:ring-emerald-500 outline-none ${field.readOnly ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                    value={field.type === 'date' && formData[field.name] ? formData[field.name].split('T')[0] : formData[field.name] || ''}
                    onChange={e => setFormData({...formData, [field.name]: e.target.value})}
                    required={field.required}
                    readOnly={field.readOnly}
                    placeholder={field.placeholder}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setView('list')} className="px-4 py-2 border rounded hover:bg-gray-50">Cancelar</button>
            <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 flex items-center gap-2">
              <Save size={18} /> Salvar
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 hover:bg-gray-200 rounded-full transition"><ChevronLeft /></button>
          <h2 className="text-2xl font-bold text-gray-800">Gerenciar {config.title}</h2>
        </div>
        <button onClick={() => openForm()} className="bg-emerald-600 text-white px-4 py-2 rounded hover:bg-emerald-700 flex items-center gap-2 shadow">
          <Plus size={18} /> Novo Registro
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden flex-grow">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 text-gray-600 uppercase text-xs font-semibold">
              <tr>
                {config.fields.slice(0, 5).map(f => <th key={f.name} className="p-4 border-b">{f.label}</th>)}
                <th className="p-4 border-b text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.length === 0 && !loading && (
                <tr><td colSpan="100%" className="p-8 text-center text-gray-400">Nenhum registro encontrado.</td></tr>
              )}
              {items.map(item => (
                <tr key={item[config.idField]} className="hover:bg-gray-50 transition">
                  {config.fields.slice(0, 5).map(f => (
                    <td key={f.name} className="p-4 text-sm text-gray-700 max-w-xs truncate">
                      {formatCellValue(item, f)}
                    </td>
                  ))}
                  <td className="p-4 flex justify-end gap-2">
                    <button onClick={() => openForm(item)} className="text-blue-600 hover:bg-blue-100 p-2 rounded"><Edit size={18}/></button>
                    <button onClick={() => handleDelete(item[config.idField])} className="text-red-600 hover:bg-red-100 p-2 rounded"><Trash2 size={18}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// --- APP PRINCIPAL ---
export default function App() {
  const [user, setUser] = useState(null);
  const [currentModule, setCurrentModule] = useState('dashboard');

  const menuItems = [
    { key: 'users', label: 'Usuários', icon: Users, color: 'bg-blue-500' },
    { key: 'supplier', label: 'Fornecedores', icon: Truck, color: 'bg-orange-500' },
    { key: 'store', label: 'Lojas', icon: Store, color: 'bg-purple-500' },
    { key: 'product', label: 'Produtos', icon: Package, color: 'bg-green-500' },
    { key: 'campaign', label: 'Campanhas', icon: Tags, color: 'bg-pink-500' },
    { key: 'order', label: 'Pedidos', icon: ShoppingCart, color: 'bg-teal-500' }
  ];

  if (!user) return <Login onLogin={setUser} />;

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col font-sans">
      <header className="bg-slate-800 text-white shadow-lg p-4 flex justify-between items-center sticky top-0 z-10">
        <div className="flex items-center gap-3 cursor-pointer select-none" onClick={() => setCurrentModule('dashboard')}>
          <div className="bg-emerald-500 p-1.5 rounded"><LayoutDashboard size={20} className="text-white" /></div>
          <h1 className="text-xl font-bold tracking-wide">Central de Compras</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <span className="block text-sm font-semibold">{user.name}</span>
            <span className="block text-xs text-emerald-400 font-bold uppercase tracking-wider">{user.level}</span>
          </div>
          <button onClick={() => setUser(null)} className="p-2 bg-slate-700 rounded-full hover:bg-red-600 transition shadow" title="Sair">
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <main className="flex-grow p-6 container mx-auto">
        {currentModule === 'dashboard' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in-up">
            {menuItems.map(item => (
              <button key={item.key} onClick={() => setCurrentModule(item.key)}
                className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition transform hover:-translate-y-1 text-left flex items-center gap-4 group border border-transparent hover:border-emerald-500">
                <div className={`p-4 rounded-full ${item.color} text-white shadow-sm`}>
                  <item.icon size={28} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800 group-hover:text-emerald-700 transition">{item.label}</h3>
                  <p className="text-sm text-gray-500">Gerenciar registros</p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <CrudManager moduleKey={currentModule} onBack={() => setCurrentModule('dashboard')} />
        )}
      </main>
    </div>
  );
}