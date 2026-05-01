import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, Edit2, Trash2, Camera, 
  ChevronRight, Utensils, AlertCircle, Check, X, 
  Eye, EyeOff
} from 'lucide-react';
import { 
  collection, query, getDocs, addDoc, updateDoc, 
  deleteDoc, doc, onSnapshot 
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../../../lib/firebase';
import { useAuth } from '../../../contexts/AuthContext';
import { MenuItem } from '../../../types';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../../lib/utils';

export default function MenuManagement() {
  const { user } = useAuth();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  
  // Form State
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Fast Food');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(collection(db, `vendors/${user.uid}/menu`), (snap) => {
      setItems(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as MenuItem)));
      setLoading(false);
    });
    return () => unsub();
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setUploading(true);

    try {
      let photoUrl = editingItem?.photoUrl || '';
      
      if (selectedFile) {
        const fileRef = ref(storage, `menu/${user.uid}/${Date.now()}_${selectedFile.name}`);
        await uploadBytes(fileRef, selectedFile);
        photoUrl = await getDownloadURL(fileRef);
      }

      const itemData = {
        name,
        price: Number(price),
        description,
        category,
        photoUrl,
        vendorId: user.uid,
        outOfStock: editingItem?.outOfStock || false
      };

      if (editingItem) {
        await updateDoc(doc(db, `vendors/${user.uid}/menu`, editingItem.id), itemData);
      } else {
        await addDoc(collection(db, `vendors/${user.uid}/menu`), itemData);
      }

      setModalOpen(false);
      resetForm();
    } catch (err) {
      console.error(err);
      alert('Failed to save item');
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setEditingItem(null);
    setName('');
    setPrice('');
    setDescription('');
    setCategory('Fast Food');
    setSelectedFile(null);
  };

  const toggleStock = async (item: MenuItem) => {
    if (!user) return;
    await updateDoc(doc(db, `vendors/${user.uid}/menu`, item.id), {
      outOfStock: !item.outOfStock
    });
  };

  const deleteItem = async (itemId: string) => {
    if (!user || !window.confirm('Delete this item?')) return;
    await deleteDoc(doc(db, `vendors/${user.uid}/menu`, itemId));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-bold text-text-main">Menu Management</h1>
          <p className="text-text-dim font-medium">Add, edit, or remove food items from your shop.</p>
        </div>
        <button 
          onClick={() => { resetForm(); setModalOpen(true); }}
          className="bg-accent text-white py-3.5 px-8 rounded-2xl font-bold shadow-lg shadow-accent/20 flex items-center gap-2 hover:scale-105 active:scale-95 transition"
        >
          <Plus className="w-5 h-5" />
          Add New Item
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {loading ? (
          Array(6).fill(0).map((_, i) => (
            <div key={i} className="bg-surface h-48 rounded-3xl animate-pulse border border-border" />
          ))
        ) : items.map(item => (
          <div 
            key={item.id} 
            className={cn(
              "bg-surface rounded-3xl p-5 shadow-sm border border-border flex gap-4 transition group hover:border-primary/30",
              item.outOfStock && "opacity-60 grayscale-[0.5]"
            )}
          >
            <div className="w-24 h-24 rounded-2xl overflow-hidden bg-bg shrink-0 border border-border shadow-inner relative">
              {item.photoUrl ? (
                <img src={item.photoUrl} className="w-full h-full object-cover" alt={item.name} />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Utensils className="w-8 h-8 text-text-dim/20" />
                </div>
              )}
              {item.outOfStock && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                  <span className="text-[9px] font-black text-white uppercase tracking-widest bg-red-500 px-2 py-0.5 rounded shadow-lg">Out of Stock</span>
                </div>
              )}
            </div>

            <div className="flex-1 flex flex-col justify-between py-1">
              <div>
                <h3 className="font-bold text-text-main flex items-center gap-2">
                  {item.name}
                  {item.outOfStock && <AlertCircle className="w-3 h-3 text-red-500" />}
                </h3>
                <p className="text-text-dim text-xs font-medium line-clamp-2 mt-0.5">{item.description}</p>
                <p className="text-primary font-bold mt-1 text-sm">TZS {item.price.toLocaleString()}</p>
              </div>

              <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border">
                <button 
                  onClick={() => toggleStock(item)}
                  title={item.outOfStock ? "Mark in stock" : "Mark out of stock"}
                  className="bg-bg p-2.5 rounded-xl hover:bg-white/5 transition border border-border"
                >
                  {item.outOfStock ? <Eye className="w-4 h-4 text-emerald-400" /> : <EyeOff className="w-4 h-4 text-red-400" />}
                </button>
                <button 
                  onClick={() => {
                    setEditingItem(item);
                    setName(item.name);
                    setPrice(item.price.toString());
                    setDescription(item.description);
                    setCategory(item.category);
                    setModalOpen(true);
                  }}
                  className="bg-bg p-2.5 rounded-xl hover:bg-white/5 transition border border-border text-blue-400"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button 
                   onClick={() => deleteItem(item.id)}
                   className="bg-bg p-2.5 rounded-xl hover:bg-white/5 transition border border-border text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-surface w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden border border-border"
              onClick={e => e.stopPropagation()}
            >
              <div className="bg-bg p-6 text-text-main flex justify-between items-center border-b border-border">
                <h2 className="text-xl font-display font-bold">{editingItem ? 'Edit Protocol' : 'New Menu Node'}</h2>
                <button onClick={() => setModalOpen(false)} className="p-2 bg-bg hover:bg-white/5 rounded-xl transition border border-border">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-8 space-y-5">
                <div className="flex flex-col items-center gap-4 mb-6">
                  <div className="w-32 h-32 bg-bg rounded-3xl border border-border relative group cursor-pointer overflow-hidden shadow-inner flex items-center justify-center">
                    {selectedFile ? (
                      <img src={URL.createObjectURL(selectedFile)} className="w-full h-full object-cover" />
                    ) : editingItem?.photoUrl ? (
                      <img src={editingItem.photoUrl} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center">
                        <Camera className="w-8 h-8 text-text-dim/20" />
                        <span className="text-[10px] font-bold text-text-dim/40 mt-2 uppercase tracking-widest">Upload Identity</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                       <Plus className="w-8 h-8 text-white" />
                    </div>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={(e) => setSelectedFile(e.target.files ? e.target.files[0] : null)}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                  </div>
                  <p className="text-[10px] uppercase font-bold tracking-widest text-text-dim/40">Visual Representation Required</p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest pl-2">Item Designation</label>
                    <input 
                      required
                      type="text" 
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Shawarma Beef"
                      className="w-full bg-bg border border-border rounded-xl py-4 px-6 focus:ring-1 focus:ring-primary outline-none transition text-text-main placeholder:text-text-dim/20 font-bold"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest pl-2">Market Value (TZS)</label>
                      <input 
                        required
                        type="number" 
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="12,000"
                        className="w-full bg-bg border border-border rounded-xl py-4 px-6 focus:ring-1 focus:ring-primary outline-none transition text-text-main placeholder:text-text-dim/20 font-bold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest pl-2">Category</label>
                      <select 
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full bg-bg border border-border rounded-xl py-4 px-6 focus:ring-1 focus:ring-primary outline-none appearance-none cursor-pointer text-text-main font-bold"
                      >
                        <option>Chips</option>
                        <option>Shawarma</option>
                        <option>Drinks</option>
                        <option>Ugali</option>
                        <option>Pizza</option>
                        <option>Local Dishes</option>
                        <option>Fast Food</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest pl-2">Specifications</label>
                    <textarea 
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Ingredients, size, or special notes..."
                      className="w-full bg-bg border border-border rounded-xl py-4 px-6 focus:ring-1 focus:ring-primary outline-none transition min-h-[100px] resize-none text-text-main placeholder:text-text-dim/20 font-medium"
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <button 
                    disabled={uploading}
                    type="submit"
                    className="w-full bg-primary text-white py-4 rounded-xl font-bold shadow-xl shadow-primary/20 flex items-center justify-center gap-2 active:scale-95 transition disabled:opacity-50"
                  >
                    {uploading ? "Processing Data..." : (
                      <>
                        <Check className="w-5 h-5" />
                        {editingItem ? 'Store Changes' : 'Initialize Item'}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
