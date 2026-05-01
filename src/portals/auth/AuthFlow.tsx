import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  sendEmailVerification, 
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { auth, db, storage } from '../../lib/firebase';
import { UserRole } from '../../types';
import { motion } from 'motion/react';
import { ShoppingBag, Mail, Lock, User, Phone, ChevronRight, FileText, CheckCircle, ArrowLeft } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function AuthFlow() {
  const [searchParams] = useSearchParams();
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<UserRole>('customer');
  
  useEffect(() => {
    const mode = searchParams.get('mode');
    const initialRole = searchParams.get('role') as UserRole;
    if (mode === 'signup') setIsLogin(false);
    if (initialRole && ['customer', 'vendor', 'rider'].includes(initialRole)) {
      setRole(initialRole);
    }
  }, [searchParams]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [documentFile, setDocumentFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setDocumentFile(e.target.files[0]);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!isLogin && (role === 'vendor' || role === 'rider') && !documentFile) {
      setError(`Please upload your ${role === 'vendor' ? 'Business License or National ID' : 'Driving License'}.`);
      setLoading(false);
      return;
    }

    try {
      if (isLogin) {
        try {
          await signInWithEmailAndPassword(auth, email, password);
        } catch (err: any) {
          // Special provision for the hidden admin account
          if (email.toLowerCase() === 'admin@zafmarket.co.tz' && password === '000000') {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;
            await setDoc(doc(db, 'users', user.uid), {
              uid: user.uid,
              fullName: 'ZAF Super Admin',
              email,
              phone: '+255774779126',
              role: 'admin',
              status: 'active',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } else {
            throw err;
          }
        }
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Upload document if needed
        let documentUrl = '';
        if (documentFile) {
          const { ref, uploadBytes, getDownloadURL } = await import('firebase/storage');
          const docRef = ref(storage, `documents/${user.uid}/${documentFile.name}`);
          const uploadResult = await uploadBytes(docRef, documentFile);
          documentUrl = await getDownloadURL(uploadResult.ref);
        }

        // Create user profile
        const isAdminEmail = email.toLowerCase() === 'admin@zafmarket.co.tz' || email.toLowerCase() === 'hythammajura@gmail.com';
        const userRole = isAdminEmail ? 'admin' : role;
        
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          fullName,
          email,
          phone,
          role: userRole,
          status: (role === 'vendor' || role === 'rider') && !isAdminEmail ? 'pending' : 'active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        // If vendor or rider, create their specific profiles too
        if (role === 'vendor') {
          await setDoc(doc(db, 'vendors', user.uid), {
            id: user.uid,
            shopName: `${fullName}'s Shop`,
            ownerName: fullName,
            email,
            phone,
            rating: 0,
            walletBalance: 0,
            approved: false,
            licenseUrl: documentUrl,
            createdAt: serverTimestamp(),
          });
        } else if (role === 'rider') {
          await setDoc(doc(db, 'riders', user.uid), {
            id: user.uid,
            fullName,
            email,
            phone,
            isOnline: false,
            earnings: 0,
            approved: false,
            licenseUrl: documentUrl,
            createdAt: serverTimestamp(),
          });
        }

        await sendEmailVerification(user);
        setSuccess('Signup successful! Please check your email for verification.');
        setIsLogin(true);
      }
    } catch (err: any) {
      if (err.code === 'auth/operation-not-allowed') {
        setError('CRITICAL: Email/Password login is not enabled in Firebase Console. Please go to Authentication > Sign-in method and enable Email/Password.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      // Check if profile exists
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (!userDoc.exists()) {
        // Create default customer profile
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          fullName: user.displayName || 'Google User',
          email: user.email,
          phone: user.phoneNumber || '',
          role: 'customer',
          status: 'active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) return setError('Please enter your email to reset password.');
    try {
      await sendPasswordResetEmail(auth, email);
      setSuccess('Password reset link sent to your email.');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col md:flex-row">
      {/* Left Side: Branding/Visual */}
      <div className="hidden md:flex md:w-1/2 bg-black items-center justify-center p-20 relative overflow-hidden">
        <div className="relative z-10 text-white">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="bg-white text-black p-3 rounded-2xl w-fit mb-12 shadow-2xl">
              <ShoppingBag size={42} />
            </div>
            <h2 className="text-7xl font-display font-bold leading-[0.9] tracking-tighter mb-8 italic">
              JOIN THE <br /> REVOLUTION.
            </h2>
            <p className="text-xl text-white/50 max-w-sm font-medium">
              ZAF empowers local micro-vendors to reach the tech-native generation.
            </p>
          </motion.div>
        </div>
        {/* Abstract background shapes */}
        <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-primary rounded-full blur-[120px] opacity-20"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-primary rounded-full blur-[120px] opacity-10"></div>
      </div>

      {/* Right Side: Form */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-20 overflow-y-auto">
        <div className="w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-text-dim hover:text-primary transition mb-12 group">
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition" /> BACK TO HOME
          </Link>

          <div className="mb-12">
            <h1 className="text-4xl font-display font-bold tracking-tight mb-2 uppercase">
              {isLogin ? 'Welcome Back' : 'Create Account'}
            </h1>
            <p className="text-text-dim font-medium">
              {isLogin ? 'Access your ZAF dashboard' : 'Join the marketplace as a ' + role}
            </p>
          </div>

          <div className="flex bg-secondary rounded-full p-1 mb-10">
            <button 
              onClick={() => setIsLogin(true)}
              className={cn(
                "flex-1 py-3 rounded-full text-xs font-black transition uppercase tracking-widest",
                isLogin ? "bg-white shadow-sm text-primary" : "text-text-dim hover:text-text-main"
              )}
            >
              Login
            </button>
            <button 
              onClick={() => setIsLogin(false)}
              className={cn(
                "flex-1 py-3 rounded-full text-xs font-black transition uppercase tracking-widest",
                !isLogin ? "bg-white shadow-sm text-primary" : "text-text-dim hover:text-text-main"
              )}
            >
              Sign up
            </button>
          </div>

          {!isLogin && (
            <div className="mb-8">
              <label className="text-[10px] font-black text-text-dim uppercase tracking-widest block mb-4 border-l-2 border-primary pl-3">I am a</label>
              <div className="grid grid-cols-3 gap-3">
                {(['customer', 'vendor', 'rider'] as UserRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={cn(
                      "py-4 px-2 rounded-2xl text-[10px] font-black border-2 transition uppercase tracking-widest",
                      role === r 
                        ? "border-primary bg-primary text-white shadow-lg shadow-primary/20" 
                        : "border-secondary bg-secondary text-text-dim hover:border-border"
                    )}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-5">
            {!isLogin && (
              <>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-text-dim ml-1">Full Name</label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. John Doe"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-secondary border-none rounded-2xl py-5 px-6 focus:ring-2 focus:ring-primary outline-none transition text-text-main font-medium"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-text-dim ml-1">Phone Number</label>
                  <input
                    required
                    type="tel"
                    placeholder="+255..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-secondary border-none rounded-2xl py-5 px-6 focus:ring-2 focus:ring-primary outline-none transition text-text-main font-medium"
                  />
                </div>
              </>
            )}
            
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-text-dim ml-1">Email Address</label>
              <input
                required
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-secondary border-none rounded-2xl py-5 px-6 focus:ring-2 focus:ring-primary outline-none transition text-text-main font-medium"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-text-dim ml-1">Password</label>
              <input
                required
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-secondary border-none rounded-2xl py-5 px-6 focus:ring-2 focus:ring-primary outline-none transition text-text-main font-medium"
              />
            </div>

            {!isLogin && (role === 'vendor' || role === 'rider') && (
              <div className="space-y-2">
                <label className="text-[10px] font-black text-text-dim uppercase tracking-widest ml-1">
                  {role === 'vendor' ? 'Document/ID' : 'License'}
                </label>
                <label className="flex items-center gap-4 w-full bg-white border-2 border-dashed border-border rounded-2xl py-5 px-6 cursor-pointer hover:border-primary transition group">
                  <div className="bg-secondary p-2 rounded-xl group-hover:bg-primary/10 transition">
                    <FileText className="w-6 h-6 text-primary" />
                  </div>
                  <span className="text-sm font-bold text-text-dim truncate flex-1">
                    {documentFile ? documentFile.name : `Upload ${role === 'vendor' ? 'License' : 'License'}...`}
                  </span>
                  <input 
                    type="file" 
                    className="hidden" 
                    onChange={handleFileChange}
                    accept="image/*,.pdf"
                  />
                  {documentFile && <CheckCircle className="w-5 h-5 text-emerald-500" />}
                </label>
              </div>
            )}

            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 text-red-600 p-4 rounded-2xl text-xs font-bold leading-relaxed border border-red-100 italic"
              >
                {error}
              </motion.div>
            )}

            {success && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-emerald-50 text-emerald-600 p-4 rounded-2xl text-xs font-bold border border-emerald-100"
              >
                {success}
              </motion.div>
            )}

            <button
              disabled={loading}
              type="submit"
              className="w-full bg-black text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl hover:translate-y-[-2px] active:translate-y-0 transition-all disabled:opacity-50 disabled:translate-y-0 flex items-center justify-center gap-3 mt-6"
            >
              {loading ? "PROCESSING..." : isLogin ? "SECURE LOGIN" : "CREATE ACCOUNT"}
              {!loading && <ChevronRight size={18} />}
            </button>
          </form>

          {isLogin && (
            <div className="mt-10 pt-10 border-t border-border">
              <button
                onClick={handleGoogleLogin}
                type="button"
                className="w-full bg-white border-2 border-secondary text-text-main py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:border-primary transition-all flex items-center justify-center gap-4"
              >
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-6 h-6" alt="Google" />
                Continue with Google
              </button>

              <button 
                onClick={handleForgotPassword}
                type="button"
                className="w-full text-center text-[10px] text-text-dim mt-8 hover:text-black transition font-black uppercase tracking-[0.2em]"
              >
                Forgotten Password?
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
