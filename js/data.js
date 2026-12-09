/* Knowverse — illustrative sample data.
   Prototype only: nothing here is connected to Supabase, Drive, or an AI service. */

window.KV = (function () {
  const books = [
    {
      id: "b1",
      title: "Meditations",
      author: "Marcus Aurelius",
      publisher: "Penguin Classics",
      year: 180,
      isbn: "9780140449334",
      genre: "Philosophy",
      genre_id: "Filsafat",
      description:
        "Private notes written by a Roman emperor to himself: reminders on discipline, impermanence, and the small territory of the mind that no one else can govern.",
      description_id:
        "Catatan pribadi yang ditulis seorang kaisar Romawi untuk dirinya sendiri: pengingat tentang disiplin, ketidakkekalan, dan wilayah kecil dalam pikiran yang tak bisa diperintah orang lain.",
      sourceType: "metadata_only",
      driveFileId: null,
      tint: ["#3b2f63", "#12101b"],
      accent: "#b9a6ff"
    },
    {
      id: "b2",
      title: "Thinking, Fast and Slow",
      author: "Daniel Kahneman",
      publisher: "Farrar, Straus and Giroux",
      year: 2011,
      isbn: "9780374533557",
      genre: "Psychology",
      genre_id: "Psikologi",
      description:
        "Two systems of thought — one fast and intuitive, one slow and deliberate — and the predictable ways the first one quietly decides for us.",
      description_id:
        "Dua sistem berpikir — satu cepat dan intuitif, satu lambat dan penuh pertimbangan — serta cara-cara yang bisa diprediksi ketika sistem pertama diam-diam memutuskan untuk kita.",
      sourceType: "full_book",
      driveFileId: "drv_9f2a71",
      tint: ["#1f3b52", "#0c1218"],
      accent: "#86b8d8"
    },
    {
      id: "b3",
      title: "The Psychology of Money",
      author: "Morgan Housel",
      publisher: "Harriman House",
      year: 2020,
      isbn: "9780857197689",
      genre: "Money",
      genre_id: "Uang",
      description:
        "Twenty short essays arguing that money is less a math problem than a behavior problem — and that behavior is shaped by stories, not spreadsheets.",
      description_id:
        "Dua puluh esai pendek yang berargumen bahwa uang lebih merupakan persoalan perilaku daripada soal matematika — dan perilaku dibentuk oleh cerita, bukan spreadsheet.",
      sourceType: "metadata_only",
      driveFileId: null,
      tint: ["#2c4636", "#0e1412"],
      accent: "#9ccfae"
    },
    {
      id: "b4",
      title: "Sapiens",
      author: "Yuval Noah Harari",
      publisher: "Harper",
      year: 2011,
      isbn: "9780062316097",
      genre: "History",
      genre_id: "Sejarah",
      description:
        "A brief history of humankind, told through the stories we invented to cooperate at scale: gods, nations, money, and law.",
      description_id:
        "Sejarah singkat umat manusia, diceritakan lewat cerita-cerita yang kita ciptakan agar bisa bekerja sama dalam skala besar: dewa, bangsa, uang, dan hukum.",
      sourceType: "full_book",
      driveFileId: "drv_31c0be",
      tint: ["#5a3a2a", "#161009"],
      accent: "#e0b48a"
    },
    {
      id: "b5",
      title: "Man's Search for Meaning",
      author: "Viktor E. Frankl",
      publisher: "Beacon Press",
      year: 1946,
      isbn: "9780807014295",
      genre: "Psychology",
      genre_id: "Psikologi",
      description:
        "A psychiatrist's account of surviving the camps, and the observation that meaning — not comfort — is what carries a person through.",
      description_id:
        "Kisah seorang psikiater yang bertahan dari kamp konsentrasi, dan pengamatan bahwa makna — bukan kenyamanan — yang menopang seseorang melewati semuanya.",
      sourceType: "metadata_only",
      driveFileId: null,
      tint: ["#4a2436", "#150b10"],
      accent: "#e6a3bc"
    },
    {
      id: "b6",
      title: "Deep Work",
      author: "Cal Newport",
      publisher: "Grand Central",
      year: 2016,
      isbn: "9781455586691",
      genre: "Productivity",
      genre_id: "Produktivitas",
      description:
        "The case for undistracted concentration as a rare and valuable skill, and a set of rituals for protecting it.",
      description_id:
        "Argumen untuk konsentrasi tanpa gangguan sebagai keterampilan yang langka dan berharga, beserta serangkaian ritual untuk menjaganya.",
      sourceType: "metadata_only",
      driveFileId: null,
      tint: ["#243a4a", "#0b1117"],
      accent: "#8fc7d8"
    },
    {
      id: "b7",
      title: "The Art of Loving",
      author: "Erich Fromm",
      publisher: "Harper Perennial",
      year: 1956,
      isbn: "9780061129735",
      genre: "Psychology",
      genre_id: "Psikologi",
      description:
        "Love treated not as a feeling one falls into but as a practice one learns — requiring discipline, attention, and courage.",
      description_id:
        "Cinta bukan sebagai perasaan yang menimpa, melainkan praktik yang dipelajari — menuntut disiplin, perhatian, dan keberanian.",
      sourceType: "metadata_only",
      driveFileId: null,
      tint: ["#5c3346", "#160d12"],
      accent: "#e8a9c4"
    },
    {
      id: "b8",
      title: "Letters from a Stoic",
      author: "Seneca",
      publisher: "Penguin Classics",
      year: 65,
      isbn: "9780140442106",
      genre: "Philosophy",
      genre_id: "Filsafat",
      description:
        "Letters to a friend on time, friendship, fear, and the practice of living deliberately rather than merely existing.",
      description_id:
        "Surat-surat kepada seorang sahabat tentang waktu, persahabatan, ketakutan, dan seni hidup dengan sadar alih-alih sekadar ada.",
      sourceType: "metadata_only",
      driveFileId: null,
      tint: ["#40423a", "#101110"],
      accent: "#c9c9a6"
    }
  ];

  const quotes = [
    {
      id: "q1",
      bookId: "b1",
      quoteNo: 1,
      page: 96,
      content:
        "You have power over your mind — not outside events. Realize this, and you will find strength.",
      explanation:
        "I keep returning to this when I confuse what I can control with what I cannot. It is not optimism; it is jurisdiction. The mind is the only territory that is truly mine, and most of my suffering begins when I try to govern the rest.",
      explanation_id:
        "Aku kembali ke sini saat mengacaukan hal yang bisa kukendalikan dengan yang tidak. Ini bukan optimisme; ini soal yurisdiksi. Pikiran adalah satu-satunya wilayah yang benar-benar milikku, dan sebagian besar penderitaanku dimulai saat aku mencoba mengatur sisanya.",
      tags: ["Stoicism", "Mindset"],
      visibility: "private",
      createdAt: "2026-09-12"
    },
    {
      id: "q2",
      bookId: "b1",
      quoteNo: 2,
      page: 88,
      content: "The happiness of your life depends upon the quality of your thoughts.",
      explanation:
        "Not the quantity of good events, but the quality of attention I bring to them. This is a claim about maintenance, not luck.",
      explanation_id:
        "Bukan banyaknya peristiwa baik, melainkan kualitas perhatian yang kubawa. Ini klaim tentang perawatan, bukan keberuntungan.",
      tags: ["Happiness", "Mindset"],
      visibility: "public",
      createdAt: "2026-09-12"
    },
    {
      id: "q3",
      bookId: "b1",
      quoteNo: 3,
      page: 121,
      content: "Waste no more time arguing about what a good man should be. Be one.",
      explanation:
        "A corrective to my habit of reading about practice instead of practicing. The argument is already settled; only the behavior is outstanding.",
      explanation_id:
        "Koreksi atas kebiasaanku membaca tentang praktik alih-alih mempraktikkannya. Perdebatannya sudah selesai; hanya perilakunya yang belum.",
      tags: ["Stoicism", "Mindset"],
      visibility: "private",
      createdAt: "2026-09-14"
    },
    {
      id: "q4",
      bookId: "b2",
      quoteNo: 1,
      page: 402,
      content:
        "Nothing in life is as important as you think it is, while you are thinking about it.",
      explanation:
        "The focusing illusion: whatever holds attention feels like the whole world. Naming it does not remove it, but it gives me one step of distance from the next obsession.",
      explanation_id:
        "Ilusi fokus: apa pun yang menahan perhatian terasa seperti seluruh dunia. Menamainya tidak menghilangkannya, tapi memberiku satu langkah jarak dari obsesi berikutnya.",
      tags: ["Psychology", "Decision Making"],
      visibility: "private",
      createdAt: "2026-10-02"
    },
    {
      id: "q5",
      bookId: "b2",
      quoteNo: 2,
      page: 199,
      content:
        "We are prone to overestimate how much we understand about the world and to underestimate the role of chance in events.",
      explanation:
        "Every confident story I tell about why something happened is probably a tidier narrative than the truth. The humbling part is how satisfying the tidy version feels.",
      explanation_id:
        "Setiap cerita percaya diri yang kuceritakan tentang mengapa sesuatu terjadi mungkin lebih rapi daripada kenyataannya. Bagian yang merendahkan hati adalah betapa memuaskannya versi rapi itu.",
      tags: ["Psychology", "Decision Making"],
      visibility: "private",
      createdAt: "2026-10-03"
    },
    {
      id: "q6",
      bookId: "b3",
      quoteNo: 1,
      page: 12,
      content:
        "Doing well with money has a little to do with how smart you are and a lot to do with how you behave.",
      explanation:
        "This reframes money as a discipline of temperament rather than a test of intelligence. The people I know who handle money well are rarely the cleverest — they are the most consistent.",
      explanation_id:
        "Ini membingkai ulang uang sebagai disiplin temperamen, bukan ujian kecerdasan. Orang yang kutahu mengelola uang dengan baik jarang yang paling cerdas — mereka yang paling konsisten.",
      tags: ["Money", "Behavior"],
      visibility: "private",
      createdAt: "2026-08-21"
    },
    {
      id: "q7",
      bookId: "b3",
      quoteNo: 2,
      page: 41,
      content: "The hardest financial skill is getting the goalpost to stop moving.",
      explanation:
        "Enough is not a number. It is a decision. Without it, every raise simply relocates the finish line and calls it progress.",
      explanation_id:
        "Cukup bukanlah angka. Itu keputusan. Tanpanya, setiap kenaikan gaji hanya memindahkan garis finis dan menyebutnya kemajuan.",
      tags: ["Money", "Behavior"],
      visibility: "public",
      createdAt: "2026-08-21"
    },
    {
      id: "q8",
      bookId: "b4",
      quoteNo: 1,
      page: 33,
      content:
        "There are no gods in the universe, no nations, no money, no human rights, no laws and no justice outside the common imagination of human beings.",
      explanation:
        "Not nihilism — the opposite. Shared fictions are the technology that lets strangers cooperate. They are real in consequence even when they are not real in substance.",
      explanation_id:
        "Bukan nihilisme — justru sebaliknya. Fiksi bersama adalah teknologi yang memungkinkan orang asing bekerja sama. Nyata dalam akibatnya meski tidak nyata dalam wujudnya.",
      tags: ["History", "Philosophy"],
      visibility: "private",
      createdAt: "2026-07-30"
    },
    {
      id: "q9",
      bookId: "b4",
      quoteNo: 2,
      page: 90,
      content: "We did not domesticate wheat. It domesticated us.",
      explanation:
        "A useful inversion: the thing I believe I am using may be quietly reorganizing my life around it. Worth asking about more than wheat.",
      explanation_id:
        "Pembalikan yang berguna: hal yang kukira kugunakan mungkin diam-diam menata ulang hidupku di sekitarnya. Layak ditanyakan bukan hanya soal gandum.",
      tags: ["History", "Mindset"],
      visibility: "private",
      createdAt: "2026-07-31"
    },
    {
      id: "q10",
      bookId: "b5",
      quoteNo: 1,
      page: 112,
      content:
        "When we are no longer able to change a situation, we are challenged to change ourselves.",
      explanation:
        "The last freedom is not escape but posture. This is the sentence I return to when a problem has no exit, only a way of standing inside it.",
      explanation_id:
        "Kebebasan terakhir bukan pelarian, melainkan sikap. Ini kalimat yang kukembali saat masalah tak punya jalan keluar, hanya cara berdiri di dalamnya.",
      tags: ["Meaning", "Psychology"],
      visibility: "public",
      createdAt: "2026-06-18"
    },
    {
      id: "q11",
      bookId: "b5",
      quoteNo: 2,
      page: 66,
      content:
        "Everything can be taken from a man but one thing: the last of the human freedoms — to choose one's attitude in any given set of circumstances.",
      explanation:
        "Circumstances set the menu; they do not order the meal. The claim is extreme, and I find it more credible because it was written from inside the worst of it.",
      explanation_id:
        "Keadaan menentukan menunya; keadaan tidak memesan hidangannya. Klaimnya ekstrem, dan bagiku lebih meyakinkan karena ditulis dari dalam kondisi terburuk.",
      tags: ["Meaning", "Stoicism"],
      visibility: "private",
      createdAt: "2026-06-18"
    },
    {
      id: "q12",
      bookId: "b6",
      quoteNo: 1,
      page: 168,
      content: "Clarity about what matters provides clarity about what does not.",
      explanation:
        "Priorities work by exclusion, not addition. Once the important thing is named, most of the calendar answers itself.",
      explanation_id:
        "Prioritas bekerja lewat pengecualian, bukan penambahan. Setelah hal penting dinamai, sebagian besar kalender menjawab sendiri.",
      tags: ["Productivity", "Focus"],
      visibility: "private",
      createdAt: "2026-05-09"
    },
    {
      id: "q13",
      bookId: "b6",
      quoteNo: 2,
      page: 14,
      content:
        "The ability to perform deep work is becoming increasingly rare at exactly the same time it is becoming increasingly valuable.",
      explanation:
        "Rarity and value rise together. That is an unusual pairing, and it suggests the advantage is available to anyone willing to be bored on purpose.",
      explanation_id:
        "Kelangkaan dan nilai naik bersamaan. Pasangan yang tidak biasa, dan itu berarti keunggulannya tersedia bagi siapa pun yang mau bosan dengan sengaja.",
      tags: ["Productivity", "Focus"],
      visibility: "private",
      createdAt: "2026-05-10"
    },
    {
      id: "q14",
      bookId: "b8",
      quoteNo: 1,
      page: 34,
      content: "We suffer more often in imagination than in reality.",
      explanation:
        "Most of my fears are rehearsals for events that never take the stage. The remedy is not courage so much as accuracy.",
      explanation_id:
        "Sebagian besar ketakutanku adalah gladi bersih untuk peristiwa yang tak pernah naik panggung. Obatnya bukan keberanian, melainkan ketepatan.",
      tags: ["Stoicism", "Mindset"],
      visibility: "public",
      createdAt: "2026-04-02"
    }
  ];

  const tags = [
    "Stoicism",
    "Mindset",
    "Psychology",
    "Decision Making",
    "Money",
    "Behavior",
    "History",
    "Philosophy",
    "Meaning",
    "Productivity",
    "Focus",
    "Happiness"
  ];

  const connections = [
    {
      id: "c1",
      a: "q1",
      b: "q14",
      reason:
        "Both separate imagined suffering from the mind's actual jurisdiction over it.",
      reason_id:
        "Keduanya memisahkan penderitaan yang dibayangkan dari yurisdiksi pikiran yang sesungguhnya."
    },
    {
      id: "c2",
      a: "q4",
      b: "q1",
      reason:
        "The focusing illusion gives a modern name to what Marcus calls misplaced attachment.",
      reason_id:
        "Ilusi fokus memberi nama modern untuk apa yang disebut Marcus sebagai keterikatan yang salah tempat."
    },
    {
      id: "c3",
      a: "q5",
      b: "q8",
      reason:
        "Kahneman's chance-blindness rhymes with Harari's argument that much of our world is shared fiction.",
      reason_id:
        "Kebutaan terhadap peluang dari Kahneman seirama dengan argumen Harari bahwa banyak dunia kita adalah fiksi bersama."
    },
    {
      id: "c4",
      a: "q2",
      b: "q10",
      reason:
        "Quality of thought and freedom of attitude both locate change inside the person.",
      reason_id:
        "Kualitas pikiran dan kebebasan sikap sama-sama menempatkan perubahan di dalam diri orang."
    },
    {
      id: "c5",
      a: "q6",
      b: "q12",
      reason:
        "Behavior over intelligence, clarity over intensity: consistency beats brilliance in both.",
      reason_id:
        "Perilaku di atas kecerdasan, kejernihan di atas intensitas: konsistensi mengalahkan kecemerlangan pada keduanya."
    },
    {
      id: "c6",
      a: "q7",
      b: "q13",
      reason:
        "The moving goalpost and the rarity of deep work both describe attention as the scarce resource.",
      reason_id:
        "Garis finis yang bergerak dan kelangkaan deep work sama-sama menggambarkan perhatian sebagai sumber daya yang langka."
    },
    {
      id: "c7",
      a: "q3",
      b: "q11",
      reason: "Two Stoic instructions that prefer action and posture over argument.",
      reason_id:
        "Dua arahan Stoa yang lebih memilih tindakan dan sikap daripada perdebatan."
    },
    {
      id: "c8",
      a: "q9",
      b: "q8",
      reason:
        "Agriculture as a shared fiction and wheat as a domesticator — both ask who is really in control.",
      reason_id:
        "Pertanian sebagai fiksi bersama dan gandum sebagai penjinak — keduanya bertanya siapa yang benar-benar mengendalikan."
    },
    {
      id: "c9",
      a: "q10",
      b: "q1",
      reason:
        "Changing ourselves when the situation cannot change is Marcus's jurisdiction in another voice.",
      reason_id:
        "Mengubah diri saat situasi tak bisa diubah adalah yurisdiksi Marcus dalam suara lain."
    }
  ];

  const assistantReplies = [
    {
      match: ["control", "outside", "worry", "anxiety", "stress", "kendali", "kecemasan", "khawatir", "cemas", "stres"],
      intro:
        "You have saved several passages that draw the same boundary between what is yours and what is not. Three of them sit closest to your question:",
      intro_id:
        "Kamu menyimpan beberapa kutipan yang menarik batas yang sama antara apa yang milikmu dan apa yang tidak. Tiga di antaranya paling dekat dengan pertanyaanmu:",
      cite: ["q1", "q14", "q10"],
      close:
        "Read together, they suggest your notes treat worry as a problem of jurisdiction rather than of circumstance.",
      close_id:
        "Dibaca bersama, catatanmu memperlakukan kecemasan sebagai persoalan yurisdiksi, bukan keadaan."
    },
    {
      match: ["money", "enough", "spend", "saving", "wealth", "uang", "cukup", "belanja", "menabung", "kekayaan"],
      intro:
        "Your money notes are less about strategy than about temperament. Here is what you kept:",
      intro_id:
        "Catatan uangmu lebih tentang temperamen daripada strategi. Inilah yang kamu simpan:",
      cite: ["q6", "q7"],
      close:
        "Both point to the same conclusion in your own words: the goalpost, not the income, is the variable that matters.",
      close_id:
        "Keduanya menunjuk kesimpulan yang sama dalam kata-katamu sendiri: garis finis, bukan penghasilan, adalah variabel yang penting."
    },
    {
      match: ["focus", "deep", "attention", "distract", "productiv", "fokus", "perhatian", "gangguan", "produktif"],
      intro:
        "You have two saved passages on attention that share a premise — that focus is scarce and therefore valuable:",
      intro_id:
        "Kamu punya dua kutipan tentang perhatian yang berbagi premis — bahwa fokus itu langka dan karena itu berharga:",
      cite: ["q12", "q13"],
      close:
        "Your notes frame deep work as an advantage available to anyone willing to be bored on purpose.",
      close_id:
        "Catatanmu membingkai deep work sebagai keunggulan yang tersedia bagi siapa pun yang mau bosan dengan sengaja."
    },
    {
      match: ["meaning", "purpose", "suffer", "hard", "difficult", "makna", "tujuan", "menderita", "sulit", "berat"],
      intro:
        "The passages you saved on meaning consistently locate freedom in posture rather than escape:",
      intro_id:
        "Kutipan yang kamu simpan tentang makna selalu menempatkan kebebasan pada sikap, bukan pelarian:",
      cite: ["q10", "q11"],
      close:
        "This is the thread that connects Frankl to your Stoic notes — the last freedom is how you stand inside what you cannot change.",
      close_id:
        "Inilah benang yang menghubungkan Frankl dengan catatan Stoamu — kebebasan terakhir adalah cara kamu berdiri di dalam apa yang tak bisa kamu ubah."
    },
    {
      match: ["history", "society", "fiction", "story", "money is", "sejarah", "masyarakat", "fiksi", "cerita"],
      intro:
        "You saved two passages from Sapiens that treat shared belief as a technology:",
      intro_id:
        "Kamu menyimpan dua kutipan dari Sapiens yang memperlakukan keyakinan bersama sebagai teknologi:",
      cite: ["q8", "q9"],
      close:
        "In both, the interesting question is not whether the fiction is true, but what it makes possible.",
      close_id:
        "Pada keduanya, pertanyaan menariknya bukan apakah fiksinya benar, melainkan apa yang dimungkinkannya."
    }
  ];

  const fallbackReply = {
    intro:
      "I can only answer from what you have saved. Here is a set of passages that your question appears closest to:",
    intro_id:
      "Aku hanya bisa menjawab dari apa yang kamu simpan. Berikut kumpulan kutipan yang tampaknya paling dekat dengan pertanyaanmu:",
    cite: ["q1", "q10", "q12"],
    close:
      "If none of these is the one you remember, try a phrase from the quote itself — Global Search uses exact text, while I work from meaning.",
    close_id:
      "Jika tidak ada yang kamu ingat, coba frasa dari kutipannya sendiri — Pencarian Global memakai teks persis, sedangkan aku bekerja dari makna."
  };

  return { books, quotes, tags, connections, assistantReplies, fallbackReply };
})();
