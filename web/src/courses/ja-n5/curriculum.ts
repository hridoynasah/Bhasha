import type { LessonOutline } from '../types'

// Lesson scope and grammar order checked against the contents pages of
// "Minna no Nihongo I — Translation & Grammatical Notes" (English, 1998).
// Only the grammar labels are listed here; all teaching content is original.
export const curriculum: LessonOutline[] = [
  { number: 1, titleJa: '自己紹介', title: { en: 'Introductions', bn: 'পরিচয় দেওয়া' }, grammar: ['N₁は N₂です', 'N₁は N₂じゃ ありません', 'Sか', 'Nも', 'N₁の N₂', '〜さん'], available: true },
  { number: 2, titleJa: 'これ・それ・あれ', title: { en: 'This, that and things around you', bn: 'এটা, সেটা, ওটা' }, grammar: ['これ／それ／あれ', 'この N／その N／あの N', 'そうです／そうじゃ ありません', 'S₁か、S₂か', 'N₁の N₂ (content, owner)', 'そうですか'], available: false },
  { number: 3, titleJa: 'ここ・そこ・あそこ', title: { en: 'Places and where things are', bn: 'জায়গা ও অবস্থান' }, grammar: ['ここ／そこ／あそこ／こちら…', 'N₁は N₂(place)です', 'どこ／どちら', 'N₁の N₂ (origin, maker)', 'こ／そ／あ／ど system', 'お国'], available: false },
  { number: 4, titleJa: '時間と毎日', title: { en: 'Time and daily routine', bn: 'সময় ও দৈনন্দিন কাজ' }, grammar: ['今 −時−分です', 'Vます', 'Vます／ません／ました／ませんでした', 'N(time)に V', 'N₁から N₂まで', 'N₁と N₂', 'Sね'], available: false },
  { number: 5, titleJa: '行きます・来ます', title: { en: 'Going places and transport', bn: 'যাওয়া-আসা ও যানবাহন' }, grammar: ['N(place)へ 行きます／来ます／帰ります', 'どこ[へ]も 行きません', 'N(vehicle)で 行きます', 'N(person)と V', 'いつ', 'Sよ'], available: false },
  { number: 6, titleJa: '〜ませんか', title: { en: 'Actions and invitations', bn: 'কাজ ও আমন্ত্রণ' }, grammar: ['Nを V', 'Nを します', '何を しますか', 'なん と なに', 'N(place)で V', 'Vませんか', 'Vましょう', 'お〜'], available: false },
  { number: 7, titleJa: 'あげます・もらいます', title: { en: 'Tools, languages, giving and receiving', bn: 'উপকরণ, ভাষা, দেওয়া-নেওয়া' }, grammar: ['N(tool)で V', '「…」は 〜語で 何ですか', 'N(person)に あげます', 'N(person)に もらいます', 'もう Vました'], available: false },
  { number: 8, titleJa: '形容詞', title: { en: 'Describing with adjectives', bn: 'বিশেষণ দিয়ে বর্ণনা' }, grammar: ['い-adj／な-adj', 'Nは な-adj[な]です／い-adjです', 'な-adj な N／い-adj N', 'とても／あまり', 'Nは どうですか', 'N₁は どんな N₂ですか', 'S₁が、S₂', 'どれ'], available: false },
  { number: 9, titleJa: '好き・上手', title: { en: 'Likes, skills and reasons', bn: 'পছন্দ, দক্ষতা ও কারণ' }, grammar: ['Nが あります／わかります', 'Nが 好きです／嫌いです／上手です／下手です', 'どんな N', 'よく／だいたい／たくさん／少し／あまり／全然', 'S₁から、S₂', 'どうして'], available: false },
  { number: 10, titleJa: 'あります・います', title: { en: 'Existence and location', bn: 'অস্তিত্ব ও অবস্থান' }, grammar: ['Nが あります／います', 'N₁(place)に N₂が あります', 'N₁は N₂(place)に あります', 'N₁の N₂(position)', 'N₁や N₂', 'Word(s)ですか', 'Nは ありませんか'], available: false },
  { number: 11, titleJa: '数え方', title: { en: 'Counting and quantities', bn: 'গণনা ও পরিমাণ' }, grammar: ['Saying numbers & counters', 'Quantifier(period)に −回 V', 'Quantifierだけ／Nだけ'], available: false },
  { number: 12, titleJa: '過去と比較', title: { en: 'Past adjectives and comparison', bn: 'অতীত ও তুলনা' }, grammar: ['Past tense: N & な-adj', 'Past tense: い-adj', 'N₁は N₂より adjです', 'N₁と N₂と どちらが…', 'N₁[の中]で 何が いちばん…'], available: false },
  { number: 13, titleJa: 'ほしい・〜たい', title: { en: 'Wants and purposes', bn: 'ইচ্ছা ও উদ্দেশ্য' }, grammar: ['Nが 欲しいです', 'Vます-formたいです', 'N(place)へ Vます-form／N に 行きます', 'Nに V／Nを V', 'どこか／何か', 'ご注文'], available: false },
  { number: 14, titleJa: 'て形', title: { en: 'Te-form: requests and actions in progress', bn: 'て-রূপ: অনুরোধ ও চলমান কাজ' }, grammar: ['Verb groups', 'Vて-form', 'Vて ください', 'Vて います (in progress)', 'Vましょうか', 'S₁が、S₂', 'Nが V'], available: false },
  { number: 15, titleJa: '許可と禁止', title: { en: 'Permission and prohibition', bn: 'অনুমতি ও নিষেধ' }, grammar: ['Vても いいです', 'Vては いけません', 'Vて います (state, habit)', '知りません'], available: false },
  { number: 16, titleJa: '動作をつなぐ', title: { en: 'Linking actions and descriptions', bn: 'কাজ ও বর্ণনা জোড়া' }, grammar: ['Vて、[Vて]、〜', 'い-adj → 〜くて、〜', 'N／な-adj で、〜', 'V₁てから、V₂', 'N₁は N₂が adj', 'どうやって', 'どの N'], available: false },
  { number: 17, titleJa: 'ない形', title: { en: 'Nai-form: must and need not', bn: 'ない-রূপ: বাধ্যবাধকতা' }, grammar: ['Vない-form', 'Vないで ください', 'Vなければ なりません', 'Vなくても いいです', 'N(object)は', 'N(time)までに V'], available: false },
  { number: 18, titleJa: '辞書形', title: { en: 'Dictionary form: abilities and hobbies', bn: 'অভিধান-রূপ: সামর্থ্য ও শখ' }, grammar: ['Dictionary form', 'N／Vこと が できます', '趣味は Vこと です', 'V₁ まえに、V₂', 'なかなか', 'ぜひ'], available: false },
  { number: 19, titleJa: 'た形', title: { en: 'Ta-form: experiences and change', bn: 'た-রূপ: অভিজ্ঞতা ও পরিবর্তন' }, grammar: ['Vた-form', 'Vた ことが あります', 'Vたり、Vたり します', 'い-adj→〜く／な-adj→に／Nに なります', 'そうですね'], available: false },
  { number: 20, titleJa: '普通形', title: { en: 'Plain (casual) style', bn: 'সাধারণ (অনানুষ্ঠানিক) রীতি' }, grammar: ['Polite style and plain style', 'Choosing polite or plain', 'Conversation in plain style'], available: false },
  { number: 21, titleJa: '〜と思います', title: { en: 'Opinions and reported speech', bn: 'মতামত ও উক্তি' }, grammar: ['Plain formと 思います', '「S」／plain formと 言います', '〜でしょう？', 'N₁(place)で N₂が あります', 'N(occasion)で', 'Nでも V', 'Vないと…'], available: false },
  { number: 22, titleJa: '名詞修飾', title: { en: 'Describing nouns with clauses', bn: 'বাক্যাংশ দিয়ে বিশেষ্য বর্ণনা' }, grammar: ['Noun modification', 'Modification by sentences', 'Nが (in a clause)', 'V dictionary form 時間／約束／用事'], available: false },
  { number: 23, titleJa: '〜とき・〜と', title: { en: 'When… and natural consequence', bn: 'যখন… ও স্বাভাবিক ফল' }, grammar: ['V／い-adj／な-adj／N の とき、〜', 'V dictionary／たform とき、〜', 'V dictionary formと、〜', 'Nが adj／V', 'N(place)を V(movement)'], available: false },
  { number: 24, titleJa: 'くれます', title: { en: 'Giving and receiving favours', bn: 'উপকার দেওয়া-নেওয়া' }, grammar: ['くれます', 'Vて あげます／もらいます／くれます', 'N(person)が V', 'Interrogativeが V'], available: false },
  { number: 25, titleJa: '〜たら・〜ても', title: { en: 'Conditionals: たら and ても', bn: 'শর্ত: たら ও ても' }, grammar: ['Plain past formら、〜', 'Vたら、〜 (when)', 'Vて／〜くて／〜で も、〜', 'もし と いくら', 'Nが (subordinate clause)'], available: false },
]
