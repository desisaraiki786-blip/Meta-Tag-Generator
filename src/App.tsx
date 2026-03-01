/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate, useLocation } from 'react-router-dom';
import { 
  Search, Menu, X, Sun, Moon, LayoutGrid, TrendingUp, 
  Settings, Plus, Trash2, Edit3, Save, Sparkles, 
  ChevronRight, Star, Eye, Share2, Info, Shield, FileText, Mail
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import ReactMarkdown from 'react-markdown';

// --- UTILS ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- TYPES ---
interface Tool {
  id: number;
  name: string;
  slug: string;
  category: string;
  description: string;
  thumbnail: string;
  code_html: string;
  code_css: string;
  code_js: string;
  article_content: string;
  meta_title: string;
  meta_description: string;
  faqs?: string; // Stored as JSON string
  views: number;
  rating: number;
}

interface Category {
  id: number;
  name: string;
}

// --- COMPONENTS ---

const Navbar = ({ darkMode, setDarkMode }: { darkMode: boolean, setDarkMode: (v: boolean) => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <nav className="w-full bg-[#23282d] text-white">
      <div className="container mx-auto px-4 flex h-12 items-center justify-between text-sm">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2 font-bold hover:text-primary transition-colors">
            <LayoutGrid size={16} />
            <span>OmniTool Pro</span>
          </Link>
          <div className="hidden md:flex items-center gap-4 text-gray-300">
            <Link to="/" className="hover:text-white">Visit Site</Link>
            {isAdmin && <Link to="/admin/dashboard" className="hover:text-white">Dashboard</Link>}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => setDarkMode(!darkMode)} className="hover:text-primary">
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <span className="text-gray-400">Howdy, Admin</span>
        </div>
      </div>
      <div className="bg-white text-foreground border-b border-border">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <Link to="/" className="text-3xl font-serif font-bold tracking-tight">
            OmniTool <span className="text-primary">CMS</span>
          </Link>
          <div className="hidden md:flex items-center gap-8 font-medium">
            <Link to="/" className="hover:text-primary">Home</Link>
            <Link to="/tools" className="hover:text-primary">Tools Directory</Link>
            <Link to="/about" className="hover:text-primary">About</Link>
            <Link to="/contact" className="hover:text-primary">Contact</Link>
          </div>
          <button className="md:hidden p-2" onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-b bg-background px-4 py-4 flex flex-col gap-4"
          >
            <Link to="/" onClick={() => setIsOpen(false)}>Home</Link>
            <Link to="/tools" onClick={() => setIsOpen(false)}>All Tools</Link>
            <Link to="/about" onClick={() => setIsOpen(false)}>About</Link>
            <button onClick={() => { setDarkMode(!darkMode); setIsOpen(false); }} className="flex items-center gap-2">
              {darkMode ? <Sun size={20} /> : <Moon size={20} />} Toggle Theme
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Footer = () => (
  <footer className="border-t bg-muted/30 py-12 mt-20">
    <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
      <div className="col-span-1 md:col-span-2">
        <Link to="/" className="font-bold text-xl mb-4 block">OmniTool Pro</Link>
        <p className="text-muted-foreground max-w-sm">
          The ultimate collection of free online tools for developers, writers, and digital creators. 
          Fast, secure, and always free.
        </p>
      </div>
      <div>
        <h4 className="font-semibold mb-4">Quick Links</h4>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li><Link to="/privacy-policy" className="hover:text-primary">Privacy Policy</Link></li>
          <li><Link to="/terms" className="hover:text-primary">Terms of Service</Link></li>
          <li><Link to="/contact" className="hover:text-primary">Contact Us</Link></li>
          <li><Link to="/about" className="hover:text-primary">About Us</Link></li>
        </ul>
      </div>
      <div>
        <h4 className="font-semibold mb-4">Categories</h4>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li><Link to="/category/SEO" className="hover:text-primary">SEO Tools</Link></li>
          <li><Link to="/category/Development" className="hover:text-primary">Dev Tools</Link></li>
          <li><Link to="/category/Writing" className="hover:text-primary">Writing Tools</Link></li>
        </ul>
      </div>
    </div>
    <div className="container mx-auto px-4 mt-12 pt-8 border-t text-center text-sm text-muted-foreground">
      © {new Date().getFullYear()} OmniTool Pro. All rights reserved.
    </div>
  </footer>
);

const AdPlaceholder = ({ position }: { position: 'header' | 'sidebar' | 'footer' | 'content' }) => (
  <div className={cn(
    "bg-muted/50 border-2 border-dashed border-muted flex items-center justify-center text-muted-foreground text-xs font-mono rounded-lg overflow-hidden",
    position === 'header' && "w-full h-24 mb-8",
    position === 'sidebar' && "w-full aspect-[4/5] my-4",
    position === 'footer' && "w-full h-32 mt-8",
    position === 'content' && "w-full h-48 my-8"
  )}>
    <div className="text-center">
      <p>AD UNIT: {position.toUpperCase()}</p>
      <p className="opacity-50 mt-1">Place your AdSense code here</p>
    </div>
  </div>
);

// --- PAGES ---

const HomePage = () => {
  const [tools, setTools] = useState<Tool[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/tools').then(res => res.json()).then(setTools);
    fetch('/api/categories').then(res => res.json()).then(setCategories);
  }, []);

  const filteredTools = useMemo(() => {
    return tools.filter(t => 
      t.name.toLowerCase().includes(search.toLowerCase()) || 
      t.category.toLowerCase().includes(search.toLowerCase())
    );
  }, [tools, search]);

  return (
    <div className="bg-accent/30 min-h-screen">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Main Content: Blog Feed Style */}
          <main className="lg:col-span-8 space-y-12">
            <section className="bg-card p-8 border border-border shadow-sm">
              <h1 className="text-4xl font-serif font-bold mb-4">Welcome to OmniTool Pro</h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Your daily destination for professional-grade digital tools. We provide a curated collection of utilities for developers, designers, and content creators.
              </p>
            </section>

            <div className="space-y-12">
              {filteredTools.map(tool => (
                <article key={tool.id} className="bg-card border border-border overflow-hidden group">
                  <div className="grid grid-cols-1 md:grid-cols-5">
                    <div className="md:col-span-2 aspect-video md:aspect-auto bg-muted overflow-hidden">
                      <img 
                        src={tool.thumbnail || `https://picsum.photos/seed/${tool.slug}/600/400`} 
                        alt={tool.name}
                        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-700"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="md:col-span-3 p-8 flex flex-col justify-center">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary mb-3">
                        <Link to={`/category/${tool.category}`} className="hover:underline">{tool.category}</Link>
                        <span className="text-border">•</span>
                        <span>{new Date().toLocaleDateString()}</span>
                      </div>
                      <h2 className="text-3xl font-serif font-bold mb-4 group-hover:text-primary transition-colors">
                        <Link to={`/tools/${tool.slug}`}>{tool.name}</Link>
                      </h2>
                      <p className="text-muted-foreground mb-6 line-clamp-3 leading-relaxed">
                        {tool.description || "Discover how this professional tool can streamline your workflow and boost productivity."}
                      </p>
                      <Link to={`/tools/${tool.slug}`} className="inline-flex items-center gap-2 font-bold text-sm uppercase tracking-wider text-primary hover:gap-3 transition-all">
                        Use Tool <ChevronRight size={16} />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </main>

          {/* Sidebar: Classic WP Widgets */}
          <aside className="lg:col-span-4 space-y-12">
            <div className="wp-sidebar-widget">
              <h3 className="wp-sidebar-title">Search Tools</h3>
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="Search..." 
                  className="w-full px-4 py-3 border border-border bg-background outline-none focus:border-primary"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
              </div>
            </div>

            <div className="wp-sidebar-widget">
              <h3 className="wp-sidebar-title">Categories</h3>
              <ul className="space-y-3">
                {categories.map(cat => (
                  <li key={cat.id} className="flex items-center justify-between group">
                    <Link to={`/category/${cat.name}`} className="text-muted-foreground group-hover:text-primary transition-colors">
                      {cat.name}
                    </Link>
                    <span className="text-xs bg-muted px-2 py-1 rounded text-muted-foreground">12</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="wp-sidebar-widget">
              <h3 className="wp-sidebar-title">Popular Tools</h3>
              <div className="space-y-6">
                {tools.slice(0, 4).map(tool => (
                  <Link key={tool.id} to={`/tools/${tool.slug}`} className="flex gap-4 group">
                    <div className="w-20 h-16 bg-muted shrink-0 overflow-hidden">
                      <img src={tool.thumbnail || `https://picsum.photos/seed/${tool.slug}/100/80`} className="object-cover w-full h-full" referrerPolicy="no-referrer" />
                    </div>
                    <div>
                      <h4 className="font-serif font-bold text-sm group-hover:text-primary transition-colors leading-tight">{tool.name}</h4>
                      <p className="text-xs text-muted-foreground mt-1">{tool.views} views</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <AdPlaceholder position="sidebar" />
          </aside>
        </div>
      </div>
    </div>
  );
};

const ToolPage = () => {
  const { slug } = useParams();
  const [tool, setTool] = useState<Tool | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/tools/${slug}`)
      .then(res => res.json())
      .then(data => {
        setTool(data);
        setLoading(false);
      });
  }, [slug]);

  if (loading) return <div className="container mx-auto p-20 text-center">Loading tool...</div>;
  if (!tool) return <div className="container mx-auto p-20 text-center">Tool not found.</div>;

  const faqs = tool.faqs ? JSON.parse(tool.faqs) : [];

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map((f: any) => ({
      "@type": "Question",
      "name": f.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": f.answer
      }
    }))
  };

  return (
    <div className="bg-accent/30 min-h-screen py-12">
      {/* Schema Markup */}
      <script type="application/ld+json">
        {JSON.stringify(faqSchema)}
      </script>
      
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
          <main className="lg:col-span-8 space-y-12">
            <article className="bg-card border border-border p-8 md:p-12 shadow-sm">
              <header className="mb-12">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary mb-4">
                  <Link to="/" className="hover:underline">Home</Link>
                  <ChevronRight size={12} />
                  <Link to={`/category/${tool.category}`} className="hover:underline">{tool.category}</Link>
                </div>
                <h1 className="text-5xl font-serif font-bold mb-6 leading-tight">{tool.name}</h1>
                <div className="flex items-center gap-6 text-sm text-muted-foreground border-y py-4">
                  <span className="flex items-center gap-2"><Eye size={16} /> {tool.views} Views</span>
                  <span className="flex items-center gap-2"><Star size={16} className="text-yellow-500 fill-current" /> 4.8 Rating</span>
                  <span>Published: {new Date().toLocaleDateString()}</span>
                </div>
              </header>

              <div className="mb-12">
                <img 
                  src={tool.thumbnail || `https://picsum.photos/seed/${tool.slug}/1200/600`} 
                  alt={tool.name} 
                  className="w-full aspect-video object-cover border border-border mb-8"
                  referrerPolicy="no-referrer"
                />
                <p className="text-xl text-muted-foreground leading-relaxed italic border-l-4 border-primary pl-6 py-2">
                  {tool.description}
                </p>
              </div>

              {/* Tool Interface */}
              <div className="bg-muted/30 border border-border p-8 mb-12">
                <h3 className="text-2xl font-serif font-bold mb-8 text-center">Interactive {tool.name}</h3>
                <iframe 
                  title={tool.name}
                  srcDoc={`
                    <!DOCTYPE html>
                    <html>
                      <head>
                        <style>
                          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 20px; color: #2c3338; background: transparent; }
                          ${tool.code_css}
                        </style>
                      </head>
                      <body>
                        ${tool.code_html}
                        <script>${tool.code_js}<\/script>
                      </body>
                    </html>
                  `}
                  className="w-full h-[500px] border-none bg-white shadow-inner"
                />
              </div>

              <div className="markdown-body">
                <ReactMarkdown>{tool.article_content || "# About this tool\nThis tool helps you perform tasks efficiently."}</ReactMarkdown>
              </div>

              {/* FAQs */}
              {faqs.length > 0 && (
                <section className="mt-16 pt-12 border-t space-y-8">
                  <h2 className="text-3xl font-serif font-bold">Frequently Asked Questions</h2>
                  <div className="space-y-8">
                    {faqs.map((faq: any, idx: number) => (
                      <div key={idx} className="space-y-3">
                        <h3 className="text-xl font-bold text-foreground">{faq.question}</h3>
                        <p className="text-muted-foreground leading-relaxed text-lg">{faq.answer}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </article>
          </main>

          <aside className="lg:col-span-4 space-y-12">
            <div className="wp-sidebar-widget">
              <h3 className="wp-sidebar-title">How to Use</h3>
              <ul className="space-y-4 text-muted-foreground">
                <li className="flex gap-3">
                  <span className="font-bold text-primary">01.</span>
                  <span>Enter your data in the interactive tool area.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-primary">02.</span>
                  <span>Configure options to suit your needs.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-primary">03.</span>
                  <span>Click process and get your results instantly.</span>
                </li>
              </ul>
            </div>

            <AdPlaceholder position="sidebar" />

            <div className="wp-sidebar-widget">
              <h3 className="wp-sidebar-title">Share this Tool</h3>
              <div className="grid grid-cols-2 gap-4">
                <button className="bg-[#1877f2] text-white py-2 rounded font-bold text-sm">Facebook</button>
                <button className="bg-[#1da1f2] text-white py-2 rounded font-bold text-sm">Twitter</button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

// --- ADMIN PANEL ---

const AdminLogin = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (data.success) {
      localStorage.setItem('admin_token', data.token);
      navigate('/admin/dashboard');
    } else {
      alert('Invalid credentials');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-card border rounded-2xl p-8 shadow-xl"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Shield size={32} />
          </div>
          <h2 className="text-2xl font-bold">Admin Portal</h2>
          <p className="text-muted-foreground">Secure access to tool management</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Username</label>
            <input 
              type="text" 
              className="w-full px-4 py-2 rounded-lg border bg-background outline-none focus:ring-2 focus:ring-primary"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Password</label>
            <input 
              type="password" 
              className="w-full px-4 py-2 rounded-lg border bg-background outline-none focus:ring-2 focus:ring-primary"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-bold hover:opacity-90 transition-opacity">
            Sign In
          </button>
        </form>
      </motion.div>
    </div>
  );
};

const AdminDashboard = () => {
  const [tools, setTools] = useState<Tool[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingTool, setEditingTool] = useState<Partial<Tool> | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    fetch('/api/tools').then(res => res.json()).then(setTools);
    fetch('/api/categories').then(res => res.json()).then(setCategories);
  }, []);

  const handleSave = async () => {
    const method = editingTool?.id ? 'PUT' : 'POST';
    const url = editingTool?.id ? `/api/tools/${editingTool.id}` : '/api/tools';
    
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editingTool)
    });
    
    if (res.ok) {
      setIsAdding(false);
      setEditingTool(null);
      fetch('/api/tools').then(res => res.json()).then(setTools);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this tool?')) {
      await fetch(`/api/tools/${id}`, { method: 'DELETE' });
      fetch('/api/tools').then(res => res.json()).then(setTools);
    }
  };

  const generateArticle = async () => {
    if (!editingTool?.name) return alert('Enter tool name first');
    setIsGenerating(true);
    try {
      const res = await fetch('/api/ai/generate-article', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toolName: editingTool.name, category: editingTool.category })
      });
      const data = await res.json();
      setEditingTool(prev => ({ 
        ...prev, 
        article_content: data.article,
        meta_title: data.meta_title,
        meta_description: data.meta_description,
        faqs: JSON.stringify(data.faqs)
      }));
    } catch (err) {
      alert('Generation failed');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Tool Management</h1>
          <p className="text-muted-foreground">Manage your multi-tool platform</p>
        </div>
        <button 
          onClick={() => { setIsAdding(true); setEditingTool({ category: 'SEO', code_html: '', code_css: '', code_js: '' }); }}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium"
        >
          <Plus size={18} /> Add New Tool
        </button>
      </div>

      <div className="bg-card border rounded-2xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-muted/50 border-b">
            <tr>
              <th className="px-6 py-4 font-semibold">Tool Name</th>
              <th className="px-6 py-4 font-semibold">Category</th>
              <th className="px-6 py-4 font-semibold">Views</th>
              <th className="px-6 py-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {tools.map(tool => (
              <tr key={tool.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-6 py-4 font-medium">{tool.name}</td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 bg-accent rounded text-xs font-bold uppercase">{tool.category}</span>
                </td>
                <td className="px-6 py-4 text-muted-foreground">{tool.views}</td>
                <td className="px-6 py-4 text-right space-x-2">
                  <button onClick={() => { setEditingTool(tool); setIsAdding(true); }} className="p-2 hover:bg-accent rounded-lg text-blue-500"><Edit3 size={18} /></button>
                  <button onClick={() => handleDelete(tool.id)} className="p-2 hover:bg-accent rounded-lg text-red-500"><Trash2 size={18} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Editor Modal */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-card border rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl"
            >
              <div className="sticky top-0 bg-card border-b px-6 py-4 flex items-center justify-between z-10">
                <h3 className="text-xl font-bold">{editingTool?.id ? 'Edit Tool' : 'Add New Tool'}</h3>
                <button onClick={() => setIsAdding(false)} className="p-2 hover:bg-accent rounded-full"><X /></button>
              </div>
              
              <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Tool Name</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-2 rounded-lg border bg-background"
                      value={editingTool?.name || ''}
                      onChange={e => setEditingTool(prev => ({ ...prev, name: e.target.value, slug: e.target.value.toLowerCase().replace(/ /g, '-') }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Slug</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-2 rounded-lg border bg-background"
                      value={editingTool?.slug || ''}
                      onChange={e => setEditingTool(prev => ({ ...prev, slug: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Category</label>
                    <select 
                      className="w-full px-4 py-2 rounded-lg border bg-background"
                      value={editingTool?.category || ''}
                      onChange={e => setEditingTool(prev => ({ ...prev, category: e.target.value }))}
                    >
                      {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Thumbnail URL</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-2 rounded-lg border bg-background"
                      value={editingTool?.thumbnail || ''}
                      onChange={e => setEditingTool(prev => ({ ...prev, thumbnail: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Description</label>
                  <textarea 
                    className="w-full px-4 py-2 rounded-lg border bg-background h-20"
                    value={editingTool?.description || ''}
                    onChange={e => setEditingTool(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium font-mono">HTML</label>
                    <textarea className="w-full px-4 py-2 rounded-lg border bg-background h-40 font-mono text-xs" value={editingTool?.code_html || ''} onChange={e => setEditingTool(prev => ({ ...prev, code_html: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium font-mono">CSS</label>
                    <textarea className="w-full px-4 py-2 rounded-lg border bg-background h-40 font-mono text-xs" value={editingTool?.code_css || ''} onChange={e => setEditingTool(prev => ({ ...prev, code_css: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium font-mono">JS</label>
                    <textarea className="w-full px-4 py-2 rounded-lg border bg-background h-40 font-mono text-xs" value={editingTool?.code_js || ''} onChange={e => setEditingTool(prev => ({ ...prev, code_js: e.target.value }))} />
                  </div>
                </div>

                <div className="space-y-4 border-t pt-6">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold flex items-center gap-2"><Sparkles size={18} className="text-primary" /> SEO Article Content</h4>
                    <button 
                      onClick={generateArticle}
                      disabled={isGenerating}
                      className="flex items-center gap-2 px-4 py-2 bg-accent rounded-lg text-sm font-medium hover:bg-primary hover:text-primary-foreground transition-all disabled:opacity-50"
                    >
                      {isGenerating ? 'Generating...' : 'Generate with AI'}
                    </button>
                  </div>
                  <textarea 
                    className="w-full px-4 py-2 rounded-lg border bg-background h-60 font-mono text-sm"
                    value={editingTool?.article_content || ''}
                    onChange={e => setEditingTool(prev => ({ ...prev, article_content: e.target.value }))}
                    placeholder="Markdown content for the tool page..."
                  />
                </div>
              </div>

              <div className="sticky bottom-0 bg-card border-t px-6 py-4 flex justify-end gap-3">
                <button onClick={() => setIsAdding(false)} className="px-6 py-2 rounded-lg border font-medium">Cancel</button>
                <button onClick={handleSave} className="px-6 py-2 rounded-lg bg-primary text-primary-foreground font-bold flex items-center gap-2"><Save size={18} /> Save Tool</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- STATIC PAGES ---

const StaticPage = ({ title, content }: { title: string, content: string }) => (
  <div className="container mx-auto px-4 py-16 max-w-3xl">
    <h1 className="text-4xl font-extrabold mb-8">{title}</h1>
    <div className="prose prose-slate dark:prose-invert max-w-none">
      <ReactMarkdown>{content}</ReactMarkdown>
    </div>
  </div>
);

// --- MAIN APP ---

export default function App() {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  return (
    <Router>
      <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
        <Navbar darkMode={darkMode} setDarkMode={setDarkMode} />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/tools/:slug" element={<ToolPage />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/about" element={<StaticPage title="About Us" content="OmniTool Pro is a leading provider of free online tools. Our mission is to simplify digital tasks for everyone." />} />
            <Route path="/privacy-policy" element={<StaticPage title="Privacy Policy" content="We value your privacy. This policy explains how we handle your data..." />} />
            <Route path="/terms" element={<StaticPage title="Terms of Service" content="By using our tools, you agree to the following terms..." />} />
            <Route path="/contact" element={<StaticPage title="Contact Us" content="Have questions? Reach out to us at support@omnitoolpro.com" />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}
