import type { Locale } from './locales'

/**
 * Indonesian and Japanese text for every experiment's prediction cards.
 * Prediction and option ids, and the evidence rules, stay in each
 * experiment's predictions.ts; this file holds presentation text only.
 * experiment-content.test.ts checks that every prediction, option and field is
 * translated.
 */
type Copy = {
  readonly question: string
  readonly task: string
  readonly options: Readonly<Record<string, string>>
  readonly explanation: string
}
export type PredictionExperimentId = 'template' | 'double-slit' | 'particle-in-a-box' | 'wave-packet' | 'photoelectric' | 'tunnelling' | 'stern-gerlach' | 'measurement-uncertainty' | 'harmonic-oscillator' | 'blackbody' | 'bell-test'
type Catalogue = Readonly<Record<string, Copy>>
type LocalizedCatalogues = Record<Exclude<Locale, 'en'>, Record<PredictionExperimentId, Catalogue>>

const catalogues: LocalizedCatalogues = {
  id: {
    template: {
      pattern: {
        question: 'Dengan P(atas) diatur ke 0,50, seperti apa urutan hasilnya?',
        task: 'Atur P(atas) ke 0,50 dan jalankan setidaknya 20 kejadian. Perhatikan deretan hasil terbaru.',
        options: {
          random: 'Tanpa pola: atas dan bawah muncul dalam urutan yang tidak dapat diramalkan, kadang beberapa kali berturut-turut sama',
          alternate: 'Atas, bawah, atas, bawah: selalu bergantian agar keduanya tetap seimbang',
          sorted: 'Sederet atas, lalu sederet bawah',
        },
        explanation: 'Setiap kejadian saling bebas: model memberi probabilitas atas untuk setiap kejadian, tetapi hasil sebelumnya tidak mengubah hasil berikutnya. Jadi urutannya tidak berpola, dan tiga atau empat hasil sama berturut-turut sering terjadi. Tidak ada yang menjaga jumlahnya tetap seimbang dalam jangka pendek; keduanya baru seimbang sebagai pecahan, setelah banyak kejadian.',
      },
      frequency: {
        question: 'Dengan P(atas) diatur ke 0,70, berapa bagian dari banyak kejadian yang hasilnya atas?',
        task: 'Atur P(atas) ke 0,70 dan terus jalankan kejadian sampai bukti dapat memutuskan.',
        options: {
          near: 'Mendekati 0,70, tetapi tidak tepat, dan makin dekat makin banyak kejadian yang dijalankan',
          half: 'Sekitar 0,50: setiap kejadian hanya atas atau bawah, jadi separuh-separuh',
          always: 'Selalu atas, karena atas adalah hasil yang lebih mungkin',
        },
        explanation: 'P(atas) adalah probabilitas atas pada setiap kejadian, sehingga bagian hasil atas menetap di sekitar 0,70. Bagian itu hampir tidak pernah tepat 0,70: sampel baru memberi bagian yang sedikit berbeda, dan selisih khasnya mengecil seperti 1/√N ketika jumlah kejadian N bertambah. Hasil yang lebih mungkin tidak pasti terjadi, jadi hasil bawah tetap muncul sekitar 30 % dari waktu.',
      },
      amplitude: {
        question: 'Dengan P(atas) diatur ke 0,20, keadaannya √0,2 |atas⟩ + √0,8 |bawah⟩. Berapa bagian dari banyak kejadian yang hasilnya atas?',
        task: 'Atur P(atas) ke 0,20 dan terus jalankan kejadian sampai bukti dapat memutuskan.',
        options: {
          square: 'Sekitar 0,20: kuadrat dari amplitudo √0,2',
          amplitude: 'Sekitar 0,45: amplitudo √0,2 itu sendiri',
          other: 'Sekitar 0,80: amplitudo yang lebih besar milik bawah, jadi bawah yang menang',
        },
        explanation: 'Aturan Born memberi probabilitas sebagai kuadrat besar amplitudo: |√0,2|² = 0,2. Amplitudo itu sendiri, sekitar 0,447, bukan probabilitas; yang berjumlah 1 adalah kuadrat kedua amplitudo, bukan amplitudonya.',
      },
    },
    'double-slit': {
      stripes: {
        question: 'Elektron melewati kedua celah yang terbuka satu per satu, jauh setelah satu sama lain. Setelah banyak yang mendarat, apa yang akan tampak di layar?',
        task: 'Dengan kedua celah terbuka, kirim elektron sampai bukti dapat memutuskan. Perhatikan titik-titik dan histogramnya.',
        options: {
          stripes: 'Pita-pita: daerah tempat banyak elektron mendarat, diselingi daerah yang hampir tidak didarati elektron',
          smooth: 'Satu pita mulus, paling terang di tengah: setiap elektron melewati salah satu celah',
          two: 'Dua pita, masing-masing di belakang satu celah',
        },
        explanation: 'Setiap elektron mendarat di satu titik, tetapi titik-titik itu membentuk pita: pola interferensi. Dengan hanya satu elektron di dalam alat pada satu waktu, tidak ada yang dapat diajak berinterferensi selain kedua kemungkinannya sendiri. Model menjumlahkan satu amplitudo untuk setiap celah lalu mengkuadratkan jumlahnya; di tempat kedua amplitudo saling meniadakan, hampir tidak ada elektron yang mendarat. Jarak antarcelah hanya beberapa ratus nanometer, jauh lebih kecil daripada lebar pola, jadi “dua pita, masing-masing di belakang satu celah” juga bukan yang akan dibentuk partikel di sini: tanpa interferensi, polanya adalah satu pita mulus.',
      },
      'which-path': {
        question: 'Sekarang sebuah detektor di celah mencatat celah mana yang dilalui setiap elektron. Apa yang terjadi pada polanya?',
        task: 'Nyalakan detektor jalur dan kirim elektron sampai bukti dapat memutuskan.',
        options: {
          smooth: 'Pita-pitanya hilang: tinggal satu pita mulus',
          same: 'Pita-pita yang sama seperti sebelumnya: mencatat celah tidak mengubah tempat elektron mendarat',
          sharper: 'Pita-pita yang lebih tajam, karena lintasan elektron kini diketahui',
        },
        explanation: 'Jika celahnya dicatat, kedua kemungkinan dapat dibedakan, sehingga yang dijumlahkan bukan lagi amplitudonya, melainkan probabilitasnya. Polanya menjadi jumlah dua pola celah tunggal, satu pita mulus tanpa pita-pita. Interferensi memerlukan kemungkinan-kemungkinan yang tidak meninggalkan catatan tentang mana yang terjadi.',
      },
      spacing: {
        question: 'Naikkan energi elektron dari 200 eV ke 800 eV, empat kali lipat, dengan celah yang sama. Apa yang terjadi pada jarak antarpita?',
        task: 'Dengan kedua celah terbuka, kumpulkan pola pada 200 eV dan pola lain pada 800 eV, dengan jarak antarcelah yang sama.',
        options: {
          half: 'Menjadi setengahnya',
          quarter: 'Menyusut menjadi seperempatnya',
          same: 'Tetap sama: celahnya tidak bergeser',
        },
        explanation: 'Jarak antarpita adalah λL/d, dan panjang gelombang elektron adalah λ = h/p. Energi kinetik sebanding dengan kuadrat momentum, p = √(2mK), jadi empat kali energi melipatduakan momentum dan membuat panjang gelombang menjadi setengahnya: pita-pita menjadi dua kali lebih rapat. (Pada 800 eV, relativitas mengubah panjang gelombang kurang dari 0,1 %.)',
      },
      'davisson-germer': {
        question: "Pada 1927 Davisson dan Germer menembakkan elektron berenergi tertentu ke kristal nikel. Baris-baris atom di permukaannya, berjarak 2,15 Å, berperan seperti kisi, sehingga berkas keluar pada sudut tempat 2,15 Å × sin θ sama dengan satu panjang gelombang. Bagaimana menurut Anda panjang gelombang yang diukur dengan cara ini dibandingkan dengan λ = h/p, yang dihitung dari energi setiap elektron?",
        task: "Tampilkan pengukuran Davisson dan Germer di bawah simulasi dan bandingkan setiap panjang gelombang terukur dengan h/p.",
        options: {
          'agree': "Keduanya sesuai dalam beberapa persen, dan keduanya makin pendek ketika energinya naik",
          'fixed': "Sama pada setiap energi: sudutnya ditentukan oleh atom-atom kristal, bukan oleh elektron",
          'longer': "Makin panjang ketika energinya naik, karena elektron yang lebih cepat membawa gelombang yang lebih panjang",
        },
        explanation: "Untuk 15 dari 16 berkas dalam Tabel II mereka, panjang gelombang terukur berada dalam 3 % dari h/p, dari 1,12 Å pada 112,5 V hingga 2,14 Å pada 32 V; yang terjauh 6 % lebih pendek. Ketika tegangan naik, setiap berkas bergerak naik ke arah elektron yang datang: panjang gelombang yang lebih pendek memerlukan sudut yang lebih kecil. Berkas 54 volt mereka yang terkenal, pada 50°, memberikan 2,15 Å × sin 50° = 1,65 Å, dibandingkan h/p = 1,67 Å. Elektron yang dihamburkan kristal berperilaku sebagai gelombang dengan panjang gelombang de Broglie, panjang gelombang yang sama yang menentukan jarak garis-garis terang dalam simulasi di atas.",
      },
      'c60': {
        question: "Pada 1999 Arndt dan rekan-rekannya mengirim molekul C₆₀, masing-masing bola dari 60 atom karbon yang lebih dari sejuta kali lebih berat daripada elektron, langsung dari oven bersuhu 900 hingga 1000 K melalui kisi dengan celah berjarak 100 nm. Menurut Anda apa yang mereka catat 1,25 m di belakang kisi?",
        task: "Tampilkan pengukuran C₆₀ di bawah simulasi dan baca apa yang dicatat Arndt dan rekan-rekannya.",
        options: {
          'pattern': "Puncak tengah dengan puncak yang lebih kecil di setiap sisi dan lembah di antaranya: pola interferensi",
          'one-peak': "Satu puncak, dengan bentuk yang sama seperti berkas tanpa kisi: benda sebesar ini bergerak sebagai partikel",
          'smear': "Satu pita lebar yang mulus: kisi menyimpangkan molekul secara acak",
        },
        explanation: "Gambar 2a mereka menunjukkan puncak tengah dan puncak orde pertama di setiap sisi, dengan lembah yang jelas di antaranya, yang oleh para penulis dikaitkan dengan interferensi destruktif gelombang C₆₀ yang melewati celah-celah bersebelahan. Tanpa kisi, berkasnya hanya memiliki satu puncak sempit. Teori difraksi dengan kecepatan terukur mereproduksi pola itu, dan para penulis menyimpulkan bahwa setiap molekul hanya berinterferensi dengan dirinya sendiri. Sebuah molekul dari 60 atom, cukup panas untuk memancarkan cahaya inframerah dalam perjalanannya, berinterferensi sebagai satu benda dengan panjang gelombang h/(Mv) dari seluruh massanya, sama seperti elektron membangun garis-garis terang dalam simulasi di atas.",
      },
      'c60-wavelength': {
        question: "Dalam percobaan itu sebuah molekul C₆₀, bermassa 720 u, paling sering bergerak dengan kecepatan 220 m/s. Bagaimana menurut Anda panjang gelombang de Broglie-nya dibandingkan dengan molekul itu sendiri dan dengan celah-celahnya?",
        task: "Tampilkan pengukuran C₆₀ dan bandingkan panjang gelombang h/(Mv) dengan molekulnya dan dengan jarak 100 nm di antara celah.",
        options: {
          'smaller': "Ratusan kali lebih kecil daripada molekulnya, dan jauh lebih kecil daripada jarak antarcelah",
          'larger': "Lebih besar daripada molekulnya: hanya gelombang yang lebih besar daripada bendanya yang dapat membuatnya berinterferensi",
          'slits': "Sekitar 100 nm, seperti jarak antarcelah: gelombang harus merentang celah-celah bersebelahan agar dapat berinterferensi",
        },
        explanation: "λ = h/(Mv) = 6,63 × 10⁻³⁴ J s ÷ (720 × 1,66 × 10⁻²⁷ kg × 220 m/s) = 2,52 pm, yang ditulis para penulis sebagai 2,5 pm: hampir 400 kali lebih kecil daripada diameter molekul, dan sekitar 40 000 kali lebih kecil daripada jarak 100 nm di antara celah-celah bersebelahan. Itulah sebabnya puncak orde pertama hanya sekitar 25 µrad dari berkas lurus, 31 µm darinya pada jarak 1,25 m. Interferensi tidak memerlukan gelombang yang lebih besar daripada bendanya atau celahnya; yang diperlukan adalah lintasan melalui celah-celah bersebelahan yang tidak meninggalkan catatan tentang lintasan mana yang diambil.",
      },
    },
    'particle-in-a-box': {
      'width': {
        question: "Sebuah elektron berada pada keadaan energi terendah dalam kotak selebar 1,0 nm. Jika kotak dibuat setengahnya, 0,5 nm, apa yang terjadi pada energi terendah itu?",
        task: "Pilih n = 1 dan baca energinya pada 1,0 nm, lalu pada 0,5 nm.",
        options: {
          'four': "Menjadi empat kali lebih besar",
          'double': "Menjadi dua kali lipat",
          'same': "Tetap sama: elektronnya tidak berubah",
        },
        explanation: "Energinya Eₙ = n²h²/(8mL²): sebanding dengan 1/L², jadi membagi dua lebar mengalikan setiap tingkat dengan empat, dari 0,376 eV menjadi 1,50 eV untuk n = 1. Hanya bilangan bulat setengah panjang gelombang yang muat di antara dinding, jadi kotak yang lebih sempit memaksa panjang gelombang lebih pendek, momentum lebih besar, dan energi kinetik lebih tinggi. Pengurungan saja sudah memerlukan energi.",
      },
      'stationary': {
        question: "Elektron berada pada keadaan energi terendahnya, n = 1. Seiring waktu, apa yang terjadi pada probabilitas menemukannya di setiap tempat di dalam kotak?",
        task: "Pilih n = 1 dan jalankan waktu setidaknya selama satu putaran penuh fase fungsi gelombang. Perhatikan rapat yang diarsir.",
        options: {
          'still': "Tidak ada: rapat probabilitasnya tetap persis sama",
          'slosh': "Bergerak bolak-balik di antara dinding, seperti bola yang memantul",
          'spread': "Menyebar sampai elektron sama mungkinnya berada di mana saja",
        },
        explanation: "Keadaan berenergi tertentu berubah terhadap waktu hanya melalui fase, Ψ = ψₙ(x) e^(−iEₙt/ħ). Bagian riil fungsi gelombang naik dan turun, tetapi |Ψ|² sama pada setiap saat: keadaan seperti ini disebut stasioner. Tidak ada yang bergerak bolak-balik dalam keadaan ini; gerak memerlukan superposisi energi yang berbeda.",
      },
      'swing': {
        question: "Dalam superposisi setara n = 1 dan n = 2, rapatnya berayun dari satu sisi kotak ke sisi lain lalu kembali. Berapa lama satu ayunan penuh?",
        task: "Pilih superposisi dan jalankan waktu sampai rapatnya berayun pergi dan kembali setidaknya sekali. Baca waktunya dari grafik ⟨x⟩.",
        options: {
          'gap': "h/(E₂ − E₁): bergantung pada selisih kedua energi",
          'sum': "h/(E₁ + E₂): bergantung pada energi totalnya",
          'ground': "h/E₁: periode keadaan yang lebih rendah",
        },
        explanation: "Setiap bagian superposisi memutar fasenya dengan lajunya sendiri, Eₙ/ħ. Rapatnya hanya bergantung pada selisih kedua fase, yang berputar dengan laju (E₂ − E₁)/ħ, sehingga ayunan berulang setiap h/(E₂ − E₁). Dalam kotak 1,0 nm, itu 3,67 fs. Fase keseluruhan, yang ditentukan oleh energinya sendiri, tidak pernah tampak dalam |Ψ|².",
      },
      'nodes': {
        question: "Pada keadaan n = 4, di berapa titik di dalam kotak, tidak termasuk dinding, rapat probabilitasnya nol?",
        task: "Pilih n = 4 dan hitung titik-titik tempat rapatnya menyentuh nol.",
        options: {
          'three': "Tiga",
          'four': "Empat",
          'none': "Tidak ada: elektron di dalam kotak dapat ditemukan di mana saja di dalamnya",
        },
        explanation: "Keadaan ψ₄ = √(2/L) sin(4πx/L) memuat empat setengah panjang gelombang di antara dinding. Nilainya nol di kedua dinding dan di tiga titik di dalam, x = L/4, L/2, dan 3L/4: secara umum n − 1 simpul. Elektron tidak pernah terdeteksi di simpul, tetapi ditemukan di kedua sisi setiap simpul.",
      },
      'lower': {
        question: "Dinding kotak selebar 1,0 nm diturunkan dari setinggi tak hingga menjadi 2 eV. Apa yang terjadi pada energi terendah elektron?",
        task: "Pilih n = 1 pada 1,0 nm dan baca energinya dengan dinding setinggi tak hingga, lalu dengan dinding terhingga setinggi 2 eV.",
        options: {
          'lower': "Turun: elektron mendapat ruang lebih, karena fungsi gelombangnya menjangkau ke dalam dinding",
          'same': "Tetap sama: dinding masih menahan elektron di antaranya",
          'higher': "Naik: dinding yang lebih rendah membuat elektron bergerak lebih cepat",
        },
        explanation: "Energinya turun dari 0,376 eV menjadi 0,229 eV. Dengan dinding terhingga, fungsi gelombang tidak lagi harus nol di dinding: ia menjangkau ke dalam dinding dan meluruh di sana. Karena muat dalam ruang yang lebih besar, panjang gelombangnya lebih panjang, momentumnya lebih kecil, dan energi kinetiknya lebih rendah. Setiap tingkat turun, yang lebih tinggi paling banyak, karena paling jauh menjangkau ke dalam dinding: n = 2 turun dari 1,50 eV menjadi 0,887 eV.",
      },
      'outside': {
        question: "Dengan dinding setinggi 2 eV, elektron pada keadaan terendah dalam sumur 1,0 nm memiliki energi lebih kecil daripada tinggi dinding. Apakah ia pernah ditemukan di dalam dinding?",
        task: "Dengan dinding terhingga setinggi 2 eV dan lebar 1,0 nm, pilih n = 1 dan baca probabilitas berada di dalam dinding.",
        options: {
          'sometimes': "Kadang-kadang: ada probabilitas kecil, yang mengecil makin dalam ke dalam dinding",
          'never': "Tidak pernah: energinya tidak cukup untuk berada di sana",
          'half': "Sekitar separuh waktu, karena dinding tidak lagi setinggi tak hingga",
        },
        explanation: "Elektron ditemukan di dalam dinding 2,6 % dari waktu. Di sana energi kinetik E − V₀ akan bernilai negatif, yang secara klasik mustahil, tetapi fungsi gelombang hanya meluruh, sebagai e^(−κx), sepanjang sekitar 0,15 nm. Keadaan yang lebih tinggi, yang lebih dekat ke puncak dinding, menjangkau lebih jauh: 12 % untuk n = 2 dan 43 % untuk n = 3. Peluruhan yang sama inilah yang memungkinkan partikel menerobos penghalang tipis.",
      },
      'count': {
        question: "Dengan dinding setinggi tak hingga, ada satu tingkat untuk setiap n. Sumur selebar 1,0 nm kini berdinding setinggi 2 eV. Berapa banyak keadaan yang ditampungnya?",
        task: "Dengan dinding terhingga setinggi 2 eV dan lebar 1,0 nm, baca berapa banyak keadaan yang terikat.",
        options: {
          'few': "Beberapa: hanya yang energinya di bawah puncak dinding",
          'all': "Tak hingga banyaknya, seperti pada dinding setinggi tak hingga",
          'one': "Hanya satu, yang terendah: yang lain akan lepas",
        },
        explanation: "Sumur ini menampung tiga keadaan, dengan energi 0,229, 0,887, dan 1,81 eV. Keadaan terikat harus meluruh di dalam dinding, yang memerlukan energi di bawah V₀ = 2 eV; di atasnya, elektron bebas pergi. Sumur yang lebih dalam atau lebih lebar menampung lebih banyak: jumlahnya ⌈2z₀/π⌉, dengan z₀ = (L/2)√(2mV₀)/ħ yang bertambah seiring lebar dan tinggi.",
      },
      'shallow': {
        question: "Sumur dibuat hanya selebar 0,2 nm, dengan dinding hanya setinggi 0,5 eV, jauh di bawah energi terendah 9,40 eV kotak sesempit ini dengan dinding tak hingga. Apakah sumur itu masih menahan elektron dalam keadaan terikat?",
        task: "Dengan dinding terhingga, atur lebar ke 0,2 nm dan tinggi dinding ke 0,5 eV, lalu baca berapa banyak keadaan yang terikat.",
        options: {
          'one': "Ya, satu: sumur satu dimensi selalu menampung setidaknya satu keadaan, sedangkal atau sesempit apa pun",
          'none': "Tidak: dindingnya jauh lebih rendah daripada energi yang diperlukan untuk pengurungan",
          'zero': "Hanya keadaan berenergi nol, di dasar sumur",
        },
        explanation: "Sumur ini menampung satu keadaan, pada 0,444 eV, tepat di bawah puncak dinding. Keadaan itu nyaris tidak tertahan: 79 % waktunya berada di dalam dinding, dan ekornya meluruh sepanjang sekitar 0,82 nm, empat kali lebar sumur. Dalam satu dimensi, syarat penyambungan selalu memiliki penyelesaian untuk keadaan terendah, sekecil apa pun z₀, sehingga setiap sumur mengikat setidaknya satu keadaan. Dalam tiga dimensi hal ini tidak lagi berlaku: sumur harus cukup dalam dan lebar untuk mengikat apa pun.",
      },
    },
    'wave-packet': {
      'width': {
        question: "Paket gelombang elektron bebas bergerak tanpa gaya yang bekerja padanya. Apa yang terjadi pada lebarnya seiring waktu?",
        task: "Lepaskan paket selebar 1,0 nm atau lebih sempit dan biarkan perhitungannya selesai. Bandingkan lebarnya di akhir dengan lebar awalnya.",
        options: {
          'grows': "Bertambah: paketnya menyebar",
          'same': "Tetap sama, seperti bola kecil",
          'shrinks': "Menyusut ketika paket bergerak",
        },
        explanation: "Paket adalah superposisi banyak panjang gelombang. Masing-masing bergerak dengan kelajuan yang ditentukan oleh momentumnya sendiri, sehingga bagian yang lebih cepat mendahului dan bagian yang lebih lambat tertinggal: paketnya menyebar, meskipun tanpa gaya dan tanpa tumbukan. Lebarnya mengikuti σ(t) = σ₀√(1 + (ħt/2mσ₀²)²). Elektronnya tidak menjadi lebih besar; yang melebar adalah rentang tempat elektron mungkin terdeteksi.",
      },
      'narrow': {
        question: "Satu paket mulai dengan lebar 0,5 nm, paket lain 1,5 nm. Mana yang menyebar lebih cepat?",
        task: "Lepaskan paket selebar 0,5 nm dan paket selebar 1,5 nm, dan biarkan masing-masing selesai. Bandingkan seberapa besar pertambahannya.",
        options: {
          'narrow': "Yang lebih sempit",
          'wide': "Yang lebih lebar: ada lebih banyak bagian yang dapat menyebar",
          'same': "Keduanya menyebar dengan laju yang sama",
        },
        explanation: "Paket yang sempit tersusun dari rentang panjang gelombang yang lebar, sehingga bagian-bagiannya memiliki rentang kelajuan yang lebar dan cepat berpisah. Paket yang lebar hanya memerlukan rentang panjang gelombang yang sempit dan menyebar perlahan: dalam 15 fs, paket 0,5 nm tumbuh menjadi sekitar 3,6 kali lebarnya, paket 1,5 nm hanya sekitar 7 %. Makin dimampatkan posisinya, makin lebar sebaran momentumnya: hubungan ketidakpastian Heisenberg sedang bekerja.",
      },
      'speed': {
        question: "Sebuah paket memiliki energi kinetik 2 eV. Seberapa cepat pusatnya bergerak?",
        task: "Atur energi ke 2 eV, lepaskan paket, dan biarkan perhitungannya selesai. Baca kelajuan pusatnya.",
        options: {
          'group': "Dengan p₀/m, kelajuan yang akan dimiliki elektron klasik dengan energi itu",
          'phase': "Dengan setengah kelajuan itu: kelajuan puncak-puncak gelombang, ω/k",
          'still': "Tidak bergerak; hanya lebarnya yang berubah",
        },
        explanation: "Pusatnya bergerak dengan kecepatan grup, dω/dk = ħk₀/m = p₀/m, sekitar 0,84 nm/fs pada 2 eV: sama dengan elektron klasik, jadi gerak klasik tetap ada sebagai gerak posisi rata-rata (teorema Ehrenfest). Puncak-puncak di dalam paket bergerak dengan kecepatan fase ω/k = ħk₀/2m, hanya setengahnya, sehingga riak-riaknya tampak meluncur mundur di dalam paket.",
      },
    },
    'photoelectric': {
      'colour': {
        question: "Permukaan dengan fungsi kerja 2,3 eV disinari cahaya ungu redup (400 nm, kecerahan 10 %), lalu cahaya merah terang (650 nm, kecerahan 100 %). Cahaya mana yang melepaskan elektron?",
        task: "Dengan fungsi kerja 2,3 eV, sinarkan cahaya 400 nm dengan kecerahan 10 %, lalu cahaya 650 nm dengan kecerahan 100 %.",
        options: {
          'violet': "Hanya cahaya ungu yang redup",
          'red': "Hanya cahaya merah yang terang: cahaya itu menyalurkan energi lebih banyak setiap detik",
          'both': "Keduanya, tetapi cahaya merah yang terang melepaskan lebih banyak elektron",
        },
        explanation: "Cahaya menyalurkan energinya dalam foton berenergi hf, dan satu elektron menyerap satu foton. Foton 400 nm membawa 3,10 eV, lebih dari 2,3 eV yang diperlukan untuk membebaskan elektron, sehingga cahaya ungu yang redup pun melepaskan sebagian elektron. Foton 650 nm hanya membawa 1,91 eV: berapa pun banyaknya foton yang tiba, tidak ada yang membebaskan elektron. Gelombang klasik akan menyalurkan energi secara terus-menerus, sehingga cahaya merah yang terang seharusnya akhirnya berhasil; ternyata tidak pernah.",
      },
      'intensity': {
        question: "Cahaya ungu (400 nm) melepaskan elektron. Jika kecerahannya dilipatduakan dari 40 % menjadi 80 %, apa yang terjadi?",
        task: "Pilih permukaan yang memancarkan elektron pada 400 nm. Sinarkan cahaya 400 nm dengan kecerahan 40 %, lalu 80 %, dan bandingkan.",
        options: {
          'rate': "Dua kali lebih banyak elektron keluar setiap detik, dengan energi maksimum yang sama",
          'energy': "Jumlah yang keluar sama, tetapi lebih cepat",
          'both': "Dua kali lebih banyak yang keluar, dan lebih cepat",
        },
        explanation: "Melipatduakan kecerahan melipatduakan jumlah foton yang tiba setiap detik, sehingga dua kali lebih banyak elektron dibebaskan. Setiap foton tetap membawa energi hf yang sama, sehingga elektron tercepat keluar dengan K_max = hf − φ yang sama. Dalam gambaran gelombang klasik, gelombang yang lebih terang akan mengguncang elektron lebih keras dan melepaskannya lebih cepat; eksperimen menunjukkan tidak demikian.",
      },
      'slope': {
        question: "Tegangan henti V_s adalah tegangan yang tepat menghentikan elektron tercepat. Jika digambarkan terhadap frekuensi cahaya untuk dua permukaan yang berbeda, bagaimana kedua garisnya dibandingkan?",
        task: "Untuk satu permukaan, sinarkan cahaya dengan dua panjang gelombang atau lebih yang melepaskan elektron. Lalu ubah fungsi kerja dan ulangi. Bandingkan titik-titik pada grafik.",
        options: {
          'parallel': "Garis sejajar dengan kemiringan yang sama, bergeser ke samping",
          'steeper': "Permukaan dengan fungsi kerja lebih besar memberi garis yang lebih curam",
          'same': "Garis yang sama untuk kedua permukaan",
        },
        explanation: "V_s = (hf − φ)/e: kemiringan h/e sama untuk setiap permukaan, dan hanya titik awalnya, frekuensi ambang f₀ = φ/h, yang bergantung pada permukaan. Begitulah Millikan mengukur konstanta Planck dari kemiringannya, tanpa bergantung pada logamnya.",
      },
      'millikan': {
        question: "Pada tahun 1916 Millikan mengukur, untuk natrium, potensial yang menghentikan arus foto, dengan cahaya enam frekuensi. Bagaimana menurut Anda titik-titiknya dibandingkan dengan persamaan Einstein V_s = (h/e) f − φ/e?",
        task: "Tampilkan pengukuran Millikan di bawah simulasi dan bandingkan titik-titiknya dengan garis berkemiringan h/e.",
        options: {
          'line': "Pada garis lurus yang kemiringannya cocok dengan h/e dalam batas ketidakpastiannya, 0,5 %",
          'curve': "Pada kurva yang melengkung ke atas: frekuensi yang lebih tinggi memberi elektron energi yang jauh lebih besar dari sebanding",
          'offset': "Pada garis lurus, tetapi dengan kemiringan yang jauh dari h/e, karena logam nyata bukan permukaan ideal model",
        },
        explanation: "Millikan melaporkan bahwa tidak ada titik yang meleset dari garis lurusnya lebih dari sekitar seperseratus volt, dan kemiringan yang ia tetapkan, 4,128 × 10⁻¹⁵ V s, berselisih kurang dari 0,2 % dari h/e eksak masa kini, 4,1357 × 10⁻¹⁵ V s. Garisnya bergeser dari garis model karena potensialnya mencakup potensial kontak antara natrium dan kolektor tembaganya; itu menggeser garis tetapi tidak mengubah kemiringannya. Dalam makalah yang sama Millikan menyebut hipotesis foton Einstein “nekat”, namun pengukurannya menegaskan persamaan Einstein.",
      },
    },
    'tunnelling': {
      'below': {
        question: "Sebuah elektron dengan energi kinetik 1 eV menghadapi penghalang setinggi 2 eV dan selebar 0,3 nm. Partikel klasik akan selalu terpantul kembali. Apa yang terjadi pada paket gelombang elektron itu?",
        task: "Pilih energi di bawah tinggi penghalang, misalnya 1 eV terhadap 2 eV dengan penghalang 0,3 nm, lepaskan paketnya dan biarkan perhitungannya selesai.",
        options: {
          'part': "Sebagian besar dipantulkan, tetapi sebagian ditemukan di seberang penghalang",
          'none': "Seluruhnya dipantulkan, seperti partikel klasik",
          'slowed': "Seluruhnya lolos, tetapi lebih lambat",
        },
        explanation: "Di dalam penghalang, fungsi gelombang tidak langsung berhenti: ia meluruh, dan jika penghalangnya cukup tipis, sebagian masih tersisa di sisi seberang lalu terus merambat. Untuk 1 eV terhadap penghalang 2 eV selebar 0,3 nm, sekitar 17 % menembus. Setiap elektron tetap terdeteksi utuh, entah sebelum penghalang atau di seberangnya; 17 % itu adalah probabilitas menemukannya di seberang. Inilah penerowongan: daerah yang terlarang secara klasik tidak berada di luar jangkauan.",
      },
      'width': {
        question: "Dengan 1 eV terhadap penghalang 2 eV, penghalang dibuat dua kali lebih lebar, dari 0,3 nm menjadi 0,6 nm. Bagaimana probabilitas untuk menembus berubah?",
        task: "Dengan energi 1 eV dan penghalang setinggi 2 eV, jalankan paket terhadap penghalang 0,3 nm lalu penghalang 0,6 nm. Bandingkan berapa banyak yang menembus.",
        options: {
          'steep': "Turun jauh lebih dari setengahnya: menjadi sekitar seperdua puluh",
          'half': "Menjadi setengahnya: penghalang dua kali, probabilitas setengahnya",
          'same': "Hampir tidak berubah: hanya tingginya yang berpengaruh",
        },
        explanation: "Fungsi gelombang meluruh secara eksponensial di dalam penghalang, kira-kira sebagai e^(−κx), sehingga probabilitasnya turun kira-kira sebagai e^(−2κa). Melipatduakan lebar dari 0,3 nm menjadi 0,6 nm membawa transmisi dari sekitar 17 % menjadi di bawah 1 %: faktor sekitar 19. Ketajaman inilah yang dimanfaatkan mikroskop penerowongan payar untuk merasakan jarak antara ujungnya dan permukaan.",
      },
      'height': {
        question: "Dengan 1 eV terhadap penghalang selebar 0,3 nm, penghalang dibuat dua kali lebih tinggi, dari 2 eV menjadi 4 eV. Bagaimana probabilitas untuk menembus berubah?",
        task: "Dengan energi 1 eV dan penghalang selebar 0,3 nm, jalankan paket terhadap penghalang 2 eV lalu penghalang 4 eV. Bandingkan berapa banyak yang menembus.",
        options: {
          'steep': "Turun jauh lebih dari setengahnya: menjadi sekitar sepersepuluh atau kurang",
          'half': "Menjadi setengahnya: dua kali lebih tinggi, probabilitas setengahnya",
          'same': "Hampir tidak berubah: penghalangnya memang sudah terlalu tinggi untuk didaki",
        },
        explanation: "Yang menentukan di dalam penghalang adalah seberapa jauh energi elektron kurang dari tingginya, V₀ − E. Laju peluruhan κ = √(2m(V₀ − E))/ħ tumbuh sebagai akar kekurangan itu, dan probabilitasnya turun kira-kira sebagai e^(−2κa). Menaikkan penghalang dari 2 eV menjadi 4 eV melipattigakan kekurangannya, dari 1 eV menjadi 3 eV, dan membawa transmisi dari sekitar 17 % menjadi di bawah 2 %: faktor sekitar 12. Terlalu tinggi untuk didaki bukanlah akhir cerita: seberapa jauh terlalu tingginya tetap berpengaruh.",
      },
      'above': {
        question: "Sebuah elektron dengan 3 eV menghadapi penghalang yang hanya setinggi 2 eV dan selebar 0,3 nm. Partikel klasik akan selalu lolos. Apa yang terjadi pada paket gelombangnya?",
        task: "Atur energi ke 3 eV, penghalang setinggi 2 eV dan selebar 0,3 nm, lepaskan paketnya dan biarkan perhitungannya selesai.",
        options: {
          'some': "Sebagian besar lolos, tetapi sebagian dipantulkan",
          'all': "Seluruhnya lolos, seperti partikel klasik",
          'half': "Setengah lolos dan setengah dipantulkan, seperti pada penghalang apa pun",
        },
        explanation: "Gelombang sebagian dipantulkan di mana pun medium tempatnya merambat berubah secara tiba-tiba, dan tepi-tepi penghalang adalah perubahan semacam itu, bagi gelombang elektron seperti bagi cahaya di kaca jendela. Untuk 3 eV terhadap penghalang 2 eV selebar 0,3 nm, sekitar seperempatnya dipantulkan. Secara klasik, partikel yang energinya lebih besar daripada penghalang selalu lolos; secara kuantum, berada di atas penghalang bukanlah jaminan.",
      },
      'resonance': {
        question: "Dengan 3 eV terhadap penghalang 2 eV, penghalang dilebarkan dari 0,3 nm menjadi 0,6 nm. Bagaimana probabilitas yang diteruskan berubah?",
        task: "Dengan energi 3 eV dan penghalang setinggi 2 eV, jalankan paket terhadap penghalang 0,3 nm lalu penghalang 0,6 nm.",
        options: {
          'rises': "Naik: hampir semuanya melewati penghalang yang lebih lebar",
          'falls': "Turun: penghalang yang lebih lebar selalu meneruskan lebih sedikit",
          'same': "Tetap: di atas penghalang, lebarnya tidak berpengaruh",
        },
        explanation: "Di atas penghalang, gelombang di dalamnya berosilasi dengan bilangan gelombang q = √(2m(E − V₀))/ħ. Gelombang yang dipantulkan di kedua tepi saling meniadakan ketika qa adalah kelipatan bulat π, dan saat itu tidak ada yang dipantulkan: T = 1. Untuk 3 eV terhadap 2 eV hal itu terjadi pada a ≈ 0,61 nm, sehingga penghalang 0,6 nm meneruskan sekitar 97 % paket, dibandingkan 75 % untuk 0,3 nm. Sebaran energi paket membuatnya tidak tepat mencapai 100 %.",
      },
    },
    'stern-gerlach': {
      'spots': {
        question: "Atom dari tungku panas, dengan momen magnet yang mengarah ke segala arah, melewati satu per satu sebuah magnet yang mendorongnya ke atas atau ke bawah menurut kemiringan momennya. Apa yang akan terbentuk di layar?",
        task: "Pilih satu magnet dan kirim atom sampai buktinya memutuskan. Amati di mana setiap atom mendarat.",
        options: {
          'two': "Dua bintik terpisah, satu di atas dan satu di bawah, tanpa apa pun di antaranya",
          'smear': "Satu coretan panjang dari atas ke bawah: setiap atom didorong sebesar yang bergantung pada kemiringannya",
          'middle': "Satu bintik di tengah: kemiringan yang acak saling meniadakan",
        },
        explanation: "Setiap atom mendarat di salah satu dari dua bintik, tidak pernah di antaranya, dan kira-kira separuhnya mendarat di masing-masing bintik. Momen magnet klasik dapat mengarah ke sudut mana pun, sehingga dorongannya akan menyebarkan atom menjadi coretan yang bersambung; itulah yang ingin dibuktikan atau dibantah oleh Gerlach dan Stern. Dua bintik berarti komponen spin sepanjang sumbu magnet hanya dapat bernilai dua, +ħ/2 atau −ħ/2, ke mana pun momen atom itu “mengarah” sebelumnya.",
      },
      'repeat': {
        question: "Magnet pertama sepanjang z memilah atom, dan sebuah penghalang menghentikan berkas bawahnya. Berkas atas masuk ke magnet kedua, juga sepanjang z. Berapa fraksi atom yang mencapai layar mendarat di bintik atasnya?",
        task: "Pilih dua magnet, putar magnet kedua ke 0°, dan kirim atom sampai buktinya memutuskan.",
        options: {
          'all': "Semuanya: atom-atom itu sudah ditemukan atas sepanjang z",
          'half': "Kira-kira separuh: setiap magnet memilah atom dari awal lagi",
          'most': "Kira-kira tiga perempat: pemilahan pertama tidak sempurna, dan sebagian bergeser kembali",
        },
        explanation: "Setiap atom mendarat di bintik atas. Atom yang keluar dari berkas atas magnet pertama memberikan jawaban yang sama ketika pertanyaan yang sama diajukan lagi: mengukur komponen yang sama dua kali berturut-turut memberikan hasil yang sama. Dalam model, pengukuran pertama meninggalkan atom dalam keadaan atas sepanjang z, dan magnet sepanjang z menemukan atas dengan probabilitas 1.",
      },
      'perpendicular': {
        question: "Atom keluar dari berkas atas magnet pertama, jadi atom itu atas sepanjang z. Magnet kedua diputar ke 90°, sepanjang x. Di mana atom-atom itu mendarat?",
        task: "Pilih dua magnet, putar magnet kedua ke 90°, dan kirim atom sampai buktinya memutuskan.",
        options: {
          'half': "Kira-kira separuh di setiap bintik, dalam urutan acak",
          'up': "Semuanya di bintik atas: atom-atom itu sudah dipilah",
          'straight': "Di satu bintik di tengah: atom yang mengarah sepanjang z tidak memiliki spin sepanjang x, jadi tidak didorong",
        },
        explanation: "Atom-atom terbelah lagi menjadi dua bintik, kira-kira separuh masing-masing, dalam urutan yang tidak dapat diramalkan. Mengetahui spin sepanjang z tidak memberi tahu apa pun tentang ke mana spin itu akan ditemukan sepanjang x. Jawabannya juga bukan nol: pengukuran sepanjang x, seperti sepanjang sumbu mana pun, selalu memberikan +ħ/2 atau −ħ/2. Dalam model, atas sepanjang z adalah superposisi setara dari atas dan bawah sepanjang x, sehingga setiap hasil memiliki probabilitas ½.",
      },
      'erase': {
        question: "Tiga magnet: sepanjang z, lalu sepanjang x, lalu sepanjang z lagi. Penghalang menghentikan berkas bawah dua magnet pertama. Atom yang mencapai magnet ketiga ditemukan atas sepanjang z, lalu atas sepanjang x. Berapa fraksi yang mendarat di bintik atasnya?",
        task: "Pilih tiga magnet, putar magnet tengah ke 90°, dan kirim atom sampai buktinya memutuskan.",
        options: {
          'half': "Kira-kira separuh: pengukuran sepanjang x menghapus jawaban sebelumnya sepanjang z",
          'up': "Semuanya: atom-atom itu ditemukan atas sepanjang z, dan sejak itu tidak ada yang mengubahnya",
          'most': "Kira-kira tiga perempat: pengukuran sepanjang x hanya mengaburkan jawaban sebelumnya",
        },
        explanation: "Kira-kira separuh mendarat di masing-masing bintik, persis seolah-olah magnet pertama tidak pernah ada. Pengukuran sepanjang x meninggalkan atom dalam keadaan atas sepanjang x, yang merupakan superposisi setara dari atas dan bawah sepanjang z, sehingga hasil sebelumnya sepanjang z hilang. Tidak ada cara untuk mengetahui spin sepanjang z dan sepanjang x sekaligus: mengajukan satu pertanyaan menghapus jawaban pertanyaan yang lain.",
      },
      'angle': {
        question: "Atom yang atas sepanjang z masuk ke magnet kedua yang diputar 60°. Berapa fraksi yang mendarat di bintik atasnya?",
        task: "Pilih dua magnet, putar magnet kedua ke 60°, dan kirim atom sampai buktinya memutuskan.",
        options: {
          'three': "Kira-kira tiga perempat: cos²(30°) = 0,75",
          'half': "Kira-kira separuh: magnet mana pun yang tidak sejajar dengan yang pertama memberikan lempar koin",
          'between': "Semuanya di satu bintik di tengah ketinggian: setiap atom didorong menurut komponennya sepanjang magnet, cos 60° = ½",
        },
        explanation: "Kira-kira tiga perempat mendarat di bintik atas, dan setiap atom berada di salah satu dari dua bintik. Probabilitas atas sepanjang sumbu yang membentuk sudut θ terhadap penyiapan adalah cos²(θ/2): 1 pada 0°, ½ pada 90°, 0 pada 180°, dan cos²(30°) = 0,75 pada 60°. Rata-rata hasilnya, +1 untuk atas dan −1 untuk bawah, adalah 0,75 − 0,25 = ½ = cos 60°: komponen klasik hanya muncul sebagai rata-rata atas banyak atom, tidak pernah pada satu atom.",
      },
      'opposite': {
        question: "Atom yang atas sepanjang z masuk ke magnet kedua yang diputar 180°, terbalik. Bintik “atas”-nya adalah bintik untuk spin atas sepanjang sumbunya sendiri yang terbalik. Berapa fraksi yang mendarat di sana?",
        task: "Pilih dua magnet, putar magnet kedua ke 180°, dan kirim atom sampai buktinya memutuskan.",
        options: {
          'down': "Tidak ada: setiap atom mendarat di bintik “bawah”-nya",
          'up': "Semuanya: magnet itu mengukur sepanjang garis yang sama dengan magnet pertama",
          'half': "Kira-kira separuh: pengaturan magnet yang berbeda memberikan lempar koin",
        },
        explanation: "Setiap atom mendarat di bintik “bawah” magnet yang terbalik: atas sepanjang z adalah bawah sepanjang −z. Keadaan untuk arah yang berlawanan dalam ruang, |↑θ⟩ dan |↑(θ + 180°)⟩, saling ortogonal, sehingga sebagai vektor keduanya berselisih 90°. Itulah sebabnya amplitudo bergantung pada setengah sudut, |↑θ⟩ = cos(θ/2)|↑z⟩ + sin(θ/2)|↓z⟩, dan mengapa memutar spin satu putaran penuh 360° mengalikan keadaannya dengan −1, sebuah fase global yang tidak dapat dilihat oleh pengukuran apa pun. Matematika dua tingkat yang sama menjelaskan qubit.",
      },
    },
    'measurement-uncertainty': {
      'repeat': {
        question: "Banyak partikel disiapkan dengan cara yang persis sama: satu paket selebar 1 nm, berpusat di 0. Posisi setiap partikel diukur satu kali. Seperti apa hasilnya?",
        task: "Pilih satu paket, atur lebarnya ke 1 nm, ukur posisi, dan ukur partikel sampai buktinya memutuskan.",
        options: {
          'spread': "Hasil yang berbeda setiap kali, tersebar di sekitar 0, sebagian besar dalam jarak sekitar 1 nm darinya",
          'same': "Hasil yang sama setiap kali: partikel-partikel disiapkan secara identik, jadi semuanya berada di tempat yang sama",
          'even': "Hasil tersebar merata di seluruh rentang: partikel kuantum bisa berada di mana saja",
        },
        explanation: "Hasilnya berbeda dari satu partikel ke partikel lain, walaupun setiap partikel disiapkan dalam keadaan yang sama, dan hasil itu mengumpul di sekitar 0: kira-kira dua pertiga mendarat dalam jarak 1 nm darinya. Penyiapan yang identik menetapkan probabilitas, bukan hasil. Aturan Born memberikan rapat probabilitas menemukan partikel di x sebagai |ψ(x)|², dan histogram dari banyak hasil mendekatinya. Sebaran hasil, σ_x, adalah milik keadaan: sama untuk setiap kelompok, seberapa pun tepatnya setiap posisi diukur.",
      },
      'tradeoff': {
        question: "Sekarang ukur momentum sebagai gantinya. Bandingkan paket sempit selebar 0,5 nm dengan paket lebar selebar 2 nm. Mana yang memberikan sebaran hasil momentum yang lebih lebar?",
        task: "Pilih satu paket dan ukur momentum, pertama dengan lebar 0,5 nm, lalu 2 nm, sampai buktinya memutuskan untuk keduanya.",
        options: {
          'narrow': "Paket yang sempit: hasil momentumnya tersebar sekitar empat kali lebih lebar",
          'same': "Tidak keduanya: lebar paket menyatakan di mana partikel berada, bukan bagaimana partikel bergerak",
          'wide': "Paket yang lebar: partikel yang punya lebih banyak ruang punya lebih banyak cara untuk bergerak",
        },
        explanation: "Hasil momentum paket yang sempit tersebar sekitar empat kali lebih lebar daripada hasil paket yang lebar. Membuat sebaran posisi empat kali lebih kecil membuat sebaran momentum empat kali lebih besar: untuk satu paket Gauss σ_x σ_p = ħ/2, nilai terkecil yang diizinkan hubungan ketidakpastian. Tidak ada partikel di sini yang posisinya diukur, jadi tidak ada pengukuran yang mengganggu momentumnya. Pertukaran itu adalah milik keadaan yang disiapkan, bukan akibat alat ukur yang ceroboh.",
      },
      'expectation': {
        question: "Siapkan setiap partikel dalam dua paket sekaligus, masing-masing selebar 0,5 nm, berpusat di −3 nm dan +3 nm. Nilai harapan posisi, rata-rata dari banyak pengukuran, adalah 0. Seberapa sering satu pengukuran menemukan partikel dalam jarak 1 nm dari 0?",
        task: "Pilih dua paket, atur lebarnya ke 0,5 nm, ukur posisi, dan ukur partikel sampai buktinya memutuskan.",
        options: {
          'rarely': "Hampir tidak pernah: hasilnya mendarat di dekat −3 nm atau +3 nm, dan rata-ratanya dekat dengan 0",
          'mostly': "Hampir selalu: nilai harapan adalah hasil yang patut diharapkan",
          'side': "Tidak pernah: partikel yang disiapkan identik semuanya ditemukan di paket yang sama, di satu sisi",
        },
        explanation: "Hampir tidak ada hasil yang mendarat di dekat 0. Hasilnya terbagi kira-kira separuh-separuh di antara kedua sisi, secara acak, dan rata-ratanya mendekati 0 seiring bertambahnya hasil. Nilai harapan ⟨x⟩ = ∫ x |ψ(x)|² dx adalah rata-rata dari banyak hasil, bukan prediksi untuk satu hasil, dan nilai itu bisa terletak di tempat yang hampir tidak pernah menjadi hasil.",
      },
      'product': {
        question: "Dua paket, masing-masing selebar 0,5 nm, di ±3 nm, memiliki sebaran posisi sekitar enam kali sebaran satu paket. Dibandingkan dengan satu paket selebar 0,5 nm, seberapa lebar hasil momentumnya tersebar?",
        task: "Ukur momentum dengan lebar 0,5 nm, sekali dengan satu paket dan sekali dengan dua paket, sampai buktinya memutuskan untuk keduanya.",
        options: {
          'same': "Kira-kira sama lebar: σ_x σ_p kemudian sekitar enam kali ħ/2",
          'smaller': "Kira-kira enam kali lebih sempit, sehingga σ_x σ_p tetap ħ/2",
          'larger': "Kira-kira enam kali lebih lebar: partikel yang letaknya kurang pasti juga kurang pasti dalam segala hal",
        },
        explanation: "Hasil momentumnya tersebar kira-kira selebar hasil satu paket, jadi σ_x σ_p sekitar enam kali ħ/2. Hubungan ketidakpastian σ_x σ_p ≥ ħ/2 adalah batas bawah, bukan kesamaan: satu paket Gauss mencapainya, dan sebagian besar keadaan berada di atasnya. Sebaran posisi yang besar mengizinkan sebaran momentum yang kecil tetapi tidak memaksanya. Di sini lebar setiap paket menetapkan sebaran momentum, dan jarak antarpaket justru menambahkan struktur halus.",
      },
      'fringes': {
        question: "Perhatikan bentuk hasil momentum untuk dua paket selebar 0,5 nm di ±3 nm. Bagaimana bentuk itu dibandingkan dengan bentuk untuk satu paket?",
        task: "Pilih dua paket, atur lebarnya ke 0,5 nm, ukur momentum, dan ukur partikel sampai buktinya memutuskan.",
        options: {
          'bands': "Lebar keseluruhan yang sama, terpotong menjadi pita terang dan gelap",
          'smooth': "Lonceng mulus yang sama seperti satu paket: setiap paket memiliki sebaran momentum yang sama",
          'narrow': "Lonceng mulus yang sekitar enam kali lebih sempit, sesuai dengan sebaran posisi yang lebih lebar",
        },
        explanation: "Hasilnya mempertahankan lebar keseluruhan satu paket tetapi jatuh dalam pita-pita: hampir tidak ada yang mendarat di dekat ±103 eV/c, dan bagian tengahnya dua kali lebih rapat. Amplitudo momentum kedua paket berinterferensi, φ(p) ∝ G(p) cos(pa/ħ), yang bernilai nol ketika pa/ħ = π/2 + nπ; untuk a = 3 nm nol pertama berada di p = πħ/(2a) ≈ 103 eV/c, dan jarak antarnol πħ/a ≈ 207 eV/c. Inilah celah ganda dalam momentum: dua sumber yang terpisah dalam posisi memberikan frinji dalam momentum, dengan jarak yang ditentukan oleh pemisahannya.",
      },
    },
    'harmonic-oscillator': {
      'spacing': {
        question: "Sebuah elektron ditahan oleh gaya seperti pegas, V = ½kx². Bagaimana jarak antara energi-energi yang diizinkan?",
        task: "Pilih n = 0, 1, 2, dan 3 bergantian, tanpa mengubah kekakuan, dan baca setiap energinya.",
        options: {
          'equal': "Sama: setiap tingkat berada satu langkah yang sama di atas tingkat di bawahnya",
          'apart': "Makin berjauhan makin ke atas, seperti dalam kotak",
          'closer': "Makin berdekatan makin ke atas, karena sumurnya makin lebar",
        },
        explanation: "Tingkat-tingkatnya berjarak sama: Eₙ = (n + ½)ħω, dengan langkah yang sama ħω = ħ√(k/m) di antara tingkat yang bertetangga. Dalam kotak, tingkat-tingkat makin berjauhan sebanding n², karena dindingnya tetap sementara panjang gelombangnya memendek. Dalam sumur ini, keadaan yang lebih tinggi menjangkau lebih jauh, ke tempat dinding naik makin curam, dan kedua efek itu seimbang tepat: langkahnya adalah energi satu kuantum dari frekuensi klasik ω.",
      },
      'ground': {
        question: "Berapa energi terendah yang dapat dimiliki elektron dalam sumur ini?",
        task: "Pilih n = 0 dan baca energinya serta langkah ke tingkat berikutnya.",
        options: {
          'half': "Setengah langkah di atas dasar sumur, ½ħω: tidak pernah nol",
          'zero': "Nol: elektron dapat diam di dasar",
          'step': "Satu langkah penuh, ħω: jumlah energi terkecil yang dapat dimilikinya",
        },
        explanation: "Energi terendahnya E₀ = ½ħω, setengah langkah di atas dasar. Elektron yang diam di dasar akan memiliki posisi tertentu, x = 0, sekaligus momentum tertentu, p = 0, yang tidak diizinkan oleh fungsi gelombang mana pun: menekannya ke dasar menaikkan energi kinetiknya, dan membiarkannya menyebar menaikkan energi potensialnya. Keadaan dasar adalah keseimbangan terbaik, sebuah Gauss yang sebarannya memberikan σ_x σ_p = ħ/2 tepat. Energi titik nol ini tidak pernah dapat dihilangkan.",
      },
      'stiffer': {
        question: "Pegasnya dibuat empat kali lebih kaku, dari k = 1 menjadi 4 eV/nm². Apa yang terjadi pada langkah di antara tingkat yang bertetangga?",
        task: "Pilih satu keadaan tunggal mana pun dan baca energinya dengan kekakuan 1 eV/nm², lalu 4 eV/nm².",
        options: {
          'double': "Menjadi dua kali lipat",
          'four': "Menjadi empat kali lipat, seperti gayanya",
          'same': "Tetap sama: tingkat-tingkatnya adalah bilangan bulat yang tetap",
        },
        explanation: "Langkahnya menjadi dua kali lipat, dari 0,276 eV menjadi 0,552 eV. Massa klasik pada pegas berosilasi dengan ω = √(k/m), jadi kekakuan empat kali lipat hanya menggandakan frekuensinya, dan langkah ħω mengikuti frekuensi itu. Setiap tingkat, termasuk energi titik nol, ikut menjadi dua kali lipat.",
      },
      'swing': {
        question: "Elektron mulai dalam keadaan koheren: Gauss keadaan dasar, digeser ke satu sisi lalu dilepaskan. Apa yang dilakukannya seiring waktu?",
        task: "Pilih keadaan koheren dan jalankan waktu setidaknya satu periode penuh. Amati rapat probabilitas dan grafik ⟨x⟩.",
        options: {
          'classical': "Berayun bolak-balik seperti massa pada pegas, dengan bentuk yang tetap",
          'spread': "Menyebar sambil bergerak, seperti paket gelombang bebas, sampai memenuhi sumur",
          'stay': "Tetap di tempatnya: keadaan dalam sumur tidak bergerak",
        },
        explanation: "Paketnya berayun dari sisi ke sisi dengan periode klasik 2π/ω dan bentuknya tetap persis sama. Dalam potensial ini, ⟨x⟩ mematuhi persamaan gerak klasik secara tepat, karena gayanya sebanding dengan x. Paketnya tidak menyebar, karena keadaan-keadaan penyusunnya memiliki energi yang berjarak sama: fase-fasenya selaras kembali setiap satu periode. Hanya keadaan dengan satu energi yang diam.",
      },
      'beyond': {
        question: "Partikel klasik dengan energi keadaan dasar ½ħω tidak pernah dapat melewati titik-titik tempat ½kx² = ½ħω. Seberapa sering elektron dalam keadaan dasar ditemukan di luar titik-titik itu?",
        task: "Pilih n = 0 dan baca probabilitas di luar titik balik klasik.",
        options: {
          'some': "Sekitar satu dari enam kali",
          'never': "Tidak pernah: elektron tidak punya energi untuk sampai ke sana",
          'half': "Sekitar separuh waktu: titik balik hanyalah rata-rata",
        },
        explanation: "Sekitar 16 % dari waktu: probabilitas di luar ξ = ±1 adalah erfc(1) ≈ 0,157. Di sana energi kinetik E − V akan bernilai negatif, yang secara klasik mustahil, tetapi fungsi gelombangnya hanya meluruh di sana, seperti di dalam penghalang. Setiap tingkat sedikit merembes ke luar titik baliknya; rembesan itu turun perlahan seiring bertambahnya n, dan rapat probabilitas menumpuk di dekat titik balik, tempat partikel klasik bergerak paling lambat.",
      },
    },
    blackbody: {
      'peak': {
        question: "Sebuah benda berpijar dipanaskan dari 3000 K ke 6000 K. Apa yang terjadi pada panjang gelombang tempat benda itu berpijar paling terang?",
        task: "Atur suhu ke 3000 K, lalu ke 6000 K, dan baca panjang gelombang puncaknya setiap kali.",
        options: {
          'halves': "Menjadi separuhnya: puncak bergeser ke panjang gelombang lebih pendek, ke arah biru",
          'same': "Tetap sama: benda itu hanya menjadi lebih terang",
          'longer': "Bergeser ke panjang gelombang lebih panjang, ke arah merah",
        },
        explanation: "Puncaknya bergeser dari 966 nm, di daerah inframerah, ke 483 nm, di tengah daerah cahaya tampak: menggandakan suhu membuat panjang gelombang puncak menjadi separuhnya. Inilah hukum pergeseran Wien, λₘₐₓT = 2,898 mm K, dan hukum ini mengikuti dari hukum Planck: benda yang lebih panas mampu menyediakan langkah energi hf yang lebih besar, sehingga cahaya paling terangnya berfrekuensi lebih tinggi. Itulah sebabnya logam yang dipanaskan mula-mula berpijar merah redup, lalu jingga, lalu putih.",
      },
      'classical': {
        question: "Fisika klasik memberi setiap gelombang berdiri cahaya di dalam rongga panas energi rata-rata yang sama, kT. Gelombang semacam itu makin banyak pada panjang gelombang yang lebih pendek. Apa yang diramalkan fisika klasik pada panjang gelombang pendek?",
        task: "Tampilkan prediksi klasik di samping kurva Planck dan bandingkan keduanya di seluruh rentang.",
        options: {
          'diverges': "Radiansinya naik tanpa batas, sehingga daya totalnya tak hingga",
          'falls': "Radiansinya turun ke nol, seperti kurva Planck",
          'everywhere': "Kurva yang sama dengan kurva Planck pada setiap panjang gelombang: fisika klasik hanya gagal untuk atom tunggal",
        },
        explanation: "Kurva klasik, 2ckT/λ⁴, naik tanpa batas ketika panjang gelombang mengecil, sehingga daya total yang diramalkannya tak hingga: “bencana ultraungu”. Banyaknya gelombang berdiri per satuan panjang gelombang tumbuh sebanding dengan 1/λ⁴, dan fisika klasik memberi masing-masing kT yang sama. Pada panjang gelombang panjang kedua kurva cocok, tetapi di dekat puncak kurva klasik sudah sekitar 29 kali terlalu tinggi, dan pancaran nyata turun menuju nol pada panjang gelombang pendek. Hukum Planck menghilangkan divergensi itu dengan membiarkan setiap gelombang memperoleh atau melepaskan energi hanya dalam langkah hf.",
      },
      'power': {
        question: "Suhu menjadi dua kali lipat, dari 1500 K ke 3000 K. Bagaimana daya total yang dipancarkan setiap meter persegi permukaan berubah?",
        task: "Atur suhu ke 1500 K, lalu ke 3000 K, dan baca daya totalnya setiap kali.",
        options: {
          'sixteen': "Menjadi 16 kali lebih besar",
          'double': "Menjadi dua kali lipat, seperti suhunya",
          'four': "Menjadi 4 kali lebih besar",
        },
        explanation: "Dayanya naik dari 287 kW/m² ke 4590 kW/m², 16 kali lipat. Daya total adalah luas di bawah kurva Planck, dan luas itu tumbuh sebanding dengan T⁴, hukum Stefan–Boltzmann P = σT⁴: puncaknya bergeser ke separuh panjang gelombang dan menjadi 32 kali lebih tinggi, sehingga luasnya tumbuh 2⁵/2 = 16 kali. Secara klasik luasnya tak hingga pada setiap suhu.",
      },
      'steps': {
        question: "Dalam model Planck, gelombang berdiri berfrekuensi f hanya dapat memperoleh atau melepaskan energi dalam langkah bulat hf. Pada panjang gelombang pendek, ketika satu langkah hf jauh lebih besar daripada kT, berapa energi rata-rata gelombang semacam itu?",
        task: "Tampilkan prediksi klasik, dan bandingkan kedua kurva pada grafik energi rata-rata sebuah gelombang.",
        options: {
          'tiny': "Jauh lebih kecil daripada kT: gelombang itu hampir tidak pernah tereksitasi sama sekali",
          'kT': "kT, sama seperti secara klasik: hanya cara menghitungnya yang berubah",
          'step': "Setidaknya satu langkah, hf, yang lebih besar daripada kT",
        },
        explanation: "Jauh lebih kecil daripada kT. Gelombang dengan langkah hf tereksitasi dengan probabilitas relatif e^(−hf/kT) per langkah, sehingga energi rata-ratanya hf/(e^(hf/kT) − 1). Pada 3000 K, gelombang 500 nm memiliki langkah 9,6 kali kT dan energi rata-rata hanya 0,00066 kT. Gelombang pendek “membeku”, dan inilah yang menghilangkan bencana ultraungu. Pada panjang gelombang panjang, ketika hf jauh lebih kecil daripada kT, langkahnya terlalu kecil untuk berpengaruh dan rata-ratanya kembali ke kT klasik.",
      },
      'room': {
        question: "Semua benda pada suhu ruang, 300 K, memancarkan radiasi. Berapa bagian dari daya itu yang berupa cahaya tampak?",
        task: "Atur suhu ke 300 K dan baca bagian daya yang berupa cahaya tampak.",
        options: {
          'none': "Praktis tidak ada: jauh kurang dari sepersemiliar",
          'tenth': "Sekitar sepersepuluh, terlalu redup untuk diperhatikan di siang hari",
          'half': "Sekitar separuh, tetapi terlalu redup untuk terlihat",
        },
        explanation: "Sekitar 10⁻²³ bagian, praktis tidak ada: benda bersuhu ruang memancarkan 0,46 kW/m², tetapi hampir semuanya pada panjang gelombang sekitar 10 μm, di daerah inframerah. Cahaya tampak pada 750 nm memerlukan langkah hf sekitar 64 kali kT, dan probabilitas mengeksitasinya turun sebanding dengan e^(−hf/kT). Itulah sebabnya benda di sekitar kita tidak berpijar, sedangkan kamera termal, yang melihat inframerah, menampilkannya dengan jelas.",
      },
    },
    'bell-test': {
      'same-angle': {
        question: "Sebuah sumber mengirim pasangan partikel ke arah berlawanan, satu ke Alice dan satu ke Bob, yang masing-masing mengukur spin partikelnya dengan penganalisis seperti magnet Stern–Gerlach. Ketika kedua penganalisis mengarah sama, bagaimana hasil mereka dibandingkan?",
        task: "Pilih pasangan terbelit, samakan salah satu sudut Bob dengan salah satu sudut Alice, dan kirim pasangan sampai buktinya memutuskan.",
        options: {
          'opposite': "Selalu berlawanan: ketika Alice menemukan atas, Bob menemukan bawah",
          'random': "Tidak ada hubungan: sama seringnya dengan berlawanan",
          'same': "Selalu sama: keduanya atas atau keduanya bawah",
        },
        explanation: "Setiap pasangan memberikan hasil berlawanan, meskipun setiap hasil sendiri-sendiri adalah atas atau bawah secara acak. Sejauh ini hal ini mudah dijelaskan tanpa apa pun yang kuantum: sumber dapat memberi kedua partikel spin yang berlawanan, atau instruksi yang berlawanan, ketika membuatnya. Uji Bell menanyakan apakah instruksi semacam itu, yang ditetapkan sebelumnya, juga dapat menjelaskan apa yang terjadi ketika penganalisis mengarah ke arah yang berbeda.",
      },
      'chsh': {
        question: "Skor S menggabungkan seberapa kuat hasil-hasil itu sepakat pada empat kombinasi pengaturan. Jika setiap pasangan membawa instruksi yang ditetapkan sebelumnya, S tidak dapat lebih besar dari 2, kecuali karena kebetulan dalam sampel yang pendek. Untuk pasangan terbelit, dengan Alice pada 0° dan 90° dan Bob pada 45° dan 135°, seberapa besar S yang Anda perkirakan?",
        task: "Pilih pasangan terbelit dengan sudut Alice 0° dan 90° dan sudut Bob 45° dan 135°, dan kirim pasangan sampai buktinya memutuskan.",
        options: {
          'above': "Sekitar 2,8: di atas batas untuk instruksi yang ditetapkan sebelumnya",
          'two': "Paling banyak 2: partikel-partikel itu pasti membawa jawabannya sendiri",
          'four': "4, nilai terbesar yang mungkin: pasangan-pasangan itu berkorelasi sempurna",
        },
        explanation: "|S| yang terukur mendekati 2,8, jauh di atas 2, dan selisihnya makin jelas seiring datangnya lebih banyak pasangan. Mekanika kuantum meramalkan 2√2 ≈ 2,83 pada sudut-sudut ini, nilai terbesar yang diizinkannya. Tidak ada sumber yang memberikan jawaban kepada setiap partikel sebelumnya, betapa pun cerdiknya, yang dapat mencetak lebih dari 2 dalam jangka panjang, setelah setiap pasangan dihitung, sehingga korelasi ini tidak dapat berasal dari instruksi yang ditetapkan ketika pasangan dibuat lalu dibawa berpisah. Inilah yang ditunjukkan Bell pada tahun 1964.",
      },
      'alone': {
        question: "Penganalisis Alice berada pada 0° dan penganalisis Bob pada 45°. Dengan hanya melihat hasil Alice, berapa fraksi yang atas?",
        task: "Pilih pasangan terbelit dengan salah satu sudut Alice pada 0° dan salah satu sudut Bob pada 45°, dan kirim pasangan sampai buktinya memutuskan. Baca fraksi atas Alice pada kombinasi itu.",
        options: {
          'half': "Sekitar separuh: Alice tidak dapat mengetahui apa yang dilakukan Bob",
          'toward': "Sekitar 85 %: pengukuran Bob memutar partikel Alice ke arah penganalisisnya, cos²(22,5°)",
          'away': "Sekitar 15 %: pengukuran Bob membuat partikel Alice melawan penganalisisnya, sin²(22,5°)",
        },
        explanation: "Alice menemukan atas pada sekitar separuh pasangan, pada kombinasi sudut ini dan pada setiap kombinasi lain. Apa pun pilihan Bob, hasil Alice sendiri tampak seperti lemparan koin yang adil. Korelasi baru tampak ketika kedua daftar hasil disatukan dan dibandingkan, yang tidak dapat terjadi lebih cepat dari cahaya. Jadi, meskipun tidak ada instruksi yang ditetapkan sebelumnya yang dapat menjelaskan korelasi itu, Bob tidak dapat memakai pilihan sudutnya untuk mengirim pesan kepada Alice.",
      },
      'direction': {
        question: "Ganti sumber dengan model lokal: setiap pasangan berbagi arah tersembunyi yang dipilih secara acak, dan setiap partikel menjawab atas jika penganalisisnya berada dalam 90° dari arah itu (jawaban Bob dibalik). Pada sudut yang sama dengan pasangan terbelit, seberapa besar S yang Anda perkirakan?",
        task: "Pilih model arah tersembunyi dengan sudut Alice 0° dan 90° dan sudut Bob 45° dan 135°, dan kirim pasangan sampai buktinya memutuskan.",
        options: {
          'two': "Sekitar 2: setinggi yang dapat dicapai instruksi yang ditetapkan sebelumnya, dan tidak lebih",
          'same': "Sekitar 2,8, seperti pasangan terbelit: arah tersembunyi menjelaskan semuanya",
          'zero': "Sekitar 0: arah-arah acak itu saling meniadakan",
        },
        explanation: "Model arah tersembunyi mencetak sekitar 2: karena kebetulan, sampel jatuh sedikit di atasnya hampir sesering di bawahnya, tetapi tidak mendekati 2,8. Pada sudut yang sama model ini memberikan hasil yang berlawanan sempurna, persis seperti pasangan terbelit, tetapi antara 0° dan 90° korelasinya turun mengikuti garis lurus alih-alih mengikuti −cos(a − b). Pada sudut-sudut ini setiap korelasi bernilai ±0,5 alih-alih ±0,71, dan nilai harapan S tepat 2, batas lokal. Memutar penganalisis tidak akan menaikkannya: tidak ada model yang partikelnya membawa jawabannya sendiri yang dapat mencetak lebih dari 2 dalam jangka panjang.",
      },
      'cards': {
        question: "Tulis sendiri instruksinya: sebuah kartu jawaban memberikan jawaban Alice untuk setiap pengaturannya dan jawaban Bob untuk setiap pengaturannya. Dapatkah suatu kartu membuat |S| lebih besar dari 2?",
        task: "Pilih kartu jawaban, ukur sedikitnya dua kartu berbeda dengan setiap kombinasi pengaturan, dan bandingkan S-nya.",
        options: {
          'two': "Tidak: setiap kartu memberikan |S| = 2 tepat",
          'four': "Ya: kartu yang tepat membuat setiap korelasi ±1 dengan tanda yang tepat, sehingga memberi 4",
          'angles': "Bergantung pada sudutnya: pada sudut terbaik pasangan terbelit sebuah kartu dapat mencapai sekitar 2,8",
        },
        explanation: "Setiap kartu memberikan |S| = 2 tepat, pada sudut berapa pun, karena sudut tidak pernah ikut masuk. Tulis S = x(y − y′) + x′(y + y′), dengan x dan x′ jawaban Alice dan y dan y′ jawaban Bob, masing-masing ±1. Entah y dan y′ sama, sehingga kurung pertama bernilai 0 dan kurung kedua ±2, atau keduanya berbeda, dan sebaliknya. Setiap model lokal membagikan kartu, mungkin kartu yang berbeda untuk setiap pasangan, sehingga S-nya adalah rata-rata nilai antara −2 dan 2: |S| ≤ 2. Itulah ketaksamaan CHSH. Ketaksamaan ini hanya memerlukan bahwa kartu yang dapat dibawa pasangan, dan seberapa sering setiap kartu dibagikan, tidak bergantung pada pengaturan yang dipilih, dan bahwa tidak ada jawaban yang bergantung pada pengaturan di sisi lain. Jawaban lokal yang acak juga mematuhinya, karena dapat ditulis sebagai campuran kartu semacam itu.",
      },
      'hensen': {
        question: "Pada tahun 2015 Hensen dan rekan-rekannya membelitkan dua elektron di dalam intan, di laboratorium yang terpisah 1,3 km, dan membiarkan pembangkit bilangan acak yang cepat di setiap sisi memilih setiap pengaturan, terlalu lambat bagi sinyal apa pun yang secepat cahaya untuk memberi tahu sisi lainnya. Berapa skor S mereka yang Anda perkirakan?",
        task: "Tampilkan pengukuran yang dipublikasikan di bawah simulasi dan baca S yang diukur Hensen dan rekan-rekannya.",
        options: {
          'above': "Di atas 2, seperti diramalkan mekanika kuantum, meskipun dengan ketidakpastian yang cukup besar",
          'two': "Paling banyak 2: begitu celah-celahnya ditutup, pelanggarannya hilang",
          'tsirelson': "Tepat 2√2 ≈ 2,83, dengan ketidakpastian yang hampir nol",
        },
        explanation: "Mereka mengukur S = 2,42 ± 0,20 dari 245 percobaan selama 220 jam: di atas 2 sekitar dua simpangan baku, dan dekat dengan 2,30 yang mereka perkirakan dari seberapa baik elektron mereka terbelit. Peralatan nyata tidak mencapai 2√2, dan percobaan yang begitu sedikit menyisakan ketidakpastian yang besar; mereka menyatakan probabilitas bahwa model lokal menghasilkan pelanggaran sebesar ini secara kebetulan adalah 0,039. Yang membuat uji ini meyakinkan bukanlah besarnya S, melainkan kondisinya: setiap percobaan dihitung, sehingga tidak ada pasangan yang tidak menguntungkan yang dapat dibuang, dan pengaturan setiap sisi dipilih serta hasilnya dicatat sebelum cahaya dapat membawa kabar dari sisi lainnya.",
      },
    },
  },
  ja: {
    template: {
      pattern: {
        question: 'P(上) を 0.50 にしたとき、結果の並び方はどうなるでしょうか。',
        task: 'P(上) を 0.50 にして、少なくとも 20 回の事象を実行しましょう。最新の結果の列を見てください。',
        options: {
          random: '決まったパターンはない：上と下は予測できない順に出て、同じ結果が何回か続くこともある',
          alternate: '上、下、上、下：両者がそろうように交互に出る',
          sorted: '上がまとまって出たあと、下がまとまって出る',
        },
        explanation: '各事象は独立です。モデルは事象ごとに上の確率を与えますが、前の結果が次の結果を変えることはありません。そのため並びにパターンはなく、同じ結果が 3 回、4 回と続くこともよくあります。短い間に回数をそろえる仕組みはありません。そろっていくのは割合としてであり、多くの事象を重ねたときだけです。',
      },
      frequency: {
        question: 'P(上) を 0.70 にしたとき、多くの事象のうち上になる割合はどれくらいでしょうか。',
        task: 'P(上) を 0.70 にして、証拠で判断できるまで事象を実行し続けましょう。',
        options: {
          near: '0.70 に近いがぴったりではなく、事象を増やすほど近づく',
          half: '約 0.50：各事象は上か下のどちらかなので半々',
          always: '上のほうが起こりやすいので、いつも上',
        },
        explanation: 'P(上) は各事象で上になる確率なので、上の割合は 0.70 の近くに落ち着きます。ただし、ぴったり 0.70 になることはほとんどありません。新しい標本では割合が少しずつ違い、典型的なずれは事象の数 N が増えるにつれて 1/√N のように小さくなります。起こりやすい結果も確実ではないので、下はおよそ 30 % の割合で出続けます。',
      },
      amplitude: {
        question: 'P(上) を 0.20 にしたとき、状態は √0.2 |上⟩ + √0.8 |下⟩ です。多くの事象のうち上になる割合はどれくらいでしょうか。',
        task: 'P(上) を 0.20 にして、証拠で判断できるまで事象を実行し続けましょう。',
        options: {
          square: '約 0.20：振幅 √0.2 の 2 乗',
          amplitude: '約 0.45：振幅 √0.2 そのもの',
          other: '約 0.80：大きいほうの振幅は下のものなので、下が勝つ',
        },
        explanation: 'ボルンの規則では、確率は振幅の絶対値の 2 乗です：|√0.2|² = 0.2。振幅そのもの（約 0.447）は確率ではありません。合計が 1 になるのは 2 つの振幅の 2 乗であって、振幅そのものではありません。',
      },
    },
    'double-slit': {
      stripes: {
        question: '電子が 1 個ずつ、十分に時間をあけて、開いた 2 本のスリットを通ります。多くの電子が当たった後、スクリーンには何が見えるでしょうか。',
        task: '両方のスリットを開いたまま、証拠で判断できるまで電子を送りましょう。点とヒストグラムに注目してください。',
        options: {
          stripes: '縞模様：多くの電子が当たる帯と、ほとんど当たらない帯が交互に並ぶ',
          smooth: '中央がいちばん明るいなめらかな帯が 1 つ：各電子はどちらか一方のスリットを通る',
          two: '各スリットの後ろに 1 本ずつ、帯が 2 本',
        },
        explanation: '各電子は 1 点に当たりますが、点が集まると縞、つまり干渉模様ができます。装置の中に電子が 1 個しかないときに干渉する相手は、その電子自身の 2 つの可能性だけです。モデルは各スリットの振幅を足し、その和を 2 乗します。2 つの振幅が打ち消し合う場所には、電子はほとんど当たりません。スリットの間隔は数百ナノメートルで、模様の幅よりはるかに狭いので、粒子でもここで「各スリットの後ろに 1 本ずつ帯が 2 本」にはなりません。干渉がなければ、模様はなめらかな帯 1 つになります。',
      },
      'which-path': {
        question: '今度は、スリットのところにある検出器が、各電子がどちらのスリットを通ったかを記録します。模様はどうなるでしょうか。',
        task: '経路検出器をオンにして、証拠で判断できるまで電子を送りましょう。',
        options: {
          smooth: '縞が消えて、なめらかな帯が 1 つになる',
          same: '前と同じ縞：スリットを記録しても電子の当たる場所は変わらない',
          sharper: '電子の経路がわかったので、縞がよりくっきりする',
        },
        explanation: 'スリットが記録されると 2 つの可能性は区別できるので、足し合わされるのは振幅ではなく確率になります。模様は 2 つの単スリット模様の和、つまり縞のないなめらかな帯 1 つになります。干渉には、どちらが起きたかの記録を残さない可能性が必要です。',
      },
      spacing: {
        question: 'スリットはそのままで、電子のエネルギーを 200 eV から 4 倍の 800 eV に上げます。縞の間隔はどうなるでしょうか。',
        task: '両方のスリットを開き、同じスリット間隔で、200 eV の模様と 800 eV の模様を集めましょう。',
        options: {
          half: '半分になる',
          quarter: '4 分の 1 になる',
          same: '変わらない：スリットは動いていない',
        },
        explanation: '縞の間隔は λL/d で、電子の波長は λ = h/p です。運動エネルギーは運動量の 2 乗に比例し、p = √(2mK) なので、エネルギーが 4 倍になると運動量は 2 倍になり、波長は半分になります。縞の間隔は半分に詰まります。（800 eV では、相対論による波長の変化は 0.1 % 未満です。）',
      },
      'davisson-germer': {
        question: "1927 年、Davisson と Germer は決まったエネルギーの電子をニッケルの結晶に当てました。表面にある間隔 2.15 Å の原子の列は回折格子のようにはたらくので、2.15 Å × sin θ がちょうど 1 波長になる角度にビームが出ていきます。こうして測った波長は、各電子のエネルギーから計算した λ = h/p と比べてどうなると思いますか。",
        task: "シミュレーションの下で Davisson と Germer の測定値を表示し、測った波長をそれぞれ h/p と比べましょう。",
        options: {
          'agree': "数 % 以内で一致し、どちらもエネルギーが上がると短くなる",
          'fixed': "どのエネルギーでも同じ：角度は電子ではなく結晶の原子で決まる",
          'longer': "エネルギーが上がると長くなる：速い電子ほど長い波をもつから",
        },
        explanation: "彼らの表 II の 16 本のビームのうち 15 本で、測った波長は h/p と 3 % 以内で一致し、112.5 V での 1.12 Å から 32 V での 2.14 Å まで及びます。最も離れたものは 6 % 短くなっています。電圧を上げると、どのビームも入射する電子の向きへと上がっていきます。波長が短いほど角度が小さくてすむからです。有名な 50° の 54 ボルトのビームでは 2.15 Å × sin 50° = 1.65 Å となり、h/p = 1.67 Å と比べられます。結晶で散乱された電子は、ド・ブロイ波長をもつ波としてふるまいます。上のシミュレーションで縞の間隔を決めているのと同じ波長です。",
      },
      'c60': {
        question: "1999 年、Arndt らは C₆₀ 分子を、900〜1000 K のオーブンから直接、間隔 100 nm のスリットが並ぶ回折格子に通しました。C₆₀ は 60 個の炭素原子でできた球で、電子の 100 万倍以上の重さがあります。回折格子の 1.25 m 後ろで何が記録されたと思いますか。",
        task: "シミュレーションの下で C₆₀ の測定値を表示し、Arndt らが記録したものを読みましょう。",
        options: {
          'pattern': "中央のピークの両側に小さなピークがあり、間に谷がある：干渉パターン",
          'one-peak': "回折格子がないときのビームと同じ形のピークが 1 つ：これほど大きなものは粒子として進む",
          'smear': "幅の広いなめらかな帯が 1 つ：回折格子が分子をでたらめにはじく",
        },
        explanation: "彼らの図 2a には、中央のピークと、その両側に 1 次のピークがあり、間にははっきりした谷があります。著者はこの谷を、隣り合うスリットを通った C₆₀ の波が弱め合う干渉によるものとしています。回折格子がないとき、ビームには細いピークが 1 つあるだけです。測定された速さを使った回折理論はこのパターンを再現し、著者は各分子が自分自身とだけ干渉していると結論づけています。途中で赤外線を出すほど熱い 60 個の原子の分子が、分子全体の質量による波長 h/(Mv) をもつ 1 つの物体として干渉するのです。上のシミュレーションで電子が縞をつくっていくのと同じです。",
      },
      'c60-wavelength': {
        question: "その実験で、質量 720 u の C₆₀ 分子は 220 m/s で動いていることが最も多くありました。そのド・ブロイ波長は、分子そのものやスリットと比べてどうなると思いますか。",
        task: "C₆₀ の測定値を表示し、波長 h/(Mv) を分子や、スリットの間隔 100 nm と比べましょう。",
        options: {
          'smaller': "分子より数百分の 1 も小さく、スリットの間隔よりはるかに小さい",
          'larger': "分子より大きい：物体より大きな波でなければ干渉させられない",
          'slits': "スリットの間隔と同じ 100 nm ほど：波は隣り合うスリットにまたがらないと干渉できない",
        },
        explanation: "λ = h/(Mv) = 6.63 × 10⁻³⁴ J s ÷ (720 × 1.66 × 10⁻²⁷ kg × 220 m/s) = 2.52 pm で、著者は 2.5 pm としています。分子の直径のほぼ 400 分の 1、隣り合うスリットの間隔 100 nm の約 40 000 分の 1 です。だから 1 次のピークは直進ビームから約 25 µrad しか離れず、1.25 m 先で 31 µm です。干渉に必要なのは、物体やスリットより大きな波ではなく、どちらを通ったかの記録を残さない、隣り合うスリットを通る経路です。",
      },
    },
    'particle-in-a-box': {
      'width': {
        question: "幅 1.0 nm の箱の中で、電子が最もエネルギーの低い状態にあります。箱の幅を半分の 0.5 nm にすると、その最低エネルギーはどうなるでしょうか。",
        task: "n = 1 を選び、1.0 nm でのエネルギーを読み、次に 0.5 nm で読みましょう。",
        options: {
          'four': "4 倍になる",
          'double': "2 倍になる",
          'same': "変わらない：電子は変わっていない",
        },
        explanation: "エネルギーは Eₙ = n²h²/(8mL²) で、1/L² に比例します。幅を半分にするとどの準位も 4 倍になり、n = 1 では 0.376 eV から 1.50 eV になります。壁の間に収まるのは半波長の整数倍だけなので、箱が狭いほど波長は短く、運動量は大きく、運動エネルギーは高くなります。閉じ込めるだけでエネルギーが必要なのです。",
      },
      'stationary': {
        question: "電子は最もエネルギーの低い状態 n = 1 にあります。時間がたつと、箱の各場所で電子が見つかる確率はどうなるでしょうか。",
        task: "n = 1 を選び、波動関数の位相が少なくとも 1 回転するまで時間を進めましょう。塗りつぶされた密度に注目してください。",
        options: {
          'still': "何も変わらない：確率密度はまったく同じまま",
          'slosh': "跳ねるボールのように、壁の間を行ったり来たりする",
          'spread': "広がっていき、電子はどこでも同じ確率で見つかるようになる",
        },
        explanation: "エネルギーが確定した状態は、時間とともに位相だけが変わります：Ψ = ψₙ(x) e^(−iEₙt/ħ)。波動関数の実部は増えたり減ったりしますが、|Ψ|² はどの瞬間でも同じです。このような状態を定常状態といいます。この状態では何も行ったり来たりしません。運動には、異なるエネルギーの重ね合わせが必要です。",
      },
      'swing': {
        question: "n = 1 と n = 2 の等しい重ね合わせでは、密度が箱の片側から反対側へ振れて戻ってきます。1 往復にかかる時間はどれだけでしょうか。",
        task: "重ね合わせを選び、密度が少なくとも 1 往復するまで時間を進めましょう。時間は ⟨x⟩ のグラフから読み取ります。",
        options: {
          'gap': "h/(E₂ − E₁)：2 つのエネルギーの差で決まる",
          'sum': "h/(E₁ + E₂)：エネルギーの合計で決まる",
          'ground': "h/E₁：低いほうの状態の周期",
        },
        explanation: "重ね合わせの各部分は、それぞれの速さ Eₙ/ħ で位相を回します。密度は 2 つの位相の差だけで決まり、その差は (E₂ − E₁)/ħ の速さで回るので、振動は h/(E₂ − E₁) ごとに繰り返します。幅 1.0 nm の箱では 3.67 fs です。エネルギーそのもので決まる全体の位相は、|Ψ|² には決して現れません。",
      },
      'nodes': {
        question: "n = 4 の状態では、壁を除いて箱の中の何か所で確率密度が 0 になるでしょうか。",
        task: "n = 4 を選び、密度が 0 に触れる点を数えましょう。",
        options: {
          'three': "3 か所",
          'four': "4 か所",
          'none': "どこにもない：箱の中の電子は中のどこでも見つかる",
        },
        explanation: "状態 ψ₄ = √(2/L) sin(4πx/L) は、壁の間に半波長を 4 つ収めます。両方の壁と、中の 3 点 x = L/4、L/2、3L/4 で 0 になります。一般に節は n − 1 個です。電子は節では決して検出されませんが、各節の両側で見つかります。",
      },
      'lower': {
        question: "幅 1.0 nm の箱の壁を、無限に高い状態から 2 eV に下げます。電子の最も低いエネルギーはどうなるでしょうか。",
        task: "1.0 nm で n = 1 を選び、無限に高い壁でエネルギーを読み、次に高さ 2 eV の有限の壁で読みましょう。",
        options: {
          'lower': "下がる：波動関数が壁の中まで入り込むので、電子の居場所が広くなる",
          'same': "変わらない：壁はまだ電子をその間に閉じ込めている",
          'higher': "上がる：壁が低いと電子は速く動ける",
        },
        explanation: "0.376 eV から 0.229 eV に下がります。有限の壁では、波動関数は壁で 0 になる必要がなく、壁の中に入り込んでそこで減衰します。広い場所に収まるので、波長は長く、運動量は小さく、運動エネルギーは低くなります。どの準位も下がり、壁の奥まで入り込む高い準位ほど大きく下がります。n = 2 は 1.50 eV から 0.887 eV に下がります。",
      },
      'outside': {
        question: "壁の高さが 2 eV のとき、幅 1.0 nm の井戸の最低状態にある電子のエネルギーは壁の高さより小さくなります。電子が壁の中で見つかることはあるでしょうか。",
        task: "高さ 2 eV の有限の壁と幅 1.0 nm で n = 1 を選び、壁の中にいる確率を読みましょう。",
        options: {
          'sometimes': "ときどきある：小さな確率があり、壁の奥へ行くほど小さくなる",
          'never': "決してない：そこにいるだけのエネルギーがない",
          'half': "およそ半分の時間：壁がもう無限に高くないから",
        },
        explanation: "電子は 2.6 % の割合で壁の中に見つかります。そこでは運動エネルギー E − V₀ が負になり、古典的には不可能ですが、波動関数は e^(−κx) のように約 0.15 nm にわたって減衰するだけです。壁の高さに近い高い状態ほど奥まで入り込み、n = 2 では 12 %、n = 3 では 43 % です。粒子が薄い障壁をトンネルできるのも、これと同じ減衰によるものです。",
      },
      'count': {
        question: "無限に高い壁では、どの n にも準位があります。幅 1.0 nm の井戸の壁を高さ 2 eV にすると、状態はいくつあるでしょうか。",
        task: "高さ 2 eV の有限の壁と幅 1.0 nm で、束縛状態がいくつあるかを読みましょう。",
        options: {
          'few': "いくつか：エネルギーが壁の高さより低いものだけ",
          'all': "無限個：無限に高い壁と同じ",
          'one': "最も低い 1 つだけ：ほかは逃げてしまう",
        },
        explanation: "状態は 3 つで、エネルギーは 0.229、0.887、1.81 eV です。束縛状態は壁の中で減衰しなければならず、そのためにはエネルギーが V₀ = 2 eV より低い必要があります。それより上では電子は自由に出ていけます。深い井戸や広い井戸ほど多くの状態をもち、その数は ⌈2z₀/π⌉ です。ここで z₀ = (L/2)√(2mV₀)/ħ は幅とも高さとも共に大きくなります。",
      },
      'shallow': {
        question: "井戸の幅をわずか 0.2 nm、壁の高さをわずか 0.5 eV にします。これは、同じ幅で壁が無限に高い箱の最低エネルギー 9.40 eV よりはるかに低い値です。それでも電子は束縛状態にとどまるでしょうか。",
        task: "有限の壁で、幅を 0.2 nm、壁の高さを 0.5 eV にして、束縛状態がいくつあるかを読みましょう。",
        options: {
          'one': "はい、1 つ：1 次元の井戸は、どれほど浅く狭くても必ず少なくとも 1 つの状態をもつ",
          'none': "いいえ：壁は閉じ込めに必要なエネルギーよりはるかに低い",
          'zero': "井戸の底にある、エネルギー 0 の状態だけ",
        },
        explanation: "状態は 1 つで、エネルギーは壁の高さのすぐ下の 0.444 eV です。この状態はかろうじて束縛されているだけで、79 % の時間を壁の中で過ごし、その裾は井戸の幅の 4 倍にあたる約 0.82 nm にわたって減衰します。1 次元では、z₀ がどれほど小さくても最低状態の接続条件には必ず解があるので、どんな井戸も少なくとも 1 つの状態を束縛します。3 次元ではそうではなく、何かを束縛するには井戸が十分に深く広くなければなりません。",
      },
    },
    'wave-packet': {
      'width': {
        question: "自由電子の波束が、力を受けずに動いていきます。時間がたつと、その幅はどうなるでしょうか。",
        task: "幅 1.0 nm 以下のパケットを放ち、計算を最後まで実行しましょう。最後の幅を最初の幅と比べてください。",
        options: {
          'grows': "大きくなる：パケットは広がる",
          'same': "小さなボールのように変わらない",
          'shrinks': "動くにつれて小さくなる",
        },
        explanation: "パケットは多くの波長の重ね合わせです。それぞれが自分の運動量で決まる速さで進むので、速い部分は先へ、遅い部分は後ろへずれていきます。力も衝突もなくても、パケットは広がるのです。幅は σ(t) = σ₀√(1 + (ħt/2mσ₀²)²) に従います。電子が大きくなるのではなく、電子が検出されうる場所の範囲が広がるのです。",
      },
      'narrow': {
        question: "一方のパケットは幅 0.5 nm、もう一方は幅 1.5 nm から始まります。速く広がるのはどちらでしょうか。",
        task: "幅 0.5 nm と幅 1.5 nm のパケットを放ち、それぞれ最後まで計算しましょう。どれだけ大きくなったかを比べてください。",
        options: {
          'narrow': "狭いほう",
          'wide': "広いほう：広がる部分が多いから",
          'same': "どちらも同じ速さで広がる",
        },
        explanation: "狭いパケットは広い範囲の波長からできているので、各部分の速さの範囲も広く、すぐに離れていきます。広いパケットに必要な波長の範囲は狭く、ゆっくり広がります。15 fs で、0.5 nm のパケットは幅が約 3.6 倍になり、1.5 nm のパケットは約 7 % しか増えません。位置を狭く絞るほど運動量のばらつきは大きくなります。ハイゼンベルクの不確定性関係が働いているのです。",
      },
      'speed': {
        question: "パケットの運動エネルギーは 2 eV です。その中心はどれだけの速さで動くでしょうか。",
        task: "エネルギーを 2 eV にしてパケットを放ち、計算を最後まで実行しましょう。中心の速さを読み取ってください。",
        options: {
          'group': "p₀/m：同じエネルギーの古典的な電子の速さ",
          'phase': "その半分：波の山の速さ ω/k",
          'still': "動かない。幅が変わるだけ",
        },
        explanation: "中心は群速度 dω/dk = ħk₀/m = p₀/m で動き、2 eV では約 0.84 nm/fs です。これは古典的な電子と同じで、古典的な運動は平均位置の運動として残ります（エーレンフェストの定理）。パケットの中の山は位相速度 ω/k = ħk₀/2m、つまり半分の速さで動くので、さざ波はパケットの中を後ろへ滑っていくように見えます。",
      },
    },
    'photoelectric': {
      'colour': {
        question: "仕事関数 2.3 eV の表面に、暗い紫の光（400 nm、明るさ 10 %）を当て、次に明るい赤の光（650 nm、明るさ 100 %）を当てます。電子を飛び出させるのはどちらの光でしょうか。",
        task: "仕事関数を 2.3 eV にして、400 nm の光を明るさ 10 % で当て、次に 650 nm の光を明るさ 100 % で当てましょう。",
        options: {
          'violet': "暗い紫の光だけ",
          'red': "明るい赤の光だけ：毎秒多くのエネルギーを届けるから",
          'both': "両方。ただし明るい赤の光のほうが多くの電子を飛び出させる",
        },
        explanation: "光はエネルギー hf の光子としてエネルギーを届け、電子 1 個は光子 1 個を吸収します。400 nm の光子は 3.10 eV をもち、電子の解放に必要な 2.3 eV を超えるので、暗い紫の光でもいくらかの電子が飛び出します。650 nm の光子は 1.91 eV しかもたないので、いくつ届いても電子は解放されません。古典的な波ならエネルギーを連続的に届けるので、明るい赤い光でもいずれは電子が飛び出すはずですが、決してそうはなりません。",
      },
      'intensity': {
        question: "紫の光（400 nm）は電子を飛び出させます。明るさを 40 % から 2 倍の 80 % にすると、どうなるでしょうか。",
        task: "400 nm で電子が飛び出す表面を選びましょう。400 nm の光を明るさ 40 % で当て、次に 80 % で当てて比べます。",
        options: {
          'rate': "毎秒飛び出す電子の数が 2 倍になり、最大エネルギーは変わらない",
          'energy': "飛び出す数は同じで、速くなる",
          'both': "飛び出す数が 2 倍になり、速くもなる",
        },
        explanation: "明るさを 2 倍にすると、毎秒届く光子の数が 2 倍になるので、解放される電子も 2 倍になります。光子 1 個のエネルギー hf は変わらないので、最も速い電子は同じ K_max = hf − φ で飛び出します。古典的な波の考えでは、明るい波ほど電子を強く揺さぶって速く飛び出させるはずですが、実験はそうならないことを示しています。",
      },
      'slope': {
        question: "阻止電圧 V_s は、最も速い電子をちょうど止める電圧です。2 種類の表面について、光の振動数に対して V_s をグラフにすると、2 本の直線はどう違うでしょうか。",
        task: "1 つの表面で、電子を飛び出させる 2 つ以上の波長の光を当てましょう。次に仕事関数を変えて同じことをします。グラフの点を比べてください。",
        options: {
          'parallel': "傾きの同じ平行な直線で、横にずれている",
          'steeper': "仕事関数の大きい表面ほど傾きが急になる",
          'same': "どちらの表面でも同じ直線になる",
        },
        explanation: "V_s = (hf − φ)/e なので、傾き h/e はどの表面でも同じで、表面によって変わるのは出発点であるしきい振動数 f₀ = φ/h だけです。ミリカンはこうして、金属の種類によらずに傾きからプランク定数を測りました。",
      },
      'millikan': {
        question: "1916 年、ミリカンはナトリウムについて、光電流が止まる電位を 6 つの振動数の光で測定しました。彼の測定点はアインシュタインの V_s = (h/e) f − φ/e とどう比べられると思いますか。",
        task: "シミュレーションの下にあるミリカンの測定値を表示し、測定点を傾き h/e の直線と比べましょう。",
        options: {
          'line': "傾きが彼の不確かさ 0.5 % の範囲で h/e と一致する直線の上に並ぶ",
          'curve': "上に曲がる曲線の上に並ぶ：振動数が高いほど電子は不釣り合いに大きなエネルギーを得る",
          'offset': "直線の上に並ぶが、実際の金属はモデルの理想的な表面ではないので、傾きは h/e から大きくずれる",
        },
        explanation: "ミリカンは、どの点も直線から約 0.01 V 以上は外れていないと報告しており、彼が採用した傾き 4.128 × 10⁻¹⁵ V s は現在の厳密な h/e、4.1357 × 10⁻¹⁵ V s と 0.2 % 以内で一致します。彼の直線がモデルの直線からずれているのは、電位にナトリウムと銅の集電極の間の接触電位が含まれるためです。これは直線をずらしますが、傾きは変えません。ミリカンは同じ論文でアインシュタインの光子仮説を「無謀」と呼びましたが、彼の測定はアインシュタインの式を裏づけました。",
      },
    },
    'tunnelling': {
      'below': {
        question: "運動エネルギー 1 eV の電子が、高さ 2 eV、幅 0.3 nm の障壁に出会います。古典的な粒子なら必ず跳ね返されます。電子の波束はどうなるでしょうか。",
        task: "エネルギーを障壁の高さより低くし（たとえば 2 eV に対して 1 eV、障壁の幅 0.3 nm）、パケットを放って計算を最後まで実行しましょう。",
        options: {
          'part': "大部分は反射されるが、一部は障壁の向こう側で見つかる",
          'none': "古典的な粒子と同じく、すべて反射される",
          'slowed': "すべて通り抜けるが、遅くなる",
        },
        explanation: "障壁の中で波動関数はすぐには消えずに減衰し、障壁が十分薄ければ一部が反対側に残って進み続けます。2 eV、0.3 nm の障壁に対して 1 eV なら、約 17 % が通り抜けます。それでも電子 1 個 1 個は丸ごと、障壁の手前か向こう側のどちらかで検出されます。17 % は向こう側で見つかる確率です。これがトンネル効果です。古典的には入れない領域も、手の届かない場所ではありません。",
      },
      'width': {
        question: "2 eV の障壁に対して 1 eV のまま、障壁の幅を 0.3 nm から 2 倍の 0.6 nm にします。通り抜ける確率はどう変わるでしょうか。",
        task: "エネルギー 1 eV、障壁の高さ 2 eV で、幅 0.3 nm の障壁と幅 0.6 nm の障壁にパケットを送り、通り抜ける量を比べましょう。",
        options: {
          'steep': "半分よりずっと大きく減り、約 20 分の 1 になる",
          'half': "半分になる：障壁が 2 倍なら確率は半分",
          'same': "ほとんど変わらない：効くのは高さだけ",
        },
        explanation: "障壁の中で波動関数はおおよそ e^(−κx) のように指数関数的に減衰するので、確率はおおよそ e^(−2κa) のように下がります。幅を 0.3 nm から 0.6 nm に 2 倍にすると、透過は約 17 % から 1 % 未満になり、約 19 分の 1 です。この急激さを利用して、走査型トンネル顕微鏡は探針と表面の距離を感じ取ります。",
      },
      'height': {
        question: "幅 0.3 nm の障壁に対して 1 eV のまま、障壁の高さを 2 eV から 2 倍の 4 eV にします。通り抜ける確率はどう変わるでしょうか。",
        task: "エネルギー 1 eV、障壁の幅 0.3 nm で、高さ 2 eV の障壁と高さ 4 eV の障壁にパケットを送り、通り抜ける量を比べましょう。",
        options: {
          'steep': "半分よりずっと大きく減り、約 10 分の 1 以下になる",
          'half': "半分になる：高さが 2 倍なら確率は半分",
          'same': "ほとんど変わらない：もともと越えられないほど高かった",
        },
        explanation: "障壁の中で効くのは、電子のエネルギーが障壁の高さにどれだけ足りないか、つまり V₀ − E です。減衰の速さ κ = √(2m(V₀ − E))/ħ はその不足分の平方根に比例して大きくなり、確率はおおよそ e^(−2κa) のように下がります。障壁を 2 eV から 4 eV に上げると不足分は 1 eV から 3 eV へと 3 倍になり、透過は約 17 % から 2 % 未満、約 12 分の 1 になります。越えられないほど高いことで話は終わりません。どれだけ高すぎるかが、やはり効いてくるのです。",
      },
      'above': {
        question: "3 eV の電子が、高さわずか 2 eV、幅 0.3 nm の障壁に出会います。古典的な粒子なら必ず通り抜けます。波束はどうなるでしょうか。",
        task: "エネルギーを 3 eV、障壁を高さ 2 eV、幅 0.3 nm にして、パケットを放ち、計算を最後まで実行しましょう。",
        options: {
          'some': "大部分は通り抜けるが、一部は反射される",
          'all': "古典的な粒子と同じく、すべて通り抜ける",
          'half': "どんな障壁でもそうなるように、半分が通り抜け半分が反射される",
        },
        explanation: "波は、進む媒質が急に変わるところでは必ず一部が反射されます。障壁の端はそうした変化で、窓ガラスに当たる光と同じことが電子の波にも起こります。2 eV、0.3 nm の障壁に対して 3 eV なら、約 4 分の 1 が反射されます。古典的には障壁よりエネルギーの高い粒子は必ず通り抜けますが、量子力学では障壁より高いことは保証になりません。",
      },
      'resonance': {
        question: "2 eV の障壁に対して 3 eV のまま、障壁の幅を 0.3 nm から 0.6 nm に広げます。透過する確率はどう変わるでしょうか。",
        task: "エネルギー 3 eV、障壁の高さ 2 eV で、幅 0.3 nm の障壁と幅 0.6 nm の障壁にパケットを送りましょう。",
        options: {
          'rises': "増える：広い障壁ではほとんどすべてが通り抜ける",
          'falls': "減る：障壁が広いほど、通り抜ける量は必ず少ない",
          'same': "変わらない：障壁より高ければ幅は関係ない",
        },
        explanation: "障壁より高いエネルギーでは、障壁の中の波は波数 q = √(2m(E − V₀))/ħ で振動します。qa が π の整数倍になると両端で反射した波が打ち消し合い、反射はなくなって T = 1 になります。2 eV に対して 3 eV では a ≈ 0.61 nm でそうなるので、0.6 nm の障壁はパケットの約 97 % を通し、0.3 nm では 75 % です。パケットのエネルギーに広がりがあるため、ちょうど 100 % にはなりません。",
      },
    },
    'stern-gerlach': {
      'spots': {
        question: "熱い炉から出た原子は、磁気モーメントがあらゆる向きを向いています。原子は 1 個ずつ磁石を通り、モーメントの傾きに応じて上か下に押されます。スクリーンには何ができるでしょうか。",
        task: "磁石 1 個を選び、証拠が決着するまで原子を送りましょう。それぞれの原子がどこに届くかを見ます。",
        options: {
          'two': "上と下に 1 つずつ、離れた 2 つのスポットができ、その間には何もない",
          'smear': "上から下まで 1 本の長い帯：原子は傾きに応じた量だけ押される",
          'middle': "真ん中に 1 つのスポット：ばらばらな傾きが打ち消し合う",
        },
        explanation: "どの原子も 2 つのスポットのどちらかに届き、その間には決して届きません。それぞれのスポットにおよそ半数ずつです。古典的な磁気モーメントはどの角度でも向けるので、その押しによって原子は連続した帯に広がるはずでした。ゲルラッハとシュテルンが確かめようとしたのはそこです。スポットが 2 つということは、磁石の軸に沿ったスピン成分が、原子のモーメントがそれまでどちらを「向いて」いたかにかかわらず、+ħ/2 か −ħ/2 の 2 つの値しかとれないことを意味します。",
      },
      'repeat': {
        question: "z 軸方向の 1 番目の磁石が原子を振り分け、ブロックが下側のビームを止めます。上側のビームは、同じく z 軸方向の 2 番目の磁石に入ります。スクリーンに届いた原子のうち、上のスポットに入る割合はどれだけでしょうか。",
        task: "磁石 2 個を選び、2 番目を 0° にして、証拠が決着するまで原子を送りましょう。",
        options: {
          'all': "すべて：これらの原子は z に沿って上とすでにわかっている",
          'half': "およそ半分：磁石はそのたびに原子を新たに振り分ける",
          'most': "およそ 4 分の 3：最初の振り分けは完全ではなく、一部は戻ってしまう",
        },
        explanation: "すべての原子が上のスポットに届きます。1 番目の磁石の上側のビームから出た原子は、同じ問いをもう一度されると同じ答えを返します。同じ成分を続けて 2 回測ると、同じ結果になるのです。モデルでは、最初の測定で原子は z に沿って上の状態になり、z 軸方向の磁石は確率 1 で上を見いだします。",
      },
      'perpendicular': {
        question: "原子は 1 番目の磁石の上側のビームから出てくるので、z に沿って上です。2 番目の磁石は 90° 回して x 軸方向にします。原子はどこに届くでしょうか。",
        task: "磁石 2 個を選び、2 番目を 90° にして、証拠が決着するまで原子を送りましょう。",
        options: {
          'half': "それぞれのスポットにおよそ半分ずつ、ランダムな順序で",
          'up': "すべて上のスポット：すでに振り分けられている",
          'straight': "真ん中の 1 つのスポット：z を向いた原子には x 方向のスピンがないので、押されない",
        },
        explanation: "原子は再び 2 つのスポットにおよそ半分ずつ、予測できない順序で分かれます。z に沿ったスピンがわかっていても、x に沿ってどちらに見つかるかは何もわかりません。答えがゼロになることもありません。x に沿った測定も、どの軸に沿った測定とも同じく、必ず +ħ/2 か −ħ/2 を与えます。モデルでは、z に沿った上は x に沿った上と下の等しい重ね合わせなので、どちらの結果も確率 ½ です。",
      },
      'erase': {
        question: "磁石を 3 個、z 方向、x 方向、再び z 方向の順に並べます。最初の 2 個ではブロックが下側のビームを止めます。3 番目の磁石に届く原子は、z に沿って上、次に x に沿って上と測定されています。その上のスポットに入る割合はどれだけでしょうか。",
        task: "磁石 3 個を選び、真ん中を 90° にして、証拠が決着するまで原子を送りましょう。",
        options: {
          'half': "およそ半分：x に沿った測定が、z に沿った以前の答えを消した",
          'up': "すべて：z に沿って上と測定されており、その後それを変えるものは何もない",
          'most': "およそ 4 分の 3：x に沿った測定は以前の答えをぼかしただけ",
        },
        explanation: "それぞれのスポットにおよそ半分ずつ届きます。まるで 1 番目の磁石が最初からなかったかのようです。x に沿って測ると原子は x に沿って上の状態になり、それは z に沿った上と下の等しい重ね合わせなので、z に沿った以前の結果は失われます。z に沿ったスピンと x に沿ったスピンを同時に知る方法はありません。一方の問いを発すると、もう一方の答えが消えるのです。",
      },
      'angle': {
        question: "z に沿って上の原子が、60° 回した 2 番目の磁石に入ります。その上のスポットに入る割合はどれだけでしょうか。",
        task: "磁石 2 個を選び、2 番目を 60° にして、証拠が決着するまで原子を送りましょう。",
        options: {
          'three': "およそ 4 分の 3：cos²(30°) = 0.75",
          'half': "およそ半分：1 番目とそろっていない磁石では、どれも硬貨投げになる",
          'between': "すべて中間の高さの 1 つのスポット：原子は磁石に沿った成分 cos 60° = ½ に応じて押される",
        },
        explanation: "およそ 4 分の 3 が上のスポットに届き、どの原子も 2 つのスポットのどちらかにあります。準備した向きから角度 θ の軸に沿って上になる確率は cos²(θ/2) で、0° で 1、90° で ½、180° で 0、60° で cos²(30°) = 0.75 です。上を +1、下を −1 とした結果の平均は 0.75 − 0.25 = ½ = cos 60° です。古典的な成分は多数の原子にわたる平均としてだけ現れ、1 個の原子に現れることはありません。",
      },
      'opposite': {
        question: "z に沿って上の原子が、180° 回して上下逆さにした 2 番目の磁石に入ります。この磁石の「上」のスポットは、逆向きになったその磁石自身の軸に沿って上のスピンのためのものです。そこに入る割合はどれだけでしょうか。",
        task: "磁石 2 個を選び、2 番目を 180° にして、証拠が決着するまで原子を送りましょう。",
        options: {
          'down': "ゼロ：どの原子もその磁石の「下」のスポットに届く",
          'up': "すべて：この磁石は 1 番目と同じ直線に沿って測る",
          'half': "およそ半分：磁石の設定が違えば硬貨投げになる",
        },
        explanation: "どの原子も、逆さにした磁石の「下」のスポットに届きます。z に沿った上は −z に沿った下だからです。空間で逆向きの方向に対応する状態 |↑θ⟩ と |↑(θ + 180°)⟩ は直交していて、ベクトルとしては 90° 離れています。振幅が半分の角度に依存して |↑θ⟩ = cos(θ/2)|↑z⟩ + sin(θ/2)|↓z⟩ となるのも、スピンを 360° まるごと回すと状態が −1 倍になるのもそのためです。この −1 はどの測定でも見えない全体位相です。同じ 2 準位の数学が量子ビットを記述します。",
      },
    },
    'measurement-uncertainty': {
      'repeat': {
        question: "多数の粒子をまったく同じように準備します。幅 1 nm で 0 を中心とする 1 つの波束です。各粒子の位置を 1 回ずつ測定します。結果はどうなるでしょうか。",
        task: "波束を 1 つ選び、幅を 1 nm にして位置を測定し、証拠が判定できるまで粒子を測定しましょう。",
        options: {
          'spread': "毎回違う結果になり、0 のまわりに散らばる。ほとんどは 0 から約 1 nm 以内",
          'same': "毎回同じ結果になる。粒子は同じように準備されたので、すべて同じ場所にある",
          'even': "範囲全体に一様に広がる。量子的な粒子はどこにでもありうる",
        },
        explanation: "どの粒子も同じ状態に準備されたのに、結果は粒子ごとに異なり、0 のまわりに集まります。約 3 分の 2 が 0 から 1 nm 以内に入ります。同じ準備で決まるのは確率であって、結果ではありません。ボルンの規則によれば、粒子が x に見つかる確率密度は |ψ(x)|² で、多数の結果のヒストグラムはそれに近づきます。結果の広がり σ_x は状態の性質です。各位置をどれほど精密に測っても、どの回でも同じです。",
      },
      'tradeoff': {
        question: "今度は運動量を測定します。幅 0.5 nm の狭い波束と、幅 2 nm の広い波束を比べます。運動量の結果がより広く広がるのはどちらでしょうか。",
        task: "波束を 1 つ選んで運動量を測定し、まず幅 0.5 nm、次に 2 nm で、両方について証拠が判定できるまで測定しましょう。",
        options: {
          'narrow': "狭い波束。その運動量の結果は約 4 倍広く広がる",
          'same': "どちらでもない。波束の幅は粒子がどこにあるかを表すもので、どう動くかではない",
          'wide': "広い波束。広い場所がある粒子ほど、動き方も多い",
        },
        explanation: "狭い波束の運動量の結果は、広い波束の約 4 倍広く広がります。位置の広がりを 4 分の 1 にすると、運動量の広がりは 4 倍になります。ガウス型の波束 1 つでは σ_x σ_p = ħ/2 で、不確定性関係が許す最小値です。ここでは位置を測定された粒子は 1 つもないので、測定が運動量を乱したわけではありません。このトレードオフは準備された状態の性質であり、不器用な測定器のせいではありません。",
      },
      'expectation': {
        question: "各粒子を、幅 0.5 nm の 2 つの波束に同時に準備します。中心は −3 nm と +3 nm です。位置の期待値、つまり多数の測定の平均は 0 です。1 回の測定で粒子が 0 から 1 nm 以内に見つかるのは、どのくらいの頻度でしょうか。",
        task: "波束を 2 つ選び、幅を 0.5 nm にして位置を測定し、証拠が判定できるまで粒子を測定しましょう。",
        options: {
          'rarely': "ほとんどない。結果は −3 nm か +3 nm の近くに出て、その平均が 0 に近い",
          'mostly': "ほとんどいつも。期待値とは、期待すべき結果のことだから",
          'side': "決してない。同じように準備された粒子はすべて同じ波束、つまり片側に見つかる",
        },
        explanation: "0 の近くに出る結果はほとんどありません。結果はランダムに両側へほぼ半々に分かれ、結果が増えるにつれて平均は 0 に近づきます。期待値 ⟨x⟩ = ∫ x |ψ(x)|² dx は多数の結果の平均であって、1 回の結果の予測ではありません。結果がほとんど出ない場所にあることもあります。",
      },
      'product': {
        question: "幅 0.5 nm の波束 2 つを ±3 nm に置くと、位置の広がりは波束 1 つの約 6 倍になります。幅 0.5 nm の波束 1 つと比べて、運動量の結果はどのくらい広く広がるでしょうか。",
        task: "幅 0.5 nm で、波束 1 つと 2 つの両方について運動量を測定し、両方について証拠が判定できるまで測定しましょう。",
        options: {
          'same': "ほぼ同じ広がり。このとき σ_x σ_p は ħ/2 の約 6 倍",
          'smaller': "約 6 分の 1 の広がり。σ_x σ_p は ħ/2 のまま",
          'larger': "約 6 倍の広がり。位置が定まらない粒子は、あらゆる点で不確かになる",
        },
        explanation: "運動量の結果は波束 1 つとほぼ同じだけ広がるので、σ_x σ_p は ħ/2 の約 6 倍です。不確定性関係 σ_x σ_p ≥ ħ/2 は下限であって、等式ではありません。ガウス型の波束 1 つはその下限に達し、ほとんどの状態はそれより上にあります。位置の広がりが大きければ運動量の広がりは小さくてもかまいませんが、小さくなる必要はありません。ここでは各波束の幅が運動量の広がりを決め、波束どうしの間隔は代わりに細かな構造を加えます。",
      },
      'fringes': {
        question: "±3 nm にある幅 0.5 nm の波束 2 つについて、運動量の結果の形を見てください。波束 1 つの場合と比べてどうでしょうか。",
        task: "波束を 2 つ選び、幅を 0.5 nm にして運動量を測定し、証拠が判定できるまで粒子を測定しましょう。",
        options: {
          'bands': "全体の幅は同じで、明るい帯と暗い帯に切り分けられる",
          'smooth': "波束 1 つと同じなめらかな釣り鐘形。どちらの波束も同じ運動量分布を持つ",
          'narrow': "約 6 分の 1 の幅のなめらかな釣り鐘形。広くなった位置の広がりに見合う",
        },
        explanation: "結果は波束 1 つと同じ全体の幅を保ちながら、帯状に分かれます。±103 eV/c 付近にはほとんど出ず、中央の密度は 2 倍になります。2 つの波束の運動量振幅が干渉して φ(p) ∝ G(p) cos(pa/ħ) となり、pa/ħ = π/2 + nπ でゼロになります。a = 3 nm では最初のゼロは p = πħ/(2a) ≈ 103 eV/c にあり、ゼロどうしの間隔は πħ/a ≈ 207 eV/c です。これは運動量における二重スリットです。位置で離れた 2 つの源は、運動量に干渉縞を生み、その間隔は源どうしの距離で決まります。",
      },
    },
    'harmonic-oscillator': {
      'spacing': {
        question: "電子がばねのような力 V = ½kx² で引き留められています。許されるエネルギーはどのような間隔で並ぶでしょうか。",
        task: "ばね定数を変えずに n = 0、1、2、3 を順に選び、それぞれのエネルギーを読み取りましょう。",
        options: {
          'equal': "等間隔。どの準位も、すぐ下の準位から同じ段差だけ上にある",
          'apart': "箱の中と同じように、上ほど間隔が広がる",
          'closer': "井戸が上ほど広くなるので、上ほど間隔が狭まる",
        },
        explanation: "準位は等間隔に並びます。Eₙ = (n + ½)ħω で、隣り合う準位の間はいつも同じ段差 ħω = ħ√(k/m) です。箱の中では、壁が動かないまま波長が短くなるので、準位は n² に比例して広がります。この井戸では、上の状態ほど遠くまで広がり、そこでは壁がますます急に立ち上がるので、2 つの効果がちょうど釣り合います。段差は古典的な振動数 ω の 1 量子分のエネルギーです。",
      },
      'ground': {
        question: "この井戸の中で、電子がとりうる最低のエネルギーはいくらでしょうか。",
        task: "n = 0 を選び、そのエネルギーと次の準位までの段差を読み取りましょう。",
        options: {
          'half': "井戸の底から段差の半分だけ上、½ħω。決してゼロにならない",
          'zero': "ゼロ。電子は底で静止していられる",
          'step': "段差 1 つ分、ħω。電子がもてる最小のエネルギー",
        },
        explanation: "最低のエネルギーは E₀ = ½ħω で、底から段差の半分だけ上にあります。底で静止した電子は、確定した位置 x = 0 と確定した運動量 p = 0 を同時にもつことになり、そのような波動関数はありません。底に押し込めると運動エネルギーが上がり、広げると位置エネルギーが上がります。基底状態はその最もよい釣り合いで、広がりが σ_x σ_p = ħ/2 をちょうど満たすガウス関数です。この零点エネルギーは決して取り除けません。",
      },
      'stiffer': {
        question: "ばねを 4 倍硬くし、k = 1 から 4 eV/nm² にします。隣り合う準位の段差はどうなるでしょうか。",
        task: "単一の状態をどれか選び、ばね定数 1 eV/nm² と 4 eV/nm² でエネルギーを読み取りましょう。",
        options: {
          'double': "2 倍になる",
          'four': "力と同じように 4 倍になる",
          'same': "変わらない。準位は決まった整数だから",
        },
        explanation: "段差は 0.276 eV から 0.552 eV へと 2 倍になります。ばねにつながれた古典的な質点は ω = √(k/m) で振動するので、硬さを 4 倍にしても振動数は 2 倍にしかならず、段差 ħω は振動数に比例します。零点エネルギーを含むすべての準位が、いっしょに 2 倍になります。",
      },
      'swing': {
        question: "電子はコヒーレント状態から始まります。基底状態のガウス関数を片側にずらして放したものです。時間がたつと、どうなるでしょうか。",
        task: "コヒーレント状態を選び、少なくとも 1 周期の間、時間を進めましょう。確率密度と ⟨x⟩ のグラフを見ましょう。",
        options: {
          'classical': "ばねにつながれた質点のように、形を保ったまま行ったり来たりする",
          'spread': "自由な波束のように、動きながら広がり、やがて井戸全体を満たす",
          'stay': "その場にとどまる。井戸の中の状態は動かない",
        },
        explanation: "波束は古典的な周期 2π/ω で左右に振動し、形はまったく変わりません。このポテンシャルでは力が x に比例するので、⟨x⟩ は古典的な運動方程式に厳密に従います。波束が広がらないのは、それを形づくる状態のエネルギーが等間隔だからです。各状態の位相は 1 周期ごとにそろい直します。静止しているのは、エネルギーが 1 つだけの状態だけです。",
      },
      'beyond': {
        question: "基底状態のエネルギー ½ħω をもつ古典的な粒子は、½kx² = ½ħω となる点の外側へは決して行けません。基底状態の電子がその外側に見つかるのは、どのくらいの頻度でしょうか。",
        task: "n = 0 を選び、古典的な折り返し点の外側にある確率を読み取りましょう。",
        options: {
          'some': "およそ 6 回に 1 回",
          'never': "決してない。そこまで行くエネルギーがない",
          'half': "およそ半分。折り返し点は平均にすぎない",
        },
        explanation: "およそ 16 % です。ξ = ±1 の外側にある確率は erfc(1) ≈ 0.157 です。そこでは運動エネルギー E − V が負になり、古典的にはありえませんが、波動関数は障壁の中と同じように減衰するだけです。どの準位も折り返し点の外側にわずかにしみ出します。そのしみ出しは n が大きくなるにつれてゆっくり減り、確率密度は古典的な粒子がいちばんゆっくり動く折り返し点の近くに集まります。",
      },
    },
    blackbody: {
      'peak': {
        question: "光っている物体を 3000 K から 6000 K に熱します。いちばん明るく光る波長はどうなるでしょうか。",
        task: "温度を 3000 K、次に 6000 K にして、そのたびにピークの波長を読み取りましょう。",
        options: {
          'halves': "半分になる。ピークは短い波長、つまり青の側へ移る",
          'same': "変わらない。物体が明るくなるだけ",
          'longer': "長い波長、つまり赤の側へ移る",
        },
        explanation: "ピークは赤外線の 966 nm から、可視光の中ほどの 483 nm へ移ります。温度を 2 倍にすると、ピーク波長は半分になります。これはウィーンの変位則 λₘₐₓT = 2.898 mm K で、プランクの法則から導かれます。熱い物体ほど大きなエネルギーの段差 hf をまかなえるので、いちばん明るい光の振動数が高くなります。熱した金属が、まず暗い赤に、次にオレンジに、そして白く光るのはこのためです。",
      },
      'classical': {
        question: "古典物理学は、熱い空洞の中の光の定在波のどれにも同じ平均エネルギー kT を与えます。そのような波は、波長が短いほど多くなります。古典物理学は短い波長で何を予測するでしょうか。",
        task: "プランクの曲線の横に古典的な予測を表示し、範囲全体で 2 つを比べましょう。",
        options: {
          'diverges': "放射輝度は限りなく増え、全放射パワーは無限大になる",
          'falls': "プランクの曲線と同じように、放射輝度はゼロに向かって下がる",
          'everywhere': "どの波長でもプランクと同じ曲線。古典物理学が破綻するのは個々の原子だけ",
        },
        explanation: "古典的な曲線 2ckT/λ⁴ は波長が短くなるにつれて限りなく増え、予測される全放射パワーは無限大になります。これが「紫外破局」です。単位波長あたりの定在波の数は 1/λ⁴ に比例して増え、古典物理学はそのどれにも同じ kT を与えます。長い波長では 2 つの曲線は一致しますが、ピーク付近ですでに古典的な曲線は約 29 倍も高く、実際の放射は短い波長でゼロに向かって下がります。プランクの法則は、各波がエネルギーを hf の段差でしか得たり失ったりできないとすることで、この発散を取り除きます。",
      },
      'power': {
        question: "温度を 1500 K から 3000 K へ 2 倍にします。表面 1 平方メートルあたりの全放射パワーはどう変わるでしょうか。",
        task: "温度を 1500 K、次に 3000 K にして、そのたびに全放射パワーを読み取りましょう。",
        options: {
          'sixteen': "16 倍になる",
          'double': "温度と同じく 2 倍になる",
          'four': "4 倍になる",
        },
        explanation: "パワーは 287 kW/m² から 4590 kW/m² へ、16 倍に増えます。全放射パワーはプランクの曲線の下の面積で、T⁴ に比例して増えます。これがシュテファン＝ボルツマンの法則 P = σT⁴ です。ピークは半分の波長へ移って 32 倍の高さになるので、面積は 2⁵/2 = 16 倍になります。古典的には、どの温度でも面積は無限大です。",
      },
      'steps': {
        question: "プランクのモデルでは、振動数 f の定在波は hf の整数倍の段差でしかエネルギーを得たり失ったりできません。段差 1 つ分の hf が kT よりずっと大きい短い波長では、そのような波の平均エネルギーはいくらでしょうか。",
        task: "古典的な予測を表示し、波の平均エネルギーのグラフで 2 つの曲線を比べましょう。",
        options: {
          'tiny': "kT よりずっと小さい。ほとんど一度も励起されない",
          'kT': "古典的な場合と同じ kT。数え方が変わるだけ",
          'step': "少なくとも段差 1 つ分の hf で、kT より大きい",
        },
        explanation: "kT よりずっと小さくなります。段差 hf の波は、1 段ごとに相対確率 e^(−hf/kT) で励起されるので、平均エネルギーは hf/(e^(hf/kT) − 1) です。3000 K では、500 nm の波の段差は kT の 9.6 倍で、平均エネルギーはわずか 0.00066 kT です。短い波は「凍結」され、これが紫外破局を取り除きます。hf が kT よりずっと小さい長い波長では、段差は小さすぎて効かず、平均は古典的な kT に戻ります。",
      },
      'room': {
        question: "室温 300 K のものはすべて放射を出しています。そのパワーのうち、可視光はどれだけの割合でしょうか。",
        task: "温度を 300 K にして、パワーのうち可視光の割合を読み取りましょう。",
        options: {
          'none': "実質ゼロ。10 億分の 1 よりはるかに小さい",
          'tenth': "約 10 分の 1。昼間は暗すぎて気づかない",
          'half': "約半分。ただし暗すぎて見えない",
        },
        explanation: "約 10⁻²³ で、実質ゼロです。室温の物体は 0.46 kW/m² を放射しますが、ほぼすべてが赤外線の 10 μm 付近の波長です。750 nm の可視光には kT の約 64 倍の段差 hf が必要で、それを励起する確率は e^(−hf/kT) に比例して小さくなります。身の回りの物が光って見えないのに、赤外線を見るサーモグラフィーカメラにははっきり写るのはこのためです。",
      },
    },
    'bell-test': {
      'same-angle': {
        question: "源から粒子の対が反対向きに送られ、1 個はアリスへ、1 個はボブへ届きます。2 人はそれぞれシュテルン–ゲルラッハ磁石のような検出器で自分の粒子のスピンを測ります。2 つの検出器が同じ向きのとき、2 人の結果はどう比べられるでしょうか？",
        task: "もつれた対を選び、ボブの角度の 1 つをアリスの角度の 1 つと同じにして、証拠が決着するまで対を送りましょう。",
        options: {
          'opposite': "いつも逆：アリスが上ならボブは下",
          'random': "関係なし：同じになるのと逆になるのが同じくらい",
          'same': "いつも同じ：両方とも上か、両方とも下",
        },
        explanation: "どの対も逆の結果になりますが、それぞれの結果だけを見ると上か下かはランダムです。ここまでは量子的なものを持ち出さなくても簡単に説明できます。源が対をつくるときに、2 個の粒子に逆向きのスピン、つまり逆の指示を与えておけばよいのです。ベルテストが問うのは、前もって決められたそのような指示で、検出器が違う向きのときに起こることまで説明できるかどうかです。",
      },
      'chsh': {
        question: "スコア S は、4 通りの設定の組み合わせで結果がどれだけ強く一致するかをまとめたものです。各対が前もって決められた指示を持っているなら、短い標本での偶然を除いて、S が 2 より大きくなることはありません。もつれた対で、アリスを 0° と 90°、ボブを 45° と 135° にしたとき、S はどのくらいになると予想しますか？",
        task: "もつれた対を選び、アリスの角度を 0° と 90°、ボブの角度を 45° と 135° にして、証拠が決着するまで対を送りましょう。",
        options: {
          'above': "約 2.8：前もって決められた指示の限界を超える",
          'two': "最大 2：粒子は答えを自分で持ち運んでいたはず",
          'four': "可能な最大値の 4：対は完全に相関している",
        },
        explanation: "測定される |S| は 2 を大きく超える 2.8 付近になり、対が増えるほどその差ははっきりします。量子力学はこれらの角度で、量子力学が許す最大値 2√2 ≈ 2.83 を予測します。各粒子に前もって答えを渡す源は、どれほど巧妙でも、すべての対を数えて長く続ければ、2 を超えることはできません。したがってこの相関は、対がつくられたときに決まって運ばれていく指示からは生じえません。これが 1964 年にベルが示したことです。",
      },
      'alone': {
        question: "アリスの検出器は 0°、ボブの検出器は 45° です。アリスの結果だけを見ると、上の割合はどれだけでしょうか？",
        task: "もつれた対を選び、アリスの角度の 1 つを 0°、ボブの角度の 1 つを 45° にして、証拠が決着するまで対を送りましょう。その組み合わせでのアリスの上の割合を読み取ります。",
        options: {
          'half': "約半分：アリスにはボブが何をしているかわからない",
          'toward': "約 85 %：ボブの測定がアリスの粒子を自分の検出器の向きに回す、cos²(22.5°)",
          'away': "約 15 %：ボブの測定がアリスの粒子を自分の検出器と逆向きにする、sin²(22.5°)",
        },
        explanation: "この角度の組み合わせでも、ほかのどの組み合わせでも、アリスは約半分の対で上を得ます。ボブが何を選んでも、アリスの結果だけを見ると公平なコイン投げのように見えます。相関が現れるのは、2 つの結果の一覧を持ち寄って比べたときだけで、それは光より速くは起こりえません。ですから、前もって決められた指示では相関を説明できないとしても、ボブは角度の選び方でアリスにメッセージを送ることはできません。",
      },
      'direction': {
        question: "源を局所的なモデルに切り替えます。各対はランダムに選ばれた隠れた方向を共有し、各粒子は検出器がその方向から 90° 以内なら上と答えます（ボブの答えは逆）。もつれた対と同じ角度で、S はどのくらいになると予想しますか？",
        task: "隠れた方向のモデルを選び、アリスの角度を 0° と 90°、ボブの角度を 45° と 135° にして、証拠が決着するまで対を送りましょう。",
        options: {
          'two': "約 2：前もって決められた指示が届く上限で、それ以上ではない",
          'same': "もつれた対と同じ約 2.8：隠れた方向ですべて説明できる",
          'zero': "約 0：ランダムな方向が打ち消し合う",
        },
        explanation: "隠れた方向のモデルのスコアは約 2 です。偶然によって標本は 2 を少し下回るのとほぼ同じ頻度で少し上回りますが、2.8 には近づきません。同じ角度では、もつれた対とまったく同じように完全に逆の結果を出しますが、0° から 90° の間では相関が −cos(a − b) に従わず直線的に下がります。これらの角度では各相関が ±0.71 ではなく ±0.5 になり、S の期待値はちょうど局所的な限界の 2 です。検出器を回しても上がりません。粒子が答えを持ち運ぶモデルは、どれも長く続ければ 2 を超えることはできません。",
      },
      'cards': {
        question: "指示を自分で書いてみましょう。回答カードには、アリスの各設定に対する答えとボブの各設定に対する答えが書かれています。|S| を 2 より大きくできるカードはあるでしょうか？",
        task: "回答カードを選び、少なくとも 2 枚の異なるカードをすべての設定の組み合わせで測り、その S を比べましょう。",
        options: {
          'two': "ない：どのカードでも |S| はちょうど 2",
          'four': "ある：うまく選んだカードならすべての相関を正しい符号の ±1 にでき、4 になる",
          'angles': "角度による：もつれた対に最適な角度なら、カードでも約 2.8 に届く",
        },
        explanation: "どのカードでも、どんな角度でも |S| はちょうど 2 です。角度がまったく関わらないからです。x と x′ をアリスの答え、y と y′ をボブの答え（それぞれ ±1）として、S = x(y − y′) + x′(y + y′) と書きます。y と y′ が等しければ最初の括弧が 0 で 2 番目が ±2、異なればその逆です。局所的なモデルはどれもカードを配るもので、対ごとに違うカードかもしれませんが、その S は −2 から 2 の値の平均なので |S| ≤ 2 です。これが CHSH 不等式です。必要なのは、対が持てるカードとそれぞれが配られる頻度が選ばれた設定によらないこと、そしてどちらの答えも反対側の設定によらないことだけです。ランダムな局所的な答えも、そのようなカードの混合として書けるので、この不等式に従います。",
      },
      'hensen': {
        question: "2015 年、ヘンセンらは 1.3 km 離れた実験室にあるダイヤモンド中の 2 個の電子をもつれさせ、各側の高速な乱数発生器に毎回の設定を選ばせました。その選択は遅すぎて、光の速さの信号でも反対側に知らせることはできません。彼らのスコア S はどうなったと予想しますか？",
        task: "シミュレーションの下にある発表された測定を表示し、ヘンセンらが測った S を読み取りましょう。",
        options: {
          'above': "量子力学の予測どおり 2 を超える。ただし不確かさはかなり大きい",
          'two': "最大 2：抜け穴をふさぐと、破れは消える",
          'tsirelson': "ちょうど 2√2 ≈ 2.83 で、不確かさはほとんどない",
        },
        explanation: "彼らは 220 時間にわたる 245 回の試行から S = 2.42 ± 0.20 を測りました。2 を標準偏差のおよそ 2 倍上回り、電子のもつれの良さから予想した 2.30 に近い値です。実際の装置は 2√2 には届かず、試行がこれほど少ないと不確かさは大きくなります。彼らは、局所的なモデルが偶然これだけ大きな破れを生む確率を 0.039 としています。このテストに説得力があるのは S の大きさではなく条件のためです。すべての試行を数えたので都合の悪い対を除くことはできず、各側の設定は、反対側の知らせを光が運んでくる前に選ばれ、その結果も記録されました。",
      },
    },
  },
}

/** Each experiment's prediction ids, so the completeness test can find untranslated ones. */
export function translatedPredictionIds(experiment: PredictionExperimentId, locale: Exclude<Locale, 'en'>): readonly string[] {
  return Object.keys(catalogues[locale][experiment])
}

/** The cards' text in the learner's language; English is the source and passes through unchanged. */
export function localizePredictions<T extends { readonly id: string; readonly question: string; readonly task: string; readonly options: readonly { readonly id: string; readonly label: string }[]; readonly explanation: string }>(
  experiment: PredictionExperimentId,
  predictions: readonly T[],
  locale: Locale,
): T[] {
  if (locale === 'en') return [...predictions]
  const catalogue = catalogues[locale][experiment]
  return predictions.map((prediction) => {
    const copy = catalogue[prediction.id]
    if (!copy) return prediction
    return {
      ...prediction,
      question: copy.question,
      task: copy.task,
      options: prediction.options.map((option) => ({ ...option, label: copy.options[option.id] ?? option.label })),
      explanation: copy.explanation,
    }
  })
}
