/** Common answers offered while typing. Lawyers can write anything else. To be checked by a practising lawyer. */
export const SUGGESTIONS = {
  bn: {
    caseType: [
      'দেওয়ানি মামলা', 'জি.আর. মামলা', 'সি.আর. মামলা', 'দায়রা মামলা', 'পারিবারিক মামলা', 'অর্থঋণ মামলা',
      'নারী ও শিশু মামলা', 'এন.আই. অ্যাক্ট মামলা', 'মিস কেস', 'দেওয়ানি আপিল', 'ফৌজদারি আপিল', 'দেওয়ানি রিভিশন',
      'ফৌজদারি রিভিশন', 'রিট পিটিশন', 'শ্রম মামলা', 'ভূমি জরিপ মামলা',
    ],
    courtName: [
      'জেলা ও দায়রা জজ আদালত', 'অতিরিক্ত জেলা ও দায়রা জজ আদালত', 'যুগ্ম জেলা ও দায়রা জজ আদালত',
      'সিনিয়র সহকারী জজ আদালত', 'সহকারী জজ আদালত', 'মহানগর দায়রা জজ আদালত', 'চিফ জুডিসিয়াল ম্যাজিস্ট্রেট আদালত',
      'চিফ মেট্রোপলিটন ম্যাজিস্ট্রেট আদালত', 'সিনিয়র জুডিসিয়াল ম্যাজিস্ট্রেট আদালত', 'পারিবারিক আদালত', 'অর্থঋণ আদালত',
      'নারী ও শিশু নির্যাতন দমন ট্রাইব্যুনাল', 'ল্যান্ড সার্ভে ট্রাইব্যুনাল', 'সাইবার ট্রাইব্যুনাল', 'শ্রম আদালত',
    ],
    purpose: [
      'হাজিরা', 'সমন ফেরত', 'জবাব দাখিল', 'ইস্যু গঠন', 'চার্জ শুনানি', 'জামিন শুনানি', 'সাক্ষ্য গ্রহণ', 'জেরা',
      'যুক্তিতর্ক', 'আদেশ', 'রায়', 'আপস', 'তদন্ত প্রতিবেদন', 'নিষেধাজ্ঞা শুনানি',
    ],
    task: [
      'নকল তোলা', 'ওকালতনামা দাখিল', 'সময়ের আবেদন লেখা', 'জবাব লেখা', 'আরজি লেখা', 'কোর্ট ফি কেনা', 'দলিল সংগ্রহ',
      'সাক্ষীকে খবর দেওয়া', 'মক্কেলকে তারিখ জানানো', 'নথি দেখা',
    ],
    fee: ['চুক্তি ফি', 'হাজিরা ফি', 'পরামর্শ ফি', 'কোর্ট ফি ও স্ট্যাম্প', 'নকল তোলার খরচ', 'যাতায়াত খরচ'],
    appointment: ['মক্কেলের সাথে পরামর্শ', 'দলিল দেখা', 'সাক্ষীর প্রস্তুতি', 'আপস আলোচনা', 'চেম্বারের সভা'],
    /** To start a template from. Between the braces: see BLANKS in `sms.ts`. */
    sms: [
      { title: 'কাগজপত্র আনা', text: 'প্রিয় {নাম}, মামলা {মামলা}-এর কাজের জন্য দরকারি কাগজ নিয়ে চেম্বারে আসুন।' },
      { title: 'পরের তারিখ', text: 'প্রিয় {নাম}, মামলা {মামলা}-এর পরের তারিখ {তারিখ}। সময়মতো আদালতে থাকবেন।' },
      { title: 'চেম্বারে দেখা করা', text: 'প্রিয় {নাম}, মামলার বিষয়ে কথা বলতে চেম্বারে আসুন। আসার আগে ফোন করুন।' },
      { title: 'ফি মনে করানো', text: 'প্রিয় {নাম}, আপনার বাকি ফি দ্রুত পরিশোধের অনুরোধ করছি।' },
    ],
  },
  en: {
    caseType: [
      'Title suit', 'Money suit', 'G.R. case', 'C.R. case', 'Sessions case', 'Family suit', 'Artha Rin suit',
      'Women and children case', 'N.I. Act case', 'Misc. case', 'Civil appeal', 'Criminal appeal', 'Civil revision',
      'Criminal revision', 'Writ petition', 'Labour case', 'Land survey case',
    ],
    courtName: [
      'District and Sessions Judge Court', 'Additional District and Sessions Judge Court',
      'Joint District and Sessions Judge Court', 'Senior Assistant Judge Court', 'Assistant Judge Court',
      'Metropolitan Sessions Judge Court', 'Chief Judicial Magistrate Court', 'Chief Metropolitan Magistrate Court',
      'Senior Judicial Magistrate Court', 'Family Court', 'Artha Rin Adalat',
      'Women and Children Repression Prevention Tribunal', 'Land Survey Tribunal', 'Cyber Tribunal', 'Labour Court',
    ],
    purpose: [
      'Appearance', 'Service return', 'Written statement', 'Framing of issues', 'Charge hearing', 'Bail hearing',
      'Witness examination', 'Cross-examination', 'Argument', 'Order', 'Judgment', 'Compromise',
      'Investigation report', 'Injunction hearing',
    ],
    task: [
      'Collect certified copy', 'File vakalatnama', 'Write time petition', 'Write written statement', 'Write plaint',
      'Buy court fees', 'Collect documents', 'Inform the witness', 'Tell the client the date', 'Inspect the record',
    ],
    fee: ['Contract fee', 'Appearance fee', 'Consultation fee', 'Court fees and stamps', 'Certified copy costs', 'Travel costs'],
    appointment: ['Client consultation', 'Document review', 'Witness preparation', 'Settlement talks', 'Chamber meeting'],
    sms: [
      { title: 'Bring papers', text: 'Dear {name}, please bring the papers for case {case} to the chamber.' },
      { title: 'Next date', text: 'Dear {name}, the next date of case {case} is {date}. Please be in court on time.' },
      { title: 'Visit the chamber', text: 'Dear {name}, please visit the chamber to talk about your case. Call before you come.' },
      { title: 'Fee reminder', text: 'Dear {name}, please pay your remaining fee soon.' },
    ],
  },
} as const;
