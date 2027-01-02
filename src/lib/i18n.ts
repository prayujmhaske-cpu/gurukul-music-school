import { DEMO } from './links';
// Simple translation layer: English, मराठी, हिंदी.
// The current language is kept here and set by the store before each render.
export type Lang = 'en' | 'mr' | 'hi';
export const LANGS: { key: Lang; label: string }[] = [
  { key: 'en', label: 'English' },
  { key: 'mr', label: 'मराठी' },
  { key: 'hi', label: 'हिंदी' },
];

let current: Lang = 'en';
export const setLang = (l: Lang | undefined) => {
  current = l ?? 'en';
};
export const getLang = () => current;

type Entry = { en: string; mr: string; hi: string };
const D: Record<string, Entry> = {
  // tabs
  'tab.home': { en: 'Home', mr: 'होम', hi: 'होम' },
  'tab.students': { en: 'Students', mr: 'विद्यार्थी', hi: 'विद्यार्थी' },
  'tab.timetable': { en: 'Timetable', mr: 'वेळापत्रक', hi: 'समय-सारणी' },
  'tab.events': { en: 'Events', mr: 'कार्यक्रम', hi: 'कार्यक्रम' },
  'tab.more': { en: 'More', mr: 'अधिक', hi: 'और' },
  'tab.classes': { en: 'Classes', mr: 'वर्ग', hi: 'कक्षाएँ' },
  'tab.fees': { en: 'Fees', mr: 'फी', hi: 'फ़ीस' },
  'tab.guru': { en: 'Guru', mr: 'गुरु', hi: 'गुरु' },

  // greetings & raag hour
  'greet.morning': { en: 'Good morning', mr: 'सुप्रभात', hi: 'सुप्रभात' },
  'greet.afternoon': { en: 'Good afternoon', mr: 'शुभ दुपार', hi: 'नमस्कार' },
  'greet.evening': { en: 'Good evening', mr: 'शुभ संध्याकाळ', hi: 'शुभ संध्या' },
  'raag.hour': { en: '{time}, the hour of Raag {raag}', mr: '{time}, राग {raag}ची वेळ', hi: '{time}, राग {raag} का समय' },
  'time.Dawn': { en: 'Dawn', mr: 'पहाट', hi: 'भोर' },
  'time.Morning': { en: 'Morning', mr: 'सकाळ', hi: 'सुबह' },
  'time.Late morning': { en: 'Late morning', mr: 'उशिरा सकाळ', hi: 'देर सुबह' },
  'time.Afternoon': { en: 'Afternoon', mr: 'दुपार', hi: 'दोपहर' },
  'time.Sunset': { en: 'Sunset', mr: 'सूर्यास्त', hi: 'सूर्यास्त' },
  'time.Evening': { en: 'Evening', mr: 'संध्याकाळ', hi: 'शाम' },
  'time.Night': { en: 'Night', mr: 'रात्र', hi: 'रात' },
  'time.Late night': { en: 'Late night', mr: 'मध्यरात्र', hi: 'आधी रात' },
  'raag.Bhairav': { en: 'Bhairav', mr: 'भैरव', hi: 'भैरव' },
  'raag.Bilawal': { en: 'Bilawal', mr: 'बिलावल', hi: 'बिलावल' },
  'raag.Sarang': { en: 'Sarang', mr: 'सारंग', hi: 'सारंग' },
  'raag.Multani': { en: 'Multani', mr: 'मुलतानी', hi: 'मुलतानी' },
  'raag.Puriya Dhanashri': { en: 'Puriya Dhanashri', mr: 'पूरिया धनाश्री', hi: 'पूरिया धनाश्री' },
  'raag.Yaman': { en: 'Yaman', mr: 'यमन', hi: 'यमन' },
  'raag.Bageshri': { en: 'Bageshri', mr: 'बागेश्री', hi: 'बागेश्री' },
  'raag.Malkauns': { en: 'Malkauns', mr: 'मालकंस', hi: 'मालकौंस' },

  // welcome
  'welcome.school': { en: 'The music school of {name}', mr: '{name} यांची संगीत शाळा', hi: '{name} का संगीत विद्यालय' },
  'welcome.guru': { en: "I'm the Guru", mr: 'मी गुरु आहे', hi: 'मैं गुरु हूँ' },
  'welcome.guruSub': { en: 'Students, fees, timings, events and reminders', mr: 'विद्यार्थी, फी, वेळा, कार्यक्रम आणि आठवणी', hi: 'विद्यार्थी, फ़ीस, समय, कार्यक्रम और रिमाइंडर' },
  'welcome.student': { en: "I'm a student", mr: 'मी विद्यार्थी आहे', hi: 'मैं विद्यार्थी हूँ' },
  'welcome.studentSub': { en: 'My classes, fees, riyaz and events', mr: 'माझे वर्ग, फी, रियाज आणि कार्यक्रम', hi: 'मेरी कक्षाएँ, फ़ीस, रियाज़ और कार्यक्रम' },
  'welcome.who': { en: "Who's learning today?", mr: 'आज कोण शिकत आहे?', hi: 'आज कौन सीख रहा है?' },
  'welcome.back': { en: 'Back', mr: 'मागे', hi: 'वापस' },
  'signin.guru': { en: 'Sign in as Guru', mr: 'गुरु म्हणून साइन इन करा', hi: 'गुरु के रूप में साइन इन करें' },
  'signin.student': { en: 'Sign in as a student', mr: 'विद्यार्थी म्हणून साइन इन करा', hi: 'विद्यार्थी के रूप में साइन इन करें' },
  'signin.apple': { en: 'Continue with Apple', mr: 'Apple ने पुढे जा', hi: 'Apple से जारी रखें' },
  'signin.google': { en: 'Continue with Google', mr: 'Google ने पुढे जा', hi: 'Google से जारी रखें' },
  'signin.phone': { en: 'Continue with phone number', mr: 'फोन नंबरने पुढे जा', hi: 'फ़ोन नंबर से जारी रखें' },
  'signin.busy': { en: 'Signing in…', mr: 'साइन इन होत आहे…', hi: 'साइन इन हो रहा है…' },
  'signin.mobile': { en: 'Mobile number', mr: 'मोबाइल नंबर', hi: 'मोबाइल नंबर' },
  'signin.mobileBad': { en: 'Enter a 10-digit mobile number', mr: '10 अंकी मोबाइल नंबर टाका', hi: '10 अंकों का मोबाइल नंबर डालें' },
  'signin.send': { en: 'Send code', mr: 'कोड पाठवा', hi: 'कोड भेजें' },
  'signin.codeFor': { en: 'Enter the 6-digit code sent to +91 {n}', mr: '+91 {n} वर पाठवलेला 6 अंकी कोड टाका', hi: '+91 {n} पर भेजा गया 6 अंकों का कोड डालें' },
  'signin.verify': { en: 'Verify and continue', mr: 'पडताळा आणि पुढे जा', hi: 'सत्यापित करें और आगे बढ़ें' },
  'signin.codeHint': { en: 'Demo: any 6 digits work', mr: 'डेमो: कोणतेही 6 अंक चालतील', hi: 'डेमो: कोई भी 6 अंक चलेंगे' },
  'signin.demo': { en: 'Demo preview. Real Apple, Google and OTP sign-in work in the store version.', mr: 'डेमो. खरे Apple, Google आणि OTP साइन-इन स्टोअर आवृत्तीत चालेल.', hi: 'डेमो. असली Apple, Google और OTP साइन-इन स्टोर वर्ज़न में काम करेगा.' },
  'signin.pick': { en: 'Demo: choose which student you are', mr: 'डेमो: तुम्ही कोणता विद्यार्थी आहात ते निवडा', hi: 'डेमो: चुनें कि आप कौन से विद्यार्थी हैं' },
  'welcome.demo': { en: DEMO ? 'Demo with made-up students. Tap either one to look inside, no password needed.' : 'Demo sign-in. Real accounts with phone OTP come with the online version.', mr: 'डेमो साइन-इन. फोन OTP सह खरी खाती ऑनलाइन आवृत्तीत येतील.', hi: 'डेमो साइन-इन. फ़ोन OTP वाले असली खाते ऑनलाइन संस्करण में आएँगे.' },
  'welcome.tapLogo': { en: 'Tap the logo', mr: 'लोगोवर टॅप करा', hi: 'लोगो पर टैप करें' },

  // owner home
  'home.classesToday': { en: 'classes today', mr: 'आजचे वर्ग', hi: 'आज की कक्षाएँ' },
  'home.classToday': { en: 'class today', mr: 'आजचा वर्ग', hi: 'आज की कक्षा' },
  'home.collected': { en: 'collected this month', mr: 'या महिन्यात जमा', hi: 'इस महीने जमा' },
  'home.pending': { en: 'fees pending ({amt})', mr: 'फी बाकी ({amt})', hi: 'फ़ीस बाकी ({amt})' },
  'home.todaysClasses': { en: "Today's classes", mr: 'आजचे वर्ग', hi: 'आज की कक्षाएँ' },
  'home.fullTimetable': { en: 'Full timetable', mr: 'पूर्ण वेळापत्रक', hi: 'पूरी समय-सारणी' },
  'home.takeAttendance': { en: 'Take attendance ({a}/{b})', mr: 'हजेरी घ्या ({a}/{b})', hi: 'हाज़िरी लें ({a}/{b})' },
  'home.attendanceDone': { en: 'Attendance done. Review', mr: 'हजेरी पूर्ण. पहा', hi: 'हाज़िरी पूरी. देखें' },
  'home.noClasses': { en: 'No classes today', mr: 'आज वर्ग नाहीत', hi: 'आज कोई कक्षा नहीं' },
  'home.noClassesSub': { en: 'A good day for your own riyaz.', mr: 'स्वतःच्या रियाजासाठी छान दिवस.', hi: 'अपने रियाज़ के लिए अच्छा दिन.' },
  'home.openTimetable': { en: 'Open timetable', mr: 'वेळापत्रक उघडा', hi: 'समय-सारणी खोलें' },
  'home.attention': { en: 'Needs your attention', mr: 'याकडे लक्ष द्या', hi: 'इन पर ध्यान दें' },
  'home.caughtUp': { en: 'All caught up', mr: 'सर्व काही ठीक आहे', hi: 'सब ठीक है' },
  'home.caughtUpSub': { en: 'No pending fees, services or meetings this week.', mr: 'या आठवड्यात बाकी फी, सर्व्हिस किंवा बैठका नाहीत.', hi: 'इस हफ़्ते कोई बाकी फ़ीस, सर्विस या बैठक नहीं.' },
  'home.quick': { en: 'Quick actions', mr: 'झटपट कामे', hi: 'त्वरित कार्य' },
  'home.addStudent': { en: 'Add student', mr: 'विद्यार्थी जोडा', hi: 'विद्यार्थी जोड़ें' },
  'home.postNotice': { en: 'Post notice', mr: 'सूचना टाका', hi: 'सूचना डालें' },
  'home.meetings': { en: 'Meetings', mr: 'बैठका', hi: 'बैठकें' },
  'home.instruments': { en: 'Instruments', mr: 'वाद्ये', hi: 'वाद्य' },

  // marks
  'mark.P': { en: 'Present', mr: 'हजर', hi: 'उपस्थित' },
  'mark.A': { en: 'Absent', mr: 'गैरहजर', hi: 'अनुपस्थित' },
  'mark.L': { en: 'Leave', mr: 'रजा', hi: 'छुट्टी' },

  // fees
  'fee.paidTill': { en: 'Paid till {d}', mr: '{d} पर्यंत भरली', hi: '{d} तक जमा' },
  'fee.dueToday': { en: 'Due today', mr: 'आज देय', hi: 'आज देय' },
  'fee.dueTomorrow': { en: 'Due tomorrow', mr: 'उद्या देय', hi: 'कल देय' },
  'fee.dueIn': { en: 'Due in {n} days', mr: '{n} दिवसांत देय', hi: '{n} दिन में देय' },
  'fee.expiredYesterday': { en: 'Expired yesterday', mr: 'काल मुदत संपली', hi: 'कल समाप्त' },
  'fee.expiredAgo': { en: 'Expired {n} days ago', mr: '{n} दिवसांपूर्वी मुदत संपली', hi: '{n} दिन पहले समाप्त' },

  // students list
  'students.sub': { en: '{n} learning with you', mr: '{n} विद्यार्थी शिकत आहेत', hi: '{n} विद्यार्थी सीख रहे हैं' },
  'students.search': { en: 'Search by name or course', mr: 'नाव किंवा कोर्स शोधा', hi: 'नाम या कोर्स खोजें' },
  'filter.all': { en: 'All', mr: 'सर्व', hi: 'सभी' },
  'filter.paid': { en: 'Paid', mr: 'भरलेली', hi: 'जमा' },
  'filter.due': { en: 'Due soon', mr: 'लवकर देय', hi: 'जल्द देय' },
  'filter.expired': { en: 'Expired', mr: 'मुदत संपली', hi: 'समाप्त' },
  'perMonth': { en: '/month', mr: '/महिना', hi: '/माह' },

  // student home
  'sh.next': { en: 'Your next class', mr: 'तुमचा पुढचा वर्ग', hi: 'आपकी अगली कक्षा' },
  'sh.noTimings': { en: 'No class timings yet. Your Guru will add them.', mr: 'अजून वर्गाच्या वेळा नाहीत. गुरु त्या जोडतील.', hi: 'अभी कक्षा का समय नहीं है. गुरु इसे जोड़ेंगे.' },
  'sh.studio': { en: 'At the studio', mr: 'स्टुडिओमध्ये', hi: 'स्टूडियो में' },
  'sh.online': { en: 'Online class', mr: 'ऑनलाइन वर्ग', hi: 'ऑनलाइन कक्षा' },
  'sh.monthlyFee': { en: 'Monthly fee {amt}', mr: 'मासिक फी {amt}', hi: 'मासिक फ़ीस {amt}' },
  'sh.payNow': { en: 'Pay now', mr: 'आता भरा', hi: 'अभी भरें' },
  'sh.riyaz': { en: 'Daily riyaz', mr: 'रोजचा रियाज', hi: 'रोज़ का रियाज़' },
  'sh.practisedToday': { en: 'practised today', mr: 'आज केलेला सराव', hi: 'आज का अभ्यास' },
  'sh.streak': { en: '{n} day streak', mr: 'सलग {n} दिवस', hi: 'लगातार {n} दिन' },
  'sh.week': { en: '{n} min this week', mr: 'या आठवड्यात {n} मिनिटे', hi: 'इस हफ़्ते {n} मिनट' },
  'sh.raag': { en: 'Raag of the week', mr: 'आठवड्याचा राग', hi: 'सप्ताह का राग' },
  'sh.fromGuru': { en: 'From your Guru', mr: 'गुरूंकडून', hi: 'गुरु की ओर से' },
  'sh.allNotices': { en: 'All notices', mr: 'सर्व सूचना', hi: 'सभी सूचनाएँ' },
  'sh.comingUp': { en: 'Coming up', mr: 'आगामी', hi: 'आगामी' },
  'sh.allEvents': { en: 'All events', mr: 'सर्व कार्यक्रम', hi: 'सभी कार्यक्रम' },
  'sh.booked': { en: 'Booked', mr: 'बुक केले', hi: 'बुक किया' },

  // guru page
  'guru.reach': { en: 'Reach your Guru', mr: 'गुरूंशी संपर्क', hi: 'गुरु से संपर्क' },
  'guru.whatsapp': { en: 'Message on WhatsApp', mr: 'WhatsApp वर संदेश', hi: 'WhatsApp पर संदेश' },
  'guru.whatsappSub': { en: 'For leave, timing changes and doubts', mr: 'रजा, वेळ बदल आणि शंकांसाठी', hi: 'छुट्टी, समय बदलाव और सवालों के लिए' },
  'guru.noNumber': { en: 'Number will appear once your Guru adds it', mr: 'गुरूंनी नंबर जोडल्यावर दिसेल', hi: 'गुरु के नंबर जोड़ने पर दिखेगा' },
  'guru.follow': { en: 'Follow @{h}', mr: '@{h} फॉलो करा', hi: '@{h} फ़ॉलो करें' },
  'guru.notices': { en: 'Notices', mr: 'सूचना', hi: 'सूचनाएँ' },
  'guru.noticesSub': { en: 'Raag of the week and announcements', mr: 'आठवड्याचा राग आणि घोषणा', hi: 'सप्ताह का राग और घोषणाएँ' },
  'guru.ask': { en: 'Ask the AI assistant', mr: 'AI सहाय्यकाला विचारा', hi: 'AI सहायक से पूछें' },
  'guru.askSub': { en: 'Fees, timings, events, raag basics', mr: 'फी, वेळा, कार्यक्रम, रागाची माहिती', hi: 'फ़ीस, समय, कार्यक्रम, राग की जानकारी' },
  'guru.honours': { en: 'Performances and honours', mr: 'कार्यक्रम आणि सन्मान', hi: 'प्रस्तुतियाँ और सम्मान' },
  'signOut': { en: 'Sign out', mr: 'बाहेर पडा', hi: 'साइन आउट' },

  // student fees
  'fees.title': { en: 'My fees', mr: 'माझी फी', hi: 'मेरी फ़ीस' },
  'fees.pay': { en: 'Pay fees', mr: 'फी भरा', hi: 'फ़ीस भरें' },
  'fees.payUpi': { en: 'Pay by UPI', mr: 'UPI ने भरा', hi: 'UPI से भरें' },
  'fees.history': { en: 'Payment history', mr: 'भरणा इतिहास', hi: 'भुगतान इतिहास' },
  'fees.covers': { en: 'Covers you till {d}', mr: '{d} पर्यंत लागू', hi: '{d} तक मान्य' },
  'fees.perMonthPaidUp': { en: 'per month  ·  paid up to {d}', mr: 'दरमहा  ·  {d} पर्यंत भरली', hi: 'प्रति माह  ·  {d} तक जमा' },
  'fees.note': { en: 'Your UPI app opens with the amount filled in, and the money goes straight to your Guru. Your fee status updates once your Guru confirms it.', mr: 'रक्कम भरलेले UPI ॲप उघडेल आणि पैसे थेट गुरूंना जातील. गुरूंनी खात्री केल्यावर फी स्थिती बदलेल.', hi: 'रकम भरा हुआ UPI ऐप खुलेगा और पैसे सीधे गुरु को जाएँगे. गुरु की पुष्टि के बाद फ़ीस स्थिति बदलेगी.' },
  'months': { en: '{n} months', mr: '{n} महिने', hi: '{n} महीने' },
  'month1': { en: '1 month', mr: '1 महिना', hi: '1 महीना' },

  // more / settings
  'more.title': { en: 'More', mr: 'अधिक', hi: 'और' },
  'language': { en: 'Language', mr: 'भाषा', hi: 'भाषा' },
  'settings': { en: 'Settings', mr: 'सेटिंग्ज', hi: 'सेटिंग्स' },

  // assistant
  'ai.title': { en: 'Assistant', mr: 'सहाय्यक', hi: 'सहायक' },
  'ai.sub': { en: 'Ask a question or tell me what to do', mr: 'प्रश्न विचारा किंवा काय करायचे ते सांगा', hi: 'सवाल पूछें या बताएँ क्या करना है' },
  'ai.placeholder': { en: 'e.g. Mark Aarav present', mr: 'उदा. Aarav हजर', hi: 'जैसे Aarav उपस्थित' },
  'ai.doIt': { en: 'Do it', mr: 'करा', hi: 'करें' },
  'ai.cancel': { en: 'Cancel', mr: 'रद्द करा', hi: 'रद्द करें' },
  'ai.done': { en: 'Done ✅', mr: 'झाले ✅', hi: 'हो गया ✅' },
  'ai.cancelled': { en: 'Okay, cancelled.', mr: 'ठीक आहे, रद्द केले.', hi: 'ठीक है, रद्द किया.' },
  'ai.voiceHint': { en: 'Tip: tap the 🎤 on your keyboard to speak instead of typing.', mr: 'टीप: टाइप करण्याऐवजी बोलण्यासाठी कीबोर्डवरील 🎤 टॅप करा.', hi: 'टिप: टाइप करने के बजाय बोलने के लिए कीबोर्ड का 🎤 दबाएँ.' },
};

export function t(key: string, vars?: Record<string, string | number>) {
  const e = D[key];
  let s = e ? e[current] || e.en : key;
  if (vars) for (const k of Object.keys(vars)) s = s.split(`{${k}}`).join(String(vars[k]));
  return s;
}
