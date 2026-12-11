// Additional UI strings for the Next.js + Supabase app (merged with the
// prototype dictionaries in lib/i18n.ts). Keep EN and ID in sync.
import type { Lang } from "./i18n";

export const extra: Record<Lang, Record<string, string>> = {
  en: {
    "auth.email": "Email",
    "auth.password": "Password",
    "auth.magicLabel": "Email magic link",
    "auth.magicBtn": "Send magic link",
    "auth.or": "or",
    "auth.haveAccount": "Already have an account?",
    "auth.noAccount": "New to Knowverse?",
    "auth.googleUnavailable":
      "Google Sign-in is not enabled on this deployment. Use your email and password above.",
    "auth.notConfigured":
      "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to web/.env.local, then restart.",
    "auth.error": "Sign-in failed. Please try again.",
    "auth.backHome": "Back to home",
    "auth.signedOut": "You signed out.",
    "auth.required": "Sign in to open your library.",

    "books.empty": "No books yet. Add your first book to begin.",
    "books.deleteConfirm": "Delete this book and all of its quotes?",
    "books.updated": "Book saved",
    "books.deleted": "Book deleted",
    "book.deleteBook": "Delete book",

    "quote.moveUp": "Move up",
    "quote.moveDown": "Move down",
    "quote.updated": "Quote saved",
    "quote.deleteConfirm": "Delete this quote? Its number will not be reused.",
    "quote.public": "Public",
    "quote.private": "Private",

    "dash.recent": "Recently added",
    "dash.stats": "Your library",
    "dash.noBooks": "Add a book to start building your library.",

    "search.title": "Search",
    "search.sub": "Conventional search across your saved records",
    "search.results": "Results",
    "search.hints": "Try a book title, an author, a tag, or a phrase from a quote.",

    "conn.filter": "Show flagged",
    "conn.empty": "No stored connections yet.",

    "asst.sub": "Answers grounded in your own saved records",
    "asst.ask": "Ask",
    "asst.empty": "Save a few quotes, then ask about them here.",
    "asst.unavailable":
      "The AI provider is not connected yet. Answers below are retrieved from your saved quotes by keyword.",
    "asst.results": "Closest saved passages",

    "web.reorderHint": "Use the arrows to reorder. The quote number never changes.",
    "web.resetOrder": "Reset to page order",
    "web.builtWith": "Next.js + Supabase",

    "common.home": "Home",
    "common.loading": "Loading…",
    "common.remove": "Remove",
    "common.optional": "optional"
  },
  id: {
    "auth.email": "Email",
    "auth.password": "Kata sandi",
    "auth.magicLabel": "Tautan ajaib lewat email",
    "auth.magicBtn": "Kirim tautan ajaib",
    "auth.or": "atau",
    "auth.haveAccount": "Sudah punya akun?",
    "auth.noAccount": "Baru di Knowverse?",
    "auth.googleUnavailable":
      "Google Sign-in tidak aktif di deployment ini. Gunakan email dan password di atas.",
    "auth.notConfigured":
      "Supabase belum dikonfigurasi. Tambahkan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY ke web/.env.local, lalu jalankan ulang.",
    "auth.error": "Gagal masuk. Coba lagi.",
    "auth.backHome": "Kembali ke beranda",
    "auth.signedOut": "Kamu sudah keluar.",
    "auth.required": "Masuk untuk membuka perpustakaanmu.",

    "books.empty": "Belum ada buku. Tambahkan buku pertamamu untuk memulai.",
    "books.deleteConfirm": "Hapus buku ini beserta semua kutipannya?",
    "books.updated": "Buku tersimpan",
    "books.deleted": "Buku dihapus",
    "book.deleteBook": "Hapus buku",

    "quote.moveUp": "Naikkan",
    "quote.moveDown": "Turunkan",
    "quote.updated": "Kutipan tersimpan",
    "quote.deleteConfirm": "Hapus kutipan ini? Nomornya tidak akan dipakai ulang.",
    "quote.public": "Publik",
    "quote.private": "Privat",

    "dash.recent": "Baru ditambahkan",
    "dash.stats": "Perpustakaanmu",
    "dash.noBooks": "Tambahkan buku untuk mulai membangun perpustakaanmu.",

    "search.title": "Pencarian",
    "search.sub": "Pencarian biasa pada catatan yang kamu simpan",
    "search.results": "Hasil",
    "search.hints": "Coba judul buku, penulis, tag, atau frasa dari sebuah kutipan.",

    "conn.filter": "Tampilkan yang ditandai",
    "conn.empty": "Belum ada koneksi tersimpan.",

    "asst.sub": "Jawaban berpijak pada catatanmu sendiri",
    "asst.ask": "Tanya",
    "asst.empty": "Simpan beberapa kutipan, lalu bertanya di sini.",
    "asst.unavailable":
      "Penyedia AI belum tersambung. Jawaban di bawah diambil dari kutipanmu berdasarkan kata kunci.",
    "asst.results": "Kutipan terdekat",

    "web.reorderHint": "Gunakan panah untuk mengubah urutan. Nomor kutipan tidak pernah berubah.",
    "web.resetOrder": "Kembali ke urutan halaman",
    "web.builtWith": "Next.js + Supabase",

    "common.home": "Beranda",
    "common.loading": "Memuat…",
    "common.remove": "Hapus",
    "common.optional": "opsional"
  }
};
