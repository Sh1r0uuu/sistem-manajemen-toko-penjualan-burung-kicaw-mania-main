"use client";

import { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClientComponent } from "@/lib/supabase";
import Link from "next/link";
import { ArrowLeft, ShoppingCart, Loader2, Info, Tag } from "lucide-react";

export default function BirdProfilePage() {
  const { id } = useParams();
  const router = useRouter();
  const supabase = useMemo(() => createClientComponent(), []);

  const [bird, setBird] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBirdDetail = async () => {
      try {
        setLoading(true);

        // Fetch data burung berdasarkan ID
        const { data: birdData, error: birdError } = await supabase
          .from("birds")
          .select("*")
          .eq("id", id)
          .single();

        if (birdError) throw birdError;
        setBird(birdData);

        // Fetch kategori yang berelasi dengan burung ini
        const [categoriesResponse, relationsResponse] = await Promise.all([
          fetch('/api/categories').then((res) => res.json()),
          fetch(`/api/bird-categories?bird_id=${id}`).then((res) => res.json()),
        ]);

        const categoriesById = Array.isArray(categoriesResponse)
          ? categoriesResponse.reduce((acc, cat) => {
              acc[cat.id_categories] = cat;
              return acc;
            }, {})
          : {};

        const birdCats = Array.isArray(relationsResponse)
          ? relationsResponse.map(rel => categoriesById[rel.kategori_id]).filter(Boolean)
          : [];

        setCategories(birdCats);

      } catch (err) {
        console.error("Gagal memuat detail:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchBirdDetail();
    }
  }, [id, supabase]);

  // Fungsi untuk langsung membeli dari halaman detail
  function handleDirectPurchase() {
    if (!bird || bird.stock <= 0) return;

    const item = {
      id: bird.id,
      name: bird.name,
      species: bird.species,
      price: bird.price,
      stock: bird.stock,
      image_url: bird.image_url,
      quantity: 1,
    };

    // Simpan ke local storage untuk mem-bypass keranjang lokal dan langsung ke checkout
    localStorage.setItem("checkoutItems", JSON.stringify([item]));
    router.push("/pembayaran");
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <div className="flex items-center gap-3 text-blue-600 font-bold">
          <Loader2 className="animate-spin" size={28} />
          Memuat detail profil produk...
        </div>
      </div>
    );
  }

  if (error || !bird) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="bg-white p-8 rounded-3xl shadow-md text-center max-w-md w-full">
          <h1 className="text-2xl font-bold text-gray-800 mb-3">Produk Tidak Ditemukan</h1>
          <p className="text-gray-500 mb-6">{error || "Produk yang Anda cari mungkin sudah diarsipkan atau dihapus."}</p>
          <Link href="/user" className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition inline-block">
            Kembali ke Katalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10">
      <div className="max-w-5xl mx-auto">
        {/* Navigasi Kembali */}
        <Link href="/user" className="flex items-center gap-2 text-blue-700 font-semibold mb-6 hover:underline w-fit">
          <ArrowLeft size={18} />
          Kembali ke Katalog
        </Link>

        {/* Card Detail Profil Utama */}
        <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden flex flex-col md:flex-row">
          
          {/* Gambar Profil */}
          <div className="w-full md:w-1/2 h-80 md:h-auto relative bg-gray-100">
            <img
              src={bird.image_url || "https://via.placeholder.com/600x600?text=No+Image"}
              alt={bird.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Info Detail Profil */}
          <div className="w-full md:w-1/2 p-8 lg:p-12 flex flex-col justify-center">
            <div className="mb-6">
              <h1 className="text-4xl font-extrabold text-gray-900 mb-2">{bird.name}</h1>
              <p className="text-xl text-gray-500 italic mb-4">{bird.species}</p>

              {/* Kategori Tags */}
              <div className="flex flex-wrap gap-2 mb-6">
                {categories.length > 0 ? (
                  categories.map((cat) => (
                    <span
                      key={cat.id_categories}
                      className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-sm font-semibold tracking-wide text-blue-700"
                    >
                      <Tag size={14} />
                      {cat.cat_name}
                    </span>
                  ))
                ) : (
                  <span className="inline-flex items-center rounded-full border border-dashed border-gray-300 bg-gray-50 px-4 py-1.5 text-sm font-semibold tracking-wide text-gray-400">
                    Tanpa kategori
                  </span>
                )}
              </div>

              {/* Harga & Stok */}
              <div className="grid grid-cols-2 gap-6 border-y border-gray-100 py-6 mb-6">
                <div>
                  <p className="text-gray-400 text-sm uppercase font-bold mb-1">Harga Satuan</p>
                  <p className="text-3xl font-extrabold text-blue-700">
                    Rp {bird.price?.toLocaleString("id-ID")}
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm uppercase font-bold mb-1">Sisa Stok</p>
                  <p className={`text-2xl font-bold ${bird.stock > 0 ? "text-green-600" : "text-red-600"}`}>
                    {bird.stock} ekor
                  </p>
                </div>
              </div>

              {/* Informasi Tambahan */}
              <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100 mb-8">
                <h3 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
                  <Info size={18} /> Profil Lengkap
                </h3>
                <p className="text-blue-800 text-sm leading-relaxed">
                  Burung ini masuk dalam katalog Kicaw Mania dan telah melewati proses verifikasi.
                  Pastikan Anda memberikan perawatan dan habitat yang sesuai dengan spesies <strong>{bird.species}</strong>.
                </p>
              </div>
            </div>

            {/* Aksi Pembelian */}
            <button
              onClick={handleDirectPurchase}
              disabled={bird.stock <= 0}
              className={`w-full flex justify-center items-center gap-3 py-4 rounded-2xl font-extrabold text-lg transition-all shadow-lg ${
                bird.stock > 0
                  ? "bg-blue-600 text-white hover:bg-blue-700 active:scale-95 hover:shadow-xl"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              <ShoppingCart size={22} />
              {bird.stock > 0 ? "Pesan Langsung Sekarang" : "Maaf, Stok Habis"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}