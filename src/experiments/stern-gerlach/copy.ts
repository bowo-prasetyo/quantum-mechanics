import { createLocalizer, type CopyDictionary } from '@/experiments/copy'

/** Indonesian and Japanese text for the Stern–Gerlach page, keyed by the English (copy.test.ts). */
const copy: CopyDictionary = {
  'One magnet': ['Satu magnet', '磁石 1 個'],
  'Two magnets': ['Dua magnet', '磁石 2 個'],
  'Three magnets': ['Tiga magnet', '磁石 3 個'],
  'Atoms from an oven pass through one magnet along z and land on a screen.': [
    'Atom dari sebuah tungku melewati satu magnet sepanjang z dan mendarat di layar.',
    '炉から出た原子が z 軸方向の磁石 1 個を通り、スクリーンに到達します。',
  ],
  'Atoms from an oven pass through a magnet along z, whose lower beam is blocked, then through a magnet turned to {angle}°, and land on a screen.': [
    'Atom dari sebuah tungku melewati magnet sepanjang z, yang berkas bawahnya dihalangi, lalu melewati magnet yang diputar ke {angle}°, dan mendarat di layar.',
    '炉から出た原子が、下側のビームをふさいだ z 軸方向の磁石を通り、次に {angle}° 回した磁石を通って、スクリーンに到達します。',
  ],
  'Atoms from an oven pass through a magnet along z and a magnet turned to {angle}°, each with its lower beam blocked, then through a magnet along z, and land on a screen.': [
    'Atom dari sebuah tungku melewati magnet sepanjang z dan magnet yang diputar ke {angle}°, masing-masing dengan berkas bawah dihalangi, lalu melewati magnet sepanjang z, dan mendarat di layar.',
    '炉から出た原子が、それぞれ下側のビームをふさいだ z 軸方向の磁石と {angle}° 回した磁石を通り、次に z 軸方向の磁石を通って、スクリーンに到達します。',
  ],
  'Screen after {atoms} atoms: {up} in the upper spot and {down} in the lower spot, none in between. The newest atom, ringed in amber, is in the upper spot': [
    'Layar setelah {atoms} atom: {up} di bintik atas dan {down} di bintik bawah, tidak ada di antaranya. Atom terbaru, dilingkari kuning, ada di bintik atas',
    '原子 {atoms} 個の後のスクリーン：上のスポットに {up} 個、下のスポットに {down} 個、その間には 0 個。琥珀色の輪で囲んだ最新の原子は上のスポットにあります',
  ],
  'Screen after {atoms} atoms: {up} in the upper spot and {down} in the lower spot, none in between. The newest atom, ringed in amber, is in the lower spot': [
    'Layar setelah {atoms} atom: {up} di bintik atas dan {down} di bintik bawah, tidak ada di antaranya. Atom terbaru, dilingkari kuning, ada di bintik bawah',
    '原子 {atoms} 個の後のスクリーン：上のスポットに {up} 個、下のスポットに {down} 個、その間には 0 個。琥珀色の輪で囲んだ最新の原子は下のスポットにあります',
  ],
  'Newest atom': ['Atom terbaru', '最新の原子'],
  'Screen: no atoms have arrived yet with this apparatus': [
    'Layar: belum ada atom yang tiba dengan susunan alat ini',
    'スクリーン：この装置ではまだ原子が届いていません',
  ],
  'Send silver atoms, one at a time, through magnets that sort them by their spin. Predict how many spots appear and how atoms already sorted along one axis behave along another, then send enough atoms to find out.': [
    'Kirim atom perak satu per satu melalui magnet yang memilahnya menurut spinnya. Ramalkan berapa bintik yang muncul dan bagaimana atom yang sudah dipilah sepanjang satu sumbu berperilaku sepanjang sumbu lain, lalu kirim cukup banyak atom untuk mengetahuinya.',
    '銀原子を 1 個ずつ、スピンによって原子を振り分ける磁石に通します。スポットがいくつ現れるか、ある軸で振り分け済みの原子が別の軸でどうふるまうかを予想し、確かめられるだけの原子を送りましょう。',
  ],
  'A spin measured along any axis gives one of only two results, and one measurement can wipe out the result of another.': [
    'Spin yang diukur sepanjang sumbu mana pun hanya memberikan salah satu dari dua hasil, dan satu pengukuran dapat menghapus hasil pengukuran lain.',
    'どの軸に沿って測ったスピンも、2 つの結果のどちらかしか出ません。そして、ある測定が別の測定の結果を消してしまうことがあります。',
  ],
  'If a compass needle can point any way, why should a tiny magnet like an atom be any different?': [
    'Jika jarum kompas dapat menunjuk ke arah mana pun, mengapa magnet mungil seperti atom harus berbeda?',
    '方位磁針がどの向きにも向けるなら、原子のような小さな磁石がそれと違う理由はあるでしょうか。',
  ],
  'Lock in a prediction, choose the magnets and the turned magnet’s angle, and send atoms in batches. Watch the screen and the fraction in the upper spot.': [
    'Kunci prediksi, pilih magnet dan sudut magnet yang diputar, lalu kirim atom secara bertahap. Amati layar dan fraksi di bintik atas.',
    '予想を確定し、磁石の組み合わせと回した磁石の角度を選んで、原子をまとめて送りましょう。スクリーンと、上のスポットに入った割合を見ます。',
  ],
  'What does the third magnet’s result say about whether the first magnet’s answer was still there?': [
    'Apa yang dikatakan hasil magnet ketiga tentang apakah jawaban magnet pertama masih ada?',
    '3 番目の磁石の結果は、1 番目の磁石の答えがまだ残っていたかどうかについて何を語っているでしょうか。',
  ],
  'Commit to an answer first. Each atom’s outcome is random, so each explanation unlocks only when enough atoms have reached the screen to tell the options apart.': [
    'Tentukan jawaban terlebih dahulu. Hasil setiap atom acak, jadi setiap penjelasan baru terbuka ketika cukup banyak atom telah mencapai layar untuk membedakan pilihan-pilihannya.',
    'まず答えを決めましょう。原子 1 個ごとの結果はランダムなので、各説明は選択肢を見分けられるだけの原子がスクリーンに届いたときに初めて表示されます。',
  ],
  'The apparatus': ['Susunan alat', '装置'],
  Oven: ['Tungku', '炉'],
  Screen: ['Layar', 'スクリーン'],
  'Each magnet is labelled with its axis. A block stops the lower beam of every magnet but the last.': [
    'Setiap magnet diberi label sumbunya. Sebuah penghalang menghentikan berkas bawah setiap magnet kecuali yang terakhir.',
    '各磁石にはその軸を記しています。最後の磁石以外では、ブロックが下側のビームを止めます。',
  ],
  up: ['atas', '上'],
  down: ['bawah', '下'],
  'Up and down are along the last magnet’s axis, {axis}. The screen shows the latest {count} atoms.': [
    'Atas dan bawah mengikuti sumbu magnet terakhir, {axis}. Layar menampilkan {count} atom terakhir.',
    '上と下は最後の磁石の軸 {axis} に沿った向きです。スクリーンには最新の原子 {count} 個を表示しています。',
  ],
  'Atoms on the screen with this apparatus': ['Atom di layar dengan susunan alat ini', 'この装置でスクリーンに届いた原子'],
  'In the upper spot': ['Di bintik atas', '上のスポット'],
  'Fraction in the upper spot': ['Fraksi di bintik atas', '上のスポットの割合'],
  'Atoms sent, and stopped by a block': ['Atom yang dikirim, dan yang dihentikan penghalang', '送った原子と、ブロックで止められた原子'],
  'Model probability of up on the screen': ['Probabilitas atas di layar menurut model', 'モデルによるスクリーン上の「上」の確率'],
  'Expected spread, σ = √(P(1 − P)/N)': ['Sebaran yang diharapkan, σ = √(P(1 − P)/N)', '予想されるばらつき σ = √(P(1 − P)/N)'],
  'Model fraction of atoms reaching the screen': ['Fraksi atom yang mencapai layar menurut model', 'モデルによるスクリーンに届く原子の割合'],
  'Atoms needed to tell this probability from ½': ['Atom yang dibutuhkan untuk membedakan probabilitas ini dari ½', 'この確率を ½ と見分けるのに必要な原子数'],
  'Atoms on the screen with every apparatus': ['Atom di layar dengan semua susunan alat', 'すべての装置でスクリーンに届いた原子'],
  Magnets: ['Magnet', '磁石'],
  'Middle magnet’s angle from z': ['Sudut magnet tengah dari z', '真ん中の磁石の z からの角度'],
  'Second magnet’s angle from z': ['Sudut magnet kedua dari z', '2 番目の磁石の z からの角度'],
  'With one magnet there is no turned magnet: the angle applies to two or three magnets.': [
    'Dengan satu magnet tidak ada magnet yang diputar: sudut ini berlaku untuk dua atau tiga magnet.',
    '磁石が 1 個のときは回す磁石がありません。角度は磁石 2 個または 3 個のときに使います。',
  ],
  'Send 1 atom': ['Kirim 1 atom', '原子を 1 個送る'],
  'Send 10 atoms': ['Kirim 10 atom', '原子を 10 個送る'],
  'Send 100 atoms': ['Kirim 100 atom', '原子を 100 個送る'],
  'Start again with a new random seed': ['Mulai lagi dengan benih acak baru', '新しい乱数シードでやり直す'],
  'Random seed': ['Benih acak', '乱数シード'],
  'The same seed and the same presses give the same atoms. A shared link carries the seed, so a class can replay one sample together.': [
    'Benih yang sama dan tekanan tombol yang sama memberikan atom yang sama. Tautan yang dibagikan membawa benihnya, sehingga satu kelas dapat memutar ulang satu sampel bersama-sama.',
    '同じシードで同じようにボタンを押せば、同じ原子が得られます。共有リンクにはシードが含まれるので、クラス全員で同じ標本を再現できます。',
  ],
  'Two outcomes, and their probabilities': ['Dua hasil, dan probabilitasnya', '2 つの結果とその確率'],
  'Along any axis, the spin is found up or down, never anything in between. For an atom found up along z and then sent into a magnet turned by θ, the probability of up is:': [
    'Sepanjang sumbu mana pun, spin ditemukan atas atau bawah, tidak pernah di antaranya. Untuk atom yang ditemukan atas sepanjang z lalu dikirim ke magnet yang diputar sebesar θ, probabilitas atas adalah:',
    'どの軸に沿っても、スピンは上か下のどちらかで見つかり、その中間になることはありません。z に沿って上と測定された原子を角度 θ だけ回した磁石に送ると、上になる確率は次のとおりです。',
  ],
  'The fraction in the upper spot approaches this probability as more atoms arrive; its typical gap from it shrinks as 1/√N.': [
    'Fraksi di bintik atas mendekati probabilitas ini seiring makin banyak atom tiba; selisih khasnya terhadap probabilitas itu menyusut sebanding 1/√N.',
    '上のスポットの割合は、届く原子が増えるにつれてこの確率に近づきます。確率との典型的なずれは 1/√N のように小さくなります。',
  ],
  'States along an axis': ['Keadaan sepanjang suatu sumbu', 'ある軸に沿った状態'],
  'Up and down along z form a basis. Up along an axis at θ from z is a superposition of them, and the Born rule turns its amplitudes into probabilities:': [
    'Atas dan bawah sepanjang z membentuk sebuah basis. Atas sepanjang sumbu yang membentuk sudut θ dari z adalah superposisi keduanya, dan aturan Born mengubah amplitudonya menjadi probabilitas:',
    'z に沿った上と下は基底をなします。z から θ だけ傾いた軸に沿った上は、その重ね合わせです。ボルンの規則が振幅を確率に変えます。',
  ],
  'After the measurement, an atom in the upper beam is in the state up along that magnet’s axis. That is why three magnets along z, x and z give ½: up along x has equal amplitudes for up and down along z.': [
    'Setelah pengukuran, atom di berkas atas berada dalam keadaan atas sepanjang sumbu magnet itu. Itulah sebabnya tiga magnet sepanjang z, x, dan z memberikan ½: atas sepanjang x memiliki amplitudo yang sama untuk atas dan bawah sepanjang z.',
    '測定の後、上側のビームにある原子は、その磁石の軸に沿って上の状態にあります。z、x、z の 3 個の磁石で ½ になるのはこのためです。x に沿った上は、z に沿った上と下の振幅が等しいのです。',
  ],
  'The spin operator and the half angle': ['Operator spin dan setengah sudut', 'スピン演算子と半角'],
  'The spin component along the axis is an operator whose eigenvalues, ±ħ/2, are the only possible results. Its average over many atoms is the classical component:': [
    'Komponen spin sepanjang sumbu adalah operator yang nilai eigennya, ±ħ/2, merupakan satu-satunya hasil yang mungkin. Rata-ratanya atas banyak atom adalah komponen klasiknya:',
    '軸に沿ったスピン成分は演算子で、その固有値 ±ħ/2 だけが測定結果になりえます。多数の原子についての平均が古典的な成分になります。',
  ],
  'Turning the apparatus by θ turns the state by exp(−iθσ_y/2). A full turn multiplies the state by −1, a global phase that changes no probability:': [
    'Memutar alat sebesar θ memutar keadaan dengan exp(−iθσ_y/2). Satu putaran penuh mengalikan keadaan dengan −1, sebuah fase global yang tidak mengubah probabilitas apa pun:',
    '装置を θ だけ回すと、状態は exp(−iθσ_y/2) で回ります。1 回転すると状態は −1 倍になりますが、これはどの確率も変えない全体位相です。',
  ],
  'Each statistical card waits for the fewest atoms N from which the observed fraction k/N lands nearer the true probability p than every other option q in at least 95 % of samples, whichever option is true, at N and at every larger number, and never for fewer than 20. The binomial distribution gives that chance exactly:': [
    'Setiap kartu statistik menunggu jumlah atom N terkecil yang membuat fraksi teramati k/N lebih dekat ke probabilitas sebenarnya p daripada ke setiap pilihan lain q pada sedikitnya 95 % sampel, pilihan mana pun yang benar, pada N dan pada setiap jumlah yang lebih besar, dan tidak pernah kurang dari 20. Sebaran binomial memberikan probabilitas itu secara eksak:',
    '統計的な予想カードはそれぞれ、どの選択肢が正しい場合でも、観測された割合 k/N が少なくとも 95 % の標本で、ほかのどの選択肢 q よりも真の確率 p に近くなる最小の原子数 N まで待ちます。N より多い原子数でも同じで、20 個未満では決めません。二項分布がその確率を正確に与えます：',
  ],
  'Each atom is treated as a spin ½ whose only effect on its path is the push of each magnet: up or down along that magnet’s axis, by the same amount. The magnets are perfect, the blocks stop every atom in the lower beam, and nothing is lost on the way. The oven’s atoms are unpolarised. The spots’ size stands for the beam’s width and is not computed. Outcomes are drawn by a seeded pseudo-random generator from the Born-rule probabilities; they are simulated, not measured.': [
    'Setiap atom diperlakukan sebagai spin ½ yang satu-satunya pengaruh pada lintasannya adalah dorongan setiap magnet: ke atas atau ke bawah sepanjang sumbu magnet itu, dengan besar yang sama. Magnetnya sempurna, penghalang menghentikan setiap atom di berkas bawah, dan tidak ada yang hilang di perjalanan. Atom dari tungku tidak terpolarisasi. Ukuran bintik mewakili lebar berkas dan tidak dihitung. Hasil diambil oleh pembangkit bilangan acak semu berbenih dari probabilitas aturan Born; hasil itu disimulasikan, bukan diukur.',
    '各原子はスピン ½ として扱い、その経路に影響するのは各磁石の押しだけとします。押しはその磁石の軸に沿って上か下に、同じ大きさです。磁石は完全で、ブロックは下側のビームの原子をすべて止め、途中で失われる原子はありません。炉から出る原子は偏極していません。スポットの大きさはビームの幅を表すもので、計算したものではありません。結果はシード付きの疑似乱数生成器がボルンの規則の確率から引いたもので、測定ではなくシミュレーションです。',
  ],
  'Next, measure pairs of particles at angles you choose, and test whether answers fixed in advance can explain how their results agree.': [
    'Berikutnya, ukur pasangan partikel pada sudut yang Anda pilih, dan uji apakah jawaban yang ditetapkan sebelumnya dapat menjelaskan bagaimana hasil-hasilnya sepakat.',
    '次は、自分で選んだ角度で粒子の対を測り、前もって決められた答えで結果の一致を説明できるかどうかを確かめましょう。',
  ],
  'All modules': ['Semua modul', 'すべてのモジュール'],
  'Beyond this module: the spin as a qubit': ['Di luar modul ini: spin sebagai qubit', 'このモジュールの先へ：量子ビットとしてのスピン'],
  'A spin ½ gives one of two results along any axis, so it is a two-level system, as a qubit is. The probability of up along an axis at angle θ to the spin is cos²(θ/2), just as a qubit’s probability of 0 is cos²(θ/2) when its Bloch vector is θ from the north pole. Quantum computing is not part of Quantica’s subject, but its sister app reads the Bloch sphere with a single qubit:': [
    'Spin ½ memberi salah satu dari dua hasil sepanjang sumbu mana pun, sehingga ia adalah sistem dua tingkat, seperti qubit. Probabilitas atas sepanjang sumbu bersudut θ terhadap spin adalah cos²(θ/2), sama seperti probabilitas qubit memberi 0 adalah cos²(θ/2) ketika vektor Bloch-nya berjarak θ dari kutub utara. Komputasi kuantum bukan bagian dari pokok bahasan Quantica, tetapi aplikasi saudaranya membaca bola Bloch dengan satu qubit:',
    'スピン ½ はどの軸に沿っても 2 つの結果のどちらかを示すので、量子ビットと同じ 2 準位系です。スピンに対して角度 θ の軸に沿って上になる確率は cos²(θ/2) で、これはブロッホベクトルが北極から θ のときに量子ビットが 0 になる確率 cos²(θ/2) と同じです。量子コンピューティングは Quantica の主題ではありませんが、姉妹アプリでは 1 つの量子ビットでブロッホ球を読み取れます：',
  ],
  '{name} · Reading the Bloch sphere': ['{name} · Membaca bola Bloch', '{name} · ブロッホ球の読み方'],
  // Hints
  'Choose one magnet to test this prediction.': ['Pilih satu magnet untuk menguji prediksi ini.', 'この予想を確かめるには、磁石 1 個を選びましょう。'],
  'Choose two magnets and turn the second to 0° to test this prediction.': ['Pilih dua magnet dan putar magnet kedua ke 0° untuk menguji prediksi ini.', 'この予想を確かめるには、磁石 2 個を選び、2 番目を 0° にしましょう。'],
  'Choose two magnets and turn the second to 90° to test this prediction.': ['Pilih dua magnet dan putar magnet kedua ke 90° untuk menguji prediksi ini.', 'この予想を確かめるには、磁石 2 個を選び、2 番目を 90° にしましょう。'],
  'Choose three magnets and turn the middle one to 90° to test this prediction.': ['Pilih tiga magnet dan putar magnet tengah ke 90° untuk menguji prediksi ini.', 'この予想を確かめるには、磁石 3 個を選び、真ん中を 90° にしましょう。'],
  'Choose two magnets and turn the second to 60° to test this prediction.': ['Pilih dua magnet dan putar magnet kedua ke 60° untuk menguji prediksi ini.', 'この予想を確かめるには、磁石 2 個を選び、2 番目を 60° にしましょう。'],
  'Choose two magnets and turn the second to 180° to test this prediction.': ['Pilih dua magnet dan putar magnet kedua ke 180° untuk menguji prediksi ini.', 'この予想を確かめるには、磁石 2 個を選び、2 番目を 180° にしましょう。'],
  // Meaning
  'In this simulation, every atom lands in one of two spots, never in between; atoms found up along one axis are found up again along the same axis, and split about half and half along a perpendicular one.': [
    'Dalam simulasi ini, setiap atom mendarat di salah satu dari dua bintik, tidak pernah di antaranya; atom yang ditemukan atas sepanjang satu sumbu ditemukan atas lagi sepanjang sumbu yang sama, dan terbagi kira-kira separuh-separuh sepanjang sumbu yang tegak lurus.',
    'このシミュレーションでは、どの原子も 2 つのスポットのどちらかに到達し、その間には決して到達しません。ある軸に沿って上と測定された原子は、同じ軸でもう一度測るとやはり上になり、垂直な軸ではおよそ半々に分かれます。',
  ],
  'In the real experiment of 1922, Otto Stern and Walther Gerlach sent a beam of silver atoms through a strongly non-uniform magnetic field and found it split into two separate traces on a glass plate, rather than spread into one continuous band.': [
    'Dalam eksperimen nyata tahun 1922, Otto Stern dan Walther Gerlach mengirim berkas atom perak melalui medan magnet yang sangat tidak seragam dan mendapati berkas itu terbelah menjadi dua jejak terpisah pada pelat kaca, bukan menyebar menjadi satu pita yang bersambung.',
    '1922 年の実際の実験で、オットー・シュテルンとヴァルター・ゲルラッハは銀原子のビームを強く不均一な磁場に通し、ビームがガラス板の上で 1 本の連続した帯に広がるのではなく、2 本の別々の跡に分かれることを見いだしました。',
  ],
  'For an atom prepared up along one axis, quantum mechanics predicts up along an axis at angle θ with probability cos²(θ/2), and a measurement result of +ħ/2 or −ħ/2 along every axis.': [
    'Untuk atom yang disiapkan atas sepanjang satu sumbu, mekanika kuantum meramalkan atas sepanjang sumbu bersudut θ dengan probabilitas cos²(θ/2), dan hasil pengukuran +ħ/2 atau −ħ/2 sepanjang setiap sumbu.',
    'ある軸に沿って上に準備された原子について、量子力学は、角度 θ の軸に沿って上になる確率を cos²(θ/2) と予測し、どの軸に沿っても測定結果は +ħ/2 か −ħ/2 になると予測します。',
  ],
  'The probability of each outcome is the squared magnitude of the state’s component along that outcome’s state: the Born rule.': [
    'Probabilitas setiap hasil adalah kuadrat besar komponen keadaan sepanjang keadaan hasil itu: aturan Born.',
    '各結果の確率は、その結果の状態に沿った状態の成分の絶対値の 2 乗です（ボルンの規則）。',
  ],
  'After a measurement, the atom is described by the state of the outcome found: an atom leaving a magnet’s upper beam is up along that magnet’s axis.': [
    'Setelah pengukuran, atom dijelaskan oleh keadaan hasil yang ditemukan: atom yang keluar dari berkas atas sebuah magnet berada dalam keadaan atas sepanjang sumbu magnet itu.',
    '測定の後、原子は得られた結果の状態で記述されます。磁石の上側のビームから出てきた原子は、その磁石の軸に沿って上です。',
  ],
  'Whether an atom had a spin along x before the magnet along x measured it is a question of interpretation. Some interpretations say it had no such value; in others, such as pilot-wave theory, the outcome is fixed by details of the atom and the apparatus that the state does not describe. Interpretations of both kinds agree on every probability on this page. What the measurement did is open too: whether it changed something physical, or only our description of the atom. The postulate about the state after a measurement is a rule for calculating what comes next, and does not say.': [
    'Apakah sebuah atom sudah memiliki spin sepanjang x sebelum magnet sepanjang x mengukurnya adalah soal interpretasi. Sebagian interpretasi menyatakan atom itu tidak memiliki nilai semacam itu; dalam interpretasi lain, seperti teori gelombang pilot, hasilnya ditentukan oleh rincian atom dan alat yang tidak dijelaskan oleh keadaan. Interpretasi dari kedua jenis itu sepakat tentang setiap probabilitas di halaman ini. Apa yang dilakukan pengukuran itu juga terbuka: apakah pengukuran mengubah sesuatu yang fisik, atau hanya deskripsi kita tentang atom itu. Postulat tentang keadaan setelah pengukuran adalah aturan untuk menghitung apa yang terjadi selanjutnya, dan tidak menjawabnya.',
    'x 方向の磁石で測られる前に、原子が x に沿ったスピンを持っていたかどうかは解釈の問題です。そのような値はなかったとする解釈もあれば、パイロット波理論のように、状態には記述されない原子と装置の細部によって結果が決まるとする解釈もあります。どちらの種類の解釈も、このページのすべての確率について一致します。測定が何をしたのかも未解決です。物理的な何かを変えたのか、それとも原子についての私たちの記述を変えただけなのか。測定後の状態についての公理は、次に何が起こるかを計算するための規則であり、それには答えません。',
  ],
}

const localizer = createLocalizer(copy)
export const STERN_GERLACH_STRINGS = localizer.strings
export const localizeSternGerlachText = localizer.localize
