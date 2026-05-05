"use client";

import { useEffect, useState, useMemo } from "react";
import { createClientComponent } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  User,
  Package,
  Loader2,
  Save,
  CheckCircle,
  AlertCircle,
  History,
  Mail,
  ShieldCheck,
  LogOut // Import icon Logout
} from "lucide-react";
import { updateProfile } from "@/lib/action";

export default function ProfilePage() {
  const supabase = useMemo(() => createClientComponent(), []);
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [recentPurchases, setRecentPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        setLoading(true);
        const { data: { user: currentUser }, error: authError } = await supabase.auth.getUser();

        if (authError || !currentUser) {
          router.push("/auth/login");
          return;
        }
        setUser(currentUser);

        const { data: profileData } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", currentUser.id)
          .single();

        setProfile(profileData || {});

        const res = await fetch("/api/purchases");
        const json = await res.json();
        if (json.success && json.purchases) {
          setRecentPurchases(json.purchases.slice(0, 3));
        }
      } catch (err) {
        console.error("Error fetching profile:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, [supabase, router]);

  async function handleUpdateProfile(formData) {
    setFormLoading(true);
    setMessage({ type: "", text: "" });
    try {
      formData.append("userId", user.id);
      const result = await updateProfile(formData);
      
      if (result.success) {
        setMessage({ type: "success", text: "Profil berhasil diperbarui!" });
        // router.refresh() memastikan Navbar ikut berubah datanya
        router.refresh(); 
        setProfile((prev) => ({
          ...prev,
          username: formData.get("username"),
          avatar_url: formData.get("avatar_url"),
        }));
      } else {
        setMessage({ type: "error", text: result.error || "Gagal memperbarui profil." });
      }
    } catch (err) {
      setMessage({ type: "error", text: "Terjadi kesalahan sistem." });
    } finally {
      setFormLoading(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/auth/login");
    router.refresh();
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <Loader2 className="animate-spin text-blue-600" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-blue-100 text-blue-700 p-3 rounded-full"><User size={28} /></div>
          <div>
            <h1 className="text-3xl font-extrabold text-blue-900">Profil Saya</h1>
            <p className="text-gray-500">Kelola data diri dan lihat aktivitas belanja Anda.</p>
          </div>
        </div>

        {message.text && (
          <div className={`p-4 mb-6 rounded-2xl text-white flex items-center gap-3 shadow-md ${message.type === "success" ? "bg-green-500" : "bg-red-500"}`}>
            {message.type === "success" ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
            <span className="font-semibold">{message.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
          {/* Form Edit Profil */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
              <div className="flex flex-col items-center mb-6 text-center">
                <img
                  src={profile?.avatar_url || `https://ui-avatars.com/api/?name=${profile?.username || "User"}&background=0D8ABC&color=fff&size=128`}
                  alt="Avatar"
                  className="w-24 h-24 rounded-full object-cover border-4 border-blue-50 mb-4"
                />
                <h2 className="text-xl font-bold text-gray-800">{profile?.username || "Pengguna"}</h2>
                <div className="text-sm text-gray-500 flex items-center gap-1 mt-1"><Mail size={14} />{user?.email}</div>
              </div>

              <form action={handleUpdateProfile} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Username</label>
                  <input name="username" type="text" defaultValue={profile?.username || ""} className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none" required />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Link Foto Profil</label>
                  <input name="avatar_url" type="url" defaultValue={profile?.avatar_url || ""} placeholder="https://link-foto.com/gambar.jpg" className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <button type="submit" disabled={formLoading} className="w-full flex justify-center items-center gap-2 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition disabled:opacity-50">
                  {formLoading ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                  Simpan Perubahan
                </button>
              </form>
            </div>
          </div>

          {/* Riwayat Terbaru */}
          <div className="lg:col-span-2">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 h-full">
              <div className="flex justify-between items-center mb-6 border-b pb-4">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2"><Package size={22} className="text-blue-600" /> Pembelian Terbaru</h2>
                <Link href="/riwayat" className="text-sm font-bold text-blue-600 hover:underline">Lihat Semua</Link>
              </div>

              <div className="space-y-4">
                {recentPurchases.length > 0 ? (
                  recentPurchases.map((purchase) => (
                    <div key={purchase.id} className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-bold text-gray-700">{new Date(purchase.created_at).toLocaleDateString("id-ID")}</span>
                        <span className="text-blue-700 font-extrabold text-sm">Rp {Number(purchase.total_price).toLocaleString("id-ID")}</span>
                      </div>
                      <div className="text-xs text-gray-500 truncate">Alamat: {purchase.address}</div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-gray-400 py-10">Belum ada riwayat belanja.</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* TOMBOL LOGOUT PALING BAWAH */}
        <div className="border-t border-gray-200 pt-8 flex justify-center">
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-red-50 text-red-600 px-8 py-3 rounded-2xl font-bold hover:bg-red-600 hover:text-white transition-all shadow-sm border border-red-100"
          >
            <LogOut size={20} />
            Keluar dari Akun
          </button>
        </div>
      </div>
    </div>
  );
}