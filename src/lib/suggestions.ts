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
  },
} as const;
