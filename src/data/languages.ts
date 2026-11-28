import type { LanguageCode } from '../types/assistant';

export interface LanguageConfig {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
  speechLocale: string;
  ttsLocale: string;
  welcomeMessage: string;
  consentPrompt: string;
  closingQuestion: string;
  unclearPrompt: string;
  noisePrompt: string;
  samplePhrases: { label: string; text: string }[];
}

export const LANGUAGES: Record<LanguageCode, LanguageConfig> = {
  'en-IN': {
    code: 'en-IN',
    label: 'English (India)',
    nativeLabel: 'English',
    speechLocale: 'en-IN',
    ttsLocale: 'en-IN',
    welcomeMessage:
      'Namaste, I can help you to find government schemes you may qualify for. You may speak in Hindi, English, or your preferred language. How can I help you today?',
    consentPrompt:
      'Before I ask a few basic details like your state, age, or approximate family income, is it okay if I use them only here on your device to match possible schemes? I will never ask for your Aadhaar or bank account number.',
    closingQuestion:
      'Would you like me to explain any scheme again or help you with the next step?',
    unclearPrompt:
      'I did not catch that clearly. Please speak a little slowly, or you can type your answer below.',
    noisePrompt:
      'There seems to be some background noise. Could you please repeat only the unclear part closer to the mic, or type below?',
    samplePhrases: [
      { label: 'Student scholarship', text: 'I am a college student looking for a scholarship' },
      { label: 'Farmer support', text: 'I am a farmer in Rajasthan, I need crop or money support' },
      { label: 'Pending application', text: 'My PM KISAN application is pending for 3 months' },
    ],
  },
  'hi-IN': {
    code: 'hi-IN',
    label: 'Hindi',
    nativeLabel: 'हिन्दी',
    speechLocale: 'hi-IN',
    ttsLocale: 'hi-IN',
    welcomeMessage:
      'नमस्ते, मैं आपको उन सरकारी योजनाओं को खोजने में मदद कर सकता हूँ जिनके लिए आप पात्र हो सकते हैं। आप हिंदी, अंग्रेजी या अपनी पसंदीदा भाषा में बोल सकते हैं। आज मैं आपकी क्या मदद कर सकता हूँ?',
    consentPrompt:
      'आपके राज्य, उम्र या परिवार की अनुमानित आय जैसे बुनियादी विवरण पूछने से पहले, क्या मैं इन्हें केवल आपके फ़ोन पर सही योजना खोजने के लिए उपयोग कर सकता हूँ? मैं आपसे कभी आधार या बैंक खाता नंबर नहीं माँगूँगा।',
    closingQuestion:
      'क्या आप चाहेंगे कि मैं किसी योजना को फिर से समझाऊँ या अगले कदम में आपकी मदद करूँ?',
    unclearPrompt:
      'मुझे आपकी बात साफ़ सुनाई नहीं दी। कृपया थोड़ा धीरे बोलें, या आप नीचे लिखकर भी बता सकते हैं।',
    noisePrompt:
      'आस-पास थोड़ा शोर लग रहा है। कृपया केवल अस्पष्ट हिस्सा माइक के पास आकर दोबारा बोलें या नीचे टाइप करें।',
    samplePhrases: [
      { label: 'छात्रवृत्ति (Student)', text: 'मैं कॉलेज का छात्र हूँ और मुझे स्कॉलरशिप चाहिए' },
      { label: 'किसान सहायता', text: 'मैं किसान हूँ, खेती के लिए सरकारी मदद चाहिए' },
      { label: 'रुका आवेदन', text: 'मेरा पीएम किसान का पैसा अटका हुआ है' },
    ],
  },
  hinglish: {
    code: 'hinglish',
    label: 'Hinglish',
    nativeLabel: 'Hinglish (Mix)',
    speechLocale: 'hi-IN',
    ttsLocale: 'en-IN',
    welcomeMessage:
      'Namaste! Main aapki government schemes dhundhne mein help kar sakta hoon. Aap Hindi, English, ya apni regional language mein mix karke bol sakte hain. Aaj main aapki kya madad karoon?',
    consentPrompt:
      'Aapka state, age, aur family income jaise basic details poochne se pehle — kya main inhe sirf aapke phone par scheme match karne ke liye use karoon? Hum kabhi aapka Aadhaar ya bank number nahi poochenge.',
    closingQuestion:
      'Kya main koi scheme dobara samjhaoon, ya agle step mein aapki help karoon?',
    unclearPrompt:
      'Mujhe clear samajh nahi aaya. Please thoda slowly boliye, ya neeche type karke bata dijiye.',
    noisePrompt:
      'Background mein thoda shor aa raha hai. Please sirf unclear wala hissa mic ke paas bolkar repeat karein, ya neeche type karein.',
    samplePhrases: [
      { label: 'Hinglish Youth Job', text: 'Main unemployed youth hoon, mujhe skill training ya loan chahiye' },
      { label: 'Hinglish Women', text: 'Meri wife pregnant hai, women ke liye kaunsi scheme milegi?' },
      { label: 'Rejected Form', text: 'Mera scholarship form reject ho gaya hai, kya karoon?' },
    ],
  },
  'raj-IN': {
    code: 'raj-IN',
    label: 'Rajasthani',
    nativeLabel: 'राजस्थानी',
    speechLocale: 'hi-IN',
    ttsLocale: 'hi-IN',
    welcomeMessage:
      'खम्मा घणी / नमस्ते! मैं थाने सरकारी योजना ढूंढबा में मदद कर सकूँ हूँ। थे हिंदी, राजस्थानी, या अंग्रेजी में बोल सको हो। आज मैं थारी कांई मदद करूँ?',
    consentPrompt:
      'थारो राज्य, उमर और परिवार री आमदनी पूछबा सूं पेली — कांई मैं या जानकारी केवल थारे फोन पर योजना बताबा खातर काम में ले सकूँ? मैं आधार या बैंक नंबर कदे नहीं पूछूँ।',
    closingQuestion:
      'कांई थे चाहो हो कि मैं कोई योजना पाछी समझाऊँ या आगला कदम में मदद करूँ?',
    unclearPrompt:
      'म्हाने थारी बात साफ़ कोनी सुणी। कृपया थोड़ा धीरे बोलो, या नीचे लिख देवो।',
    noisePrompt:
      'लारे शोर घणो है। कृपया जको बात साफ़ नी सुणी बा माइक रे कने आयर पाछी बोलो या नीचे लिखो।',
    samplePhrases: [
      { label: 'किसान भाई (Marwari)', text: 'म्हारे खेती खातर सरकारी मदद और सोलर पंप चाहीजे' },
      { label: 'पढ़ाई छात्रवृत्ति', text: 'म्हारी छोरी कॉलेज में पढ़े है, उने स्कॉलरशिप चाहीजे' },
      { label: 'पैसा अटक्यो', text: 'म्हारो पीएम किसान रो पईसो अटक गयो है' },
    ],
  },
  'pa-IN': {
    code: 'pa-IN',
    label: 'Punjabi',
    nativeLabel: 'ਪੰਜਾਬੀ',
    speechLocale: 'pa-IN',
    ttsLocale: 'pa-IN',
    welcomeMessage:
      'ਸਤ ਸ੍ਰੀ ਅਕਾਲ / ਨਮਸਤੇ! ਮੈਂ ਤੁਹਾਨੂੰ ਸਰਕਾਰੀ ਯੋਜਨਾਵਾਂ ਲੱਭਣ ਵਿੱਚ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ। ਤੁਸੀਂ ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਬੋਲ ਸਕਦੇ ਹੋ। ਅੱਜ ਮੈਂ ਤੁਹਾਡੀ ਕੀ ਮਦਦ ਕਰਾਂ?',
    consentPrompt:
      'ਤੁਹਾਡਾ ਰਾਜ, ਉਮਰ ਅਤੇ ਪਰਿਵਾਰ ਦੀ ਆਮਦਨ ਪੁੱਛਣ ਤੋਂ ਪਹਿਲਾਂ — ਕੀ ਮੈਂ ਇਹ ਜਾਣਕਾਰੀ ਸਿਰਫ਼ ਤੁਹਾਡੇ ਫ਼ੋਨ ਤੇ ਸਹੀ ਸਕੀਮ ਲੱਭਣ ਲਈ ਵਰਤ ਸਕਦਾ ਹਾਂ? ਅਸੀਂ ਕਦੇ ਆਧਾਰ ਜਾਂ ਬੈਂਕ ਨੰਬਰ ਨਹੀਂ ਪੁੱਛਾਂਗੇ।',
    closingQuestion:
      'ਕੀ ਤੁਸੀਂ ਚਾਹੁੰਦੇ ਹੋ ਕਿ ਮੈਂ ਕੋਈ ਸਕੀਮ ਦੁਬਾਰਾ ਸਮਝਾਵਾਂ ਜਾਂ ਅਗਲੇ ਕਦਮ ਵਿੱਚ ਮਦਦ ਕਰਾਂ?',
    unclearPrompt:
      'ਮੈਨੂੰ ਤੁਹਾਡੀ ਗੱਲ ਸਾਫ਼ ਸੁਣਾਈ ਨਹੀਂ ਦਿੱਤੀ। ਕਿਰਪਾ ਕਰਕੇ ਥੋੜ੍ਹਾ ਹੌਲੀ ਬੋਲੋ, ਜਾਂ ਹੇਠਾਂ ਲਿਖ ਕੇ ਦੱਸੋ।',
    noisePrompt:
      'ਪਿੱਛੇ ਸ਼ੋਰ ਜ਼ਿਆਦਾ ਲੱਗ ਰਿਹਾ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਸਿਰਫ਼ ਅਸਪਸ਼ਟ ਹਿੱਸਾ ਦੁਬਾਰਾ ਬੋਲੋ ਜਾਂ ਹੇਠਾਂ ਟਾਈਪ ਕਰੋ।',
    samplePhrases: [
      { label: 'ਕਿਸਾਨ ਮਦਦ', text: 'ਮੈਂ ਪੰਜਾਬ ਤੋਂ ਕਿਸਾਨ ਹਾਂ, ਖੇਤੀ ਲਈ ਲੋਨ ਜਾਂ ਮਦਦ ਚਾਹੀਦੀ ਹੈ' },
      { label: 'ਨੌਜਵਾਨ ਰੁਜ਼ਗਾਰ', text: 'ਮੈਂ ਬੇਰੁਜ਼ਗਾਰ ਨੌਜਵਾਨ ਹਾਂ, ਮੁਫ਼ਤ ਟ੍ਰੇਨਿੰਗ ਜਾਂ ਕੰਮ ਚਾਹੀਦਾ ਹੈ' },
      { label: 'ਪੈਂਡਿੰਗ ਅਰਜ਼ੀ', text: 'ਮੇਰੀ ਅਰਜ਼ੀ ਪੈਂਡਿੰਗ ਪਈ ਹੈ, ਕੀ ਕਰਾਂ?' },
    ],
  },
  'bn-IN': {
    code: 'bn-IN',
    label: 'Bengali',
    nativeLabel: 'বাংলা',
    speechLocale: 'bn-IN',
    ttsLocale: 'bn-IN',
    welcomeMessage:
      'নমস্কার! আপনি কোন সরকারি প্রকল্পের যোগ্য হতে পারেন তা খুঁজে পেতে আমি সাহায্য করতে পারি। আপনি বাংলা, হিন্দি বা ইংরেজিতে বলতে পারেন। আজ আমি আপনাকে কীভাবে সাহায্য করতে পারি?',
    consentPrompt:
      'আপনার রাজ্য, বয়স বা পরিবারের আনুমানিক আয় জিজ্ঞাসা করার আগে — আমি কি শুধুমাত্র আপনার ডিভাইসে সঠিক প্রকল্প খোঁজার জন্য এই তথ্য ব্যবহার করতে পারি? আমরা কখনো আধার বা ব্যাংক নম্বর চাইব না।',
    closingQuestion:
      'আপনি কি চান আমি কোনো প্রকল্প আবার বুঝিয়ে দিই, নাকি পরবর্তী ধাপে সাহায্য করি?',
    unclearPrompt:
      'আমি কথাটি পরিষ্কার শুনতে পাইনি। অনুগ্রহ করে একটু ধীরে বলুন, অথবা নিচে লিখে জানান।',
    noisePrompt:
      'চারপাশে একটু শব্দ হচ্ছে। অনুগ্রহ করে শুধু অস্পষ্ট অংশটি মাইকের কাছে এসে আবার বলুন অথবা নিচে লিখুন।',
    samplePhrases: [
      { label: 'ছাত্র বৃত্তি', text: 'আমি কলেজের ছাত্র, আমার পড়াশোনার জন্য বৃত্তি দরকার' },
      { label: 'মহিলা সহায়তা', text: 'মহিলাদের স্বনির্ভর দল বা ব্যবসার জন্য কী প্রকল্প আছে?' },
      { label: 'আবেদন আটকে আছে', text: 'আমার আবেদন পেন্ডিং হয়ে আছে, কী করব?' },
    ],
  },
  'ta-IN': {
    code: 'ta-IN',
    label: 'Tamil',
    nativeLabel: 'தமிழ்',
    speechLocale: 'ta-IN',
    ttsLocale: 'ta-IN',
    welcomeMessage:
      'வணக்கம்! நீங்கள் தகுதி பெறக்கூடிய அரசு திட்டங்களைக் கண்டறிய நான் உதவ முடியும். நீங்கள் தமிழ், ஆங்கிலம் அல்லது இந்தியில் பேசலாம். இன்று நான் உங்களுக்கு எவ்வாறு உதவ வேண்டும்?',
    consentPrompt:
      'உங்கள் மாநிலம், வயது அல்லது குடும்ப வருமானம் போன்ற அடிப்படை விவரங்களைக் கேட்கும் முன் — சரியான திட்டங்களைப் பொருத்த மட்டும் உங்கள் சாதனத்தில் இவற்றைப் பயன்படுத்தலாமா? ஆதார் அல்லது வங்கி எண்ணை நாங்கள் எப்போதும் கேட்க மாட்டோம்.',
    closingQuestion:
      'எந்தவொரு திட்டத்தையும் மீண்டும் விளக்க வேண்டுமா, அல்லது அடுத்த கட்டத்தில் நான் உதவ வேண்டுமா?',
    unclearPrompt:
      'எனக்குத் தெளிவாகக் கேட்கவில்லை. தயவுசெய்து சற்று மெதுவாகப் பேசுங்கள், அல்லது கீழே தட்டச்சு செய்யுங்கள்.',
    noisePrompt:
      'பின்னணி சத்தம் அதிகமாக உள்ளது. தெளிவில்லாத பகுதியை மட்டும் மைக் அருகே மீண்டும் சொல்லுங்கள் அல்லது கீழே தட்டச்சு செய்யுங்கள்.',
    samplePhrases: [
      { label: 'கல்வி உதவித்தொகை', text: 'நான் கல்லூரி மாணவர், கல்வி உதவித்தொகை வேண்டும்' },
      { label: 'விவசாய உதவி', text: 'நான் விவசாயி, பயிர் காப்பீடு மற்றும் நிதி உதவி வேண்டும்' },
      { label: 'நிலுவை விண்ணப்பம்', text: 'என் விண்ணப்பம் இன்னும் நிலுவையில் உள்ளது' },
    ],
  },
};

export const LANGUAGE_LIST: LanguageConfig[] = Object.values(LANGUAGES);
