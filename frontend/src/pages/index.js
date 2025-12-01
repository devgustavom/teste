import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  User, Lock, LayoutDashboard, Users, Store, 
  Truck, Package, Tags, ShoppingCart, LogOut, 
  Plus, Edit, Trash2, Save, X, ChevronLeft 
} from 'lucide-react';

// --- CONFIGURAÇÃO ---
// URL do seu Backend (conforme app.js do usuário)
const API_BASE_URL = 'http://localhost:3000/api';

// --- DEFINIÇÃO DOS MÓDULOS (Baseado nos seus Models) ---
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
    fields: [
      { name: 'name', label: 'Nome', type: 'text', required: true },
      { name: 'description', label: 'Descrição', type: 'text' },
      { name: 'price', label: 'Preço', type: 'number', required: true },
      { name: 'stock_quantity', label: 'Estoque', type: 'number', required: true },
      // Em um app real, supplier_id seria um select carregando os fornecedores
      { name: 'supplier_id', label: 'ID Fornecedor', type: 'text', required: true, placeholder: 'Cole o ID do fornecedor' },
      { name: 'status', label: 'Status', type: 'select', options: ['on', 'off'], required: true }
    ]
  },
  campaign: {
    title: 'Campanhas',
    endpoint: '/campaign',
    idField: '_id',
    fields: [
      { name: 'name', label: 'Nome Campanha', type: 'text', required: true },
      { name: 'supplier_id', label: 'ID Fornecedor', type: 'text', required: true },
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
      { name: 'store_id', label: 'ID Loja', type: 'text', required: true },
      { name: 'total_amount', label: 'Total', type: 'number', readOnly: true, placeholder: 'Calculado auto' },
      { name: 'status', label: 'Status', type: 'select', options: ['Pending', 'Shipped', 'Delivered', 'Canceled'], required: true }
    ]
  }
};

// --- COMPONENTE DE LOGIN ---
const Login = ({ onLogin }) => {
  const [form, setForm] = useState({ user: '', pwd: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Usando AXIOS conforme requisito
      const res = await axios.post(`${API_BASE_URL}/users/login`, form);
      if (res.status === 200) {
        onLogin(res.data.user);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Erro ao conectar com a API (Verifique se o backend está rodando)');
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
          {error && <div className="rounded bg-red-100 p-3 text-sm text-red-700 border-l-4 border-red-500">{error}</div>}
          
          <div>
            <label className="mb-1 block text-sm font-semibold text-gray-700">Usuário</label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              <input
                name="user"
                type="text"
                required
                className="w-full rounded border border-gray-300 py-2 pl-10 pr-3 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                placeholder="Ex: andre.ruaro"
                onChange={handleChange}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-gray-700">Senha</label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              <input
                name="pwd"
                type="password"
                required
                className="w-full rounded border border-gray-300 py-2 pl-10 pr-3 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                placeholder="********"
                onChange={handleChange}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full rounded bg-emerald-600 py-2 font-bold text-white hover:bg-emerald-700 transition ${loading ? 'opacity-50' : ''}`}
          >
            {loading ? 'Autenticando...' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  );
};

// --- COMPONENTE CRUD GENÉRICO ---
const CrudManager = ({ moduleKey, onBack }) => {
  const config = MODULES[moduleKey];
  const [items, setItems] = useState([]);
  const [view, setView] = useState('list'); // 'list' | 'form'
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

  // Carregar dados (GET)
  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}${config.endpoint}`);
      setItems(res.data);
    } catch (err) {
      alert('Erro ao buscar dados: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [moduleKey]);

  // Salvar (POST ou PUT)
  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (isEdit) {
        // PUT
        const id = formData[config.idField];
        await axios.put(`${API_BASE_URL}${config.endpoint}/${id}`, formData);
      } else {
        // POST
        await axios.post(`${API_BASE_URL}${config.endpoint}`, formData);
      }
      setView('list');
      fetchItems();
    } catch (err) {
      alert('Erro ao salvar: ' + (err.response?.data?.error || err.message));
    }
  };

  // Deletar (DELETE)
  const handleDelete = async (id) => {
    if (!window.confirm('Confirma a exclusão?')) return;
    try {
      await axios.delete(`${API_BASE_URL}${config.endpoint}/${id}`);
      fetchItems();
    } catch (err) {
      alert('Erro ao deletar: ' + err.message);
    }
  };

  const openForm = (item = null) => {
    setFormData(item || {});
    setIsEdit(!!item);
    setView('form');
  };

  // Renderização do Formulário
  if (view === 'form') {
    return (
      <div className="bg-white p-6 rounded shadow">
        <div className="flex justify-between items-center mb-6 border-b pb-4">
          <h2 className="text-xl font-bold text-emerald-800">
            {isEdit ? 'Editar' : 'Novo'} {config.title}
          </h2>
          <button onClick={() => setView('list')} className="text-gray-500 hover:text-gray-700">
            <X />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {config.fields.map((field) => (
              <div key={field.name} className="col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {field.label}
                </label>
                {field.type === 'select' ? (
                  <select
                    className="w-full border rounded p-2"
                    value={formData[field.name] || ''}
                    onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                    required={field.required}
                  >
                    <option value="">Selecione</option>
                    {field.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                ) : (
                  <input
                    type={field.type}
                    className={`w-full border rounded p-2 ${field.readOnly ? 'bg-gray-100' : ''}`}
                    value={
                      field.type === 'date' && formData[field.name] 
                        ? formData[field.name].split('T')[0] 
                        : formData[field.name] || ''
                    }
                    onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                    required={field.required}
                    readOnly={field.readOnly}
                    placeholder={field.placeholder || ''}
                  />
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-4 gap-2">
            <button
              type="button"
              onClick={() => setView('list')}
              className="px-4 py-2 border rounded text-gray-700 hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 flex items-center"
            >
              <Save size={18} className="mr-2" /> Salvar
            </button>
          </div>
        </form>
      </div>
    );
  }

  // Renderização da Lista
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="p-2 hover:bg-gray-200 rounded-full">
            <ChevronLeft />
          </button>
          <h2 className="text-2xl font-bold text-gray-800">Gerenciar {config.title}</h2>
        </div>
        <button
          onClick={() => openForm()}
          className="bg-emerald-600 text-white px-4 py-2 rounded hover:bg-emerald-700 flex items-center gap-2"
        >
          <Plus size={18} /> Novo
        </button>
      </div>

      <div className="flex-grow bg-white rounded shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 text-gray-600 uppercase text-xs font-semibold">
              <tr>
                {config.fields.slice(0, 4).map(f => (
                  <th key={f.name} className="p-4 border-b">{f.label}</th>
                ))}
                <th className="p-4 border-b text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map((item) => (
                <tr key={item[config.idField]} className="hover:bg-gray-50">
                  {config.fields.slice(0, 4).map(f => (
                    <td key={f.name} className="p-4 text-sm text-gray-700">
                      {typeof item[f.name] === 'object' && item[f.name] !== null
                        ? (item[f.name].name || item[f.name].supplier_name || 'Objeto') 
                        : item[f.name]}
                    </td>
                  ))}
                  <td className="p-4 text-right flex justify-end gap-2">
                    <button onClick={() => openForm(item)} className="text-blue-600 hover:bg-blue-50 p-1 rounded">
                      <Edit size={18} />
                    </button>
                    <button onClick={() => handleDelete(item[config.idField])} className="text-red-600 hover:bg-red-50 p-1 rounded">
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {items.length === 0 && !loading && (
                <tr>
                  <td colSpan="100%" className="p-8 text-center text-gray-400">
                    Nenhum registro encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// --- COMPONENTE PRINCIPAL (APP) ---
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

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-slate-800 text-white shadow p-4 flex justify-between items-center">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setCurrentModule('dashboard')}>
          <LayoutDashboard className="text-emerald-400" />
          <h1 className="text-xl font-bold">Central de Compras</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <span className="block text-sm font-medium">{user.name}</span>
            <span className="block text-xs text-gray-400 uppercase">{user.level}</span>
          </div>
          <button 
            onClick={() => setUser(null)} 
            className="p-2 bg-slate-700 rounded-full hover:bg-red-600 transition"
            title="Sair"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      {/* Conteúdo */}
      <main className="flex-grow p-6 container mx-auto">
        {currentModule === 'dashboard' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {menuItems.map((item) => (
              <button
                key={item.key}
                onClick={() => setCurrentModule(item.key)}
                className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition transform hover:-translate-y-1 text-left flex items-start gap-4 group"
              >
                <div className={`p-3 rounded-lg ${item.color} text-white`}>
                  <item.icon size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800 group-hover:text-emerald-600">
                    {item.label}
                  </h3>
                  <p className="text-sm text-gray-500">Gerenciar cadastros</p>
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