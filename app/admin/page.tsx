"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Trash2, Upload, Lock, LogOut, Loader2, ImagePlus, ShieldCheck, Plus, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type PortfolioItem = {
    title: string;
    category: string;
    images: string[];
};

export default function AdminPage() {
    const [password, setPassword] = useState("");
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [items, setItems] = useState<PortfolioItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [loginError, setLoginError] = useState(false);

    // Modal state
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newItemTitle, setNewItemTitle] = useState("");
    const [newItemCategory, setNewItemCategory] = useState("");

    useEffect(() => {
        const auth = localStorage.getItem("adminAuth");
        if (auth === "margaridas2026") {
            setIsAuthenticated(true);
            fetchItems();
        }
    }, []);

    const fetchItems = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/portfolio?t=${Date.now()}`);
            const data = await res.json();
            setItems(data);
        } catch (error) {
            console.error("Failed to fetch items:", error);
        }
        setLoading(false);
    };

    const saveItems = async (newItems: PortfolioItem[]) => {
        try {
            await fetch("/api/portfolio", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newItems),
            });
            setItems(newItems);
        } catch (error) {
            console.error("Failed to save items:", error);
        }
    };

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (password === "margaridas2026") {
            setLoginError(false);
            localStorage.setItem("adminAuth", password);
            setIsAuthenticated(true);
            fetchItems();
        } else {
            setLoginError(true);
            setTimeout(() => setLoginError(false), 3000);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("adminAuth");
        setIsAuthenticated(false);
        setPassword("");
    };

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, itemIndex: number) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const item = items[itemIndex];
        const folder = `portfolio/${item.category}/${item.title}`.replace(/[^a-zA-Z0-9/._-]/g, '_');

        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", folder);

        setLoading(true);
        try {
            const res = await fetch("/api/upload", {
                method: "POST",
                body: formData,
            });
            const data = await res.json();
            if (data.url) {
                const newItems = items.map((item, idx) => {
                    if (idx === itemIndex) {
                        return { ...item, images: [...item.images, data.url] };
                    }
                    return item;
                });
                await saveItems(newItems);
            }
        } catch (error) {
            console.error("Upload failed", error);
            alert("Falha no upload da imagem");
        }
        setLoading(false);
    };

    const handleDeleteImage = async (itemIndex: number, imageIndex: number) => {
        if (!confirm("Tem certeza que deseja excluir esta imagem?")) return;
        
        setLoading(true);
        const imageUrl = items[itemIndex].images[imageIndex];
        
        try {
            await fetch(`/api/upload?path=${encodeURIComponent(imageUrl)}`, {
                method: "DELETE",
            });
            
            const newItems = items.map((item, idx) => {
                if (idx === itemIndex) {
                    return { ...item, images: item.images.filter((_, imgIdx) => imgIdx !== imageIndex) };
                }
                return item;
            });
            await saveItems(newItems);
        } catch (error) {
            console.error("Delete failed", error);
            alert("Falha ao excluir a imagem");
        }
        setLoading(false);
    };

    const handleCreateItem = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newItemTitle.trim() || !newItemCategory.trim()) return;

        setLoading(true);
        const newItems = [
            ...items, 
            { title: newItemTitle.trim(), category: newItemCategory.trim(), images: [] }
        ];
        
        await saveItems(newItems);
        setNewItemTitle("");
        setNewItemCategory("");
        setIsAddModalOpen(false);
        setLoading(false);
    };

    const handleDeleteItem = async (itemIndex: number) => {
        const item = items[itemIndex];
        if (!confirm(`TEM CERTEZA ABSOLUTA? Isso excluirá o serviço "${item.title}" e TODAS as suas imagens!`)) return;

        setLoading(true);
        try {
            const deletePromises = item.images.map(imageUrl => 
                fetch(`/api/upload?path=${encodeURIComponent(imageUrl)}`, { method: "DELETE" })
            );
            await Promise.all(deletePromises);

            const newItems = items.filter((_, idx) => idx !== itemIndex);
            await saveItems(newItems);
        } catch (error) {
            console.error("Delete item failed", error);
            alert("Falha ao excluir o serviço");
        }
        setLoading(false);
    };

    if (!isAuthenticated) {
        return (
            <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-[#1a1c29] via-[#0f1016] to-[#0a0a0c]">
                <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/20 blur-[120px] pointer-events-none" />
                <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-500/10 blur-[120px] pointer-events-none" />
                
                <motion.div 
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="relative z-10 w-full max-w-md px-4"
                >
                    <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl overflow-hidden relative">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />
                        
                        <div className="text-center mb-8">
                            <motion.div 
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                                className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6 text-primary border border-primary/20 shadow-[0_0_30px_rgba(var(--primary),0.2)]"
                            >
                                <Lock className="w-8 h-8" />
                            </motion.div>
                            <h1 className="text-3xl font-serif font-bold text-white mb-2 tracking-tight">Acesso Restrito</h1>
                            <p className="text-sm text-gray-400 font-medium">Painel Administrativo do Portfólio</p>
                        </div>
                        
                        <form onSubmit={handleLogin} className="space-y-6">
                            <div>
                                <div className="relative group">
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Digite a senha mestra"
                                        className={`w-full h-14 pl-5 pr-12 rounded-xl bg-black/20 border transition-all duration-300 outline-none text-white placeholder:text-gray-500 ${loginError ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary/50 focus:bg-black/40'}`}
                                    />
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-primary transition-colors">
                                        <ShieldCheck className="w-5 h-5" />
                                    </div>
                                </div>
                                <AnimatePresence>
                                    {loginError && (
                                        <motion.p 
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: "auto" }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="text-red-400 text-xs font-medium mt-2 ml-1"
                                        >
                                            Senha incorreta. Tente novamente.
                                        </motion.p>
                                    )}
                                </AnimatePresence>
                            </div>
                            <Button 
                                type="submit" 
                                className="w-full h-14 rounded-xl font-bold text-[15px] tracking-wide transition-all duration-300 hover:shadow-[0_0_20px_rgba(var(--primary),0.4)]"
                            >
                                Desbloquear Painel
                            </Button>
                        </form>
                    </div>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f8f9fa] dark:bg-[#0a0a0c]">
            {/* Header */}
            <header className="sticky top-0 z-40 bg-white/80 dark:bg-black/50 backdrop-blur-xl border-b border-gray-200 dark:border-white/10 shadow-sm">
                <div className="container mx-auto px-4 lg:px-8 h-20 flex justify-between items-center max-w-7xl">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                            <ImagePlus className="w-5 h-5" />
                        </div>
                        <div>
                            <h1 className="text-xl md:text-2xl font-serif font-bold text-gray-900 dark:text-white leading-none">Gerenciador</h1>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium tracking-wide">Controle de Portfólio</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button 
                            onClick={() => setIsAddModalOpen(true)}
                            className="rounded-full shadow-lg hover:shadow-[0_0_15px_rgba(var(--primary),0.4)] transition-all px-4 sm:px-6 h-10 gap-2"
                        >
                            <Plus className="w-4 h-4" /> 
                            <span className="hidden sm:inline">Novo Serviço</span>
                        </Button>
                        <Button 
                            variant="ghost" 
                            onClick={handleLogout}
                            className="text-gray-600 dark:text-gray-300 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors rounded-full px-4 h-10"
                        >
                            <LogOut className="w-4 h-4 sm:mr-2" /> 
                            <span className="hidden sm:inline font-medium">Sair</span>
                        </Button>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-4 py-8 lg:py-12 max-w-7xl">
                <AnimatePresence>
                    {loading && (
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-white/60 dark:bg-black/60 backdrop-blur-md z-[60] flex items-center justify-center"
                        >
                            <div className="bg-white dark:bg-[#1a1c29] px-8 py-6 rounded-2xl shadow-2xl border border-gray-100 dark:border-white/10 flex flex-col items-center gap-4">
                                <Loader2 className="w-8 h-8 text-primary animate-spin" />
                                <span className="font-medium text-gray-900 dark:text-white">Processando na nuvem...</span>
                            </div>
                        </motion.div>
                    )}

                    {/* Modal Adicionar Serviço */}
                    {isAddModalOpen && (
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                        >
                            <motion.div 
                                initial={{ scale: 0.95, y: 20 }}
                                animate={{ scale: 1, y: 0 }}
                                exit={{ scale: 0.95, y: 20 }}
                                className="bg-white dark:bg-[#121319] w-full max-w-md rounded-3xl shadow-2xl border border-gray-200 dark:border-white/10 overflow-hidden"
                            >
                                <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-white/5">
                                    <h3 className="text-xl font-serif font-bold text-gray-900 dark:text-white">Adicionar Novo Serviço</h3>
                                    <button 
                                        onClick={() => setIsAddModalOpen(false)}
                                        className="text-gray-400 hover:text-gray-700 dark:hover:text-white transition-colors"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                                <form onSubmit={handleCreateItem} className="p-6 space-y-5">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Categoria</label>
                                        <input 
                                            type="text"
                                            value={newItemCategory}
                                            onChange={(e) => setNewItemCategory(e.target.value)}
                                            placeholder="Ex: Cabelo - Escova"
                                            className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-black/30 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all dark:text-white"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome do Serviço / Título</label>
                                        <input 
                                            type="text"
                                            value={newItemTitle}
                                            onChange={(e) => setNewItemTitle(e.target.value)}
                                            placeholder="Ex: Realinhamento Capilar"
                                            className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-black/30 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all dark:text-white"
                                            required
                                        />
                                    </div>
                                    <div className="pt-2">
                                        <Button type="submit" className="w-full h-12 rounded-xl text-base font-bold">
                                            Criar Categoria
                                        </Button>
                                    </div>
                                </form>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="space-y-8">
                    {items.length === 0 ? (
                        <div className="text-center p-16 bg-white dark:bg-[#121319] rounded-3xl border-2 border-dashed border-gray-200 dark:border-white/5">
                            <h2 className="text-2xl font-serif font-bold text-gray-400 mb-2">Nenhum serviço cadastrado</h2>
                            <p className="text-gray-500 mb-6">Comece adicionando uma nova categoria e título.</p>
                            <Button onClick={() => setIsAddModalOpen(true)} className="rounded-full">
                                <Plus className="w-4 h-4 mr-2" /> Adicionar Serviço
                            </Button>
                        </div>
                    ) : (
                        items.map((item, itemIndex) => (
                            <motion.div 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: itemIndex * 0.05 }}
                                key={itemIndex} 
                                className="bg-white dark:bg-[#121319] border border-gray-200 dark:border-white/5 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300"
                            >
                                <div className="p-6 md:p-8 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-6 border-b border-gray-100 dark:border-white/5">
                                    <div>
                                        <div className="flex items-center gap-3 mb-3">
                                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest text-primary bg-primary/10">
                                                {item.category}
                                            </span>
                                            <span className="text-xs font-medium text-gray-400 border border-gray-200 dark:border-gray-800 px-2 py-1 rounded-full">
                                                ID: {itemIndex + 1}
                                            </span>
                                        </div>
                                        <h2 className="text-2xl font-serif font-bold text-gray-900 dark:text-white">{item.title}</h2>
                                        <p className="text-sm text-gray-500 mt-1">{item.images.length} {item.images.length === 1 ? 'imagem' : 'imagens'} no total</p>
                                    </div>
                                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
                                        <label className="cursor-pointer group relative inline-flex items-center justify-center whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-300 bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-105 shadow-sm hover:shadow-[0_0_20px_rgba(var(--primary),0.3)] h-12 px-5 gap-2">
                                            <Upload className="w-4 h-4 group-hover:-translate-y-1 transition-transform duration-300" /> 
                                            Nova Imagem
                                            <input
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={(e) => handleUpload(e, itemIndex)}
                                            />
                                        </label>
                                        <Button 
                                            variant="destructive"
                                            className="h-12 px-4 rounded-xl bg-red-50 text-red-600 hover:bg-red-500 hover:text-white dark:bg-red-500/10 dark:hover:bg-red-500 transition-all border-none"
                                            onClick={() => handleDeleteItem(itemIndex)}
                                            title="Excluir Categoria Inteira"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </Button>
                                    </div>
                                </div>
                                
                                <div className="p-6 md:p-8 bg-gray-50/50 dark:bg-black/20">
                                    {item.images.length === 0 ? (
                                        <div className="text-center p-12 bg-white dark:bg-[#1a1c29] rounded-2xl border-2 border-dashed border-gray-200 dark:border-white/10 text-gray-400">
                                            <ImagePlus className="w-12 h-12 mx-auto mb-4 opacity-20" />
                                            <p className="font-medium text-gray-500 dark:text-gray-400">Nenhuma imagem para {item.title}</p>
                                            <p className="text-sm mt-1">Clique em "Nova Imagem" para adicionar a primeira.</p>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                                            <AnimatePresence>
                                                {item.images.map((img, imgIndex) => (
                                                    <motion.div 
                                                        initial={{ opacity: 0, scale: 0.8 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        exit={{ opacity: 0, scale: 0.8 }}
                                                        key={imgIndex} 
                                                        className="group relative aspect-square rounded-2xl overflow-hidden border border-gray-200 dark:border-white/10 bg-white dark:bg-black shadow-sm"
                                                    >
                                                        <Image
                                                            src={img}
                                                            alt={`${item.title} - Imagem ${imgIndex + 1}`}
                                                            fill
                                                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                                                            className="object-cover transition-transform duration-700 group-hover:scale-110"
                                                        />
                                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center backdrop-blur-[2px]">
                                                            <button
                                                                onClick={() => handleDeleteImage(itemIndex, imgIndex)}
                                                                className="bg-red-500 text-white p-4 rounded-full hover:bg-red-600 hover:scale-110 hover:shadow-[0_0_20px_rgba(239,68,68,0.5)] transition-all duration-300 transform translate-y-4 group-hover:translate-y-0"
                                                                title="Excluir imagem"
                                                            >
                                                                <Trash2 className="w-6 h-6" />
                                                            </button>
                                                        </div>
                                                    </motion.div>
                                                ))}
                                            </AnimatePresence>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>
            </main>
        </div>
    );
}
