import { createLocalizer, type CopyDictionary } from '@/experiments/copy'

/** Indonesian and Japanese text for the blackbody page, keyed by the English (copy.test.ts). */
const copy: CopyDictionary = {
  'Spectrum of a blackbody at {T} K against wavelength from 100 nm to 100 μm: Planck’s curve peaks at {peak} nm; the classical prediction rises without limit at short wavelengths': [
    'Spektrum benda hitam pada {T} K terhadap panjang gelombang dari 100 nm sampai 100 μm: kurva Planck memuncak pada {peak} nm; prediksi klasik naik tanpa batas pada panjang gelombang pendek',
    '波長 100 nm から 100 μm に対する {T} K の黒体のスペクトル。プランクの曲線は {peak} nm でピークをもち、古典的な予測は短い波長で限りなく増加します',
  ],
  'Spectrum of a blackbody at {T} K against wavelength from 100 nm to 100 μm: Planck’s curve peaks at {peak} nm': [
    'Spektrum benda hitam pada {T} K terhadap panjang gelombang dari 100 nm sampai 100 μm: kurva Planck memuncak pada {peak} nm',
    '波長 100 nm から 100 μm に対する {T} K の黒体のスペクトル。プランクの曲線は {peak} nm でピークをもちます',
  ],
  'Average energy of one standing wave at {T} K, in units of kT, against wavelength: near zero at short wavelengths and approaching 1 at long ones; the classical value is 1 everywhere': [
    'Energi rata-rata satu gelombang berdiri pada {T} K, dalam satuan kT, terhadap panjang gelombang: mendekati nol pada panjang gelombang pendek dan mendekati 1 pada yang panjang; nilai klasiknya 1 di mana-mana',
    '{T} K における 1 つの定在波の平均エネルギー（kT 単位）と波長の関係。短い波長ではほぼゼロ、長い波長では 1 に近づきます。古典的な値はどこでも 1 です',
  ],
  'Average energy of one standing wave at {T} K, in units of kT, against wavelength: near zero at short wavelengths and approaching 1 at long ones': [
    'Energi rata-rata satu gelombang berdiri pada {T} K, dalam satuan kT, terhadap panjang gelombang: mendekati nol pada panjang gelombang pendek dan mendekati 1 pada yang panjang',
    '{T} K における 1 つの定在波の平均エネルギー（kT 単位）と波長の関係。短い波長ではほぼゼロ、長い波長では 1 に近づきます',
  ],
  'Heat an ideal object that absorbs all light, and look at the light it gives off. Predict how its colour and brightness change with temperature, and what classical physics expects, then compare.': [
    'Panaskan sebuah benda ideal yang menyerap semua cahaya, dan amati cahaya yang dipancarkannya. Ramalkan bagaimana warna dan kecerahannya berubah terhadap suhu, dan apa yang diharapkan fisika klasik, lalu bandingkan.',
    'すべての光を吸収する理想的な物体を熱し、それが放つ光を見てみましょう。温度とともに色と明るさがどう変わるか、古典物理学が何を予想するかを予想してから、比べましょう。',
  ],
  'Classical physics predicts an infinite glow at short wavelengths; energy exchanged in steps of hf gives the spectrum that is seen.': [
    'Fisika klasik meramalkan pancaran tak hingga pada panjang gelombang pendek; energi yang dipertukarkan dalam langkah hf menghasilkan spektrum yang teramati.',
    '古典物理学は短い波長で無限に強い放射を予測します。hf の段差でやりとりされるエネルギーが、観測されるスペクトルを与えます。',
  ],
  'A stove ring glows red when hot, and a lamp filament glows yellow-white. Why does the colour change with temperature?': [
    'Tungku listrik berpijar merah saat panas, dan filamen lampu berpijar putih kekuningan. Mengapa warnanya berubah terhadap suhu?',
    '電気コンロは熱くなると赤く光り、電球のフィラメントは黄白色に光ります。なぜ色は温度とともに変わるのでしょうか。',
  ],
  'Lock in a prediction, change the temperature, and show the classical prediction beside Planck’s.': [
    'Kunci sebuah prediksi, ubah suhunya, dan tampilkan prediksi klasik di samping prediksi Planck.',
    '予想を確定し、温度を変え、プランクの予測の横に古典的な予測を表示しましょう。',
  ],
  'Why does giving every standing wave the same energy fail, and how do steps of hf fix it?': [
    'Mengapa memberi setiap gelombang berdiri energi yang sama gagal, dan bagaimana langkah hf memperbaikinya?',
    'すべての定在波に同じエネルギーを与えるとなぜうまくいかず、hf の段差はそれをどう解決するのでしょうか。',
  ],
  'Commit to an answer first. The model here is exact, so each explanation unlocks as soon as you have looked at the setup that tests it.': [
    'Tetapkan jawaban lebih dulu. Model di sini eksak, jadi setiap penjelasan terbuka segera setelah Anda melihat susunan yang mengujinya.',
    'まず答えを決めましょう。ここでのモデルは厳密なので、それを確かめる設定を見ればすぐに各説明が開きます。',
  ],
  'The spectrum: how bright the glow is at each wavelength': ['Spektrum: seberapa terang pancaran pada setiap panjang gelombang', 'スペクトル：各波長での放射の明るさ'],
  'Visible': ['Tampak', '可視光'],
  'Classical: rises without limit': ['Klasik: naik tanpa batas', '古典：限りなく増加'],
  'Wavelength, in nm (logarithmic axis)': ['Panjang gelombang, dalam nm (sumbu logaritmik)', '波長（nm、対数軸）'],
  'Planck’s law: energy exchanged in steps of hf': ['Hukum Planck: energi dipertukarkan dalam langkah hf', 'プランクの法則：エネルギーは hf の段差でやりとりされる'],
  'Classical prediction: every standing wave has energy kT': ['Prediksi klasik: setiap gelombang berdiri berenergi kT', '古典的な予測：どの定在波もエネルギー kT をもつ'],
  'Peak wavelength': ['Panjang gelombang puncak', 'ピーク波長'],
  'Vertical axis: radiance relative to the peak at this temperature.': ['Sumbu tegak: radiansi relatif terhadap puncak pada suhu ini.', '縦軸：この温度でのピークに対する相対的な放射輝度。'],
  'Vertical axis: radiance in W m⁻² sr⁻¹ nm⁻¹, on a logarithmic scale that stays fixed as the temperature changes.': [
    'Sumbu tegak: radiansi dalam W m⁻² sr⁻¹ nm⁻¹, pada skala logaritmik yang tetap ketika suhu berubah.',
    '縦軸：放射輝度（W m⁻² sr⁻¹ nm⁻¹）。温度を変えても動かない対数目盛です。',
  ],
  'Average energy of one standing wave, in units of kT': ['Energi rata-rata satu gelombang berdiri, dalam satuan kT', '1 つの定在波の平均エネルギー（kT 単位）'],
  'Peak wavelength λₘₐₓ': ['Panjang gelombang puncak λₘₐₓ', 'ピーク波長 λₘₐₓ'],
  'Total power per square metre': ['Daya total per meter persegi', '1 平方メートルあたりの全放射パワー'],
  'Classical total power': ['Daya total klasik', '古典的な全放射パワー'],
  'Infinite': ['Tak hingga', '無限大'],
  'Radiance at the peak': ['Radiansi di puncak', 'ピークでの放射輝度'],
  'Step hf at 500 nm, compared with kT': ['Langkah hf pada 500 nm, dibandingkan dengan kT', '500 nm での段差 hf（kT との比）'],
  'Fraction of the power that is visible light (380–750 nm)': ['Bagian daya yang berupa cahaya tampak (380–750 nm)', '可視光（380–750 nm）として出るパワーの割合'],
  'Temperature T': ['Suhu T', '温度 T'],
  'Show the classical prediction': ['Tampilkan prediksi klasik', '古典的な予測を表示'],
  'Vertical axis': ['Sumbu tegak', '縦軸'],
  'Relative to the peak': ['Relatif terhadap puncak', 'ピークに対する相対値'],
  'Logarithmic': ['Logaritmik', '対数'],
  'The object is ideal: it absorbs every wavelength that falls on it, so the light it gives off depends only on its temperature.': [
    'Bendanya ideal: ia menyerap setiap panjang gelombang yang mengenainya, sehingga cahaya yang dipancarkannya hanya bergantung pada suhunya.',
    'この物体は理想的で、当たるすべての波長を吸収します。そのため、放つ光は温度だけで決まります。',
  ],
  'Peak and total power': ['Puncak dan daya total', 'ピークと全放射パワー'],
  'The peak wavelength is inversely proportional to the temperature (Wien’s law), and the total power grows as the fourth power of the temperature (the Stefan–Boltzmann law):': [
    'Panjang gelombang puncak berbanding terbalik dengan suhu (hukum Wien), dan daya total tumbuh sebanding dengan pangkat empat suhu (hukum Stefan–Boltzmann):',
    'ピーク波長は温度に反比例し（ウィーンの法則）、全放射パワーは温度の 4 乗に比例して増えます（シュテファン＝ボルツマンの法則）：',
  ],
  'Standing waves times average energy': ['Gelombang berdiri dikali energi rata-rata', '定在波の数 × 平均エネルギー'],
  'Both laws count the standing waves in a cavity, 8π/λ⁴ per unit volume and wavelength, and give each an average energy. Classically that energy is kT, which gives the Rayleigh–Jeans law, B̃_λ; with steps of hf it is hf/(e^(hf/kT) − 1), which gives Planck’s law, B_λ:': [
    'Kedua hukum menghitung gelombang berdiri dalam rongga, 8π/λ⁴ per satuan volume dan panjang gelombang, dan memberi masing-masing energi rata-rata. Secara klasik energi itu kT, yang menghasilkan hukum Rayleigh–Jeans, B̃_λ; dengan langkah hf energinya hf/(e^(hf/kT) − 1), yang menghasilkan hukum Planck, B_λ:',
    'どちらの法則も、空洞内の定在波を単位体積・単位波長あたり 8π/λ⁴ 個と数え、それぞれに平均エネルギーを与えます。古典的にはそれが kT で、レイリー＝ジーンズの法則 B̃_λ になります。hf の段差があると hf/(e^(hf/kT) − 1) となり、プランクの法則 B_λ になります：',
  ],
  'When hf is much smaller than kT, e^(hf/kT) − 1 ≈ hf/kT and Planck’s law becomes the classical one. When hf is much larger, the exponential cuts the radiance off.': [
    'Ketika hf jauh lebih kecil daripada kT, e^(hf/kT) − 1 ≈ hf/kT dan hukum Planck menjadi hukum klasik. Ketika hf jauh lebih besar, eksponensialnya memotong radiansi.',
    'hf が kT よりずっと小さいと e^(hf/kT) − 1 ≈ hf/kT となり、プランクの法則は古典的な法則になります。hf がずっと大きいと、指数関数が放射輝度を断ち切ります。',
  ],
  'Where the average energy comes from': ['Asal energi rata-rata', '平均エネルギーの由来'],
  'A standing wave with energies nhf is in level n with probability proportional to e^(−nhf/kT). Summing the geometric series gives its average energy:': [
    'Gelombang berdiri dengan energi nhf berada pada tingkat n dengan probabilitas sebanding dengan e^(−nhf/kT). Menjumlahkan deret geometrinya memberikan energi rata-ratanya:',
    'エネルギー nhf をもつ定在波は、e^(−nhf/kT) に比例する確率で準位 n にあります。等比級数を足し合わせると平均エネルギーが得られます：',
  ],
  'Integrating Planck’s law over every wavelength gives the Stefan–Boltzmann law, with a constant built from h, c and k:': [
    'Mengintegralkan hukum Planck atas semua panjang gelombang memberikan hukum Stefan–Boltzmann, dengan konstanta yang tersusun dari h, c, dan k:',
    'プランクの法則をすべての波長について積分すると、h、c、k からなる定数をもつシュテファン＝ボルツマンの法則が得られます：',
  ],
  'An ideal blackbody in thermal equilibrium: it absorbs all light that falls on it and emits only because of its temperature. Real surfaces emit less at some wavelengths than a blackbody does. Every curve and number is calculated exactly from Planck’s law and the exact constants h, c and k; nothing is sampled or measured.': [
    'Benda hitam ideal dalam kesetimbangan termal: ia menyerap semua cahaya yang mengenainya dan memancar hanya karena suhunya. Permukaan nyata memancar lebih sedikit daripada benda hitam pada sebagian panjang gelombang. Setiap kurva dan angka dihitung secara eksak dari hukum Planck dan konstanta eksak h, c, dan k; tidak ada yang diambil sampelnya atau diukur.',
    '熱平衡にある理想的な黒体です。当たる光をすべて吸収し、温度だけによって放射します。実際の表面は、波長によっては黒体より弱く放射します。すべての曲線と数値はプランクの法則と厳密な定数 h、c、k から厳密に計算したもので、サンプリングや測定はしていません。',
  ],
  'Next, send electrons through two slits, one at a time, and see what pattern they build.': [
    'Selanjutnya, kirim elektron melalui dua celah satu per satu, dan lihat pola apa yang terbentuk.',
    '次は、電子を 1 個ずつ 2 本のスリットに通し、どんな模様ができるかを見ましょう。',
  ],
  'All modules': ['Semua modul', 'すべてのモジュール'],
  // Hints
  'Now set the temperature to 6000 K and compare the peak.': ['Sekarang atur suhu ke 6000 K dan bandingkan puncaknya.', '次に温度を 6000 K にして、ピークを比べましょう。'],
  'Set the temperature to 3000 K and read the peak, then 6000 K.': ['Atur suhu ke 3000 K dan baca puncaknya, lalu 6000 K.', '温度を 3000 K にしてピークを読み、次に 6000 K にしましょう。'],
  'Show the classical prediction to test this.': ['Tampilkan prediksi klasik untuk menguji ini.', 'これを確かめるには、古典的な予測を表示しましょう。'],
  'Now set the temperature to 3000 K and compare the total power.': ['Sekarang atur suhu ke 3000 K dan bandingkan daya totalnya.', '次に温度を 3000 K にして、全放射パワーを比べましょう。'],
  'Set the temperature to 1500 K and read the total power, then 3000 K.': ['Atur suhu ke 1500 K dan baca daya totalnya, lalu 3000 K.', '温度を 1500 K にして全放射パワーを読み、次に 3000 K にしましょう。'],
  'Show the classical prediction to compare the two average energies.': ['Tampilkan prediksi klasik untuk membandingkan kedua energi rata-rata.', '2 つの平均エネルギーを比べるには、古典的な予測を表示しましょう。'],
  'Set the temperature to 300 K to test this prediction.': ['Atur suhu ke 300 K untuk menguji prediksi ini.', 'この予想を確かめるには、温度を 300 K にしましょう。'],
  // Meaning
  'In this exact model, a calculation rather than an experiment, the spectrum has a single peak that moves to shorter wavelengths as the temperature rises, the total power grows as T⁴, and the classical curve agrees with it only at long wavelengths.': [
    'Dalam model eksak ini, sebuah perhitungan dan bukan eksperimen, spektrum memiliki satu puncak yang bergeser ke panjang gelombang lebih pendek ketika suhu naik, daya total tumbuh sebanding dengan T⁴, dan kurva klasik hanya cocok dengannya pada panjang gelombang panjang.',
    'この厳密なモデル（実験ではなく計算）では、スペクトルには 1 つのピークがあり、温度が上がると短い波長へ移ります。全放射パワーは T⁴ に比例して増え、古典的な曲線が一致するのは長い波長だけです。',
  ],
  'In real experiments around 1900, the light escaping from a small opening in a heated cavity, the closest laboratory version of a blackbody, was measured across the infrared: it fell away at short wavelengths instead of growing without limit, and agreed with the classical law only at long wavelengths. Planck found his formula to fit those measurements.': [
    'Dalam eksperimen nyata sekitar tahun 1900, cahaya yang keluar dari lubang kecil pada rongga yang dipanaskan, versi laboratorium yang paling mendekati benda hitam, diukur di seluruh daerah inframerah: cahaya itu melemah pada panjang gelombang pendek alih-alih tumbuh tanpa batas, dan cocok dengan hukum klasik hanya pada panjang gelombang panjang. Planck menemukan rumusnya agar sesuai dengan pengukuran tersebut.',
    '1900 年ごろの実際の実験では、加熱した空洞の小さな穴から漏れる光（黒体に最も近い実験室版）が赤外線の全域で測定されました。その光は短い波長で限りなく増えるのではなく弱まり、古典的な法則と一致したのは長い波長だけでした。プランクはそれらの測定に合うように自分の式を見いだしました。',
  ],
  'Planck’s law predicts the whole spectrum from the temperature alone: its peak at λₘₐₓ = b/T, its total power σT⁴, and constants b and σ that follow from h, c and k.': [
    'Hukum Planck meramalkan seluruh spektrum hanya dari suhu: puncaknya pada λₘₐₓ = b/T, daya totalnya σT⁴, serta konstanta b dan σ yang diturunkan dari h, c, dan k.',
    'プランクの法則は、温度だけからスペクトル全体を予測します。ピークは λₘₐₓ = b/T、全放射パワーは σT⁴ で、定数 b と σ は h、c、k から導かれます。',
  ],
  'Planck’s hypothesis: radiation of frequency f is exchanged with matter only in whole multiples of hf, so each standing wave in the cavity has energies 0, hf, 2hf and so on, occupied with Boltzmann probabilities.': [
    'Hipotesis Planck: radiasi berfrekuensi f dipertukarkan dengan materi hanya dalam kelipatan bulat hf, sehingga setiap gelombang berdiri dalam rongga memiliki energi 0, hf, 2hf, dan seterusnya, yang terisi dengan probabilitas Boltzmann.',
    'プランクの仮説：振動数 f の放射は、hf の整数倍でしか物質とやりとりされません。そのため空洞内の各定在波はエネルギー 0、hf、2hf…をもち、それぞれがボルツマンの確率で占められます。',
  ],
  'Whether the steps of energy belong to the light itself, as photons, or only to the way matter emits and absorbs it, is not decided by the spectrum: both readings give the same curve. Other experiments, such as the photoelectric effect, bear on that question.': [
    'Apakah langkah energi itu milik cahaya itu sendiri, sebagai foton, atau hanya milik cara materi memancarkan dan menyerapnya, tidak ditentukan oleh spektrum: kedua pembacaan memberikan kurva yang sama. Eksperimen lain, seperti efek fotolistrik, berkaitan dengan pertanyaan itu.',
    'エネルギーの段差が光子として光そのものに属するのか、物質が光を放出・吸収する仕方だけに属するのかは、スペクトルからは決まりません。どちらの読み方でも同じ曲線になります。光電効果などの他の実験が、その問いに関わります。',
  ],
}

const localizer = createLocalizer(copy)
export const BLACKBODY_STRINGS = localizer.strings
export const localizeBlackbodyText = localizer.localize
