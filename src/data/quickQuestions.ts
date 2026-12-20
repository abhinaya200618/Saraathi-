import { LanguageCode } from '../types/saarthi';

export type QuickCategory =
  | 'government_schemes'
  | 'education'
  | 'healthcare'
  | 'general_knowledge'
  | 'career';

export interface QuickQuestionItem {
  id: string;
  category: QuickCategory;
  text: Record<LanguageCode, string>;
  /** Verified, concise locally cached starter answer used ONLY for instant basic Q&A when the LLM is warming up/not yet downloaded. Follow-ups always use the live local AI model. */
  verifiedAnswer: Record<LanguageCode, string>;
}

export interface QuickActionCard {
  id: 'ask_anything' | QuickCategory;
  title: Record<LanguageCode, string>;
  subtitle: Record<LanguageCode, string>;
}

export const QUICK_SECTION_TITLE: Record<LanguageCode, string> = {
  'en-IN': 'Start with a Question',
  'te-IN': 'ఒక ప్రశ్నతో ప్రారంభించండి',
  'hi-IN': 'एक प्रश्न से शुरुआत करें',
  'ta-IN': 'ஒரு கேள்வியுடன் தொடங்குங்கள்',
};

export const QUICK_CATEGORY_LABELS: Record<QuickCategory, Record<LanguageCode, string>> = {
  government_schemes: {
    'en-IN': 'Government Schemes',
    'te-IN': 'ప్రభుత్వ పథకాలు',
    'hi-IN': 'सरकारी योजनाएं',
    'ta-IN': 'அரசு திட்டங்கள்',
  },
  education: {
    'en-IN': 'Education',
    'te-IN': 'విద్య',
    'hi-IN': 'शिक्षा',
    'ta-IN': 'கல்வி',
  },
  healthcare: {
    'en-IN': 'Healthcare Awareness',
    'te-IN': 'ఆరోగ్య అవగాహన',
    'hi-IN': 'स्वास्थ्य जागरूकता',
    'ta-IN': 'சுகாதார விழிப்புணர்வு',
  },
  general_knowledge: {
    'en-IN': 'General Knowledge',
    'te-IN': 'సాధారణ జ్ఞానం',
    'hi-IN': 'सामान्य ज्ञान',
    'ta-IN': 'பொது அறிவு',
  },
  career: {
    'en-IN': 'Career Guidance',
    'te-IN': 'కెరీర్ మార్గదర్శకత్వం',
    'hi-IN': 'करियर मार्गदर्शन',
    'ta-IN': 'வேலைவாய்ப்பு வழிகாட்டல்',
  },
};

export const QUICK_ACTION_CARDS: QuickActionCard[] = [
  {
    id: 'ask_anything',
    title: {
      'en-IN': 'Ask Anything',
      'te-IN': 'ఏదైనా అడగండి',
      'hi-IN': 'कुछ भी पूछें',
      'ta-IN': 'எதையும் கேளுங்கள்',
    },
    subtitle: {
      'en-IN': 'Type or speak in your language',
      'te-IN': 'మీ భాషలో టైప్ చేయండి లేదా మాట్లాడండి',
      'hi-IN': 'अपनी भाषा में लिखें या बोलें',
      'ta-IN': 'உங்கள் மொழியில் தட்டச்சு செய்யவும்',
    },
  },
  {
    id: 'government_schemes',
    title: {
      'en-IN': 'Explore Government Schemes',
      'te-IN': 'ప్రభుత్వ పథకాలను చూడండి',
      'hi-IN': 'सरकारी योजनाएं जानें',
      'ta-IN': 'அரசு திட்டங்களை அறிக',
    },
    subtitle: {
      'en-IN': 'Scholarships, farmers, housing & health',
      'te-IN': 'స్కాలర్‌షిప్‌లు, రైతులు & ఆరోగ్యం',
      'hi-IN': 'छात्रवृत्ति, किसान, आवास व स्वास्थ्य',
      'ta-IN': 'உதவித்தொகை, விவசாயம் & நலன்',
    },
  },
  {
    id: 'education',
    title: {
      'en-IN': 'Learn Something New',
      'te-IN': 'కొత్తది నేర్చుకోండి',
      'hi-IN': 'कुछ नया सीखें',
      'ta-IN': 'புதியதைக் கற்றுக்கொள்ளுங்கள்',
    },
    subtitle: {
      'en-IN': 'AI, Python, coding & English skills',
      'te-IN': 'AI, పైథాన్, కోడింగ్ & ఇంగ్లీష్',
      'hi-IN': 'AI, पायथन, कोडिंग और अंग्रेज़ी',
      'ta-IN': 'AI, பைதான் & ஆங்கிலத் திறன்',
    },
  },
  {
    id: 'healthcare',
    title: {
      'en-IN': 'Health Awareness',
      'te-IN': 'ఆరోగ్య అవగాహన',
      'hi-IN': 'स्वास्थ्य जागरूकता',
      'ta-IN': 'சுகாதார விழிப்புணர்வு',
    },
    subtitle: {
      'en-IN': 'Preventive care, hydration & hygiene',
      'te-IN': 'నివారణ సంరక్షణ, నీరు & పరిశుభ్రత',
      'hi-IN': 'बचाव, स्वच्छता और पोषण',
      'ta-IN': 'தடுப்பு பராமரிப்பு & சுகாதாரம்',
    },
  },
  {
    id: 'career',
    title: {
      'en-IN': 'Career Guidance',
      'te-IN': 'కెరీర్ మార్గదర్శకత్వం',
      'hi-IN': 'करियर मार्गदर्शन',
      'ta-IN': 'வேலைவாய்ப்பு வழிகாட்டல்',
    },
    subtitle: {
      'en-IN': 'Interviews, resumes & job skills',
      'te-IN': 'ఇంటర్వ్యూలు & ఉద్యోగ నైపుణ్యాలు',
      'hi-IN': 'इंटरव्यू और नौकरी के कौशल',
      'ta-IN': 'நேர்முகம் மற்றும் வேலைத் திறன்கள்',
    },
  },
];

export const QUICK_QUESTIONS: QuickQuestionItem[] = [
  // === Government Schemes (4) ===
  {
    id: 'gs-1',
    category: 'government_schemes',
    text: {
      'en-IN': 'What government schemes are available for students?',
      'te-IN': 'విద్యార్థులకు అందుబాటులో ఉన్న ప్రభుత్వ పథకాలు ఏవి?',
      'hi-IN': 'छात्रों के लिए कौन-सी सरकारी योजनाएं उपलब्ध हैं?',
      'ta-IN': 'மாணவர்களுக்கு உள்ள அரசு திட்டங்கள் எவை?',
    },
    verifiedAnswer: {
      'en-IN':
        'Key student schemes include Pre-Matric and Post-Matric Scholarships on the National Scholarship Portal (scholarships.gov.in), Merit-cum-Means scholarships, and state fee-reimbursement programs (like Jnanabhumi in Andhra Pradesh). Eligibility depends on academic enrollment, family income limits, and category rules—always verify current dates on the official portal.',
      'te-IN':
        'విద్యార్థుల కోసం ప్రధాన పథకాలు: నేషనల్ స్కాలర్‌షిప్ పోర్టల్ (scholarships.gov.in) ద్వారా ప్రీ-మెట్రిక్ మరియు పోస్ట్-మెట్రిక్ స్కాలర్‌షిప్‌లు, మెరిట్-కమ్-మీన్స్ స్కాలర్‌షిప్‌లు, మరియు రాష్ట్ర స్థాయి ఫీజు రీయింబర్స్‌మెంట్ (ఆంధ్రప్రదేశ్‌లో జ్ఞానభూమి పోర్టల్). అర్హత కుటుంబ ఆదాయం మరియు చదువుతున్న తరగతిపై ఆధారపడి ఉంటుంది.',
      'hi-IN':
        'छात्रों की प्रमुख योजनाओं में नेशनल स्कॉलरशिप पोर्टल (scholarships.gov.in) पर प्री-मैट्रिक व पोस्ट-मैट्रिक छात्रवृत्तियां, मेरिट-कम-मीन्स स्कॉलरशिप, और राज्यों की शुल्क प्रतिपूर्ति योजनाएं शामिल हैं। पात्रता परिवार की आय और पाठ्यक्रम पर निर्भर करती है—नवीनतम विवरण आधिकारिक पोर्टल पर जांचें।',
      'ta-IN':
        'மாணவர்களுக்கான முக்கிய திட்டங்களில் தேசிய உதவித்தொகை தளம் (scholarships.gov.in) வழியாக ப்ரீ-மெட்ரிக், போஸ்ட்-மெட்ரிக் உதவித்தொகைகள் மற்றும் மாநில கல்வி உதவித்தொகைகள் அடங்கும். தகுதியை அதிகாரப்பூர்வ இணையதளத்தில் சரிபார்க்கவும்.',
    },
  },
  {
    id: 'gs-2',
    category: 'government_schemes',
    text: {
      'en-IN': 'How can I apply for a scholarship?',
      'te-IN': 'స్కాలర్‌షిప్‌కు ఎలా దరఖాస్తు చేయాలి?',
      'hi-IN': 'मैं छात्रवृत्ति के लिए आवेदन कैसे कर सकता हूँ?',
      'ta-IN': 'உதவித்தொகைக்கு எவ்வாறு விண்ணப்பிக்கலாம்?',
    },
    verifiedAnswer: {
      'en-IN':
        'Visit scholarships.gov.in, complete One Time Registration (OTR) using your Aadhaar and mobile number, choose the scheme you qualify for, upload income, caste (if applicable), marksheet, and bank passbook copies, then submit for verification by your school or college.',
      'te-IN':
        'scholarships.gov.in వెబ్‌సైట్‌కు వెళ్లి ఆధార్ మరియు మొబైల్ నంబర్‌తో వన్-టైమ్ రిజిస్ట్రేషన్ (OTR) పూర్తి చేయండి. అర్హమైన పథకాన్ని ఎంచుకుని ఆదాయ, కుల, మార్కుల జాబితా మరియు బ్యాంక్ పాస్‌బుక్ అప్‌లోడ్ చేసి, మీ పాఠశాల లేదా కళాశాల ద్వారా ధృవీకరణ పూర్తి చేయండి.',
      'hi-IN':
        'scholarships.gov.in पर जाएं, आधार और मोबाइल नंबर से वन टाइम रजिस्ट्रेशन (OTR) करें, पात्र योजना चुनें, आय प्रमाण पत्र, पिछली मार्कशीट, जाति प्रमाण पत्र (यदि लागू हो) और बैंक पासबुक अपलोड करें, फिर अपने स्कूल या कॉलेज से सत्यापन कराएं।',
      'ta-IN':
        'scholarships.gov.in தளத்தில் ஆதார் மற்றும் கைபேசி எண்ணுடன் OTR பதிவு செய்து, தகுதியான திட்டத்தைத் தேர்ந்தெடுத்து சான்றிதழ்கள் மற்றும் வங்கிப் பாஸ்புக் விவரங்களைப் பதிவேற்றி கல்வி நிறுவன சரிபார்ப்பிற்குச் சமர்ப்பிக்கவும்.',
    },
  },
  {
    id: 'gs-3',
    category: 'government_schemes',
    text: {
      'en-IN': 'What documents are required for government schemes?',
      'te-IN': 'ప్రభుత్వ పథకాలకు ఏ పత్రాలు అవసరం?',
      'hi-IN': 'सरकारी योजनाओं के लिए कौन से दस्तावेज़ आवश्यक हैं?',
      'ta-IN': 'அரசு திட்டங்களுக்கு என்ன ஆவணங்கள் தேவை?',
    },
    verifiedAnswer: {
      'en-IN':
        'Most Indian government schemes require: Aadhaar card, Aadhaar-linked bank passbook, active mobile number, residence/ration card, and passport-size photo. Depending on the scheme, you may also need income certificate, caste/community certificate, land records (for farmers), or marksheets (for students).',
      'te-IN':
        'చాలా ప్రభుత్వ పథకాలకు ఆధార్ కార్డు, ఆధార్ అనుసంధానమైన బ్యాంక్ పాస్‌బుక్, మొబైల్ నంబర్, రేషన్/నివాస కార్డు మరియు ఫోటో అవసరం. పథకాన్ని బట్టి ఆదాయ ధృవీకరణ, కుల ధృవీకరణ, భూమి పత్రాలు (రైతులకు), లేదా మార్కుల జాబితా (విద్యార్థులకు) అడగవచ్చు.',
      'hi-IN':
        'अधिकांश सरकारी योजनाओं में आधार कार्ड, आधार से लिंक बैंक पासबुक, सक्रिय मोबाइल नंबर, राशन या निवास कार्ड और पासपोर्ट फोटो चाहिए। योजना के अनुसार आय प्रमाण पत्र, जाति प्रमाण पत्र, भूमि रिकॉर्ड (किसानों के लिए) या मार्कशीट (छात्रों के लिए) भी आवश्यक हो सकते हैं।',
      'ta-IN':
        'பெரும்பாலான அரசு திட்டங்களுக்கு ஆதார் அட்டை, வங்கிப் பாஸ்புக், கைபேசி எண், ரேஷன் அட்டை மற்றும் புகைப்படம் தேவை. திட்டத்தைப் பொறுத்து வருமானம், சாதி, நில ஆவணங்கள் அல்லது மதிப்பெண் சான்றிதழ் தேவைப்படலாம்.',
    },
  },
  {
    id: 'gs-4',
    category: 'government_schemes',
    text: {
      'en-IN': 'What schemes are available for farmers?',
      'te-IN': 'రైతులకు అందుబాటులో ఉన్న పథకాలు ఏవి?',
      'hi-IN': 'किसानों के लिए कौन-सी योजनाएं उपलब्ध हैं?',
      'ta-IN': 'விவசாயிகளுக்கு உள்ள திட்டங்கள் எவை?',
    },
    verifiedAnswer: {
      'en-IN':
        'Major farmer schemes include PM-KISAN (Rs. 6,000/year in three installments for eligible landholding farmers), PMFBY crop insurance against natural losses, Kisan Credit Card (KCC) for low-interest crop loans, and the Soil Health Card program for balanced fertilizer use. Check pmkisan.gov.in and pmfby.gov.in for eligibility and e-KYC.',
      'te-IN':
        'రైతులకు ప్రధాన పథకాలు: పీఎం కిసాన్ (అర్హులైన రైతులకు సంవత్సరానికి రూ. 6,000), పీఎంఎఫ్‌బీవై పంట బీమా, తక్కువ వడ్డీ రుణాల కోసం కిసాన్ క్రెడిట్ కార్డు (KCC), మరియు సాయిల్ హెల్త్ కార్డు. వివరాలకు pmkisan.gov.in మరియు pmfby.gov.in చూడండి.',
      'hi-IN':
        'किसानों की प्रमुख योजनाएं हैं: पीएम-किसान (पात्र किसान परिवारों को ₹6,000 प्रति वर्ष), पीएमएफबीवाई फसल बीमा, सस्ते कृषि ऋण के लिए किसान क्रेडिट कार्ड (KCC), और मिट्टी जांच हेतु सॉइल हेल्थ कार्ड। विवरण के लिए pmkisan.gov.in और pmfby.gov.in देखें।',
      'ta-IN':
        'விவசாயிகளுக்கான முக்கிய திட்டங்கள்: பிஎம்-கிசான் (ஆண்டுக்கு ரூ. 6,000), பிஎம்எஃப்பிஒய் பயிர் காப்பீடு, கிசான் கடன் அட்டை (KCC) மற்றும் மண் வள அட்டை திட்டம். விவரங்களை pmkisan.gov.in தளத்தில் பார்க்கவும்.',
    },
  },

  // === Education (4) ===
  {
    id: 'ed-1',
    category: 'education',
    text: {
      'en-IN': 'Explain artificial intelligence.',
      'te-IN': 'ఆర్టిఫిషియల్ ఇంటెలిజెన్స్ అంటే ఏమిటి? వివరించండి.',
      'hi-IN': 'आर्टिफिशियल इंटेलिजेंस को सरल भाषा में समझाइए।',
      'ta-IN': 'செயற்கை நுண்ணறிவை எளிமையாக விளக்குங்கள்.',
    },
    verifiedAnswer: {
      'en-IN':
        'Artificial Intelligence (AI) is technology that lets computers perform tasks that normally need human intelligence—such as understanding speech, reading images, translating languages, and answering questions. Everyday examples include voice assistants, Telugu–Hindi–English translators, spam filters, and crop-disease photo detectors.',
      'te-IN':
        'ఆర్టిఫిషియల్ ఇంటెలిజెన్స్ (AI) అంటే మానవ మేధస్సు అవసరమైన పనులను కంప్యూటర్లు చేయగల సాంకేతికత—ఉదాహరణకు మాటలను అర్థం చేసుకోవడం, చిత్రాలను గుర్తించడం, భాషల అనువాదం చేయడం. వాయిస్ అసిస్టెంట్లు, అనువాద యాప్‌లు మరియు స్పామ్ ఫిల్టర్లు రోజువారీ ఉదాహరణలు.',
      'hi-IN':
        'आर्टिफिशियल इंटेलिजेंस (AI) वह तकनीक है जिससे कंप्यूटर मानव बुद्धि जैसे काम कर सकते हैं—जैसे आवाज़ समझना, भाषा अनुवाद करना, तस्वीरें पहचानना और सवालों के जवाब देना। वॉयस असिस्टेंट, ट्रांसलेशन ऐप और स्पैम फ़िल्टर इसके आम उदाहरण हैं।',
      'ta-IN':
        'செயற்கை நுண்ணறிவு (AI) என்பது குரல் புரிதல், படங்களை அடையாளம் காணுதல் மற்றும் மொழிபெயர்ப்பு போன்ற மனித அறிவு தேவைப்படும் பணிகளை கணினிகள் செய்யும் தொழில்நுட்பம் ஆகும்.',
    },
  },
  {
    id: 'ed-2',
    category: 'education',
    text: {
      'en-IN': 'How can I learn programming?',
      'te-IN': 'నేను ప్రోగ్రామింగ్ ఎలా నేర్చుకోవాలి?',
      'hi-IN': 'मैं प्रोग्रामिंग कैसे सीख सकता हूँ?',
      'ta-IN': 'நான் நிரலாக்கத்தை எவ்வாறு கற்கலாம்?',
    },
    verifiedAnswer: {
      'en-IN':
        'Start with one beginner-friendly language like Python. Learn core basics first (variables, loops, conditions, functions), practice 30–45 minutes daily by building tiny programs (calculator, quiz, to-do list), and use free portals like SWAYAM, NPTEL, or python.org tutorials.',
      'te-IN':
        'పైథాన్ వంటి సులభమైన భాషతో ప్రారంభించండి. ముందుగా వేరియబుల్స్, లూప్స్, కండిషన్స్, ఫంక్షన్లు నేర్చుకుని, ప్రతిరోజూ 30–45 నిమిషాలు చిన్న ప్రోగ్రామ్‌లు (కాలిక్యులేటర్, క్విజ్) రాయండి. SWAYAM, NPTEL వంటి ఉచిత వనరులు ఉపయోగించండి.',
      'hi-IN':
        'पायथन जैसी आसान भाषा से शुरुआत करें। पहले वेरिएबल, लूप, कंडीशन और फंक्शन सीखें। रोज़ 30–45 मिनट छोटे प्रोग्राम (कैलकुलेटर, क्विज़) बनाकर अभ्यास करें। SWAYAM और NPTEL जैसे मुफ़्त प्लेटफॉर्म से मदद लें।',
      'ta-IN':
        'பைதான் போன்ற எளிமையான மொழியில் தொடங்கி மாறிகள், சுழல்கள் மற்றும் சார்புகளைக் கற்றுக்கொள்ளுங்கள். தினமும் 30 நிமிடங்கள் சிறிய நிரல்களை எழுதி பயிற்சி செய்யுங்கள்.',
    },
  },
  {
    id: 'ed-3',
    category: 'education',
    text: {
      'en-IN': 'What is Python?',
      'te-IN': 'పైథాన్ అంటే ఏమిటి?',
      'hi-IN': 'पायथन क्या है?',
      'ta-IN': 'பைதான் என்றால் என்ன?',
    },
    verifiedAnswer: {
      'en-IN':
        'Python is a simple, readable programming language widely used for websites, data analysis, automation, science, and Artificial Intelligence. Because its syntax looks like plain English—for example `print("Hello!")`—it is one of the best languages for beginners.',
      'te-IN':
        'పైథాన్ అనేది సులభంగా చదవగలిగే ప్రోగ్రామింగ్ భాష. ఇది వెబ్‌సైట్లు, డేటా విశ్లేషణ, ఆటోమేషన్, మరియు ఆర్టిఫిషియల్ ఇంటెలిజెన్స్‌లో విస్తృతంగా వాడతారు. ఉదాహరణ: `print("Hello!")`. కొత్తవారికి ఇది ఉత్తమ భాష.',
      'hi-IN':
        'पायथन एक सरल और पढ़ने में आसान प्रोग्रामिंग भाषा है जिसका उपयोग वेबसाइट, डेटा विश्लेषण, ऑटोमेशन और आर्टिफिशियल इंटेलिजेंस में होता है। उदाहरण: `print("Hello!")`। यह शुरुआती छात्रों के लिए बहुत अच्छी भाषा है।',
      'ta-IN':
        'பைதான் என்பது இணையதளங்கள், தரவு பகுப்பாய்வு மற்றும் செயற்கை நுண்ணறிவில் பயன்படுத்தப்படும் எளிமையான நிரலாக்க மொழியாகும். எடுத்துக்காட்டு: `print("Hello!")`.',
    },
  },
  {
    id: 'ed-4',
    category: 'education',
    text: {
      'en-IN': 'How can I improve my English?',
      'te-IN': 'నేను నా ఇంగ్లీష్‌ను ఎలా మెరుగుపరుచుకోవాలి?',
      'hi-IN': 'मैं अपनी अंग्रेज़ी कैसे सुधार सकता हूँ?',
      'ta-IN': 'என் ஆங்கிலத்தை எவ்வாறு மேம்படுத்தலாம்?',
    },
    verifiedAnswer: {
      'en-IN':
        'Practice 20 minutes daily across four habits: read short news stories or NCERT paragraphs aloud, learn 5 useful words in full sentences, listen to clear English audio/podcasts, and speak simple thoughts out loud without worrying about small mistakes.',
      'te-IN':
        'రోజూ 20 నిమిషాలు నాలుగు అలవాట్లు పాటించండి: చిన్న ఇంగ్లీష్ కథలు గట్టిగా చదవండి, రోజూ 5 కొత్త పదాలను వాక్యాలలో నేర్చుకోండి, స్పష్టమైన ఇంగ్లీష్ ఆడియో వినండి, తప్పుల భయం లేకుండా చిన్న వాక్యాలలో మాట్లాడండి.',
      'hi-IN':
        'रोज़ 20 मिनट चार आदतों का अभ्यास करें: छोटे लेख ज़ोर से पढ़ें, 5 नए शब्द वाक्यों में सीखें, स्पष्ट अंग्रेज़ी ऑडियो सुनें, और छोटी गलतियों से डरे बिना सरल वाक्यों में बोलने का अभ्यास करें।',
      'ta-IN':
        'தினமும் 20 நிமிடங்கள் வாசிப்பு, 5 புதிய சொற்களை வாக்கியங்களில் பயன்படுத்துதல், ஆங்கில உரையாடல் கேட்டல் மற்றும் எளிய வாக்கியங்களில் பேசும் பயிற்சியைச் செய்யுங்கள்.',
    },
  },

  // === Healthcare Awareness (3) ===
  {
    id: 'hc-1',
    category: 'healthcare',
    text: {
      'en-IN': 'How can I maintain good health?',
      'te-IN': 'మంచి ఆరోగ్యాన్ని ఎలా కాపాడుకోవాలి?',
      'hi-IN': 'मैं अच्छा स्वास्थ्य कैसे बनाए रख सकता हूँ?',
      'ta-IN': 'நல்ல ஆரோக்கியத்தை எவ்வாறு பராமரிப்பது?',
    },
    verifiedAnswer: {
      'en-IN':
        'Build steady daily habits: eat balanced meals with grains, pulses, vegetables, and fruits; drink clean water; walk or exercise 30 minutes most days; sleep 7–8 hours; wash hands regularly; and visit a doctor for routine checkups. (Educational awareness only, not medical advice.)',
      'te-IN':
        'రోజువారీ ఆరోగ్య అలవాట్లు: ధాన్యాలు, పప్పులు, కూరగాయలు, పండ్లతో సమతుల్య ఆహారం తినండి; శుభ్రమైన నీరు తాగండి; రోజూ 30 నిమిషాలు నడవండి; 7–8 గంటలు నిద్రపోండి; చేతులు శుభ్రంగా కడుక్కోండి. (ఇది సాధారణ అవగాహన మాత్రమే.)',
      'hi-IN':
        'स्वस्थ रहने के लिए अनाज, दाल, सब्ज़ी और फलों से संतुलित भोजन लें, साफ़ पानी पिएं, रोज़ 30 मिनट टहलें या व्यायाम करें, 7–8 घंटे सोएं और नियमित हाथ धोएं। किसी समस्या में डॉक्टर से परामर्श लें।',
      'ta-IN':
        'சமச்சீரான உணவு, சுத்தமான தண்ணீர், தினமும் 30 நிமிட நடைப்பயிற்சி, 7–8 மணி நேர தூக்கம் மற்றும் கை கழுவுதல் போன்ற பழக்கங்களைப் பின்பற்றவும்.',
    },
  },
  {
    id: 'hc-2',
    category: 'healthcare',
    text: {
      'en-IN': 'What are the benefits of drinking enough water?',
      'te-IN': 'సరిపడా నీరు తాగడం వల్ల కలిగే లాభాలు ఏమిటి?',
      'hi-IN': 'पर्याप्त पानी पीने के क्या फायदे हैं?',
      'ta-IN': 'போதுமான தண்ணீர் குடிப்பதன் நன்மைகள் என்ன?',
    },
    verifiedAnswer: {
      'en-IN':
        'Drinking enough clean water regulates body temperature, supports digestion, protects kidney health, improves focus and energy, and prevents dehydration—especially during hot weather or physical work. Drink boiled or filtered water regularly throughout the day.',
      'te-IN':
        'సరిపడా శుభ్రమైన నీరు తాగడం వల్ల శరీర ఉష్ణోగ్రత సమతుల్యంగా ఉంటుంది, జీర్ణక్రియ మెరుగుపడుతుంది, మూత్రపిండాలు ఆరోగ్యంగా ఉంటాయి, ఏకాగ్రత మరియు శక్తి పెరుగుతాయి, మరియు డీహైడ్రేషన్ నివారించబడుతుంది.',
      'hi-IN':
        'पर्याप्त साफ़ पानी पीने से शरीर का तापमान नियंत्रित रहता है, पाचन ठीक रहता है, किडनी स्वस्थ रहती है, ऊर्जा व एकाग्रता बढ़ती है और गर्मी में निर्जलीकरण (डीहाइड्रेशन) से बचाव होता है।',
      'ta-IN':
        'போதுமான சுத்தமான தண்ணீர் குடிப்பதால் உடல் வெப்பநிலை சீராக இருக்கும், செரிமானம் மேம்படும், சிறுநீரகம் ஆரோக்கியமாக இருக்கும் மற்றும் நீரிழப்பு தவிர்க்கப்படும்.',
    },
  },
  {
    id: 'hc-3',
    category: 'healthcare',
    text: {
      'en-IN': 'How can I maintain personal hygiene?',
      'te-IN': 'వ్యక్తిగత పరిశుభ్రతను ఎలా పాటించాలి?',
      'hi-IN': 'मैं व्यक्तिगत स्वच्छता कैसे बनाए रखूँ?',
      'ta-IN': 'தனிப்பட்ட சுகாதாரத்தை எவ்வாறு பராமரிப்பது?',
    },
    verifiedAnswer: {
      'en-IN':
        'Wash hands with soap before eating and after using the toilet, brush teeth twice a day, bathe daily with clean water, keep nails trimmed, wear clean clothes, cover coughs/sneezes with your elbow, and keep surroundings free of stagnant water.',
      'te-IN':
        'తినే ముందు మరియు మరుగుదొడ్డి తర్వాత సబ్బుతో చేతులు కడుక్కోండి, రోజుకు రెండుసార్లు పళ్ళు తోముకోండి, రోజూ శుభ్రమైన నీటితో స్నానం చేయండి, గోళ్ళను కత్తిరించుకోండి, శుభ్రమైన బట్టలు ధరించండి, దగ్గు/తుమ్ము సమయంలో మోచేతిని అడ్డుపెట్టుకోండి.',
      'hi-IN':
        'खाने से पहले और शौच के बाद साबुन से हाथ धोएं, दिन में दो बार ब्रश करें, रोज़ साफ़ पानी से स्नान करें, नाखून छोटे रखें, साफ़ कपड़े पहनें, और खांसते या छींकते समय मुंह ढकें।',
      'ta-IN':
        'உண்ணும் முன்னும் கழிப்பறைக்குப் பின்னும் சோப்புடன் கை கழுவுங்கள், இருவேளை பல் துலக்குங்கள், தினமும் குளித்து சுத்தமான ஆடை அணியுங்கள்.',
    },
  },

  // === General Knowledge (3) ===
  {
    id: 'gk-1',
    category: 'general_knowledge',
    text: {
      'en-IN': 'What is machine learning?',
      'te-IN': 'మెషిన్ లెర్నింగ్ అంటే ఏమిటి?',
      'hi-IN': 'मशीन लर्निंग क्या है?',
      'ta-IN': 'இயந்திரக் கற்றல் என்றால் என்ன?',
    },
    verifiedAnswer: {
      'en-IN':
        'Machine Learning (ML) is a branch of Artificial Intelligence where computers learn patterns from examples and data instead of following only fixed rules. For example, after seeing thousands of labeled leaf photos, an ML model can recognize plant diseases on a new photo.',
      'te-IN':
        'మెషిన్ లెర్నింగ్ (ML) అనేది AI లో ఒక భాగం. ఇందులో కంప్యూటర్లు స్థిరమైన నియమాల బదులుగా ఉదాహరణలు మరియు డేటా నుండి నేర్చుకుంటాయి. ఉదాహరణకు, వేలాది ఆకుల ఫోటోలను చూసిన మోడల్ కొత్త ఆకులోని రోగాన్ని గుర్తించగలదు.',
      'hi-IN':
        'मशीन लर्निंग (ML) आर्टिफिशियल इंटेलिजेंस की वह शाखा है जिसमें कंप्यूटर निश्चित नियमों के बजाय उदाहरणों और डेटा से पैटर्न सीखते हैं। उदाहरण के लिए, कई पत्तियों की तस्वीरें देखकर मॉडल नई पत्ती की बीमारी पहचान सकता है।',
      'ta-IN':
        'இயந்திரக் கற்றல் (ML) என்பது கணினிகள் தரவு மற்றும் எடுத்துக்காட்டுகளிலிருந்து தாங்களாகவே வடிவங்களைக் கற்றுக்கொள்ளும் AI துறையாகும்.',
    },
  },
  {
    id: 'gk-2',
    category: 'general_knowledge',
    text: {
      'en-IN': 'What is digital literacy?',
      'te-IN': 'డిజిటల్ అక్షరాస్యత అంటే ఏమిటి?',
      'hi-IN': 'डिजिटल साक्षरता क्या है?',
      'ta-IN': 'டிஜிட்டல் எழுத்தறிவு என்றால் என்ன?',
    },
    verifiedAnswer: {
      'en-IN':
        'Digital literacy is the ability to safely use smartphones, computers, and the internet to find information, communicate, access government services, and make digital payments. It includes never sharing OTP or UPI PINs and checking official websites before trusting links.',
      'te-IN':
        'డిజిటల్ అక్షరాస్యత అంటే స్మార్ట్‌ఫోన్, కంప్యూటర్ మరియు ఇంటర్నెట్‌ను సురక్షితంగా ఉపయోగించి సమాచారం తెలుసుకోవడం, ప్రభుత్వ సేవలు పొందడం మరియు డిజిటల్ చెల్లింపులు చేయడం. OTP లేదా UPI PIN ఎవరితోనూ పంచుకోకూడదు.',
      'hi-IN':
        'डिजिटल साक्षरता का अर्थ है स्मार्टफोन, कंप्यूटर और इंटरनेट का सुरक्षित उपयोग करके जानकारी खोजना, सरकारी सेवाएं लेना और डिजिटल भुगतान करना। इसमें OTP या UPI PIN कभी साझा न करने जैसी सुरक्षा आदतें भी शामिल हैं।',
      'ta-IN':
        'டிஜிட்டல் எழுத்தறிவு என்பது ஸ்மார்ட்போன் மற்றும் இணையத்தை பாதுகாப்பாகப் பயன்படுத்தி அரசு சேவைகள் மற்றும் டிஜிட்டல் பரிவர்த்தனைகளை மேற்கொள்ளும் திறனாகும்.',
    },
  },
  {
    id: 'gk-3',
    category: 'general_knowledge',
    text: {
      'en-IN': 'How does the internet work?',
      'te-IN': 'ఇంటర్నెట్ ఎలా పనిచేస్తుంది?',
      'hi-IN': 'इंटरनेट कैसे काम करता है?',
      'ta-IN': 'இணையம் எவ்வாறு செயல்படுகிறது?',
    },
    verifiedAnswer: {
      'en-IN':
        'The internet is a worldwide network connecting billions of phones and computers through fiber-optic cables, towers, and satellites. When you open a website, information is split into small packets, routed through servers using IP addresses, and quickly reassembled on your screen.',
      'te-IN':
        'ఇంటర్నెట్ అనేది ఫైబర్-ఆప్టిక్ కేబుల్స్, టవర్లు మరియు ఉపగ్రహాల ద్వారా కోట్లాది ఫోన్లు మరియు కంప్యూటర్లను కలిపే ప్రపంచవ్యాప్త నెట్‌వర్క్. మీరు ఒక వెబ్‌సైట్ తెరిచినప్పుడు సమాచారం చిన్న ప్యాకెట్లుగా విభజించబడి సర్వర్ల ద్వారా మీ స్క్రీన్‌కు చేరుతుంది.',
      'hi-IN':
        'इंटरनेट फाइबर-ऑप्टिक केबल, मोबाइल टावर और उपग्रहों के ज़रिए दुनिया भर के कंप्यूटर और फ़ोन को जोड़ने वाला नेटवर्क है। वेबसाइट खोलने पर जानकारी छोटे पैकेटों में बंटकर IP पते के सहारे सर्वर से आपके स्क्रीन तक पहुंचती है।',
      'ta-IN':
        'இணையம் என்பது ஃபைபர் கேபிள்கள், கோபுரங்கள் மற்றும் செயற்கைக்கோள்கள் மூலம் கணினிகள் மற்றும் கைபேசிகளை இணைக்கும் உலகளாவிய வலையமைப்பு ஆகும்.',
    },
  },

  // === Career Guidance (2) ===
  {
    id: 'cr-1',
    category: 'career',
    text: {
      'en-IN': 'How can I prepare for interviews?',
      'te-IN': 'ఇంటర్వ్యూలకు ఎలా సిద్ధం కావాలి?',
      'hi-IN': 'मैं इंटरव्यू की तैयारी कैसे करूँ?',
      'ta-IN': 'நேர்முகத் தேர்வுக்கு எவ்வாறு தயாராவது?',
    },
    verifiedAnswer: {
      'en-IN':
        'Research the role and organization, practice a clear 60-second self-introduction, prepare real examples of your projects or problem-solving, revise core fundamentals, dress neatly, and arrive early with copies of your resume and questions to ask the interviewer.',
      'te-IN':
        'ఉద్యోగ పాత్ర మరియు సంస్థ గురించి తెలుసుకోండి, 60 సెకన్ల స్పష్టమైన స్వీయ-పరిచయం సిద్ధం చేసుకోండి, మీ ప్రాజెక్టుల ఉదాహరణలు ప్రాక్టీస్ చేయండి, మూల అంశాలను పునశ్చరణ చేసుకోండి మరియు రెజ్యూమ్ కాపీలతో సమయానికి చేరుకోండి.',
      'hi-IN':
        'पद और कंपनी के बारे में पहले जानें, 60 सेकंड का स्पष्ट परिचय तैयार करें, अपने प्रोजेक्ट्स और समस्या सुलझाने के उदाहरण याद रखें, बुनियादी विषय दोहराएं और समय से पहले रिज़्यूमे की प्रतियां लेकर जाएं।',
      'ta-IN':
        'பணி மற்றும் நிறுவனம் பற்றி அறிக, 60 விநாடி சுய அறிமுகத்தை பயிற்சி செய்யுங்கள், முக்கிய அடிப்படைகளைத் திருப்புங்கள் மற்றும் நேர்த்தியாக நேரத்திற்குச் செல்லுங்கள்.',
    },
  },
  {
    id: 'cr-2',
    category: 'career',
    text: {
      'en-IN': 'Which skills are important for getting a job?',
      'te-IN': 'ఉద్యోగం పొందడానికి ఏ నైపుణ్యాలు ముఖ్యం?',
      'hi-IN': 'नौकरी पाने के लिए कौन से कौशल महत्वपूर्ण हैं?',
      'ta-IN': 'வேலை பெறுவதற்கு முக்கியமான திறன்கள் எவை?',
    },
    verifiedAnswer: {
      'en-IN':
        'Strong employers look for both core technical/job skills (digital tools, Excel, domain knowledge, or coding) and workplace skills: clear communication, teamwork, problem-solving, punctuality, adaptability, and willingness to keep learning.',
      'te-IN':
        'ఉద్యోగదాతలు సాంకేతిక నైపుణ్యాలతో పాటు (డిజిటల్ టూల్స్, ఎక్సెల్, కోడింగ్ లేదా సంబంధిత విషయ పరిజ్ఞానం) మంచి కమ్యూనికేషన్, టీమ్‌వర్క్, సమస్య పరిష్కారం, సమయపాలన మరియు కొత్త విషయాలు నేర్చుకునే ఆసక్తిని చూస్తారు.',
      'hi-IN':
        'नियोक्ता तकनीकी कौशल (डिजिटल टूल, एक्सेल, कोडिंग या विषय ज्ञान) के साथ-साथ स्पष्ट संवाद (कम्युनिकेशन), टीमवर्क, समस्या समाधान, समय की पाबंदी और लगातार सीखने की क्षमता को महत्व देते हैं।',
      'ta-IN':
        'தொழில்நுட்பத் திறன்களுடன் (டிஜிட்டல் கருவிகள், எக்செல், நிரலாக்கம்) தெளிவான தொடர்பாடல், குழுப்பணி, சிக்கல் தீர்த்தல் மற்றும் நேரந்தவறாமை மிகவும் முக்கியம்.',
    },
  },
];

export function findCachedQuickAnswer(
  questionText: string,
  language: LanguageCode
): string | null {
  const norm = questionText.trim().toLowerCase().replace(/[?.!,।]/g, '').trim();
  if (!norm) return null;
  for (const item of QUICK_QUESTIONS) {
    for (const val of Object.values(item.text)) {
      const cand = val.trim().toLowerCase().replace(/[?.!,।]/g, '').trim();
      if (cand === norm) {
        return item.verifiedAnswer[language];
      }
    }
  }
  return null;
}
