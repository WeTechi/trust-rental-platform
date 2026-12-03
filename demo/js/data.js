/* Sample data for the demo. Every person, address and review here is invented. */
window.SEED = {
  areas: ['Dhanmondi', 'Mohammadpur', 'Uttara', 'Mirpur', 'Banani', 'Gulshan', 'Badda'],
  areaBn: { Dhanmondi: 'ধানমন্ডি', Mohammadpur: 'মোহাম্মদপুর', Uttara: 'উত্তরা', Mirpur: 'মিরপুর', Banani: 'বনানী', Gulshan: 'গুলশান', Badda: 'বাড্ডা' },
  facilityBn: { lift: 'লিফট', parking: 'পার্কিং', generator: 'জেনারেটর', security: '২৪ ঘণ্টা সিকিউরিটি', gas: 'লাইনের গ্যাস', cctv: 'CCTV', rooftop: 'ছাদ ব্যবহার' },

  landlords: [
    { id: 'L1', name: 'রহিমা খাতুন', since: 2027, verified: true, properties: 2, flats: 6, tenantsServed: 14,
      rating: { behaviour: 4.8, maintenance: 4.6, caretaker: 4.5, security: 4.7, deposit: 4.9, overall: 4.7 }, reviews: 11,
      responseHours: 2, refundOnTime: 100, complaintsResolved: '২/২' },
    { id: 'L2', name: 'মোঃ কামরুল হাসান', since: 2027, verified: true, properties: 1, flats: 8, tenantsServed: 21,
      rating: { behaviour: 4.2, maintenance: 3.9, caretaker: 4.4, security: 4.6, deposit: 4.0, overall: 4.2 }, reviews: 17,
      responseHours: 6, refundOnTime: 88, complaintsResolved: '৪/৫' },
    { id: 'L3', name: 'নাসরিন আক্তার', since: 2027, verified: true, properties: 3, flats: 12, tenantsServed: 30,
      rating: { behaviour: 4.9, maintenance: 4.8, caretaker: 4.7, security: 4.8, deposit: 5.0, overall: 4.8 }, reviews: 24,
      responseHours: 1, refundOnTime: 100, complaintsResolved: '১/১' },
    { id: 'L4', name: 'আবদুল মালেক', since: 2027, verified: false, properties: 1, flats: 4, tenantsServed: 3,
      rating: { behaviour: 3.6, maintenance: 3.2, caretaker: 3.5, security: 3.9, deposit: 3.4, overall: 3.5 }, reviews: 3,
      responseHours: 20, refundOnTime: 67, complaintsResolved: '১/৩' },
    { id: 'L5', name: 'ফারহানা ইসলাম', since: 2027, verified: true, properties: 2, flats: 9, tenantsServed: 18,
      rating: { behaviour: 4.5, maintenance: 4.4, caretaker: 4.1, security: 4.9, deposit: 4.6, overall: 4.5 }, reviews: 13,
      responseHours: 3, refundOnTime: 94, complaintsResolved: '৩/৩' },
  ],

  listings: [
    { id: 'p1', landlord: 'L1', area: 'Dhanmondi', road: 'রোড ৪', block: '', building: 'নীড় ভবন', flat: 'B-3', floor: 3, rent: 32000, advance: 64000, service: 3000, beds: 3, baths: 2, size: 1350, type: 'Family', furnished: false, facilities: ['lift', 'parking', 'generator', 'security', 'gas'], from: '2027-06-01', status: 'Available', hue: 172 },
    { id: 'p2', landlord: 'L1', area: 'Dhanmondi', road: 'রোড ৪', block: '', building: 'নীড় ভবন', flat: 'A-5', floor: 5, rent: 30000, advance: 60000, service: 3000, beds: 3, baths: 2, size: 1250, type: 'Family', furnished: false, facilities: ['lift', 'parking', 'generator', 'security', 'gas'], from: '2027-07-01', status: 'Vacating Soon', hue: 172 },
    { id: 'p3', landlord: 'L3', area: 'Uttara', road: 'রোড ১২', block: 'সেক্টর ৭', building: 'সবুজ ছায়া', flat: '4C', floor: 4, rent: 26000, advance: 52000, service: 2500, beds: 3, baths: 3, size: 1400, type: 'Family', furnished: false, facilities: ['lift', 'generator', 'security', 'cctv'], from: '2027-06-01', status: 'Available', hue: 205 },
    { id: 'p4', landlord: 'L2', area: 'Mirpur', road: 'রোড ৩', block: 'ব্লক সি, সেকশন ১০', building: 'কামরুল ম্যানশন', flat: '2B', floor: 2, rent: 15000, advance: 30000, service: 1000, beds: 2, baths: 2, size: 900, type: 'Both', furnished: false, facilities: ['security', 'gas'], from: '2027-05-15', status: 'Available', hue: 28 },
    { id: 'p5', landlord: 'L5', area: 'Banani', road: 'রোড ১১', block: 'ব্লক এফ', building: 'লেক ভিউ', flat: '7A', floor: 7, rent: 65000, advance: 130000, service: 8000, beds: 3, baths: 3, size: 1800, type: 'Family', furnished: true, facilities: ['lift', 'parking', 'generator', 'security', 'cctv', 'rooftop'], from: '2027-06-01', status: 'Available', hue: 230 },
    { id: 'p6', landlord: 'L4', area: 'Badda', road: 'বেপারী পাড়া', block: '', building: 'মালেক ভিলা', flat: '3A', floor: 3, rent: 12000, advance: 24000, service: 0, beds: 2, baths: 1, size: 750, type: 'Bachelor', furnished: false, facilities: ['gas'], from: '2027-05-10', status: 'Available', hue: 12 },
    { id: 'p7', landlord: 'L3', area: 'Mohammadpur', road: 'রোড ২', block: 'ব্লক বি', building: 'আলো ঘর', flat: '5B', floor: 5, rent: 22000, advance: 44000, service: 2000, beds: 3, baths: 2, size: 1150, type: 'Family', furnished: false, facilities: ['lift', 'generator', 'security', 'gas'], from: '2027-06-15', status: 'Available', hue: 150 },
    { id: 'p8', landlord: 'L5', area: 'Gulshan', road: 'রোড ৯০', block: 'গুলশান ২', building: 'ক্লাউড টাওয়ার', flat: '9C', floor: 9, rent: 85000, advance: 170000, service: 12000, beds: 4, baths: 4, size: 2400, type: 'Family', furnished: true, facilities: ['lift', 'parking', 'generator', 'security', 'cctv', 'rooftop'], from: '2027-07-01', status: 'Booked', hue: 245 },
    { id: 'p9', landlord: 'L2', area: 'Mirpur', road: 'রোড ৩', block: 'ব্লক সি, সেকশন ১০', building: 'কামরুল ম্যানশন', flat: '5A', floor: 5, rent: 16500, advance: 33000, service: 1000, beds: 2, baths: 2, size: 950, type: 'Family', furnished: false, facilities: ['security', 'gas'], from: '2027-06-01', status: 'Available', hue: 28 },
    { id: 'p10', landlord: 'L3', area: 'Uttara', road: 'রোড ৫', block: 'সেক্টর ১৩', building: 'সবুজ ছায়া ২', flat: '2A', floor: 2, rent: 18000, advance: 36000, service: 1500, beds: 2, baths: 2, size: 1000, type: 'Both', furnished: false, facilities: ['lift', 'generator', 'security'], from: '2027-05-20', status: 'Available', hue: 205 },
    { id: 'p11', landlord: 'L1', area: 'Mohammadpur', road: 'তাজমহল রোড', block: '', building: 'রহিমা কুঞ্জ', flat: '1A', floor: 1, rent: 14000, advance: 28000, service: 800, beds: 2, baths: 1, size: 800, type: 'Bachelor', furnished: false, facilities: ['gas', 'security'], from: '2027-05-15', status: 'Rented', hue: 95 },
    { id: 'p12', landlord: 'L5', area: 'Banani', road: 'রোড ২৭', block: 'ব্লক কে', building: 'অর্কিড', flat: '3B', floor: 3, rent: 48000, advance: 96000, service: 6000, beds: 3, baths: 3, size: 1600, type: 'Family', furnished: false, facilities: ['lift', 'parking', 'generator', 'security', 'cctv'], from: '2027-06-10', status: 'Maintenance', hue: 230 },
  ],

  // Review texts from previous tenants, keyed by landlord
  landlordReviews: {
    L1: [
      { by: 'ত. আ.', period: 'Jan 2025 – Mar 2027', stars: 5, text: 'ভাড়া নেওয়ার সময় যা বলেছিলেন তাই করেছেন। কল দিলে দুই ঘণ্টার মধ্যে মিস্ত্রি পাঠান। ছাড়ার পাঁচ দিনের মধ্যে পুরো অ্যাডভান্স ফেরত পেয়েছি।', reason: 'নিজের ফ্ল্যাট কিনেছি' },
      { by: 'স. র.', period: 'Aug 2024 – Dec 2026', stars: 4, text: 'বাড়িওয়ালা ভালো, তবে কেয়ারটেকার রাতে গেট খুলতে দেরি করেন। পানির সমস্যা একবারও হয়নি।', reason: 'অফিস উত্তরায় গেছে' },
    ],
    L2: [
      { by: 'ম. হ.', period: 'Feb 2025 – Feb 2027', stars: 4, text: 'এলাকা নিরাপদ, ভাড়াও ঠিক। তবে বাথরুমের লিক সারাতে তিন সপ্তাহ লেগেছে।', reason: 'বড় বাসা দরকার ছিল' },
      { by: 'র. ক.', period: 'Mar 2024 – Jan 2027', stars: 4, text: 'অ্যাডভান্সের ৳২,০০০ রং করার খরচ বলে কেটেছেন, আগে থেকে বলা ছিল না। বাকি সব ঠিক।', reason: 'চাকরি বদল' },
    ],
    L3: [
      { by: 'ন. ই.', period: 'Jun 2024 – Apr 2027', stars: 5, text: 'সব কথা লিখিত চুক্তিতে ছিল। মাসের রসিদ নিয়মিত দেন। ছাদে বাচ্চারা খেলতে পারত।', reason: 'বিদেশে চলে যাচ্ছি' },
    ],
    L4: [
      { by: 'আ. স.', period: 'Jan 2026 – Feb 2027', stars: 3, text: 'ভাড়া কম, কিন্তু গ্যাসের চাপ কম থাকে আর মেরামতে দেরি হয়। অ্যাডভান্সের একাংশ এখনো পাইনি।', reason: 'মেরামত হয়নি' },
    ],
    L5: [
      { by: 'জ. ক.', period: 'Sep 2024 – Mar 2027', stars: 5, text: 'নিরাপত্তা খুব ভালো, সিসিটিভি আর গার্ড আছে। ম্যানেজার ভদ্র এবং দ্রুত সাড়া দেন।', reason: 'অন্য শহরে বদলি' },
    ],
  },

  // The demo's tenant persona and other applicants
  tenants: [
    { id: 'T1', name: 'তানভীর আহমেদ', profession: 'সফটওয়্যার ইঞ্জিনিয়ার, বেসরকারি প্রতিষ্ঠান', occupants: 3, family: 'পরিবার (স্ত্রী ও এক সন্তান)',
      idVerified: true, profVerified: true, addressVerified: true, rating: 4.8, rentals: 2,
      history: [
        { area: 'মোহাম্মদপুর', period: 'Jan 2025 – Apr 2027', landlord: 'যাচাইকৃত বাড়িওয়ালা', stars: 5, note: 'নিয়মিত ভাড়া, বাসা ভালো অবস্থায় ফেরত দিয়েছেন।' },
        { area: 'মিরপুর ১০', period: 'Mar 2022 – Dec 2024', landlord: 'যাচাইকৃত বাড়িওয়ালা', stars: 5, note: 'যোগাযোগ সহজ, চুক্তির সব শর্ত মেনেছেন।' },
      ],
      reference: 'আগের বাড়িওয়ালা ফোনে নিশ্চিত করেছেন (verification team, ১২ মে ২০২৭)' },
    { id: 'T2', name: 'সুমাইয়া রহমান', profession: 'ব্যাংক কর্মকর্তা', occupants: 2, family: 'পরিবার (স্বামী)',
      idVerified: true, profVerified: true, addressVerified: false, rating: 4.6, rentals: 1,
      history: [{ area: 'উত্তরা ১১', period: 'Feb 2024 – Apr 2027', landlord: 'যাচাইকৃত বাড়িওয়ালা', stars: 5, note: 'সময়মতো ভাড়া, কোনো অভিযোগ নেই।' }],
      reference: 'আগের বাড়িওয়ালার reference বাকি' },
    { id: 'T3', name: 'রাকিব হোসেন', profession: 'বিশ্ববিদ্যালয় শিক্ষার্থী (MBA)', occupants: 2, family: 'ব্যাচেলর',
      idVerified: true, profVerified: false, addressVerified: false, rating: null, rentals: 0, history: [],
      reference: 'প্রথম ভাড়া, কোনো rental history নেই' },
  ],

  // Pre-existing applications so the landlord and admin screens are not empty
  applications: [
    { id: 'A101', listing: 'p1', tenant: 'T2', moveIn: '2027-06-01', occupants: 2, status: 'verifying', created: '2027-05-11' },
    { id: 'A102', listing: 'p2', tenant: 'T3', moveIn: '2027-07-01', occupants: 2, status: 'landlord', created: '2027-05-09' },
  ],

  // Admin review moderation queue
  flagged: [
    { id: 'R9', about: 'মোঃ কামরুল হাসান (বাড়িওয়ালা)', by: 'যাচাইকৃত ভাড়াটিয়া', text: 'এই লোক একটা চোর, কেউ এর বাসায় উঠবেন না!!!', flag: 'ব্যক্তিগত আক্রমণ, কোনো ঘটনার বর্ণনা নেই', reporter: 'বাড়িওয়ালা নিজে' },
    { id: 'R10', about: 'আবদুল মালেক (বাড়িওয়ালা)', by: 'যাচাইকৃত ভাড়াটিয়া', text: 'অ্যাডভান্সের ৳১২,০০০ এর মধ্যে ৳৫,০০০ ছয় সপ্তাহ পরেও ফেরত দেননি। রসিদের ছবি সংযুক্ত।', flag: 'বাড়িওয়ালা বলছেন মিথ্যা', reporter: 'বাড়িওয়ালা নিজে' },
  ],

  complaints: [
    { id: 'C31', against: 'আবদুল মালেক', by: 'ভাড়াটিয়া (মালেক ভিলা ২B)', topic: 'অ্যাডভান্স ফেরত দেরি', age: '৯ দিন', state: 'প্রমাণ চাওয়া হয়েছে' },
    { id: 'C32', against: 'ভাড়াটিয়া (কামরুল ম্যানশন ৪A)', by: 'মোঃ কামরুল হাসান', topic: 'দুই মাসের ভাড়া বাকি', age: '৩ দিন', state: 'উভয় পক্ষের সাথে কথা চলছে' },
  ],
};
