import { createLocalizer, type CopyDictionary } from '@/experiments/copy'

/** Indonesian and Japanese text for the photoelectric page, keyed by the English (copy.test.ts). */
const copy: CopyDictionary = {
  'Photon energy {photon} eV beside the work function, {phi} eV': ['Energi foton {photon} eV di samping fungsi kerja, {phi} eV', '光子のエネルギー {photon} eV と仕事関数 {phi} eV'],
  'Electrons leaving each second: {rate} % of the most this lamp can eject': [
    'Elektron yang keluar setiap detik: {rate} % dari jumlah terbanyak yang dapat dilepaskan lampu ini',
    '毎秒飛び出す電子：このランプで飛び出させられる最大数の {rate} %',
  ],
  'Stopping voltage against frequency: {points} points from {surfaces} surfaces': [
    'Tegangan henti terhadap frekuensi: {points} titik dari {surfaces} permukaan',
    '振動数に対する阻止電圧：{surfaces} 種類の表面から {points} 点',
  ],
  'Shine light on a clean surface and see whether electrons leave it, how many, and how fast. Predict what colour and brightness each do, then try them.': [
    'Sinari permukaan yang bersih dengan cahaya dan lihat apakah elektron keluar darinya, berapa banyak, dan seberapa cepat. Ramalkan apa pengaruh warna dan kecerahan, lalu cobalah.',
    'きれいな表面に光を当て、電子が飛び出すか、いくつ、どれだけ速く飛び出すかを見ましょう。色と明るさがそれぞれ何をするかを予想し、試してみましょう。',
  ],
  'Colour and brightness do different things: one decides whether electrons leave, the other how many.': [
    'Warna dan kecerahan berpengaruh berbeda: yang satu menentukan apakah elektron keluar, yang lain menentukan berapa banyak.',
    '色と明るさの役割は違います。一方は電子が飛び出すかどうかを、もう一方はその数を決めます。',
  ],
  'If light is a wave, brighter light carries more energy. What would you then expect bright red light to do?': [
    'Jika cahaya adalah gelombang, cahaya yang lebih terang membawa energi lebih banyak. Lalu apa yang Anda harapkan dari cahaya merah yang terang?',
    '光が波なら、明るい光ほど多くのエネルギーを運びます。それなら、明るい赤い光は何をすると予想されるでしょうか。',
  ],
  'Lock in a prediction, then change the wavelength, the brightness and the surface’s work function.': [
    'Kunci prediksi, lalu ubah panjang gelombang, kecerahan, dan fungsi kerja permukaan.',
    '予想を確定してから、波長、明るさ、表面の仕事関数を変えましょう。',
  ],
  'Which observation is hardest to explain if light delivers its energy continuously?': [
    'Pengamatan mana yang paling sulit dijelaskan jika cahaya menyalurkan energinya secara terus-menerus?',
    '光がエネルギーを連続的に届けるとしたら、最も説明しにくいのはどの観察でしょうか。',
  ],
  'Commit to an answer first. The model here is exact, so each explanation unlocks as soon as you have tried the setups that test it.': [
    'Tentukan jawaban terlebih dahulu. Model di sini eksak, jadi setiap penjelasan terbuka begitu Anda mencoba pengaturan yang mengujinya.',
    'まず答えを決めましょう。ここでのモデルは厳密なので、各説明はそれを確かめる設定を試した時点で表示されます。',
  ],
  'Visible light': ['Cahaya tampak', '可視光'],
  'Ultraviolet: invisible to the eye': ['Ultraungu: tidak terlihat oleh mata', '紫外線：目には見えない'],
  'Energy of one photon and the work function': ['Energi satu foton dan fungsi kerja', '光子 1 個のエネルギーと仕事関数'],
  'Electrons leaving the surface': ['Elektron yang keluar dari permukaan', '表面から飛び出す電子'],
  'No electrons leave: each photon carries less energy than the work function.': [
    'Tidak ada elektron yang keluar: setiap foton membawa energi yang lebih kecil daripada fungsi kerja.',
    '電子は飛び出しません。どの光子も仕事関数より小さなエネルギーしか運ばないからです。',
  ],
  'Stopping voltage against frequency': ['Tegangan henti terhadap frekuensi', '振動数に対する阻止電圧'],
  'Frequency (10¹⁴ Hz); the vertical axis is the stopping voltage in volts': ['Frekuensi (10¹⁴ Hz); sumbu tegak adalah tegangan henti dalam volt', '振動数 (10¹⁴ Hz)。縦軸は阻止電圧（ボルト）'],
  'Setups seen with this work function': ['Pengaturan yang dicoba dengan fungsi kerja ini', 'この仕事関数で試した設定'],
  'Setups seen with other work functions': ['Pengaturan yang dicoba dengan fungsi kerja lain', 'ほかの仕事関数で試した設定'],
  'V_s = (hf − φ)/e for this surface': ['V_s = (hf − φ)/e untuk permukaan ini', 'この表面での V_s = (hf − φ)/e'],
  'Energy of one photon hf': ['Energi satu foton hf', '光子 1 個のエネルギー hf'],
  'Frequency f': ['Frekuensi f', '振動数 f'],
  'Fastest electrons K_max': ['Elektron tercepat K_max', '最も速い電子 K_max'],
  'None leave': ['Tidak ada yang keluar', '飛び出さない'],
  'Electrons leaving each second': ['Elektron yang keluar setiap detik', '毎秒飛び出す電子'],
  'Longest wavelength that ejects electrons': ['Panjang gelombang terpanjang yang melepaskan elektron', '電子を飛び出させる最長の波長'],
  'Stopping voltage V_s': ['Tegangan henti V_s', '阻止電圧 V_s'],
  'Threshold frequency f₀ = φ/h': ['Frekuensi ambang f₀ = φ/h', 'しきい振動数 f₀ = φ/h'],
  'Wavelength of the light': ['Panjang gelombang cahaya', '光の波長'],
  'Brightness: photons arriving each second': ['Kecerahan: foton yang tiba setiap detik', '明るさ：毎秒届く光子の数'],
  'Work function φ of the surface': ['Fungsi kerja φ permukaan', '表面の仕事関数 φ'],
  'The surface is an idealised one with the work function you choose, not a particular metal: real work functions depend on the metal and on how its surface was prepared.': [
    'Permukaannya ideal dengan fungsi kerja yang Anda pilih, bukan logam tertentu: fungsi kerja nyata bergantung pada logamnya dan pada cara permukaannya disiapkan.',
    'この表面は、選んだ仕事関数をもつ理想的な表面で、特定の金属ではありません。実際の仕事関数は金属の種類と表面の処理のしかたで変わります。',
  ],
  'Energy of a photon': ['Energi sebuah foton', '光子のエネルギー'],
  'Each photon carries an energy set by its frequency alone. An electron that absorbs one leaves only if that energy exceeds the work function, and keeps the rest as kinetic energy:': [
    'Setiap foton membawa energi yang hanya ditentukan oleh frekuensinya. Elektron yang menyerap satu foton hanya keluar jika energi itu melebihi fungsi kerja, dan sisanya menjadi energi kinetiknya:',
    '各光子は振動数だけで決まるエネルギーを運びます。光子を 1 個吸収した電子は、そのエネルギーが仕事関数を超えるときだけ飛び出し、残りを運動エネルギーとしてもちます：',
  ],
  'Brightness changes how many photons arrive each second, so it changes how many electrons leave, not how fast.': [
    'Kecerahan mengubah jumlah foton yang tiba setiap detik, jadi mengubah jumlah elektron yang keluar, bukan kecepatannya.',
    '明るさは毎秒届く光子の数を変えるので、飛び出す電子の数を変えますが、速さは変えません。',
  ],
  'Stopping voltage and threshold': ['Tegangan henti dan ambang', '阻止電圧としきい値'],
  'A reverse voltage V_s just stops the fastest electrons when eV_s = K_max. Below the threshold frequency no electron leaves at all:': [
    'Tegangan balik V_s tepat menghentikan elektron tercepat ketika eV_s = K_max. Di bawah frekuensi ambang, tidak ada elektron yang keluar sama sekali:',
    '逆向きの電圧 V_s は、eV_s = K_max のとき最も速い電子をちょうど止めます。しきい振動数より下では、電子はまったく飛び出しません：',
  ],
  'Planck’s constant from the slope': ['Konstanta Planck dari kemiringan', '傾きからプランク定数を求める'],
  'Every surface gives a line of the same slope, so the slope measures h/e without knowing the work function:': [
    'Setiap permukaan memberi garis dengan kemiringan yang sama, jadi kemiringan itu mengukur h/e tanpa perlu mengetahui fungsi kerjanya:',
    'どの表面でも傾きの同じ直線になるので、仕事関数を知らなくても傾きから h/e を測れます：',
  ],
  'An ideal surface with one work function, lit by light of a single wavelength. Every absorbed photon above the threshold frees one electron with the same probability at every frequency. Contact potentials, heat, and the spread of electron energies inside a real metal are left out, so the fastest electrons have exactly hf − φ. Every number in the simulation is calculated exactly from this model; the only measured values are Millikan’s, in their own panel.': [
    'Permukaan ideal dengan satu fungsi kerja, disinari cahaya dengan satu panjang gelombang. Setiap foton yang diserap di atas ambang membebaskan satu elektron dengan probabilitas yang sama pada setiap frekuensi. Potensial kontak, panas, dan sebaran energi elektron di dalam logam nyata diabaikan, sehingga elektron tercepat memiliki tepat hf − φ. Setiap angka dalam simulasi dihitung secara eksak dari model ini; satu-satunya nilai terukur adalah milik Millikan, dalam panelnya sendiri.',
    '仕事関数が 1 つの理想的な表面に、単一の波長の光を当てます。しきい値を超えて吸収された光子は、どの振動数でも同じ確率で電子を 1 個解放します。接触電位、熱、実際の金属内部での電子のエネルギーのばらつきは除いているので、最も速い電子はちょうど hf − φ をもちます。シミュレーションの数値はすべてこのモデルから厳密に計算したものです。測定値はミリカンのものだけで、専用の欄に示しています。',
  ],
  'Next, heat an object and compare the light it gives off with what classical physics predicts.': [
    'Selanjutnya, panaskan sebuah benda dan bandingkan cahaya yang dipancarkannya dengan prediksi fisika klasik.',
    '次は、物体を熱し、放つ光を古典物理学の予測と比べましょう。',
  ],
  'All modules': ['Semua modul', 'すべてのモジュール'],
  // Hints
  'Set the work function to 2.3 eV to test this prediction.': ['Atur fungsi kerja ke 2,3 eV untuk menguji prediksi ini.', 'この予想を確かめるには、仕事関数を 2.3 eV にしましょう。'],
  'Now try 400 nm at 10 % brightness.': ['Sekarang coba 400 nm dengan kecerahan 10 %.', '次は 400 nm、明るさ 10 % を試しましょう。'],
  'Now try 650 nm at 100 % brightness.': ['Sekarang coba 650 nm dengan kecerahan 100 %.', '次は 650 nm、明るさ 100 % を試しましょう。'],
  'At 400 nm no electrons leave this surface: lower the work function below 3.1 eV.': [
    'Pada 400 nm tidak ada elektron yang keluar dari permukaan ini: turunkan fungsi kerja di bawah 3,1 eV.',
    '400 nm ではこの表面から電子は飛び出しません。仕事関数を 3.1 eV より下げましょう。',
  ],
  'Now change the work function and try two wavelengths again.': ['Sekarang ubah fungsi kerja dan coba lagi dua panjang gelombang.', '次は仕事関数を変えて、もう一度 2 つの波長を試しましょう。'],
  // Meaning
  'In this simulation, light below a threshold frequency ejects no electrons at any brightness, while light above it ejects some at any brightness.': [
    'Dalam simulasi ini, cahaya di bawah frekuensi ambang tidak melepaskan elektron pada kecerahan berapa pun, sedangkan cahaya di atasnya melepaskan elektron pada kecerahan berapa pun.',
    'このシミュレーションでは、しきい振動数より低い光はどんな明るさでも電子を飛び出させず、それより高い光はどんな明るさでもいくらかの電子を飛び出させます。',
  ],
  'Millikan’s 1916 laboratory measurements on sodium, shown on this page, rise in a straight line with frequency, and the slope he adopted, 4.128 × 10⁻¹⁵ V s, is within 0.2 % of h/e.': [
    'Pengukuran laboratorium Millikan tahun 1916 pada natrium, yang ditampilkan di halaman ini, naik secara garis lurus terhadap frekuensi, dan kemiringan yang ia tetapkan, 4,128 × 10⁻¹⁵ V s, berselisih kurang dari 0,2 % dari h/e.',
    'このページに示すミリカンの 1916 年のナトリウムの実験室での測定値は振動数とともに直線的に増え、彼が採用した傾き 4.128 × 10⁻¹⁵ V s は h/e と 0.2 % 以内で一致します。',
  ],
  'The model predicts K_max = hf − φ, no emission below f₀ = φ/h, and a stopping voltage whose slope against frequency is h/e for every surface.': [
    'Model meramalkan K_max = hf − φ, tidak ada pancaran di bawah f₀ = φ/h, dan tegangan henti yang kemiringannya terhadap frekuensi adalah h/e untuk setiap permukaan.',
    'モデルは、K_max = hf − φ、f₀ = φ/h より下では放出なし、そしてどの表面でも振動数に対する傾きが h/e の阻止電圧を予測します。',
  ],
  'Light of frequency f is absorbed in quanta, photons, of energy hf, and one electron absorbs one photon.': [
    'Cahaya berfrekuensi f diserap dalam kuanta, yaitu foton, berenergi hf, dan satu elektron menyerap satu foton.',
    '振動数 f の光は、エネルギー hf の量子、つまり光子として吸収され、電子 1 個は光子 1 個を吸収します。',
  ],
  'Freeing an electron from the surface costs at least the work function φ.': ['Membebaskan elektron dari permukaan memerlukan energi sedikitnya sebesar fungsi kerja φ.', '表面から電子を解放するには、少なくとも仕事関数 φ のエネルギーが必要です。'],
  'Whether photons are particles travelling through space, or only the way light’s energy is exchanged with matter, is a question of interpretation. The photoelectric effect alone does not settle it.': [
    'Apakah foton adalah partikel yang bergerak melalui ruang, atau hanya cara energi cahaya dipertukarkan dengan materi, adalah soal interpretasi. Efek fotolistrik saja tidak memutuskannya.',
    '光子が空間を飛ぶ粒子なのか、光のエネルギーが物質とやり取りされるしかたにすぎないのかは、解釈の問題です。光電効果だけではそれは決まりません。',
  ],
  'Millikan’s six measured potentials against frequency, with a line of slope h/e through them; the farthest point is {distance} V from the line': [
    'Enam potensial terukur Millikan terhadap frekuensi, dengan garis berkemiringan h/e melaluinya; titik terjauh berjarak {distance} V dari garis',
    'ミリカンが測定した 6 つの電位と振動数の関係、およびそれらを通る傾き h/e の直線。直線から最も離れた点は {distance} V',
  ],
  'Nine slopes from Table II, from {min} to {max} × 10⁻¹⁵ V s, with mean {mean}; today’s h/e is {modern}': [
    'Sembilan kemiringan dari Tabel II, dari {min} sampai {max} × 10⁻¹⁵ V s, dengan rata-rata {mean}; h/e masa kini adalah {modern}',
    '表 II の 9 つの傾き：{min} から {max} × 10⁻¹⁵ V s、平均 {mean}。現在の h/e は {modern}',
  ],
  'Published measurements: Millikan, 1916, sodium': ['Pengukuran yang dipublikasikan: Millikan, 1916, natrium', '発表された測定値：ミリカン、1916 年、ナトリウム'],
  'Millikan measured the potential at which the photocurrent from a freshly cut sodium surface stopped, for light of six frequencies. Predict how his points compare with the model before you look.': [
    'Millikan mengukur potensial yang menghentikan arus foto dari permukaan natrium yang baru dipotong, untuk cahaya dengan enam frekuensi. Ramalkan bagaimana titik-titiknya dibandingkan dengan model sebelum Anda melihatnya.',
    'ミリカンは、切り出したばかりのナトリウム表面からの光電流が止まる電位を、6 つの振動数の光について測定しました。見る前に、彼の測定点がモデルとどう比べられるかを予想しましょう。',
  ],
  'Show Millikan’s measurements': ['Tampilkan pengukuran Millikan', 'ミリカンの測定値を表示'],
  'Potential at which the photocurrent stopped, against frequency': ['Potensial saat arus foto berhenti, terhadap frekuensi', '光電流が止まった電位と振動数の関係'],
  'Frequency (10¹⁴ Hz); the vertical axis is the potential in volts': ['Frekuensi (10¹⁴ Hz); sumbu tegak adalah potensial dalam volt', '振動数（10¹⁴ Hz）。縦軸は電位（ボルト）'],
  'Millikan’s points, read from his Fig. 6, ±0.01 V': ['Titik-titik Millikan, dibaca dari Gbr. 6-nya, ±0,01 V', 'ミリカンの測定点（図 6 から読み取り、±0.01 V）'],
  'A line of slope h/e, placed through the points': ['Garis berkemiringan h/e, ditempatkan melalui titik-titik', '測定点を通るように置いた傾き h/e の直線'],
  'Slope Millikan adopted (p. 375)': ['Kemiringan yang ditetapkan Millikan (hlm. 375)', 'ミリカンが採用した傾き（375 ページ）'],
  'h/e today (exact)': ['h/e masa kini (eksak)', '現在の h/e（厳密値）'],
  'Difference': ['Selisih', '差'],
  'Nine more slopes, each measured on a different day (Table II)': ['Sembilan kemiringan lagi, masing-masing diukur pada hari yang berbeda (Tabel II)', 'さらに 9 つの傾き（それぞれ別の日に測定、表 II）'],
  'Their mean is {mean} × 10⁻¹⁵ V s; each had an estimated uncertainty of 1 to 4 %. The dashed mark is today’s h/e.': [
    'Rata-ratanya {mean} × 10⁻¹⁵ V s; masing-masing memiliki perkiraan ketidakpastian 1 sampai 4 %. Tanda putus-putus adalah h/e masa kini.',
    '平均は {mean} × 10⁻¹⁵ V s で、それぞれの推定不確かさは 1 から 4 % です。破線の印は現在の h/e です。',
  ],
  'Millikan’s points, read from his Fig. 6': ['Titik-titik Millikan, dibaca dari Gbr. 6-nya', 'ミリカンの測定点（図 6 から読み取り）'],
  'Wavelength (nm)': ['Panjang gelombang (nm)', '波長（nm）'],
  'Frequency (10¹⁴ Hz)': ['Frekuensi (10¹⁴ Hz)', '振動数（10¹⁴ Hz）'],
  'Potential (V)': ['Potensial (V)', '電位（V）'],
  'Millikan’s potentials include the contact potential between the sodium and his copper collector, so the line’s position does not give sodium’s work function: only its slope is compared with the model.': [
    'Potensial Millikan mencakup potensial kontak antara natrium dan kolektor tembaganya, sehingga letak garis tidak memberikan fungsi kerja natrium: hanya kemiringannya yang dibandingkan dengan model.',
    'ミリカンの電位にはナトリウムと銅の集電極の間の接触電位が含まれるので、直線の位置からナトリウムの仕事関数は求まりません。モデルと比べるのは傾きだけです。',
  ],
  'The paper prints the slopes, not these six potentials: they were read from its Fig. 6, to about ±0.01 V. The printed points lie up to 0.03 V from the line Millikan drew, although his text says 0.01 V, so the slopes above come from the numbers he printed.': [
    'Makalahnya mencetak kemiringan, bukan keenam potensial ini: potensial dibaca dari Gbr. 6-nya, dengan ketelitian sekitar ±0,01 V. Titik-titik yang tercetak berjarak hingga 0,03 V dari garis yang digambar Millikan, walaupun teksnya menyebut 0,01 V, sehingga kemiringan di atas diambil dari angka yang ia cetak.',
    '論文に数値として載っているのは傾きで、この 6 つの電位ではありません。電位は図 6 から約 ±0.01 V の精度で読み取りました。印刷された点はミリカンが引いた直線から最大 0.03 V 離れていますが、本文では 0.01 V とされています。そのため上の傾きは、彼が数値として載せたものを使っています。',
  ],
  'Source: R. A. Millikan, “A direct photoelectric determination of Planck’s h”, Physical Review 7, 355 (1916).': [
    'Sumber: R. A. Millikan, “A direct photoelectric determination of Planck’s h”, Physical Review 7, 355 (1916).',
    '出典：R. A. Millikan, “A direct photoelectric determination of Planck’s h”, Physical Review 7, 355 (1916)。',
  ],
  'Millikan’s value of h': ['Nilai h menurut Millikan', 'ミリカンの h の値'],
  'Millikan multiplied his slope by his own value of the electron’s charge. His slope is within 0.2 % of today’s h/e, but his charge was about 0.6 % low, so his h came out about 0.9 % low:': [
    'Millikan mengalikan kemiringannya dengan nilai muatan elektron miliknya sendiri. Kemiringannya berselisih kurang dari 0,2 % dari h/e masa kini, tetapi muatannya sekitar 0,6 % terlalu kecil, sehingga h-nya sekitar 0,9 % terlalu kecil:',
    'ミリカンは傾きに自分で測った電子の電荷を掛けました。傾きは現在の h/e と 0.2 % 以内で一致しますが、電荷が約 0.6 % 小さかったため、h は約 0.9 % 小さくなりました。',
  ],
}

const localizer = createLocalizer(copy)
export const PHOTOELECTRIC_STRINGS = localizer.strings
export const localizePhotoelectricText = localizer.localize
