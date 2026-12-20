import { KnowledgeDoc } from '../types/saarthi';

/**
 * Verified local reference knowledge base for Saarthi AI.
 * Grounded facts only — users are reminded to verify live deadlines/amounts on official portals.
 */
export const SEED_KNOWLEDGE_BASE: KnowledgeDoc[] = [
  // ================= A. GOVERNMENT SCHEMES =================
  {
    id: 'scheme-pm-kisan',
    title: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
    category: 'government_schemes',
    language: 'multi',
    region: 'India (Central Government)',
    keywords: [
      'pm kisan', 'pm-kisan', 'kisan', 'farmer', 'samman nidhi', '6000', 'agriculture money',
      'రైతు', 'పీఎం కిసాన్', 'కిసాన్', 'किसान', 'पीएम किसान', 'விவசாயி', 'பிஎம் கிசான்',
    ],
    purpose:
      'Provides direct income support to landholding farmer families to help meet agricultural and domestic expenses.',
    eligibility:
      'Landholding farmer families with cultivable land recorded in state/UT land records (subject to exclusion categories such as institutional landholders, constitutional post holders, and income-tax payers).',
    benefits:
      'Rs. 6,000 per year transferred directly into Aadhaar-linked bank accounts (DBT) in three equal installments of Rs. 2,000 every four months.',
    documents:
      'Aadhaar card, landholding ownership documents, Aadhaar-seeded bank account passbook, and completed e-KYC.',
    howToApply:
      'Register online at pmkisan.gov.in using Farmer Corner -> New Farmer Registration, or visit a nearby Common Service Centre (CSC) or local agriculture/revenue officer. e-KYC is mandatory.',
    officialUrl: 'https://pmkisan.gov.in/',
    lastVerified: '2025-12',
    summary:
      'Central income-support scheme giving eligible landholding farmer families Rs. 6,000 annually in three DBT installments of Rs. 2,000.',
  },
  {
    id: 'scheme-nsp-scholarships',
    title: 'National Scholarship Portal (NSP) – Central & Pre/Post-Matric Scholarships',
    category: 'government_schemes',
    language: 'multi',
    region: 'India (Central Government)',
    keywords: [
      'student', 'scholarship', 'nsp', 'pre matric', 'post matric', 'merit', 'education scheme',
      'student scheme', 'college', 'school', 'fee', 'విద్యార్థి', 'స్కాలర్‌షిప్', 'ప్రభుత్వ పథకాలు',
      'छात्र', 'छात्रवृत्ति', 'विद्यार्थी', 'स्कॉलरशिप', 'மாணவர்', 'கல்வி உதவித்தொகை',
    ],
    purpose:
      'Single digital portal uniting central, UGC, AICTE, and state student scholarship schemes to prevent dropouts and support higher education.',
    eligibility:
      'Students enrolled in recognized schools, colleges, or universities meeting scheme-specific criteria such as family income limits, academic percentage, category (SC/ST/OBC/EWS/Minority/PwD), or merit rank.',
    benefits:
      'Covers tuition reimbursement, maintenance allowance, or annual cash grants directly to the student’s bank account (DBT), depending on the specific scholarship.',
    documents:
      'Aadhaar card (or OTR – One Time Registration), bank passbook linked with Aadhaar, previous academic marksheet, income certificate, caste/community certificate if applicable, bonafide student certificate from institute.',
    howToApply:
      'Complete One Time Registration (OTR) on scholarships.gov.in, select eligible schemes, fill application details, upload required certificates, and get institute verification.',
    officialUrl: 'https://scholarships.gov.in/',
    lastVerified: '2025-12',
    summary:
      'Unified Government of India portal for Pre-Matric, Post-Matric, Merit-cum-Means, and AICTE/UGC scholarships via One Time Registration (OTR).',
  },
  {
    id: 'scheme-ap-talliki-vandanam',
    title: 'Andhra Pradesh Student Financial Support (Post-Matric & School Support)',
    category: 'government_schemes',
    language: 'multi',
    region: 'Andhra Pradesh',
    keywords: [
      'andhra pradesh', 'ap', 'student', 'talliki vandanam', 'vidya deevena', 'vasathi deevena',
      'school scholarship', 'jnanabhumi', 'ఆంధ్రప్రదేశ్', 'తల్లికి వందనం', 'విద్యా దీవెన', 'జ్ఞానభూమి',
      'आंध्र प्रदेश', 'छात्र योजना',
    ],
    purpose:
      'State education assistance initiatives in Andhra Pradesh designed to help families keep school children and college students in education without financial burden.',
    eligibility:
      'Resident students of Andhra Pradesh meeting household income, attendance, and land/utility limits notified by the AP Social Welfare and School Education departments for the active academic year.',
    benefits:
      'Supports tuition fee reimbursement for higher education (via Jnanabhumi portal) and direct school-support grants under active AP state education schemes.',
    documents:
      'Student & parent Aadhaar cards, rice card / income certificate, bank account details linked to Aadhaar, caste certificate (if applicable), study/bonafide certificate, and attendance confirmation.',
    howToApply:
      'Apply or verify eligibility through the AP Jnanabhumi portal (jnanabhumi.ap.gov.in), school/college office, or nearest Village/Ward Secretariat (Grama/Ward Sachivalayam). Verify current academic year guidelines on the official portal.',
    officialUrl: 'https://jnanabhumi.ap.gov.in/',
    lastVerified: '2025-12',
    summary:
      'Andhra Pradesh state student support accessed through Jnanabhumi and Grama/Ward Sachivalayams; confirm current scheme names and yearly amounts on the official portal.',
  },
  {
    id: 'scheme-pm-jay',
    title: 'Ayushman Bharat – PM-JAY (Health Protection Scheme)',
    category: 'government_schemes',
    language: 'multi',
    region: 'India (Central Government)',
    keywords: [
      'ayushman bharat', 'pmjay', 'pm-jay', 'health insurance', 'hospital', '5 lakh', 'medical card',
      'aarogyasri', 'ఆరోగ్యశ్రీ', 'ఆయుష్మాన్ భారత్', 'आयुष्मान भारत', 'स्वास्थ्य बीमा', 'ஆயுஷ்மான்',
    ],
    purpose:
      'Provides cashless secondary and tertiary hospitalization coverage to vulnerable families and eligible senior citizens (70+).',
    eligibility:
      'Families identified under SECC deprivation/occupational criteria, eligible state-integrated lists (such as Dr. NTR Vaidya Seva / Aarogyasri in AP where converged), and all Indian citizens aged 70+ under the expanded senior citizen coverage.',
    benefits:
      'Health coverage of up to Rs. 5 lakh per eligible family per year for empanelled public and private hospitals across India (separate top-up rules apply to senior citizens aged 70+).',
    documents:
      'Aadhaar card, ration card or family ID, and PM-JAY / Ayushman card verification via mobile number.',
    howToApply:
      'Check eligibility at beneficiary.nha.gov.in or through the Ayushman App, or visit an empanelled hospital Ayushman Mitra desk / CSC centre to generate the card.',
    officialUrl: 'https://beneficiary.nha.gov.in/',
    lastVerified: '2025-12',
    summary:
      'Cashless hospital treatment cover up to Rs. 5 lakh per eligible family per year across empanelled hospitals in India.',
  },
  {
    id: 'scheme-pm-awas',
    title: 'PM Awas Yojana (PMAY – Gramin & Urban)',
    category: 'government_schemes',
    language: 'multi',
    region: 'India (Central Government)',
    keywords: [
      'pmay', 'pm awas', 'housing', 'house scheme', 'pucca house', 'home subsidy',
      'ఇల్లు', 'గృహ నిర్మాణం', 'पीएम आवास', 'आवास योजना', 'வீடு திட்டம்',
    ],
    purpose:
      'Helps houseless households and families living in kutcha/dilapidated houses construct or purchase a basic pucca home with toilet and essential utilities.',
    eligibility:
      'Identified rural families under PMAY-G survey/SECC criteria and eligible EWS/LIG/MIG households in urban areas under PMAY-U 2.0 who do not already own a pucca house.',
    benefits:
      'Direct financial assistance for construction in rural areas (PMAY-G) and interest subsidy / beneficiary-led construction support in urban areas (PMAY-U). Exact grant amounts vary by plains/hilly region and active phase guidelines.',
    documents:
      'Aadhaar card, bank account details, income proof/self-declaration, land/site ownership proof (if constructing), and ration card/job card if applicable.',
    howToApply:
      'Rural residents check and enroll through Gram Panchayat / Awaas+ / pmayg.nic.in; urban residents apply via pmay-urban.gov.in or municipal offices.',
    officialUrl: 'https://pmay-urban.gov.in/',
    lastVerified: '2025-12',
    summary:
      'Affordable pucca housing assistance for eligible rural (PMAY-G) and urban (PMAY-U) families without a permanent house.',
  },
  {
    id: 'scheme-mgnrega',
    title: 'MGNREGA (Mahatma Gandhi National Rural Employment Guarantee Act)',
    category: 'government_schemes',
    language: 'multi',
    region: 'India (Rural Employment)',
    keywords: [
      'mgnrega', 'nrega', 'job card', '100 days', 'employment', 'rural work', 'wage',
      'ఉపాధి హామీ', 'జాబ్ కార్డు', 'मनरेगा', 'रोजगार गारंटी', '100 दिन काम', 'வேலை வாய்ப்பு',
    ],
    purpose:
      'Legally guarantees livelihood security in rural areas by providing at least 100 days of unskilled manual wage employment per financial year to every rural household whose adult members volunteer.',
    eligibility:
      'Adult members of any rural household willing to perform unskilled manual work registered with the local Gram Panchayat.',
    benefits:
      'At least 100 days of guaranteed paid work per year (state-notified wage rates), paid directly into bank/post office accounts, plus unemployment allowance rules if work is not provided within 15 days of demand.',
    documents:
      'Proof of residence, Aadhaar card, photograph, and bank/post office passbook for Job Card issuance.',
    howToApply:
      'Submit an application (written or oral) to the local Gram Panchayat to obtain a Job Card, then submit a work demand slip whenever employment is needed.',
    officialUrl: 'https://nrega.nic.in/',
    lastVerified: '2025-12',
    summary:
      'Legal guarantee of up to 100 days of paid unskilled manual work per rural household per financial year via Gram Panchayat Job Card.',
  },
  {
    id: 'scheme-pmkvy-mudra',
    title: 'PMKVY (Skill Training) & PM Mudra Yojana (Small Business Loans)',
    category: 'government_schemes',
    language: 'multi',
    region: 'India (Central Government)',
    keywords: [
      'pmkvy', 'skill india', 'training', 'employment', 'mudra', 'loan', 'business', 'women entrepreneur',
      'ఉద్యోగం', 'రుణం', 'ముద్ర', 'నైపుణ్య శిక్షణ', 'मुद्रा लोन', 'कौशल विकास', 'महिला उद्यम',
    ],
    purpose:
      'PMKVY provides free industry-relevant short-term skill training and certification; PM Mudra Yojana enables collateral-free micro-enterprise loans for small shops, artisans, and women entrepreneurs.',
    eligibility:
      'PMKVY: Unemployed youth or school/college dropouts with Aadhaar and bank account. Mudra: Non-corporate, non-farm small/micro businesses needing formal credit.',
    benefits:
      'PMKVY offers free certified vocational training and placement support. Mudra offers tiered business loans (Shishu, Kishor, Tarun, and Tarun Plus categories) through participating banks/NBFCs.',
    documents:
      'Aadhaar card, PAN (for Mudra), bank passbook, passport photo, simple business plan or shop estimate (for Mudra).',
    howToApply:
      'For PMKVY visit skillindiadigital.gov.in; for Mudra approach any participating bank branch or apply through udyamimitra.in / Jansamarth portal.',
    officialUrl: 'https://www.skillindiadigital.gov.in/',
    lastVerified: '2025-12',
    summary:
      'Free certified skill training through Skill India Digital (PMKVY) and collateral-free micro-business loans via PM Mudra Yojana.',
  },
  {
    id: 'scheme-women-ssy-lakhpati',
    title: 'Women & Girl Child Schemes: Sukanya Samriddhi Yojana & Self-Help Support',
    category: 'government_schemes',
    language: 'multi',
    region: 'India (Central & State)',
    keywords: [
      'women', 'girl child', 'sukanya samriddhi', 'ssy', 'lakhpati didi', 'shg', 'beti bachao',
      'మహిళలు', 'సుకున్య సమృద్ధి', 'ఆడపిల్ల', 'महिला सशक्तिकरण', 'सुकन्या समृद्धि', 'लखपति दीदी',
      'பெண்கள்', 'சுகன்யா சம்ரித்தி',
    ],
    purpose:
      'Promotes long-term financial security for girl children (Sukanya Samriddhi Yojana) and income-generation through women Self-Help Groups (Lakhpati Didi / DAY-NRLM).',
    eligibility:
      'SSY: Parents/legal guardians can open an account for a girl child below 10 years of age. SHG livelihood programs: Rural women enrolled in recognized Self-Help Groups.',
    benefits:
      'SSY offers government-backed high small-savings interest rates (revised quarterly by the Ministry of Finance) and tax benefits under applicable rules, maturing for education/future needs.',
    documents:
      'Girl child birth certificate, parent/guardian Aadhaar and PAN, identity and address proof, and initial deposit (minimum Rs. 250/year to keep account active).',
    howToApply:
      'Open SSY at any post office or authorized public/private bank branch. For SHG programs contact the village organization or Grama/Ward Sachivalayam.',
    officialUrl: 'https://www.nsiindia.gov.in/',
    lastVerified: '2025-12',
    summary:
      'Small-savings scheme for girl children under 10 (Sukanya Samriddhi Yojana) and women livelihood support through Self-Help Groups.',
  },
  {
    id: 'scheme-ap-annadata-arogyasri',
    title: 'Andhra Pradesh State Welfare Highlights (Agriculture & Healthcare)',
    category: 'government_schemes',
    language: 'multi',
    region: 'Andhra Pradesh',
    keywords: [
      'annadata sukhibhava', 'ntr vaidya seva', 'aarogyasri', 'ap schemes', 'andhra schemes',
      'ap farmer', 'free health ap', 'అన్నదాత సుఖీభవ', 'వైద్య సేవ', 'ఆరోగ్యశ్రీ', 'आंध्र प्रदेश योजना',
    ],
    purpose:
      'Key state-level portals in Andhra Pradesh supporting farmer families and cashless medical care alongside central schemes.',
    eligibility:
      'Permanent residents of Andhra Pradesh verified through land records (for farmer assistance) or Rice Card / family income criteria (for state health coverage). Always verify active eligibility rules for the current year.',
    benefits:
      'Farmer support complements PM-KISAN DBT support; Dr. NTR Vaidya Seva (Aarogyasri) provides cashless surgical and medical procedures at network hospitals across AP and neighboring states.',
    documents:
      'Aadhaar card, AP Rice Card, Pattadar Passbook / land records (for farmers), and Aadhaar-seeded bank passbook.',
    howToApply:
      'Visit your nearest Grama / Ward Sachivalayam or official portals (gsws-nbm.ap.gov.in and drntrvaidyaseva.ap.gov.in).',
    officialUrl: 'https://drntrvaidyaseva.ap.gov.in/',
    lastVerified: '2025-12',
    summary:
      'AP farmer assistance and Dr. NTR Vaidya Seva (Aarogyasri) cashless health portal managed through Grama/Ward Sachivalayams.',
  },

  // ================= B. AGRICULTURE =================
  {
    id: 'agri-soil-water',
    title: 'Soil Health Card, Drip Irrigation & Water Conservation',
    category: 'agriculture',
    language: 'multi',
    region: 'India',
    keywords: [
      'soil', 'water', 'drip irrigation', 'farming', 'crop', 'fertilizer', 'conservation', 'kharif', 'rabi',
      'నేల', 'పంట', 'సాగునీరు', 'డ్రిప్', 'मिट्टी', 'सिंचाई', 'फसल', 'खेत', 'மண்', 'விவசாயம்',
    ],
    purpose:
      'Helps farmers test soil nutrients, reduce excess fertilizer cost, and conserve irrigation water using micro-irrigation.',
    eligibility: 'All farmers can request Soil Health Cards; micro-irrigation subsidies apply under state/PMKSY guidelines.',
    benefits:
      'Soil testing identifies N-P-K, pH, and micronutrients so farmers apply balanced fertilizers. Drip irrigation delivers water directly to roots, saving water and improving crop uniformity. Mulching and rainwater harvesting reduce soil erosion.',
    documents: 'Land record (survey number/passbook), Aadhaar card, and mobile number.',
    howToApply:
      'Soil samples are submitted through local Rythu Seva Kendras / Krishi Vigyan Kendras (KVK) or checked on soilhealth.dac.gov.in. Apply for drip irrigation through state horticulture departments (PMKSY).',
    officialUrl: 'https://soilhealth.dac.gov.in/',
    lastVerified: '2025-12',
    summary:
      'Balanced soil-nutrient testing via Soil Health Card and water-saving drip irrigation under PMKSY/state horticulture support.',
  },
  {
    id: 'agri-pmfby-kcc',
    title: 'PMFBY Crop Insurance & Kisan Credit Card (KCC)',
    category: 'agriculture',
    language: 'multi',
    region: 'India',
    keywords: [
      'crop insurance', 'pmfby', 'kcc', 'kisan credit card', 'rain damage', 'flood', 'drought',
      'పంట బీమా', 'కిసాన్ క్రెడిట్ కార్డ్', 'फसल बीमा', 'केसीसी', 'பயிர் காப்பீடு',
    ],
    purpose:
      'Protects farmers against financial losses from natural calamities/pests (PMFBY) and provides affordable short-term crop loans (KCC).',
    eligibility: 'Cultivating farmers including tenant farmers/sharecroppers in notified crop areas.',
    benefits:
      'Under PMFBY, farmers pay low capped premium shares (generally 2% Kharif, 1.5% Rabi, 5% commercial/horticultural crops). KCC gives timely working capital at subsidized interest rates with prompt-repayment incentives.',
    documents: 'Aadhaar card, bank passbook, land records or tenancy agreement, and sowing certificate.',
    howToApply:
      'Enroll for crop insurance at pmfby.gov.in, bank branch, or CSC before seasonal cutoff dates. Apply for KCC at your local bank or cooperative society.',
    officialUrl: 'https://pmfby.gov.in/',
    lastVerified: '2025-12',
    summary:
      'Low-premium crop loss protection via PMFBY and subsidized short-term farming credit via Kisan Credit Card.',
  },

  // ================= C. HEALTHCARE AWARENESS =================
  {
    id: 'health-preventive-basics',
    title: 'Preventive Healthcare, Hygiene, Hydration & Nutrition Basics',
    category: 'healthcare',
    language: 'multi',
    region: 'General Awareness',
    keywords: [
      'health', 'hygiene', 'nutrition', 'water', 'ors', 'handwash', 'preventive', 'diet', 'fever', 'doctor',
      'ఆరోగ్యం', 'పోషకాహారం', 'పరిశుభ్రత', 'జ్వరం', 'स्वास्थ्य', 'पोषण', 'स्वच्छता', 'बुखार', 'சுகாதாரம்',
    ],
    purpose:
      'General public health awareness to reduce preventable illnesses. This information is educational and does NOT diagnose diseases or prescribe medicine.',
    benefits:
      'Key habits: wash hands with soap before eating and after toilet use; drink boiled or safely filtered water; eat a balanced plate with grains, pulses/eggs/milk, seasonal vegetables, and fruits; prevent mosquito breeding by emptying stagnant water weekly; complete recommended child immunizations at local PHCs/Anganwadis. For mild dehydration/diarrhea, clean Oral Rehydration Solution (ORS) helps maintain fluids.',
    howToApply:
      'Seek immediate professional medical attention at a Primary Health Centre (PHC), hospital, or call emergency helpline 108/112 if there is high persistent fever, breathing difficulty, chest pain, severe bleeding, confusion, fainting, persistent vomiting, or signs of severe dehydration.',
    officialUrl: 'https://www.nhp.gov.in/',
    lastVerified: '2025-12',
    summary:
      'Everyday preventive habits (handwashing, safe drinking water, balanced nutrition, immunization, mosquito control) and warning signs requiring a doctor.',
  },
  {
    id: 'health-human-heart',
    title: 'How the Human Heart Works (Simple Biology)',
    category: 'healthcare',
    language: 'multi',
    region: 'Education / Biology',
    keywords: [
      'heart', 'blood', 'circulation', 'oxygen', 'pump', 'artery', 'vein', 'heartbeat', 'chambers',
      'గుండె', 'రక్త ప్రసరణ', 'మానవ గుండె', 'हृदय', 'दिल', 'रक्त संचार', 'இதயம்',
    ],
    purpose: 'Clear educational explanation of the human heart and blood circulation.',
    benefits:
      'The human heart is a muscular organ roughly the size of a clenched fist that pumps blood throughout the body. It has four chambers: two upper receiving chambers (left and right atria) and two lower pumping chambers (left and right ventricles). Deoxygenated blood enters the right atrium, goes to the right ventricle, and is pumped to the lungs to pick up oxygen. Oxygen-rich blood returns to the left atrium, moves to the left ventricle, and is pumped through arteries to deliver oxygen and nutrients to the entire body. Valves prevent blood from flowing backward.',
    lastVerified: '2025-12',
    summary:
      'Four-chamber muscular pump circulating oxygen-poor blood to the lungs and oxygen-rich blood to the entire body through arteries, veins, and one-way valves.',
  },

  // ================= D. EDUCATION & TECHNOLOGY =================
  {
    id: 'tech-ai-ml',
    title: 'Artificial Intelligence (AI) & Machine Learning (ML)',
    category: 'technology',
    language: 'multi',
    region: 'General Knowledge',
    keywords: [
      'artificial intelligence', 'ai', 'machine learning', 'ml', 'deep learning', 'neural network',
      'ఆర్టిఫిషియల్ ఇంటెలిజెన్స్', 'కృత్రిమ మేధస్సు', 'ఏఐ', 'आर्टिफिशियल इंटेलिजेंस', 'कृत्रिम बुद्धिमत्ता',
      'மனித', 'செயற்கை நுண்ணறிவு',
    ],
    purpose: 'Simple introduction to Artificial Intelligence and Machine Learning with everyday examples.',
    benefits:
      'Artificial Intelligence (AI) is the branch of computer science that builds systems able to perform tasks that normally need human intelligence—such as understanding language, recognizing images, translating text, or making predictions. Everyday examples: voice assistants, language translators (Telugu–Hindi–English), spam email filters, crop-disease photo detectors, and medical scan support tools. Machine Learning (ML) is a key part of AI where computers learn patterns directly from example data rather than following only fixed rules (for example, showing thousands of cat/dog photos so the system learns to classify new images).',
    lastVerified: '2025-12',
    summary:
      'AI enables machines to understand language, images, and patterns; ML is the subfield where systems learn from example data instead of hard-coded rules.',
  },
  {
    id: 'edu-python',
    title: 'Python Programming Language – Basics & Applications',
    category: 'education',
    language: 'multi',
    region: 'Computer Science Education',
    keywords: [
      'python', 'programming', 'coding', 'code', 'software', 'language', 'script',
      'పైథాన్', 'ప్రోగ్రామింగ్', 'కోడింగ్', 'पायथन', 'प्रोग्रामिंग', 'பைதான்',
    ],
    purpose: 'Beginner-friendly explanation of Python programming and why it is popular for students.',
    benefits:
      'Python is a high-level, easy-to-read programming language created by Guido van Rossum. Because its syntax reads almost like plain English, it is one of the best first languages for students. Common uses include web development (Django, FastAPI), data analysis, automation scripts, science/math research, and Artificial Intelligence / Machine Learning. Simple example: `name = "Asha"; print("Hello,", name)` prints `Hello, Asha`.',
    officialUrl: 'https://www.python.org/',
    lastVerified: '2025-12',
    summary:
      'Beginner-friendly, readable programming language widely used for web apps, data science, automation, and AI.',
  },
  {
    id: 'tech-digital-safety',
    title: 'Digital Literacy, UPI Safety & Cybersecurity Awareness',
    category: 'technology',
    language: 'multi',
    region: 'India Digital Safety',
    keywords: [
      'cybersecurity', 'otp', 'scam', 'fraud', 'upi', 'password', 'phishing', 'internet safety', '1930',
      'సైబర్', 'ఓటీపీ', 'మోసం', 'యూపీఐ', 'साइबर सुरक्षा', 'ओटीपी', 'धोखाधड़ी', 'இணைய பாதுகாப்பு',
    ],
    purpose: 'Practical tips to stay safe from online scams, phishing links, and digital payment fraud.',
    benefits:
      'Golden rules: never share your OTP, UPI PIN, ATM PIN, or CVV with anyone on a phone call or message. Remember that you NEVER need to enter your UPI PIN to receive money—PIN is only for sending money. Avoid clicking unknown APK files or lottery/KYC-update SMS links. Use strong unique passwords and enable two-factor authentication. If digital financial fraud occurs in India, immediately report to the National Cyber Crime Helpline 1930 or cybercrime.gov.in.',
    officialUrl: 'https://cybercrime.gov.in/',
    lastVerified: '2025-12',
    summary:
      'Never share OTP/UPI PIN, never enter PIN to receive money, avoid unknown links, and call 1930 immediately if cyber fraud happens.',
  },
  {
    id: 'edu-career-competitive',
    title: 'Competitive Exams, Free Learning Resources & Study Tips',
    category: 'education',
    language: 'multi',
    region: 'India Education',
    keywords: [
      'exam', 'career', 'study', 'swayam', 'ncert', 'diksha', 'nptel', 'upsc', 'ssc', 'jee', 'neet',
      'పరీక్షలు', 'కెరీర్', 'చదువు', 'ఎన్‌సిఇఆర్‌టి', 'प्रतियोगी परीक्षा', 'करियर', 'एनसीईआरटी', 'படிப்பு',
    ],
    purpose: 'Official free learning platforms and structured study habits for school and college students.',
    benefits:
      'Free official resources: DIKSHA (diksha.gov.in) for school textbooks & interactive lessons in regional languages; NCERT e-books (ncert.nic.in) for foundational concepts; SWAYAM & NPTEL (swayam.gov.in) for free college/engineering courses. Good study routine: build fundamentals first, break topics into 25–45 minute focus blocks, practice previous-year papers, and revise regularly instead of last-minute cramming.',
    officialUrl: 'https://swayam.gov.in/',
    lastVerified: '2025-12',
    summary:
      'Free official Indian learning portals (DIKSHA, NCERT, SWAYAM, NPTEL) and practical study methods for exams and careers.',
  },
];
