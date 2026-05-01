import React, { useState, useEffect } from 'react';
import { 
  Users, Search, Filter, Edit3, Trash2, ShieldOff, 
  ShieldCheck, ArrowRight, Mail, Phone, MoreHorizontal 
} from 'lucide-react';
import { 
  collection, query, getDocs, updateDoc, 
  doc, onSnapshot, orderBy 
} from 'firebase/firestore';
import { db } from '../../../lib/firebase';
import { UserProfile } from '../../../types';
import { cn } from '../../../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function UserManagement() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setUsers(snap.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile)));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const toggleBan = async (user: UserProfile) => {
    const newStatus = user.status === 'active' ? 'banned' : 'active';
    await updateDoc(doc(db, 'users', user.uid), { status: newStatus });
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.fullName.toLowerCase().includes(search.toLowerCase()) || 
                         u.email.toLowerCase().includes(search.toLowerCase()) ||
                         u.phone.includes(search);
    const matchesRole = filterRole === 'all' || u.role === filterRole;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-text-main tracking-tight">Access Control</h1>
          <p className="text-text-dim font-medium">Manage all platform participants across all 4 apps.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 lg:flex-none lg:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-dim" />
            <input 
               type="text" 
               placeholder="Search by name, email or phone..."
               value={search}
               onChange={(e) => setSearch(e.target.value)}
               className="w-full bg-bg border border-border rounded-xl py-3 pl-12 pr-4 shadow-sm focus:ring-1 focus:ring-primary outline-none transition text-text-main"
            />
          </div>
          <select 
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="bg-bg border border-border rounded-xl py-3 px-4 font-bold text-text-dim outline-none focus:ring-1 focus:ring-primary h-[48px]"
          >
            <option value="all">All Roles</option>
            <option value="customer">Customers</option>
            <option value="vendor">Vendors</option>
            <option value="rider">Riders</option>
            <option value="admin">Admins</option>
          </select>
        </div>
      </div>

      <div className="bg-surface rounded-2xl shadow-sm border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-bg text-[10px] font-black text-text-dim uppercase tracking-[0.2em] border-b border-border">
                <th className="px-8 py-6">ID & Profile</th>
                <th className="px-8 py-6 text-center">App Identity</th>
                <th className="px-8 py-6">Contact Info</th>
                <th className="px-8 py-6 text-center">Status</th>
                <th className="px-8 py-6 text-right pr-12">Control</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i} className="animate-pulse border-b border-border">
                    <td colSpan={5} className="p-8 h-20 bg-white/5" />
                  </tr>
                ))
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-20 text-center text-text-dim italic">No users matching your search filters.</td>
                </tr>
              ) : filteredUsers.map((u) => (
                <tr key={u.uid} className="group hover:bg-white/5 transition border-b border-border">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-bg flex items-center justify-center font-bold text-primary border border-border shadow-inner group-hover:scale-105 transition">
                        {u.fullName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-text-main">{u.fullName}</p>
                        <p className="text-[10px] font-bold text-text-dim uppercase tracking-widest leading-none mt-1">ID: {u.uid.slice(-8).toUpperCase()}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-center">
                    <span className={cn(
                      "px-4 py-1.5 rounded-lg text-[10px] font-black tracking-widest uppercase border",
                      u.role === 'customer' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                      u.role === 'vendor' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                      u.role === 'rider' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                      'bg-purple-500/10 text-purple-400 border-purple-500/20'
                    )}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-col gap-1">
                       <div className="flex items-center gap-2 text-xs text-text-dim">
                         <Mail className="w-3 h-3" /> {u.email}
                       </div>
                       <div className="flex items-center gap-2 text-xs text-text-dim">
                         <Phone className="w-3 h-3" /> {u.phone}
                       </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-center">
                    <span className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest",
                      u.status === 'active' ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"
                    )}>
                      <div className={cn("w-1.5 h-1.5 rounded-full", u.status === 'active' ? "bg-green-500" : "bg-red-500")} />
                      {u.status}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right pr-6">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition">
                       <button 
                         onClick={() => toggleBan(u)}
                         title={u.status === 'active' ? 'Ban User' : 'Unban User'}
                         className={cn(
                           "p-2.5 rounded-xl transition",
                           u.status === 'active' ? "bg-red-500/10 text-red-400 hover:bg-red-500/20" : "bg-green-500/10 text-green-400 hover:bg-green-500/20"
                         )}
                       >
                         {u.status === 'active' ? <ShieldOff className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
                       </button>
                       <button className="p-2.5 bg-white/5 text-text-dim rounded-xl hover:bg-white/10 transition">
                         <Edit3 className="w-4 h-4" />
                       </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
