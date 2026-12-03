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
    'Kunci ramalan, lalu ubah panjang gelombang, kecerahan, dan fungsi kerja permukaan.',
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
  'An ideal surface with one work function, lit by light of a single wavelength. Every absorbed photon above the threshold frees one electron with the same probability at every frequency. Contact potentials, heat, and the spread of electron energies inside a real metal are left out, so the fastest electrons have exactly hf − φ. Every number is calculated exactly from this model; none is measured.': [
    'Permukaan ideal dengan satu fungsi kerja, disinari cahaya dengan satu panjang gelombang. Setiap foton yang diserap di atas ambang membebaskan satu elektron dengan peluang yang sama pada setiap frekuensi. Potensial kontak, panas, dan sebaran energi elektron di dalam logam nyata diabaikan, sehingga elektron tercepat memiliki tepat hf − φ. Setiap angka dihitung secara eksak dari model ini; tidak ada yang diukur.',
    '仕事関数が 1 つの理想的な表面に、単一の波長の光を当てます。しきい値を超えて吸収された光子は、どの振動数でも同じ確率で電子を 1 個解放します。接触電位、熱、実際の金属内部での電子のエネルギーのばらつきは除いているので、最も速い電子はちょうど hf − φ をもちます。数値はすべてこのモデルから厳密に計算したもので、測定値ではありません。',
  ],
  'Next, send electrons through two slits, one at a time, and see what pattern they build.': [
    'Selanjutnya, kirim elektron melalui dua celah satu per satu, dan lihat pola apa yang terbentuk.',
    '次は、電子を 1 個ずつ 2 本のスリットに通し、どんな模様ができるかを見ましょう。',
  ],
  'All modules': ['Semua modul', 'すべてのモジュール'],
  // Hints
  'Set the work function to 2.3 eV to test this prediction.': ['Atur fungsi kerja ke 2,3 eV untuk menguji ramalan ini.', 'この予想を確かめるには、仕事関数を 2.3 eV にしましょう。'],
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
  'Real laboratory measurements of the photoelectric effect showed the same pattern, and the stopping voltage rising in a straight line with frequency; this page does not yet show those published data.': [
    'Pengukuran laboratorium nyata atas efek fotolistrik menunjukkan pola yang sama, dan tegangan henti yang naik secara garis lurus terhadap frekuensi; halaman ini belum menampilkan data terbitan tersebut.',
    '光電効果の実際の実験室での測定でも同じ傾向が見られ、阻止電圧は振動数とともに直線的に増えました。このページではまだその公表データを示していません。',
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
}

const localizer = createLocalizer(copy)
export const PHOTOELECTRIC_STRINGS = localizer.strings
export const localizePhotoelectricText = localizer.localize
