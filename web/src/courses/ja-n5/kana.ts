// Basic gojūon (46). Bangla hints are approximate pronunciation guides.
export interface Kana {
  h: string
  k: string
  romaji: string
  bn: string
  note?: { en: string; bn: string }
}

type Row = (Kana | null)[]

const K = (h: string, k: string, romaji: string, bn: string, note?: Kana['note']): Kana => ({ h, k, romaji, bn, note })

export const kanaRows: { label: string; cells: Row }[] = [
  { label: 'a', cells: [K('あ', 'ア', 'a', 'আ'), K('い', 'イ', 'i', 'ই'), K('う', 'ウ', 'u', 'উ', { en: 'Lips are relaxed, not rounded.', bn: 'ঠোঁট গোল না করে আলগাভাবে উচ্চারণ করুন।' }), K('え', 'エ', 'e', 'এ'), K('お', 'オ', 'o', 'ও')] },
  { label: 'k', cells: [K('か', 'カ', 'ka', 'কা'), K('き', 'キ', 'ki', 'কি'), K('く', 'ク', 'ku', 'কু'), K('け', 'ケ', 'ke', 'কে'), K('こ', 'コ', 'ko', 'কো')] },
  { label: 's', cells: [K('さ', 'サ', 'sa', 'সা'), K('し', 'シ', 'shi', 'শি'), K('す', 'ス', 'su', 'সু'), K('せ', 'セ', 'se', 'সে'), K('そ', 'ソ', 'so', 'সো')] },
  { label: 't', cells: [K('た', 'タ', 'ta', 'তা', { en: 'Close to Bangla ত, not ট.', bn: 'বাংলা ‘ট’ নয়, ‘ত’-এর কাছাকাছি।' }), K('ち', 'チ', 'chi', 'চি'), K('つ', 'ツ', 'tsu', 'ৎসু', { en: 'A “ts” sound, as at the end of “cats”.', bn: '‘ৎস’ ধ্বনি — ইংরেজি cats শব্দের শেষের মতো।' }), K('て', 'テ', 'te', 'তে'), K('と', 'ト', 'to', 'তো')] },
  { label: 'n', cells: [K('な', 'ナ', 'na', 'না'), K('に', 'ニ', 'ni', 'নি'), K('ぬ', 'ヌ', 'nu', 'নু'), K('ね', 'ネ', 'ne', 'নে'), K('の', 'ノ', 'no', 'নো')] },
  { label: 'h', cells: [K('は', 'ハ', 'ha', 'হা', { en: 'Read “wa” when it is the topic particle.', bn: 'বিষয়-কণা হিসেবে পড়া হয় ‘ওয়া’।' }), K('ひ', 'ヒ', 'hi', 'হি'), K('ふ', 'フ', 'fu', 'ফু', { en: 'A soft breath between “h” and “f”.', bn: '‘হ’ আর ‘ফ’-এর মাঝামাঝি নরম ধ্বনি।' }), K('へ', 'ヘ', 'he', 'হে'), K('ほ', 'ホ', 'ho', 'হো')] },
  { label: 'm', cells: [K('ま', 'マ', 'ma', 'মা'), K('み', 'ミ', 'mi', 'মি'), K('む', 'ム', 'mu', 'মু'), K('め', 'メ', 'me', 'মে'), K('も', 'モ', 'mo', 'মো')] },
  { label: 'y', cells: [K('や', 'ヤ', 'ya', 'ইয়া'), null, K('ゆ', 'ユ', 'yu', 'ইউ'), null, K('よ', 'ヨ', 'yo', 'ইয়ো')] },
  { label: 'r', cells: [K('ら', 'ラ', 'ra', 'রা', { en: 'A light tap of the tongue — between r, l and d.', bn: 'জিভের হালকা টোকা — র, ল আর ড-এর মাঝামাঝি।' }), K('り', 'リ', 'ri', 'রি'), K('る', 'ル', 'ru', 'রু'), K('れ', 'レ', 're', 'রে'), K('ろ', 'ロ', 'ro', 'রো')] },
  { label: 'w', cells: [K('わ', 'ワ', 'wa', 'ওয়া'), null, null, null, K('を', 'ヲ', 'o', 'ও', { en: 'Used only as the object particle; sounds like お.', bn: 'শুধু কর্ম-কণা হিসেবে ব্যবহৃত; উচ্চারণ お-এর মতো।' })] },
  { label: 'n', cells: [K('ん', 'ン', 'n', 'ন্ / ং'), null, null, null, null] },
]

export const allKana: Kana[] = kanaRows.flatMap((r) => r.cells.filter((c): c is Kana => c !== null))
