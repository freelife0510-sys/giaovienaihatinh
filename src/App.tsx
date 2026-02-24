import { useState, useEffect } from 'react';
import {
  Search,
  X,
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  Shield,
  LayoutGrid,
  Zap,
  Star,
  ArrowRight,
  Menu,
  Save,
  Grid
} from 'lucide-react';

// ==================== TYPES ====================
interface AppData {
  id: string;
  title: string;
  description: string;
  image: string;
  url: string;
  category: string;
  badge?: string;
}

interface AppModalProps {
  app?: AppData;
  onClose: () => void;
  onSave: (app: AppData) => void;
}

interface ConfirmModalProps {
  app: AppData;
  onClose: () => void;
  onConfirm: () => void;
}

type ModalState = 
  | { type: 'add'; app?: undefined }
  | { type: 'edit'; app: AppData }
  | { type: 'delete'; app: AppData }
  | null;

// ==================== INITIAL DATA ====================
const INITIAL_APPS: AppData[] = [
  {
    id: "1",
    title: "MathSolver Pro",
    description: "Công cụ giải toán thông minh hỗ trợ từ cơ bản đến nâng cao, tích hợp AI giải thích từng bước chi tiết.",
    image: "https://placehold.co/400x240/6366f1/ffffff?text=MathSolver+Pro",
    url: "https://example.com/mathsolver",
    category: "Toán học",
    badge: "MIỄN PHÍ",
  },
  {
    id: "2",
    title: "EnglishMaster",
    description: "Nền tảng học tiếng Anh toàn diện với bài tập ngữ pháp, từ vựng và luyện nghe theo chuẩn IELTS/TOEIC.",
    image: "https://placehold.co/400x240/0ea5e9/ffffff?text=EnglishMaster",
    url: "https://example.com/englishmaster",
    category: "Tiếng Anh",
    badge: "VIP",
  },
  {
    id: "3",
    title: "ExamBuilder",
    description: "Tạo đề thi tự động theo chuẩn Bộ GD&ĐT, hỗ trợ nhiều môn học, xuất file Word/PDF chỉ trong vài giây.",
    image: "https://placehold.co/400x240/10b981/ffffff?text=ExamBuilder",
    url: "https://example.com/exambuilder",
    category: "Tạo đề thi",
    badge: "MỚI",
  },
  {
    id: "4",
    title: "PhysicsLab",
    description: "Phòng thí nghiệm vật lý ảo với mô phỏng 3D trực quan, giúp học sinh hiểu sâu các hiện tượng vật lý.",
    image: "https://placehold.co/400x240/f59e0b/ffffff?text=PhysicsLab",
    url: "https://example.com/physicslab",
    category: "Vật lý",
    badge: "MIỄN PHÍ",
  },
  {
    id: "5",
    title: "VocabBoost",
    description: "Ứng dụng học từ vựng tiếng Anh theo phương pháp Spaced Repetition, tối ưu hóa trí nhớ dài hạn.",
    image: "https://placehold.co/400x240/8b5cf6/ffffff?text=VocabBoost",
    url: "https://example.com/vocabboost",
    category: "Tiếng Anh",
    badge: "VIP",
  },
  {
    id: "6",
    title: "AlgebraWiz",
    description: "Giải phương trình đại số, hệ phương trình và bất phương trình với biểu đồ minh họa sinh động.",
    image: "https://placehold.co/400x240/ec4899/ffffff?text=AlgebraWiz",
    url: "https://example.com/algebrawiz",
    category: "Toán học",
    badge: "MIỄN PHÍ",
  },
];

const CATEGORIES = ["Tất cả", "Toán học", "Tiếng Anh", "Tạo đề thi", "Vật lý"];

const BADGE_STYLES: Record<string, string> = {
  "MIỄN PHÍ": "bg-emerald-500 text-white",
  "VIP": "bg-gradient-to-r from-yellow-400 to-orange-500 text-white",
  "MỚI": "bg-gradient-to-r from-blue-500 to-cyan-500 text-white",
  "HOT": "bg-gradient-to-r from-red-500 to-pink-500 text-white",
};

// ==================== STORAGE HELPERS ====================
const STORAGE_KEY = "app_portal_data";
const loadApps = (): AppData[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : INITIAL_APPS;
  } catch { return INITIAL_APPS; }
};
const saveAppsToStorage = (apps: AppData[]) => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(apps)); } catch (e) { console.error(e); }
};

// ==================== COMPONENTS ====================

// --- Badge ---
const BadgeComponent = ({ badge }: { badge?: string }) => {
  if (!badge) return null;
  const style = BADGE_STYLES[badge] || "bg-gray-500 text-white";
  return (
    <span className={`absolute top-3 left-3 px-2 py-0.5 rounded-full text-xs font-bold shadow-lg ${style}`}>
      {badge}
    </span>
  );
};

// --- App Card ---
const AppCard = ({ app }: { app: AppData }) => (
  <div className="group relative bg-white/80 backdrop-blur-sm rounded-2xl shadow-md hover:shadow-2xl border border-white/60 overflow-hidden transition-all duration-300 hover:-translate-y-1 flex flex-col h-full">
    <div className="relative overflow-hidden h-44 shrink-0">
      <img
        src={app.image}
        alt={app.title}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        onError={(e) => { (e.target as HTMLImageElement).src = `https://placehold.co/400x240/6366f1/ffffff?text=${encodeURIComponent(app.title)}`; }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      <BadgeComponent badge={app.badge} />
      <span className="absolute top-3 right-3 bg-black/30 backdrop-blur-sm text-white text-xs px-2 py-0.5 rounded-full">
        {app.category}
      </span>
    </div>
    <div className="p-5 flex flex-col flex-1">
      <h3 className="font-bold text-gray-800 text-lg mb-1 group-hover:text-indigo-600 transition-colors">{app.title}</h3>
      <p className="text-gray-500 text-sm leading-relaxed flex-1 line-clamp-2 mb-4">{app.description}</p>
      <a
        href={app.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-auto flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white text-sm font-semibold py-2.5 rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-indigo-200 active:scale-95"
      >
        Truy cập ngay <ArrowRight size={18} />
      </a>
    </div>
  </div>
);

// --- Modal Form ---
const AppModal = ({ app, onClose, onSave }: AppModalProps) => {
  const [form, setForm] = useState<AppData>(
    app || { id: "", title: "", description: "", image: "", url: "", category: "Toán học", badge: "MIỄN PHÍ" }
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onSave({ ...form, id: app?.id || Date.now().toString() });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
          <h2 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            {app ? "✏️ Chỉnh sửa App" : "➕ Thêm App mới"}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-500">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {[
            { label: "Tên App *", name: "title", placeholder: "VD: MathSolver Pro" },
            { label: "Link Ảnh", name: "image", placeholder: "https://..." },
            { label: "Link URL", name: "url", placeholder: "https://..." },
          ].map(({ label, name, placeholder }) => (
            <div key={name}>
              <label className="block text-sm font-semibold text-gray-700 mb-1">{label}</label>
              <input
                name={name}
                value={(form as any)[name]}
                onChange={handleChange}
                placeholder={placeholder}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition"
              />
            </div>
          ))}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Mô tả</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              placeholder="Mô tả ngắn về ứng dụng..."
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Danh mục</label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 transition bg-white"
              >
                {CATEGORIES.filter((c) => c !== "Tất cả").map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
                <option value="Khác">Khác</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Badge</label>
              <select
                name="badge"
                value={form.badge || ""}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 transition bg-white"
              >
                {Object.keys(BADGE_STYLES).map((b) => <option key={b} value={b}>{b}</option>)}
                <option value="">Không có</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold hover:from-indigo-600 hover:to-purple-700 transition flex items-center justify-center gap-2 shadow-lg shadow-indigo-200"
            >
              <Save size={18} /> Lưu lại
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- Confirm Delete Modal ---
const ConfirmModal = ({ app, onClose, onConfirm }: ConfirmModalProps) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center animate-in fade-in zoom-in duration-200">
      <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <Trash2 className="text-red-500" size={32} />
      </div>
      <h3 className="text-lg font-bold text-gray-800 mb-2">Xác nhận xóa</h3>
      <p className="text-gray-500 text-sm mb-6">Bạn có chắc muốn xóa <strong>"{app.title}"</strong>? Hành động này không thể hoàn tác.</p>
      <div className="flex gap-3">
        <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition">Hủy</button>
        <button onClick={onConfirm} className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-semibold transition shadow-lg shadow-red-200">Xóa</button>
      </div>
    </div>
  </div>
);

// ==================== MAIN APP ====================
export default function App() {
  const [apps, setApps] = useState<AppData[]>(loadApps);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeCategory, setActiveCategory] = useState("Tất cả");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<ModalState>(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => { saveAppsToStorage(apps); }, [apps]);

  const filteredApps = apps.filter((app) => {
    const matchCat = activeCategory === "Tất cả" || app.category === activeCategory;
    const matchSearch = app.title.toLowerCase().includes(search.toLowerCase()) ||
      app.description.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleSave = (appData: AppData) => {
    setApps((prev) => {
      if (modal?.type === 'edit' && modal.app) {
        return prev.map((a) => (a.id === appData.id ? appData : a));
      }
      return [...prev, appData];
    });
    setModal(null);
  };

  const handleDelete = () => {
    if (modal?.type === 'delete' && modal.app) {
      setApps((prev) => prev.filter((a) => a.id !== modal.app.id));
    }
    setModal(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 font-sans text-gray-900">
      {/* ===== HEADER ===== */}
      <header className="sticky top-0 z-40 bg-white/70 backdrop-blur-xl border-b border-white/50 shadow-sm transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => { setIsAdmin(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
              <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
                <LayoutGrid className="text-white" size={20} />
              </div>
              <span className="font-extrabold text-xl bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                AppPortal
              </span>
            </div>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-6">
              <button onClick={() => { setIsAdmin(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className={`font-medium transition-colors text-sm ${!isAdmin ? 'text-indigo-600' : 'text-gray-600 hover:text-indigo-600'}`}>
                Ứng dụng
              </button>
              <a href="#about" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors text-sm">Giới thiệu</a>
              <button
                onClick={() => setIsAdmin(!isAdmin)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  isAdmin
                    ? "bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg shadow-orange-200"
                    : "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-200 hover:shadow-xl hover:-translate-y-0.5"
                }`}
              >
                <Shield size={16} />
                {isAdmin ? "Thoát Admin" : "Admin"}
              </button>
            </nav>

            {/* Mobile menu btn */}
            <button className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg" onClick={() => setMobileMenu(!mobileMenu)}>
              <Menu size={24} />
            </button>
          </div>
        </div>
        {/* Mobile Menu */}
        {mobileMenu && (
          <div className="md:hidden bg-white/90 backdrop-blur-xl border-t border-gray-100 px-4 py-3 space-y-2 absolute w-full shadow-lg">
            <button className="block w-full text-left py-2 text-gray-700 font-medium hover:text-indigo-600" onClick={() => { setIsAdmin(false); setMobileMenu(false); }}>
              Ứng dụng
            </button>
            <button
              onClick={() => { setIsAdmin(!isAdmin); setMobileMenu(false); }}
              className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold ${
                isAdmin ? "bg-orange-500 text-white" : "bg-indigo-600 text-white"
              }`}
            >
              <Shield size={16} /> {isAdmin ? "Thoát Admin" : "Chế độ Admin"}
            </button>
          </div>
        )}
      </header>

      {/* ===== ADMIN MODE ===== */}
      {isAdmin ? (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-[calc(100vh-64px)] animate-in fade-in duration-300">
          {/* Admin Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-800 flex items-center gap-3">
                <Shield className="text-indigo-600" size={32} /> 
                Bảng điều khiển Admin
              </h1>
              <p className="text-gray-500 mt-1 ml-11">Quản lý toàn bộ ứng dụng trong hệ thống</p>
            </div>
            <button
              onClick={() => setModal({ type: "add" })}
              className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-indigo-200 hover:shadow-xl transition-all hover:-translate-y-0.5 active:scale-95"
            >
              <Plus size={20} /> Thêm App mới
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            {[
              { label: "Tổng App", value: apps.length, color: "from-indigo-500 to-purple-600" },
              { label: "Miễn phí", value: apps.filter(a => a.badge === "MIỄN PHÍ").length, color: "from-emerald-400 to-teal-500" },
              { label: "VIP", value: apps.filter(a => a.badge === "VIP").length, color: "from-yellow-400 to-orange-500" },
              { label: "Danh mục", value: [...new Set(apps.map(a => a.category))].length, color: "from-pink-500 to-rose-500" },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 border border-white/60 shadow-sm hover:shadow-md transition-shadow">
                <div className={`text-3xl font-extrabold bg-gradient-to-r ${color} bg-clip-text text-transparent`}>{value}</div>
                <div className="text-gray-500 text-sm mt-1 font-medium">{label}</div>
              </div>
            ))}
          </div>

          {/* Table */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-white/60 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-100">
                    {["Ứng dụng", "Danh mục", "Badge", "URL", "Thao tác"].map((h) => (
                      <th key={h} className="text-left px-5 py-4 font-semibold text-gray-600 uppercase tracking-wider text-xs">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {apps.map((app, i) => (
                    <tr key={app.id} className={`border-b border-gray-50 hover:bg-indigo-50/30 transition-colors ${i % 2 === 0 ? "" : "bg-gray-50/30"}`}>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={app.image}
                            alt={app.title}
                            className="w-10 h-10 rounded-xl object-cover shadow-sm border border-gray-100"
                            onError={(e) => { (e.target as HTMLImageElement).src = `https://placehold.co/40x40/6366f1/ffffff?text=${app.title[0]}`; }}
                          />
                          <div>
                            <div className="font-bold text-gray-800">{app.title}</div>
                            <div className="text-gray-400 text-xs line-clamp-1 max-w-xs">{app.description}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap">{app.category}</span>
                      </td>
                      <td className="px-5 py-4">
                        {app.badge && (
                          <span className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap ${BADGE_STYLES[app.badge] || "bg-gray-200 text-gray-700"}`}>
                            {app.badge}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <a href={app.url} target="_blank" rel="noopener noreferrer" className="text-indigo-500 hover:text-indigo-700 flex items-center gap-1 transition-colors group">
                          <ExternalLink size={14} className="group-hover:scale-110 transition-transform" /> 
                          <span className="max-w-[120px] truncate underline decoration-transparent group-hover:decoration-indigo-300 underline-offset-2 transition-all">Link</span>
                        </a>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setModal({ type: "edit", app })}
                            className="p-2 bg-indigo-100 hover:bg-indigo-200 text-indigo-600 rounded-lg transition-colors"
                            title="Chỉnh sửa"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => setModal({ type: "delete", app })}
                            className="p-2 bg-red-100 hover:bg-red-200 text-red-600 rounded-lg transition-colors"
                            title="Xóa"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {apps.length === 0 && (
                <div className="text-center py-16 text-gray-400">
                  <div className="text-5xl mb-3 opacity-50">📭</div>
                  <p>Chưa có ứng dụng nào. Hãy thêm mới!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* ===== HERO SECTION ===== */}
          <section className="relative overflow-hidden pt-20 pb-24 px-4">
            {/* BG Blobs */}
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-300/30 rounded-full blur-3xl -translate-y-1/2 animate-pulse" style={{ animationDuration: '8s' }} />
            <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-purple-300/30 rounded-full blur-3xl translate-y-1/2 animate-pulse" style={{ animationDuration: '10s', animationDelay: '1s' }} />

            <div className="relative max-w-4xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 bg-white/70 backdrop-blur-sm border border-indigo-200 text-indigo-600 text-sm font-semibold px-4 py-2 rounded-full mb-6 shadow-sm hover:scale-105 transition-transform cursor-default">
                <Zap size={16} className="fill-indigo-600" /> Khám phá {apps.length}+ ứng dụng giáo dục
              </div>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-gray-900 leading-tight mb-6 tracking-tight">
                Cổng thông tin{" "}
                <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                  Ứng dụng
                </span>
                <br />Giáo dục
              </h1>
              <p className="text-gray-500 text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
                Tổng hợp các công cụ học tập thông minh, giúp học sinh và giáo viên nâng cao hiệu quả dạy và học mỗi ngày.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <a
                  href="#apps"
                  className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-8 py-3.5 rounded-2xl font-bold text-base shadow-xl shadow-indigo-200 hover:shadow-2xl hover:-translate-y-1 transition-all duration-200"
                >
                  Khám phá ngay <ArrowRight size={20} />
                </a>
                <button className="inline-flex items-center justify-center gap-2 bg-white/80 backdrop-blur-sm border border-gray-200 text-gray-700 px-8 py-3.5 rounded-2xl font-bold text-base hover:bg-white hover:shadow-lg hover:-translate-y-1 transition-all duration-200">
                  <Star size={20} className="text-yellow-500 fill-yellow-500" /> Xem nổi bật
                </button>
              </div>

              {/* Stats row */}
              <div className="mt-16 grid grid-cols-3 gap-6 max-w-lg mx-auto divide-x divide-gray-200/50">
                {[
                  { value: `${apps.length}+`, label: "Ứng dụng" },
                  { value: `${CATEGORIES.length - 1}+`, label: "Danh mục" },
                  { value: "100%", label: "Miễn phí" },
                ].map(({ value, label }) => (
                  <div key={label} className="text-center px-2">
                    <div className="text-3xl font-extrabold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">{value}</div>
                    <div className="text-gray-500 text-sm mt-1 font-medium">{label}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ===== APPS SECTION ===== */}
          <section id="apps" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
            {/* Search + Filter */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              {/* Search */}
              <div className="relative flex-1 group">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors">
                  <Search size={20} />
                </span>
                <input
                  type="text"
                  placeholder="Tìm kiếm ứng dụng..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-11 pr-10 py-3 bg-white/80 backdrop-blur-sm border border-white/60 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition text-sm"
                />
                {search && (
                  <button onClick={() => setSearch("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition">
                    <X size={16} />
                  </button>
                )}
              </div>
              {/* Category Filter */}
              <div className="flex gap-2 flex-wrap">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
                      activeCategory === cat
                        ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-200 scale-105"
                        : "bg-white/80 backdrop-blur-sm border border-white/60 text-gray-600 hover:border-indigo-300 hover:text-indigo-600 hover:bg-white"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Results count */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-gray-500 text-sm">
                Hiển thị <strong className="text-gray-900">{filteredApps.length}</strong> ứng dụng
                {activeCategory !== "Tất cả" && <> trong danh mục <strong className="text-indigo-600">{activeCategory}</strong></>}
                {search && <> khớp với "<strong className="text-indigo-600">{search}</strong>"</>}
              </p>
            </div>

            {/* Grid */}
            {filteredApps.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredApps.map((app) => <AppCard key={app.id} app={app} />)}
              </div>
            ) : (
              <div className="text-center py-24 bg-white/50 backdrop-blur-sm rounded-3xl border border-white/60">
                <div className="text-6xl mb-4 opacity-50">🔍</div>
                <h3 className="text-xl font-bold text-gray-700 mb-2">Không tìm thấy kết quả</h3>
                <p className="text-gray-400">Thử thay đổi từ khóa hoặc danh mục khác nhé!</p>
                <button
                  onClick={() => { setSearch(""); setActiveCategory("Tất cả"); }}
                  className="mt-6 px-6 py-2.5 bg-indigo-100 text-indigo-600 rounded-xl font-semibold hover:bg-indigo-200 transition"
                >
                  Xem tất cả
                </button>
              </div>
            )}
          </section>
        </>
      )}

      {/* ===== FOOTER ===== */}
      <footer id="about" className="bg-white/70 backdrop-blur-xl border-t border-white/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                  <LayoutGrid className="text-white" size={18} />
                </div>
                <span className="font-extrabold text-lg bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">AppPortal</span>
              </div>
              <p className="text-gray-500 text-sm leading-relaxed">Cổng thông tin ứng dụng giáo dục hàng đầu, kết nối học sinh và giáo viên với các công cụ học tập hiện đại.</p>
            </div>
            <div>
              <h4 className="font-bold text-gray-800 mb-4">Danh mục</h4>
              <ul className="space-y-2">
                {CATEGORIES.filter(c => c !== "Tất cả").map(c => (
                  <li key={c}>
                    <button onClick={() => { setActiveCategory(c); setIsAdmin(false); window.scrollTo({ top: document.getElementById('apps')?.offsetTop || 0, behavior: 'smooth' }); }} className="text-gray-500 hover:text-indigo-600 text-sm transition-colors flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
                      {c}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-gray-800 mb-4">Thống kê hệ thống</h4>
              <ul className="space-y-3 text-sm text-gray-500">
                <li className="flex items-center gap-2"><Grid size={16} className="text-indigo-500" /> {apps.length} ứng dụng</li>
                <li className="flex items-center gap-2"><Zap size={16} className="text-emerald-500" /> {apps.filter(a => a.badge === "MIỄN PHÍ").length} miễn phí</li>
                <li className="flex items-center gap-2"><Star size={16} className="text-yellow-500" /> {apps.filter(a => a.badge === "VIP").length} VIP</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-200/60 mt-10 pt-6 text-center text-gray-400 text-sm">
            © 2025 AppPortal. Được xây dựng với ❤️ bằng React + TypeScript + Tailwind CSS
          </div>
        </div>
      </footer>

      {/* ===== MODALS ===== */}
      {(modal?.type === "add" || modal?.type === "edit") && (
        <AppModal
          app={modal.app}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
      {modal?.type === "delete" && modal.app && (
        <ConfirmModal
          app={modal.app}
          onClose={() => setModal(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}
