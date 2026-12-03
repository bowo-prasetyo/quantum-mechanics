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
export type PredictionExperimentId = 'template'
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
        explanation: 'Setiap kejadian saling bebas: model memberi peluang atas untuk setiap kejadian, tetapi hasil sebelumnya tidak mengubah hasil berikutnya. Jadi urutannya tidak berpola, dan tiga atau empat hasil sama berturut-turut sering terjadi. Tidak ada yang menjaga jumlahnya tetap seimbang dalam jangka pendek; keduanya baru seimbang sebagai pecahan, setelah banyak kejadian.',
      },
      frequency: {
        question: 'Dengan P(atas) diatur ke 0,70, berapa bagian dari banyak kejadian yang hasilnya atas?',
        task: 'Atur P(atas) ke 0,70 dan terus jalankan kejadian sampai bukti dapat memutuskan.',
        options: {
          near: 'Mendekati 0,70, tetapi tidak tepat, dan makin dekat makin banyak kejadian yang dijalankan',
          half: 'Sekitar 0,50: setiap kejadian hanya atas atau bawah, jadi separuh-separuh',
          always: 'Selalu atas, karena atas adalah hasil yang lebih mungkin',
        },
        explanation: 'P(atas) adalah peluang atas pada setiap kejadian, sehingga bagian hasil atas menetap di sekitar 0,70. Bagian itu hampir tidak pernah tepat 0,70: sampel baru memberi bagian yang sedikit berbeda, dan selisih khasnya mengecil seperti 1/√N ketika jumlah kejadian N bertambah. Hasil yang lebih mungkin tidak pasti terjadi, jadi hasil bawah tetap muncul sekitar 30 % dari waktu.',
      },
      amplitude: {
        question: 'Dengan P(atas) diatur ke 0,20, keadaannya √0,2 |atas⟩ + √0,8 |bawah⟩. Berapa bagian dari banyak kejadian yang hasilnya atas?',
        task: 'Atur P(atas) ke 0,20 dan terus jalankan kejadian sampai bukti dapat memutuskan.',
        options: {
          square: 'Sekitar 0,20: kuadrat dari amplitudo √0,2',
          amplitude: 'Sekitar 0,45: amplitudo √0,2 itu sendiri',
          other: 'Sekitar 0,80: amplitudo yang lebih besar milik bawah, jadi bawah yang menang',
        },
        explanation: 'Aturan Born memberi peluang sebagai kuadrat besar amplitudo: |√0,2|² = 0,2. Amplitudo itu sendiri, sekitar 0,447, bukan peluang; yang berjumlah 1 adalah kuadrat kedua amplitudo, bukan amplitudonya.',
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
