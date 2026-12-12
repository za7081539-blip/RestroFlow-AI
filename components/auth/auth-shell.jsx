"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import {
  Utensils, ShieldCheck, Bell, LogOut, ChefHat, Users, ClipboardList,
  ArrowRight, Mail, LockKeyhole, UserRound, Phone, Sparkles, CheckCircle2,
  Clock3, Shield, RefreshCw
} from "lucide-react";

const staffRoles = ["Manager", "Waiter", "Chef", "Cashier"];
const inputClass = "mt-2 w-full rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3.5 text-sm text-white outline-none placeholder:text-slate-500 transition focus:border-amber-400/70 focus:bg-white/[0.09] focus:ring-4 focus:ring-amber-400/10";
const primaryButton = "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-950/20 transition hover:-translate-y-0.5 hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50";

function Brand({ compact = false }) {
  return <div className="flex items-center gap-3">
    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20"><Utensils size={21}/></div>
    <div><div className="text-lg font-black tracking-tight text-white">RestroFlow <span className="text-amber-400">AI</span></div>{!compact && <div className="text-[10px] font-bold uppercase tracking-[.24em] text-slate-500">Restaurant operating system</div>}</div>
  </div>;
}

function AuthCard({ onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [accountType, setAccountType] = useState("customer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [job, setJob] = useState("Waiter");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault(); setMessage(""); setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(), password,
          options: { data: { full_name: name.trim(), phone: phone.trim(), account_type: accountType, requested_role: accountType === "staff" ? job : null, staff_note: accountType === "staff" ? note.trim() : null } },
        });
        if (error) throw error;
        if (data.session) {
          await onAuthenticated(data.session.user);
          setMessageType("success");
          setMessage(accountType === "staff" ? "Account created. Your staff access request has been sent to the admin." : "Customer account created successfully.");
        } else {
          setMessageType("success");
          setMessage("Account created. Email verification required hai. Verify karke login karein; staff request automatically create ho jayegi.");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        await onAuthenticated(data.user);
      }
    } catch (err) { setMessageType("error"); setMessage(err.message || "Something went wrong."); }
    finally { setBusy(false); }
  }

  return <div className="w-full max-w-[470px]">
    <div className="mb-8 lg:hidden"><Brand/></div>
    <div className="rounded-[28px] border border-white/10 bg-slate-900/85 p-6 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-8">
      <div className="mb-7 flex items-center justify-between gap-3">
        <div><p className="text-[10px] font-black uppercase tracking-[.22em] text-amber-400">{mode === "login" ? "Secure access" : "Get started"}</p><h1 className="mt-2 text-3xl font-black tracking-tight text-white">{mode === "login" ? "Welcome back." : "Create account."}</h1><p className="mt-2 text-sm leading-6 text-slate-400">{mode === "login" ? "Sign in to open your restaurant workspace." : "Choose how you want to use RestroFlow."}</p></div>
        <div className="hidden h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/20 bg-amber-400/10 text-amber-300 sm:flex"><ShieldCheck size={25}/></div>
      </div>
      {mode === "signup" && <div className="mb-6 grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-slate-950/70 p-1.5">
        <button type="button" onClick={() => setAccountType("customer")} className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-bold transition ${accountType === "customer" ? "bg-amber-400 text-slate-950 shadow" : "text-slate-400 hover:text-white"}`}><Users size={16}/> Customer</button>
        <button type="button" onClick={() => setAccountType("staff")} className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-bold transition ${accountType === "staff" ? "bg-amber-400 text-slate-950 shadow" : "text-slate-400 hover:text-white"}`}><ChefHat size={16}/> Staff member</button>
      </div>}
      <form onSubmit={submit} className="space-y-4">
        {mode === "signup" && <>
          <label className="block text-xs font-bold text-slate-300">Full name<div className="relative"><UserRound className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={17}/><input className={`${inputClass} pl-11`} value={name} onChange={e=>setName(e.target.value)} required autoComplete="name" placeholder="Your full name"/></div></label>
          <label className="block text-xs font-bold text-slate-300">Phone number<div className="relative"><Phone className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={17}/><input className={`${inputClass} pl-11`} value={phone} onChange={e=>setPhone(e.target.value)} required autoComplete="tel" placeholder="03xx xxxxxxx"/></div></label>
          {accountType === "staff" && <div className="grid gap-4 sm:grid-cols-2"><label className="block text-xs font-bold text-slate-300">Staff role<select className={inputClass} value={job} onChange={e=>setJob(e.target.value)}>{staffRoles.map(r=><option className="bg-slate-900" key={r}>{r}</option>)}</select></label><label className="block text-xs font-bold text-slate-300">Note (optional)<input className={inputClass} value={note} onChange={e=>setNote(e.target.value)} placeholder="Short introduction"/></label></div>}
        </>}
        <label className="block text-xs font-bold text-slate-300">Email address<div className="relative"><Mail className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={17}/><input className={`${inputClass} pl-11`} type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="email" placeholder="you@example.com"/></div></label>
        <label className="block text-xs font-bold text-slate-300">Password<div className="relative"><LockKeyhole className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={17}/><input className={`${inputClass} pl-11`} type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={8} autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder="At least 8 characters"/></div></label>
        <button className={`${primaryButton} mt-2`} disabled={busy}>{busy ? "Please wait..." : mode === "login" ? "Sign in to workspace" : accountType === "staff" ? "Create account & request access" : "Create customer account"}<ArrowRight size={17}/></button>
      </form>
      {message && <div role="status" className={`mt-5 flex items-start gap-2 rounded-xl border p-3 text-xs leading-5 ${messageType === "error" ? "border-red-400/20 bg-red-400/10 text-red-200" : "border-emerald-400/20 bg-emerald-400/10 text-emerald-200"}`}>{messageType === "error" ? <Shield size={16} className="mt-0.5 shrink-0"/> : <CheckCircle2 size={16} className="mt-0.5 shrink-0"/>}{message}</div>}
      <div className="mt-7 border-t border-white/10 pt-5 text-center text-sm text-slate-400">{mode === "login" ? "New to RestroFlow?" : "Already have an account?"} <button type="button" className="ml-1 font-extrabold text-amber-400 hover:text-amber-300" onClick={()=>{setMode(mode === "login" ? "signup" : "login");setMessage("");}}>{mode === "login" ? "Create account" : "Sign in"}</button></div>
      <p className="mt-5 flex items-center justify-center gap-2 text-center text-[10px] font-semibold uppercase tracking-[.14em] text-slate-600"><ShieldCheck size={13}/> Admin access is owner-assigned only</p>
    </div>
  </div>;
}

function StaffRequest({ user }) {
  const [job,setJob]=useState("Waiter"); const [note,setNote]=useState(""); const [busy,setBusy]=useState(false); const [message,setMessage]=useState(""); const [application,setApplication]=useState(null); const [checking,setChecking]=useState(true);
  const refresh=useCallback(async()=>{const {data,error}=await supabase.from("staff_applications").select("id,status,requested_role,created_at").eq("user_id",user.id).order("created_at",{ascending:false}).limit(1).maybeSingle();if(!error&&data){setApplication(data);setJob(data.requested_role);}setChecking(false);},[user.id]);
  useEffect(()=>{refresh();},[refresh]);
  async function send(e){e.preventDefault();setBusy(true);setMessage("");const {error}=await supabase.from("staff_applications").insert({user_id:user.id,requested_role:job,note,status:"pending"});setBusy(false);if(error)setMessage(error.message);else{setMessage("Your request has been sent to the owner for approval.");refresh();}}
  return <div className="mt-6 rounded-2xl border border-amber-400/20 bg-amber-400/[0.06] p-5"><div className="flex items-center gap-3"><div className="rounded-xl bg-amber-400/10 p-3 text-amber-300"><ClipboardList size={20}/></div><div><h3 className="font-extrabold text-white">Request staff access</h3><p className="mt-1 text-xs text-slate-400">Your dashboard unlocks after owner approval.</p></div></div>{checking?<p className="mt-4 text-xs text-slate-400">Checking request status...</p>:application?.status==="pending"?<div className="mt-4 rounded-xl border border-amber-400/20 bg-amber-400/10 p-4"><p className="flex items-center gap-2 text-sm font-bold text-amber-200"><Clock3 size={16}/> Request pending</p><p className="mt-1 text-xs text-slate-400">Your {application.requested_role} request is with the owner. You do not need to submit it again.</p></div>:<form onSubmit={send}><label className="mt-4 block text-xs font-bold text-slate-300">Requested role<select className={inputClass} value={job} onChange={e=>setJob(e.target.value)}>{staffRoles.map(r=><option className="bg-slate-900" key={r}>{r}</option>)}</select></label><label className="mt-3 block text-xs font-bold text-slate-300">Message (optional)<textarea className={inputClass} rows="2" value={note} onChange={e=>setNote(e.target.value)} placeholder="Tell the owner about your experience"/></label><button className={`${primaryButton} mt-4`} disabled={busy}>{busy ? "Sending..." : application?.status==="rejected" ? "Send a new request" : "Send access request"}</button>{message&&<p className="mt-3 text-xs text-slate-300">{message}</p>}</form>}</div>;
}

function Portal({ profile, signOut, customer = false }) {
  const title = customer ? "Customer space" : `${profile.role} workspace`;
  return <div className="min-h-screen bg-[#080d18] px-4 py-6 text-white sm:px-6 lg:px-10">
    <header className="mx-auto flex max-w-6xl items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 backdrop-blur"><Brand compact/><button onClick={signOut} className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-xs font-bold text-slate-300 transition hover:bg-white/10"><LogOut size={15}/> Sign out</button></header>
    <main className="mx-auto max-w-6xl py-10"><div className="mb-8"><p className="text-xs font-black uppercase tracking-[.2em] text-amber-400">Your personal workspace</p><h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{title}</h1><p className="mt-2 text-sm text-slate-400">Welcome, {profile.full_name || profile.email}. Your account is active.</p></div>
      <div className="grid gap-4 md:grid-cols-3"><div className="rounded-2xl border border-white/10 bg-white/[.05] p-5"><UserRound className="text-amber-400"/><p className="mt-5 text-xs text-slate-500">ACCOUNT</p><p className="mt-1 font-bold">{profile.full_name || profile.email}</p><p className="mt-1 text-xs text-slate-400">{profile.email}</p></div><div className="rounded-2xl border border-white/10 bg-white/[.05] p-5"><ShieldCheck className="text-emerald-400"/><p className="mt-5 text-xs text-slate-500">ACCESS STATUS</p><p className="mt-1 font-bold">Active</p><p className="mt-1 text-xs text-slate-400">Verified by RestroFlow</p></div><div className="rounded-2xl border border-white/10 bg-white/[.05] p-5"><Sparkles className="text-amber-400"/><p className="mt-5 text-xs text-slate-500">ACCOUNT TYPE</p><p className="mt-1 font-bold capitalize">{profile.role}</p><p className="mt-1 text-xs text-slate-400">Role-based workspace access</p></div></div>
      {customer && <StaffRequest user={{id:profile.id}}/>}
      {!customer && <div className="mt-6 rounded-2xl border border-white/10 bg-white/[.04] p-6"><div className="flex items-center gap-3"><ChefHat className="text-amber-400"/><h2 className="font-extrabold">Your staff workspace</h2></div><p className="mt-2 text-sm text-slate-400">Your assigned role is {profile.role}. Contact the owner if you need additional permissions.</p></div>}
    </main>
  </div>;
}

function AdminRequests({ user }) {
  const [requests,setRequests]=useState([]); const [rolesById,setRolesById]=useState({}); const [message,setMessage]=useState(""); const [loading,setLoading]=useState(true); const [reviewingId,setReviewingId]=useState(null);
  const load=useCallback(async()=>{setLoading(true);const {data,error}=await supabase.from("staff_applications").select("id,user_id,requested_role,note,status,created_at,profiles!staff_applications_user_id_fkey(full_name,email)").eq("status","pending").order("created_at",{ascending:false});if(error)setMessage(error.message);else setRequests(data||[]);setLoading(false);},[]);
  useEffect(()=>{load();const channel=supabase.channel("staff-application-notifications").on("postgres_changes",{event:"*",schema:"public",table:"staff_applications"},()=>load()).subscribe();return()=>{supabase.removeChannel(channel);};},[load]);
  async function decide(req,approve){if(reviewingId)return;setMessage("");setReviewingId(req.id);const role=rolesById[req.id]||req.requested_role;const {error}=await supabase.rpc("review_staff_application",{application_id:req.id,approve,approved_role:approve?role:null});setReviewingId(null);if(error)setMessage(`${approve?"Approval":"Rejection"} failed: ${error.message}`);else{setMessage(approve?"Staff member approved successfully.":"Request rejected successfully.");await load();}}

  return <section className="mb-6 rounded-3xl border border-amber-400/20 bg-[#111827] p-6 text-white shadow-xl shadow-black/10"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><p className="text-[10px] font-black uppercase tracking-[.2em] text-amber-400">Owner control centre</p><h2 className="mt-1 flex items-center gap-2 text-xl font-black"><Bell size={19} className="text-amber-400"/> Staff approval requests</h2><p className="mt-1 text-xs text-slate-400">Review every new staff application before access is granted.</p></div><span className="rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-2 text-xs font-extrabold text-amber-300">{requests.length} pending</span></div>
    {loading?<p className="text-sm text-slate-400">Loading requests...</p>:requests.length===0?<div className="rounded-2xl border border-dashed border-white/10 px-5 py-8 text-center"><CheckCircle2 className="mx-auto text-emerald-400"/><p className="mt-3 text-sm font-bold">You are all caught up</p><p className="mt-1 text-xs text-slate-500">No pending staff applications.</p></div>:<div className="grid gap-3 md:grid-cols-2">{requests.map(req=><div key={req.id} className="rounded-2xl border border-white/10 bg-white/[.04] p-4"><div className="flex items-start justify-between gap-3"><div><p className="font-bold">{req.profiles?.full_name || req.profiles?.email || "Staff applicant"}</p><p className="mt-1 text-xs text-slate-400">{req.profiles?.email}</p></div><span className="rounded-full bg-amber-400/10 px-2.5 py-1 text-[10px] font-bold text-amber-300">Pending</span></div>{req.note&&<p className="mt-3 text-xs leading-5 text-slate-400">{req.note}</p>}<div className="mt-4 flex flex-wrap gap-2"><select className="min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-950 px-3 py-2.5 text-xs text-white" value={rolesById[req.id]||req.requested_role} onChange={e=>setRolesById(v=>({...v,[req.id]:e.target.value}))}>{staffRoles.map(r=><option className="bg-slate-900" key={r}>{r}</option>)}</select><button disabled={reviewingId===req.id} onClick={()=>decide(req,true)} className="rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-amber-300 disabled:opacity-50">{reviewingId===req.id?"Please wait...":"Approve"}</button><button disabled={reviewingId===req.id} onClick={()=>decide(req,false)} className="rounded-xl border border-red-400/20 px-4 py-2.5 text-xs font-bold text-red-300 hover:bg-red-400/10 disabled:opacity-50">Reject</button></div></div>)}</div>}
    {message&&<p role="status" className="mt-4 text-xs text-slate-300">{message}</p>}</section>;
}

export default function AuthShell({ AdminDashboard }) {
  const [sessionUser,setSessionUser]=useState(null); const [profile,setProfile]=useState(null); const [loading,setLoading]=useState(true); const [error,setError]=useState(""); const [retry,setRetry]=useState(0);
  const loadProfile=useCallback(async(user)=>{
    if(!user){setSessionUser(null);setProfile(null);setLoading(false);return;}
    setSessionUser(user);setProfile(null);setLoading(true);setError("");
    const {data,error:profileError}=await supabase.from("profiles").select("id,email,full_name,role,phone").eq("id",user.id).maybeSingle();
    if(profileError){setError(profileError.message);setLoading(false);return;}
    if(!data){setError("Your profile record is missing. Please run the latest Supabase setup SQL, then sign in again.");setLoading(false);return;}
    setProfile(data);setLoading(false);
  },[]);
  useEffect(()=>{
    if(!supabaseConfigured){setLoading(false);return;}
    let active=true;
    supabase.auth.getSession().then(({data,error:sessionError})=>{if(!active)return;if(sessionError){setError(sessionError.message);setLoading(false);return;}loadProfile(data.session?.user||null);});
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{
      // Defer database work until Supabase has released its auth event lock.
      setTimeout(()=>{if(active)loadProfile(session?.user||null);},0);
    });
    return()=>{active=false;subscription.unsubscribe();};
  },[loadProfile,retry]);
  async function signOut(){await supabase.auth.signOut();setSessionUser(null);setProfile(null);setError("");}
  if(!supabaseConfigured)return <div className="rf-auth-bg flex min-h-screen items-center justify-center p-5"><div className="max-w-xl rounded-3xl border border-white/10 bg-slate-900 p-8 text-white shadow-2xl"><Brand/><h1 className="mt-8 text-2xl font-black">Connect your workspace</h1><p className="mt-3 text-sm leading-6 text-slate-400">Project ki root mein <code className="text-amber-300">.env.local</code> file banayein aur Supabase URL + publishable key add karein. Setup SQL <code className="text-amber-300">supabase/schema.sql</code> mein hai.</p></div></div>;
  if(loading)return <div className="rf-auth-bg flex min-h-screen items-center justify-center p-5 text-white"><div className="text-center"><div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-400/20 bg-amber-400/10 text-amber-300"><RefreshCw className="animate-spin" size={25}/></div><p className="mt-5 text-sm font-bold">Securing your workspace</p><p className="mt-1 text-xs text-slate-500">Checking your account permissions...</p></div></div>;
  if(!sessionUser)return <div className="rf-auth-bg relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-8 lg:px-10"><div className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-amber-400/10 blur-[100px]"/><div className="pointer-events-none absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-cyan-500/10 blur-[120px]"/><div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1fr_470px]"><div className="hidden lg:block"><Brand/><div className="mt-20 max-w-xl"><div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/10 px-4 py-2 text-xs font-bold text-amber-300"><Sparkles size={14}/> Smarter restaurant operations</div><h2 className="text-6xl font-black leading-[1.06] tracking-tight text-white">Run your restaurant<span className="text-amber-400">. Better.</span></h2><p className="mt-6 max-w-lg text-base leading-8 text-slate-400">Orders, kitchen workflow, team access and daily operations — all in one beautifully connected workspace.</p><div className="mt-10 grid max-w-lg grid-cols-3 gap-3">{[["01","One workspace"],["02","Owner approval"],["03","Secure access"]].map(([n,t])=><div key={n} className="rounded-2xl border border-white/10 bg-white/[.04] p-4"><p className="text-xs font-black text-amber-400">{n}</p><p className="mt-2 text-xs font-bold text-slate-300">{t}</p></div>)}</div></div><p className="mt-20 text-[10px] font-bold uppercase tracking-[.2em] text-slate-600">© {new Date().getFullYear()} RestroFlow AI</p></div><div><AuthCard onAuthenticated={loadProfile}/>{error&&<div className="mt-4 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-xs leading-5 text-red-200">{error}<button className="ml-2 underline" onClick={()=>setRetry(v=>v+1)}>Retry</button></div>}</div></div></div>;
  if(!profile)return <div className="rf-auth-bg flex min-h-screen items-center justify-center p-5"><div className="w-full max-w-md rounded-3xl border border-white/10 bg-slate-900 p-7 text-white"><Brand/><h1 className="mt-7 text-xl font-black">Profile needs attention</h1><p className="mt-3 text-sm leading-6 text-slate-400">{error||"Your profile could not be loaded."}</p><div className="mt-6 flex gap-2"><button className="flex-1 rounded-xl bg-amber-400 px-4 py-3 text-sm font-bold text-slate-950" onClick={()=>setRetry(v=>v+1)}>Try again</button><button className="rounded-xl border border-white/10 px-4 py-3 text-sm font-bold" onClick={signOut}>Sign out</button></div></div></div>;
if(profile.role==="admin")return <AdminDashboard profile={profile} adminRequests={<AdminRequests user={sessionUser}/>} onSignOut={signOut} />;  if(profile.role==="customer")return <Portal profile={profile} signOut={signOut} customer/>;
  if(staffRoles.includes(profile.role))return <Portal profile={profile} signOut={signOut}/>;
  return <div className="rf-auth-bg flex min-h-screen items-center justify-center p-5"><div className="w-full max-w-md rounded-3xl border border-white/10 bg-slate-900 p-8 text-white"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/10 text-amber-300"><Clock3 size={25}/></div><h1 className="mt-5 text-center text-2xl font-black">Awaiting owner approval</h1><p className="mt-2 text-center text-sm leading-6 text-slate-400">Your staff request is waiting for the restaurant owner. Staff dashboard access will unlock after approval.</p><button className={`${primaryButton} mt-7`} onClick={signOut}>Sign out</button></div></div>;
}
