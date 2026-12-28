import React, { useState } from "react";
import { LockKeyhole, UserPlus, LogIn, AlertCircle, Loader2 } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

export default function AuthScreen({ onAuthenticated, onDemo }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE}/api/auth/${mode === "register" ? "register" : "login"}`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, ...(mode === "register" ? { displayName } : {}) }),
      });
      const payload = response.status === 204 ? {} : await response.json().catch(() => ({}));
      if (!response.ok) {
        const messages = {
          database_not_configured: "خدمة قاعدة البيانات غير مهيأة بعد. لم يتم إنشاء حساب أو جلسة.",
          email_already_registered: "هذا البريد مسجل بالفعل. جرّب تسجيل الدخول.",
          invalid_credentials: "البريد الإلكتروني أو كلمة المرور غير صحيحين.",
          password_policy: "كلمة المرور يجب أن تتكون من 12 حرفاً على الأقل.",
          invalid_email: "أدخل بريداً إلكترونياً صالحاً.",
          too_many_attempts: "محاولات كثيرة. انتظر قليلاً ثم أعد المحاولة.",
        };
        throw new Error(messages[payload.error] || "تعذر إكمال الطلب. تحقق من اتصال الخادم ثم أعد المحاولة.");
      }
      if (!payload.user) throw new Error("استجاب الخادم دون بيانات الحساب المتوقعة.");
      onAuthenticated(payload.user);
    } catch (err) {
      setError(err.message || "تعذر الاتصال بالخادم.");
    } finally {
      setBusy(false);
    }
  }

  const inputStyle = {
    width: "100%", boxSizing: "border-box", background: "#1F2433", border: "1px solid #2A2F42",
    borderRadius: 9, padding: "12px 13px", color: "#EDEFF5", outline: "none", fontSize: 14,
  };
  const buttonStyle = {
    width: "100%", border: 0, borderRadius: 9, padding: "12px", background: "#D9A441",
    color: "#1A1204", fontWeight: 700, fontSize: 14, cursor: busy ? "wait" : "pointer",
    opacity: busy ? 0.7 : 1,
  };

  return (
    <main style={{ minHeight: "100vh", background: "#0E1016", color: "#EDEFF5", display: "grid", placeItems: "center", padding: 20, fontFamily: "Inter, sans-serif" }}>
      <section style={{ width: "100%", maxWidth: 420, background: "#171B26", border: "1px solid #2A2F42", borderRadius: 18, padding: 26, boxSizing: "border-box" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 8, fontSize: 23, fontWeight: 700, letterSpacing: -0.7 }}>
          Ledger<span style={{ color: "#D9A441" }}>Social</span>
        </div>
        <p style={{ color: "#8B93A7", fontSize: 13, lineHeight: 1.6, margin: "0 0 22px" }}>
          {mode === "register" ? "أنشئ حسابك للوصول إلى مساحة LedgerSocial." : "سجّل الدخول للمتابعة إلى LedgerSocial."}
        </p>
        <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
          <button type="button" onClick={() => { setMode("login"); setError(""); }} style={{ ...buttonStyle, background: mode === "login" ? "#D9A441" : "#1F2433", color: mode === "login" ? "#1A1204" : "#8B93A7" }}>
            <LogIn size={14} style={{ verticalAlign: "middle", marginRight: 7 }} /> تسجيل الدخول
          </button>
          <button type="button" onClick={() => { setMode("register"); setError(""); }} style={{ ...buttonStyle, background: mode === "register" ? "#D9A441" : "#1F2433", color: mode === "register" ? "#1A1204" : "#8B93A7" }}>
            <UserPlus size={14} style={{ verticalAlign: "middle", marginRight: 7 }} /> حساب جديد
          </button>
        </div>
        <form onSubmit={submit} style={{ display: "grid", gap: 12 }}>
          {mode === "register" && (
            <label style={{ display: "grid", gap: 6, color: "#8B93A7", fontSize: 12 }}>
              الاسم المعروض
              <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={60} autoComplete="name" placeholder="اسمك" style={inputStyle} />
            </label>
          )}
          <label style={{ display: "grid", gap: 6, color: "#8B93A7", fontSize: 12 }}>
            البريد الإلكتروني
            <input type="email" required maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="name@example.com" style={inputStyle} />
          </label>
          <label style={{ display: "grid", gap: 6, color: "#8B93A7", fontSize: 12 }}>
            كلمة المرور
            <input type="password" required minLength={mode === "register" ? 12 : 1} maxLength={128} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "register" ? "new-password" : "current-password"} placeholder={mode === "register" ? "12 حرفاً على الأقل" : "كلمة المرور"} style={inputStyle} />
          </label>
          {error && <div role="alert" style={{ display: "flex", gap: 8, alignItems: "flex-start", color: "#F87171", background: "#F8717114", border: "1px solid #F8717144", borderRadius: 9, padding: 10, fontSize: 12, lineHeight: 1.5 }}><AlertCircle size={16} style={{ flexShrink: 0 }} />{error}</div>}
          <button type="submit" disabled={busy} style={buttonStyle}>
            {busy ? <><Loader2 size={15} style={{ verticalAlign: "middle", marginRight: 7 }} /> جارٍ الإرسال…</> : mode === "register" ? "إنشاء الحساب" : "دخول آمن"}
          </button>
        </form>
        <div style={{ borderTop: "1px solid #2A2F42", marginTop: 20, paddingTop: 16 }}>
          <div style={{ display: "flex", gap: 8, color: "#8B93A7", fontSize: 11, lineHeight: 1.6, marginBottom: 12 }}>
            <LockKeyhole size={15} style={{ flexShrink: 0, marginTop: 1 }} />
            الجلسات محمية بملف ارتباط HttpOnly. لا تُرسل كلمة المرور أو رمز الجلسة إلى التخزين المحلي.
          </div>
          <button type="button" onClick={onDemo} style={{ width: "100%", padding: 10, borderRadius: 9, border: "1px solid #2A2F42", background: "transparent", color: "#8B93A7", cursor: "pointer", fontSize: 12 }}>
            متابعة في وضع العرض التجريبي فقط
          </button>
        </div>
      </section>
    </main>
  );
}
