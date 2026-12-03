import { createLocalizer, type CopyDictionary } from '@/experiments/copy'

/** Indonesian and Japanese text for the double-slit page, keyed by the English (copy.test.ts). */
const copy: CopyDictionary = {
  'Both slits open': ['Kedua celah terbuka', '両方のスリットを開く'],
  'Left slit only': ['Hanya celah kiri', '左のスリットだけ'],
  'Right slit only': ['Hanya celah kanan', '右のスリットだけ'],
  'Which-path detector on': ['Detektor jalur menyala', '経路検出器オン'],
  '{count} detections on the screen with this setup; each dot is one electron': [
    '{count} deteksi pada layar dengan pengaturan ini; setiap titik adalah satu elektron',
    'この設定でスクリーン上に {count} 個の検出。点 1 つが電子 1 個です',
  ],
  'Histogram of {count} detections across the screen, from {from} mm to {to} mm, in {bins} bins': [
    'Histogram {count} deteksi di sepanjang layar, dari {from} mm sampai {to} mm, dalam {bins} kelas',
    'スクリーン上の {count} 個の検出のヒストグラム（{from} mm から {to} mm、{bins} 区間）',
  ],
  'Electrons pass a barrier with two narrow slits, one at a time, and each lands somewhere on a screen. Predict what many of them will build up, then send them and see.': [
    'Elektron melewati penghalang dengan dua celah sempit, satu per satu, dan masing-masing mendarat di suatu tempat pada layar. Ramalkan apa yang akan terbentuk dari banyak elektron, lalu kirimkan dan lihat.',
    '電子が 1 個ずつ、2 本の細いスリットがある壁を通り、それぞれスクリーンのどこかに当たります。多くの電子が何を描き出すかを予想し、電子を送って確かめましょう。',
  ],
  'A single electron lands at one point; a pattern appears only in many.': [
    'Satu elektron mendarat di satu titik; pola baru muncul dari banyak elektron.',
    '電子 1 個は 1 点に当たります。模様は多くの電子が集まって初めて現れます。',
  ],
  'If electrons are small particles, what pattern would many of them make? What if each behaves like a wave?': [
    'Jika elektron adalah partikel kecil, pola apa yang akan dibentuk oleh banyak elektron? Bagaimana jika masing-masing berperilaku seperti gelombang?',
    '電子が小さな粒子なら、多くの電子はどんな模様を作るでしょうか。それぞれが波のようにふるまうならどうでしょうか。',
  ],
  'Lock in a prediction, choose which slits are open, and send electrons one at a time, then in batches.': [
    'Kunci ramalan, pilih celah mana yang terbuka, dan kirim elektron satu per satu, lalu secara berkelompok.',
    '予想を確定し、開くスリットを選んで、電子をまず 1 個ずつ、次にまとめて送りましょう。',
  ],
  'What changes when the apparatus records which slit each electron went through, and why?': [
    'Apa yang berubah ketika alat mencatat celah mana yang dilalui setiap elektron, dan mengapa?',
    '各電子がどちらのスリットを通ったかを装置が記録すると、何が変わるでしょうか。それはなぜでしょうか。',
  ],
  'Commit to an answer first. Each electron lands at random, so each explanation unlocks only when enough electrons have landed to tell the options apart.': [
    'Tentukan jawaban terlebih dahulu. Setiap elektron mendarat secara acak, jadi setiap penjelasan baru terbuka setelah cukup banyak elektron mendarat untuk membedakan pilihan-pilihannya.',
    'まず答えを決めましょう。各電子はランダムに当たるので、各説明は選択肢を見分けられるだけの電子が当たったときにだけ表示されます。',
  ],
  'The screen': ['Layar', 'スクリーン'],
  'Where the electrons landed': ['Tempat elektron mendarat', '電子が当たった場所'],
  'Position on the screen (mm)': ['Posisi pada layar (mm)', 'スクリーン上の位置 (mm)'],
  'Detections per bin': ['Deteksi per kelas', '区間ごとの検出数'],
  'Expected from the model': ['Yang diharapkan dari model', 'モデルからの期待値'],
  'Detections with this setup': ['Deteksi dengan pengaturan ini', 'この設定での検出数'],
  'Detections with every setup': ['Deteksi dengan semua pengaturan', 'すべての設定での検出数'],
  'Electron wavelength λ': ['Panjang gelombang elektron λ', '電子の波長 λ'],
  'Stripe spacing λL/d': ['Jarak antarpita λL/d', '縞の間隔 λL/d'],
  'Detections needed to tell stripes from a smooth band with this setup': [
    'Deteksi yang diperlukan untuk membedakan pita-pita dari satu pita mulus dengan pengaturan ini',
    'この設定で縞模様となめらかな帯を見分けるのに必要な検出数',
  ],
  'Slits': ['Celah', 'スリット'],
  'Electron energy': ['Energi elektron', '電子のエネルギー'],
  'Slit separation d': ['Jarak antarcelah d', 'スリット間隔 d'],
  'Send 1 electron': ['Kirim 1 elektron', '電子を 1 個送る'],
  'Send 10 electrons': ['Kirim 10 elektron', '電子を 10 個送る'],
  'Send 100 electrons': ['Kirim 100 elektron', '電子を 100 個送る'],
  'Send 1000 electrons': ['Kirim 1000 elektron', '電子を 1000 個送る'],
  'Show the pattern the model expects': ['Tampilkan pola yang diharapkan model', 'モデルが期待する模様を表示'],
  'Start again with a new random seed': ['Mulai lagi dengan benih acak baru', '新しい乱数シードでやり直す'],
  'Random seed': ['Benih acak', '乱数シード'],
  'The same seed and the same presses give the same detections. A shared link carries the seed, so a class can replay one sample together.': [
    'Benih yang sama dan tekanan tombol yang sama memberi deteksi yang sama. Tautan yang dibagikan membawa benihnya, sehingga satu kelas dapat memutar ulang satu sampel bersama-sama.',
    '同じシードで同じようにボタンを押すと、同じ検出結果になります。共有リンクにはシードが含まれるので、クラス全員で同じ標本を再現できます。',
  ],
  'Where the stripes are': ['Di mana pita-pita berada', '縞はどこにできるか'],
  'Bright stripes appear where the paths from the two slits differ by a whole number of wavelengths. On a distant screen, neighbouring stripes are a distance λL/d apart:': [
    'Pita terang muncul di tempat lintasan dari kedua celah berselisih sebanyak bilangan bulat panjang gelombang. Pada layar yang jauh, pita yang bertetangga berjarak λL/d:',
    '明るい縞は、2 つのスリットからの経路の差が波長の整数倍になる場所に現れます。遠くのスクリーンでは、隣り合う縞の間隔は λL/d です：',
  ],
  'Amplitudes add, then square': ['Amplitudo dijumlahkan, lalu dikuadratkan', '振幅を足してから 2 乗する'],
  'An electron of momentum p has wavelength λ = h/p. Each slit contributes an amplitude; the probability of landing at x is the squared magnitude of their sum, which has a cross term that makes the stripes:': [
    'Elektron dengan momentum p memiliki panjang gelombang λ = h/p. Setiap celah menyumbang satu amplitudo; peluang mendarat di x adalah kuadrat besar jumlahnya, yang memuat suku silang pembentuk pita-pita:',
    '運動量 p の電子の波長は λ = h/p です。各スリットが振幅を 1 つずつ与え、x に当たる確率はその和の絶対値の 2 乗です。そこに含まれる交差項が縞を作ります：',
  ],
  'With the slit recorded, the alternatives are distinguishable and the cross term is gone:': [
    'Jika celahnya dicatat, kedua kemungkinan dapat dibedakan dan suku silangnya hilang:',
    'スリットが記録されると、2 つの可能性は区別でき、交差項は消えます：',
  ],
  'The full pattern, and when the sample decides': ['Pola lengkap, dan kapan sampel dapat memutuskan', '完全な模様と、標本で判断できるとき'],
  'For slits of width a, each single-slit amplitude is a sinc function, which sets the envelope of the stripes:': [
    'Untuk celah selebar a, amplitudo setiap celah tunggal adalah fungsi sinc, yang menentukan selubung pita-pita:',
    '幅 a のスリットでは、各単スリットの振幅は sinc 関数で、縞の包絡線を決めます：',
  ],
  'A sample of N detections with counts N_b in each bin is compared with a candidate pattern q_b by the chi-squared statistic. The prediction cards wait until the true pattern would give a statistic above the 95 % critical value in about 95 % of samples:': [
    'Sampel N deteksi dengan cacah N_b pada setiap kelas dibandingkan dengan pola calon q_b melalui statistik khi-kuadrat. Kartu ramalan menunggu sampai pola yang benar akan memberi statistik di atas nilai kritis 95 % pada sekitar 95 % sampel:',
    '各区間の数が N_b である N 個の検出の標本を、カイ 2 乗統計量で候補の模様 q_b と比べます。予想カードは、正しい模様なら標本のおよそ 95 % で統計量が 95 % 臨界値を超える数になるまで待ちます：',
  ],
  'A far-field model: the screen is 1 m from the slits, every electron has the same energy, and each slit is 60 nm wide with perfect edges. The which-path detector records the slit perfectly and changes nothing else. Each detection is drawn by a seeded pseudo-random generator from the model’s probabilities: the dots are simulated, not measured. The only measured values on this page are Davisson and Germer’s, in their own panel.': [
    'Model medan jauh: layar berjarak 1 m dari celah, setiap elektron memiliki energi yang sama, dan setiap celah selebar 60 nm dengan tepi sempurna. Detektor jalur mencatat celah dengan sempurna dan tidak mengubah apa pun selainnya. Setiap deteksi diambil oleh pembangkit bilangan acak semu berbenih dari peluang model: titik-titiknya disimulasikan, bukan diukur. Satu-satunya nilai terukur di halaman ini adalah milik Davisson dan Germer, di panelnya sendiri.',
    '遠方場のモデルです。スクリーンはスリットから 1 m 離れ、電子のエネルギーはすべて同じで、各スリットは幅 60 nm で縁は完全です。経路検出器はスリットを完全に記録し、ほかには何も変えません。各検出は、モデルの確率からシード付きの擬似乱数生成器で引き出したものです。点は測定ではなくシミュレーションです。このページで測定値は、専用の欄にある Davisson と Germer のものだけです。',
  ],
  'Next, follow a single electron’s wave function in time, and see what happens to its width.': [
    'Selanjutnya, ikuti fungsi gelombang satu elektron dari waktu ke waktu, dan lihat apa yang terjadi pada lebarnya.',
    '次は、1 個の電子の波動関数を時間とともに追い、その幅がどうなるかを見ましょう。',
  ],
  'All modules': ['Semua modul', 'すべてのモジュール'],
  // Hints
  'Open both slits, with no which-path detector, to test this prediction.': [
    'Buka kedua celah, tanpa detektor jalur, untuk menguji ramalan ini.',
    'この予想を確かめるには、経路検出器なしで両方のスリットを開きましょう。',
  ],
  'Choose “Which-path detector on” to test this prediction.': ['Pilih “Detektor jalur menyala” untuk menguji ramalan ini.', 'この予想を確かめるには、「経路検出器オン」を選びましょう。'],
  'Set the energy to 200 eV, then to 800 eV, to test this prediction.': [
    'Atur energi ke 200 eV, lalu ke 800 eV, untuk menguji ramalan ini.',
    'この予想を確かめるには、エネルギーを 200 eV にし、次に 800 eV にしましょう。',
  ],
  'Keep the same slit separation at both energies.': ['Pertahankan jarak antarcelah yang sama pada kedua energi.', '両方のエネルギーで同じスリット間隔を使いましょう。'],
  // Meaning
  'In this simulation, each electron arrives as a single dot at one place, and the dots build up stripes only with both slits open and no record of the slit.': [
    'Dalam simulasi ini, setiap elektron tiba sebagai satu titik di satu tempat, dan titik-titik itu membentuk pita hanya jika kedua celah terbuka dan celahnya tidak dicatat.',
    'このシミュレーションでは、各電子は 1 か所に 1 つの点として到着し、点が縞を作るのは両方のスリットが開いていてスリットが記録されないときだけです。',
  ],
  'Real laboratory experiments that send electrons one at a time report the same gradual build-up: single dots first, stripes after thousands.': [
    'Eksperimen laboratorium nyata yang mengirim elektron satu per satu melaporkan pembentukan bertahap yang sama: mula-mula titik tunggal, lalu pita setelah ribuan elektron.',
    '電子を 1 個ずつ送る実際の実験室の実験でも、同じように少しずつ模様ができることが報告されています。最初は点がばらばらに現れ、数千個で縞になります。',
  ],
  'The model predicts bright stripes λL/d apart inside an envelope set by the width of each slit, and one smooth band when the slit each electron passes is recorded.': [
    'Model meramalkan pita terang yang berjarak λL/d di dalam selubung yang ditentukan oleh lebar setiap celah, dan satu pita mulus jika celah yang dilalui setiap elektron dicatat.',
    'モデルは、各スリットの幅で決まる包絡線の中に λL/d 間隔の明るい縞ができ、各電子が通ったスリットを記録するとなめらかな帯が 1 つになると予測します。',
  ],
  'The amplitudes of alternatives that leave no record add, and the probability is the squared magnitude of the sum: the Born rule.': [
    'Amplitudo dari kemungkinan-kemungkinan yang tidak meninggalkan catatan dijumlahkan, dan peluangnya adalah kuadrat besar jumlah itu: aturan Born.',
    '記録を残さない可能性どうしの振幅は足し合わされ、確率はその和の絶対値の 2 乗になります。これがボルンの規則です。',
  ],
  'A free electron of momentum p has a wavelength λ = h/p, de Broglie’s relation.': [
    'Elektron bebas dengan momentum p memiliki panjang gelombang λ = h/p, yaitu hubungan de Broglie.',
    '運動量 p の自由電子は波長 λ = h/p をもちます。これがド・ブロイの関係式です。',
  ],
  'Whether each electron goes through both slits, follows one path guided by a wave, or has no path at all until it is detected is a question of interpretation. Every standard interpretation predicts the same pattern.': [
    'Apakah setiap elektron melewati kedua celah, mengikuti satu lintasan yang dipandu gelombang, atau tidak memiliki lintasan sama sekali sampai terdeteksi adalah soal interpretasi. Semua interpretasi baku meramalkan pola yang sama.',
    '各電子が両方のスリットを通るのか、波に導かれて 1 本の経路をたどるのか、検出されるまで経路をもたないのかは、解釈の問題です。標準的な解釈はどれも同じ模様を予測します。',
  ],
  // Davisson and Germer
  'Wavelengths from the angles of {count} beams against h/p from their voltages, with the line where the two are equal; {within} lie within 3 % of it': [
    'Panjang gelombang dari sudut {count} berkas terhadap h/p dari tegangannya, dengan garis tempat keduanya sama; {within} berada dalam 3 % darinya',
    '{count} 本のビームの角度から求めた波長と、その電圧から求めた h/p との比較、および両者が等しくなる線。{within} 本がその線から 3 % 以内にあります',
  ],
  'Published measurements: Davisson and Germer, 1927, a nickel crystal': ['Pengukuran terbitan: Davisson dan Germer, 1927, kristal nikel', '公表された測定値：Davisson と Germer、1927 年、ニッケルの結晶'],
  'Davisson and Germer aimed electrons of a known energy at a crystal of nickel and measured the angles at which beams of them came off. Predict how the wavelengths those angles give compare with h/p before you look.': [
    'Davisson dan Germer menembakkan elektron berenergi tertentu ke kristal nikel dan mengukur sudut tempat berkas-berkas elektron keluar. Ramalkan bagaimana panjang gelombang dari sudut-sudut itu dibandingkan dengan h/p sebelum Anda melihatnya.',
    'Davisson と Germer は、決まったエネルギーの電子をニッケルの結晶に当て、電子のビームが出てくる角度を測りました。見る前に、その角度から求まる波長が h/p とどう比べられるかを予想しましょう。',
  ],
  'Show Davisson and Germer’s measurements': ['Tampilkan pengukuran Davisson dan Germer', 'Davisson と Germer の測定値を表示'],
  'Wavelength from each beam’s angle, against h/p from its voltage': ['Panjang gelombang dari sudut setiap berkas, terhadap h/p dari tegangannya', '各ビームの角度から求めた波長と、その電圧から求めた h/p'],
  'h/p from the voltage (Å); the vertical axis is d sin θ from the angle (Å)': ['h/p dari tegangan (Å); sumbu tegak adalah d sin θ dari sudut (Å)', '電圧から求めた h/p (Å)。縦軸は角度から求めた d sin θ (Å)'],
  'Rows of atoms {spacing} Å apart': ['Baris atom berjarak {spacing} Å', '間隔 {spacing} Å の原子の列'],
  'The 54-volt beam': ['Berkas 54 volt', '54 ボルトのビーム'],
  'Where the two wavelengths are equal': ['Tempat kedua panjang gelombang sama', '2 つの波長が等しくなるところ'],
  'Beams compared (Table II)': ['Berkas yang dibandingkan (Tabel II)', '比べたビーム（表 II）'],
  'Within 3 % of h/p': ['Dalam 3 % dari h/p', 'h/p から 3 % 以内'],
  '{count} of {total}': ['{count} dari {total}', '{total} 本中 {count} 本'],
  'Farthest from h/p': ['Terjauh dari h/p', 'h/p から最も離れたもの'],
  '{percent} % short': ['{percent} % lebih pendek', '{percent} % 短い'],
  'The 54-volt beam: {spacing} Å × sin {angle}°': ['Berkas 54 volt: {spacing} Å × sin {angle}°', '54 ボルトのビーム：{spacing} Å × sin {angle}°'],
  'h/p at {potential} V': ['h/p pada {potential} V', '{potential} V での h/p'],
  'Davisson and Germer’s Table II, with the wavelengths it gives': ['Tabel II Davisson dan Germer, dengan panjang gelombang yang diberikannya', 'Davisson と Germer の表 II と、そこから求まる波長'],
  'Direction': ['Arah', '方向'],
  'Voltage (V)': ['Tegangan (V)', '電圧 (V)'],
  'Angle θ': ['Sudut θ', '角度 θ'],
  'V^½ sin θ, as printed': ['V^½ sin θ, seperti tercetak', 'V^½ sin θ（論文の値）'],
  'From the angle, d sin θ (Å)': ['Dari sudut, d sin θ (Å)', '角度から、d sin θ (Å)'],
  'From the voltage, h/p (Å)': ['Dari tegangan, h/p (Å)', '電圧から、h/p (Å)'],
  'Each angle is where a beam was strongest, measured from the incoming electrons, after the authors corrected it for a slight tilt of the crystal. Rows of atoms {wide} Å apart give the beams in the {100} and {111} directions, and rows {narrow} Å apart those in the {110} directions.': [
    'Setiap sudut adalah tempat berkas paling kuat, diukur dari arah elektron yang datang, setelah para penulis mengoreksinya untuk kemiringan kecil kristal. Baris atom berjarak {wide} Å menghasilkan berkas pada arah {100} dan {111}, dan baris berjarak {narrow} Å menghasilkan berkas pada arah {110}.',
    '各角度は、入射する電子の向きから測った、ビームが最も強くなる角度で、結晶のわずかな傾きについて著者が補正したものです。間隔 {wide} Å の原子の列が {100} と {111} の方向のビームを、間隔 {narrow} Å の列が {110} の方向のビームを生みます。',
  ],
  'These beams come mostly from the top layer of atoms, so they test d sin θ = λ directly. The crystal’s other beams, from deeper layers, lie off this simple rule by up to about 4°, which the authors provisionally put down to their apparatus; they are not plotted.': [
    'Berkas-berkas ini terutama berasal dari lapisan atom teratas, sehingga langsung menguji d sin θ = λ. Berkas lain dari kristal, dari lapisan yang lebih dalam, menyimpang dari aturan sederhana ini hingga sekitar 4°, yang untuk sementara dikaitkan para penulis dengan peralatan mereka; berkas-berkas itu tidak digambarkan.',
    'これらのビームは主に最上層の原子から来るので、d sin θ = λ を直接確かめられます。より深い層から来る結晶のほかのビームは、この単純な規則から最大でおよそ 4° ずれており、著者はそれを暫定的に装置のせいだとしました。それらは描いていません。',
  ],
  'Their Table I gives a wavelength of 1.67 Å for the 54-volt beam, but that column is calculated from the voltage, not measured.': [
    'Tabel I mereka memberikan panjang gelombang 1,67 Å untuk berkas 54 volt, tetapi kolom itu dihitung dari tegangan, bukan diukur.',
    '彼らの表 I には 54 ボルトのビームの波長として 1.67 Å とありますが、その列は電圧から計算したもので、測定値ではありません。',
  ],
  'Source: C. Davisson and L. H. Germer, “Diffraction of electrons by a crystal of nickel”, Physical Review 30, 705 (1927): Table II, p. 725; the 54-volt beam, pp. 716–717.': [
    'Sumber: C. Davisson dan L. H. Germer, “Diffraction of electrons by a crystal of nickel”, Physical Review 30, 705 (1927): Tabel II, hlm. 725; berkas 54 volt, hlm. 716–717.',
    '出典：C. Davisson、L. H. Germer「Diffraction of electrons by a crystal of nickel」Physical Review 30, 705 (1927)：表 II は 725 ページ、54 ボルトのビームは 716〜717 ページ。',
  ],
  'Electrons scattered by a crystal': ['Elektron yang dihamburkan kristal', '結晶で散乱される電子'],
  'Electrons that meet a crystal head on are scattered by its rows of atoms. A beam leaves wherever the waves from neighbouring rows, d apart, differ in path by one wavelength: the rule that also places the stripes. For Davisson and Germer’s 54-volt beam:': [
    'Elektron yang menumbuk kristal tegak lurus dihamburkan oleh baris-baris atomnya. Berkas keluar di mana pun gelombang dari baris-baris yang bersebelahan, berjarak d, berbeda lintasan satu panjang gelombang: aturan yang juga menentukan letak garis-garis terang. Untuk berkas 54 volt Davisson dan Germer:',
    '結晶に正面から当たった電子は、その原子の列で散乱されます。間隔 d の隣り合う列からの波の経路差がちょうど 1 波長になる方向に、ビームが出ていきます。縞の位置を決めるのと同じ規則です。Davisson と Germer の 54 ボルトのビームでは：',
  ],
  'De Broglie’s wavelength in 1927': ['Panjang gelombang de Broglie pada 1927', '1927 年のド・ブロイ波長'],
  'Davisson and Germer wrote de Broglie’s wavelength as λ = (150/V)^½ Å. Today’s exact constants give a wavelength {percent} % longer, too little to change the comparison:': [
    'Davisson dan Germer menuliskan panjang gelombang de Broglie sebagai λ = (150/V)^½ Å. Konstanta eksak masa kini memberikan panjang gelombang {percent} % lebih panjang, terlalu kecil untuk mengubah perbandingannya:',
    'Davisson と Germer はド・ブロイ波長を λ = (150/V)^½ Å と書きました。今日の厳密な定数では波長が {percent} % 長くなりますが、比較を変えるほどではありません：',
  ],
  'Show Davisson and Germer’s measurements to test this prediction.': ['Tampilkan pengukuran Davisson dan Germer untuk menguji ramalan ini.', 'この予想を確かめるには、Davisson と Germer の測定値を表示しましょう。'],
  'Davisson and Germer’s 1927 laboratory measurements, shown on this page, give wavelengths from the angles of electron beams scattered by a nickel crystal that agree with λ = h/p within 3 % for 15 of 16 beams.': [
    'Pengukuran laboratorium Davisson dan Germer pada 1927, yang ditampilkan di halaman ini, memberikan panjang gelombang dari sudut berkas elektron yang dihamburkan kristal nikel yang sesuai dengan λ = h/p dalam 3 % untuk 15 dari 16 berkas.',
    'このページに示した Davisson と Germer の 1927 年の実験室での測定では、ニッケルの結晶で散乱された電子ビームの角度から求めた波長が、16 本中 15 本で λ = h/p と 3 % 以内で一致します。',
  ],
}

const localizer = createLocalizer(copy)
export const DOUBLE_SLIT_STRINGS = localizer.strings
export const localizeDoubleSlitText = localizer.localize
