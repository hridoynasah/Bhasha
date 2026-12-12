import type { Person } from '../types'

// The recurring characters of this course (all original).
export const cast: Record<string, Person> = {
  rahim: { id: 'rahim', ja: 'ラヒム', en: 'Rahim', bn: 'রহিম', role: { en: 'Student from Bangladesh, Midori University', bn: 'বাংলাদেশের শিক্ষার্থী, মিদোরি বিশ্ববিদ্যালয়' } },
  lisa: { id: 'lisa', ja: 'リサ', en: 'Lisa', bn: 'লিসা', role: { en: 'Engineer from the U.K., Sora Electric', bn: 'যুক্তরাজ্যের প্রকৌশলী, সোরা ইলেকট্রিক' } },
  tanaka: { id: 'tanaka', ja: '{田中|たなか}', en: 'Tanaka', bn: 'তানাকা', role: { en: 'Teacher, Midori University', bn: 'শিক্ষক, মিদোরি বিশ্ববিদ্যালয়' } },
  anita: { id: 'anita', ja: 'アニタ', en: 'Anita', bn: 'আনিতা', role: { en: 'Doctor from India, Minato Hospital', bn: 'ভারতের ডাক্তার, মিনাতো হাসপাতাল' } },
  nakamura: { id: 'nakamura', ja: '{中村|なかむら}', en: 'Nakamura', bn: 'নাকামুরা', role: { en: 'Bank employee', bn: 'ব্যাংক কর্মকর্তা' } },
  clerk: { id: 'clerk', ja: '{店員|てんいん}', en: 'Shop assistant', bn: 'দোকানের কর্মী', role: { en: 'Shop assistant', bn: 'দোকানের কর্মী' } },
  staff: { id: 'staff', ja: '{駅員|えきいん}', en: 'Station staff', bn: 'স্টেশন কর্মী', role: { en: 'Station staff', bn: 'স্টেশন কর্মী' } },
}

export const castOf = (...ids: string[]) => ids.map((id) => cast[id])
