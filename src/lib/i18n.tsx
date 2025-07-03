
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';

// List of all supported languages
export const languageList = [
    { code: 'en', name: 'English', nativeName: 'English' },
    { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া' },
    { code: 'bn', name: 'Bengali', nativeName: 'বাংলা' },
    { code: 'brx', name: 'Bodo', nativeName: 'बोड़ो' },
    { code: 'doi', name: 'Dogri', nativeName: 'डोगरी' },
    { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી' },
    { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
    { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
    { code: 'ks', name: 'Kashmiri', nativeName: 'कश्मीरी' },
    { code: 'kok', name: 'Konkani', nativeName: 'कोंकणी' },
    { code: 'mai', name: 'Maithili', nativeName: 'मैथिली' },
    { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം' },
    { code: 'mni', name: 'Manipuri', nativeName: 'মৈতৈলোন্' },
    { code: 'mr', name: 'Marathi', nativeName: 'मराठी' },
    { code: 'ne', name: 'Nepali', nativeName: 'नेपाली' },
    { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ' },
    { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ' },
    { code: 'sa', name: 'Sanskrit', nativeName: 'संस्कृतम्' },
    { code: 'sat', name: 'Santali', nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ' },
    { code: 'sd', name: 'Sindhi', nativeName: 'सिन्धी' },
    { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
    { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
    { code: 'ur', name: 'Urdu', nativeName: 'اُردُو' }
] as const;


const languageCodes = languageList.map(l => l.code);
export type Language = typeof languageCodes[number];

type Translations = {
  [key: string]: string | any;
};

const enTranslations: Translations = {
    dashboard: 'Dashboard',
    updates: 'Updates',
    reportIssue: 'Report Issue',
    summary: 'Summary',
    visuals: 'Visuals',
    profile: 'Profile',
    searchPlaceholder: 'Search area, event, or keyword...',
    signIn: 'Sign In',
    citySense: 'CitySense',
    welcomeToCitySense: 'Welcome to CitySense',
    welcomeSubtitle: 'The living pulse of your city. We leverage advanced AI to provide real-time insights, helping you stay informed and make smarter decisions every day.',
    exploreLiveUpdates: 'Explore Live Updates',
    keyApplications: 'Key Applications',
    urbanMobility: 'Urban Mobility',
    urbanMobilityDesc: 'Real-time updates on traffic, public transport, and road closures.',
    civicEngagement: 'Civic Engagement',
    civicEngagementDesc: 'Stay informed about local issues like waterlogging and power outages.',
    publicSafety: 'Public Safety',
    publicSafetyDesc: 'Receive timely alerts about public events, protests, or other situations.',
    communityAwareness: 'Community Awareness',
    communityAwarenessDesc: 'Discover local community events, festivals, and gatherings.',
    userSince: 'CitySense user since 2024. Active reporter for the Koramangala area.',
    editProfile: 'Edit Profile',
    reportAnIssue: 'Report an Issue',
    reportAnIssueDesc: 'Fill out the form below to report an event or issue in the city.',
    description: 'Description',
    descriptionPlaceholder: 'Provide a detailed description of the event or issue...',
    eventType: 'Event Type',
    eventTypePlaceholder: 'Select an event type',
    traffic: 'Traffic',
    civicIssue: 'Civic Issue (e.g., waterlogging, potholes)',
    publicEvent: 'Public Event (e.g., protest, festival)',
    other: 'Other',
    location: 'Location',
    locationPlaceholder: 'e.g., Koramangala 5th Block',
    locationDesc: 'Be as specific as possible.',
    uploadMedia: 'Upload Media',
    uploadMediaDesc: 'Upload a relevant image or video (optional).',
    submitReport: 'Submit Report',
    submitting: 'Submitting...',
    reportSubmitted: 'Report Submitted!',
    reportSubmittedDesc: 'Thank you for helping improve Bengaluru. Your report is being processed.',
    searchCityPlaceholder: 'Enter a city or neighborhood...',
    search: 'Search',
    initializing: 'Initializing...',
    requestingLocation: 'Requesting location access...',
    fetchingUpdatesFor: 'Fetching updates for',
    locationAccessDenied: 'Location Access Denied',
    locationAccessDeniedDesc: 'Please search for a location manually.',
    geolocationNotSupported: 'Geolocation Not Supported',
    geolocationNotSupportedDesc: 'Please search for a location manually.',
    invalidSearch: 'Invalid Search',
    invalidSearchDesc: 'Please enter a location.',
    noUpdatesFound: 'No updates found for this location.',
    showingUpdates: 'Showing {{count}} updates',
    viewSource: 'View Source',
    detailedSummary: 'Detailed Summary',
    resolutionSteps: 'Resolution Steps',
    error: 'Error',
    errorFetchSummary: 'Could not fetch event summary.',
    errorFetchUpdates: 'Could not fetch news updates. Please try again later.',
    showingDefault: 'Location access denied. Showing default results for Bengaluru.',
    aboutCitySense: 'About CitySense',
    aboutSubtitle: 'The technology behind the pulse of Bengaluru.',
    ourMission: 'Our Mission',
    missionP1: 'CitySense aims to bridge the gap between citizens and city administration by creating a transparent, real-time data ecosystem. We believe that by providing accessible, actionable information about urban events, we can empower individuals to make smarter decisions and foster a more collaborative approach to city management.',
    missionP2: 'From navigating daily commutes to understanding local civic issues, CitySense is your intelligent guide to the dynamic landscape of Bengaluru.',
    techStack: 'Technology Stack',
    techStackDesc: 'The core technologies that power the CitySense platform.',
    dataSources: 'Data Sources',
    dataSourcesP1: "The city updates and event summaries in this demonstration are generated by a powerful AI model (Google's Gemini) to simulate a real-time smart city platform. While designed to be realistic and context-aware, the information presented is illustrative and not based on live news feeds.",
    dataSourcesP2: 'In a production environment, CitySense would integrate with official municipal data streams, public transit APIs, and verified citizen reports to provide accurate, real-world information.',
    contactUs: 'Contact Us',
    contactUsP1: 'For inquiries, partnerships, or feedback, please reach out to us at:',
    adminTitle: 'Admin Moderator Panel',
    adminDesc: 'Review and manage user-submitted reports.',
    reporterId: 'Reporter ID',
    summaryTitle: 'Event Summary',
    summaryDesc: 'This page provides a summary of events.',
    visualsTitle: 'Data Visualizations',
    visualsDesc: 'This page displays visual data representations.',
    comingSoon: 'Content coming soon.',
    category: 'Category',
    status: 'Status',
    media: 'Media',
    actions: 'Actions',
    approve: 'Approve',
    flagForReview: 'Flag for Review',
    remove: 'Remove',
    language: "Language",
    english: "English",
    hindi: "Hindi",
    telugu: "Telugu",
    refreshingFeedTitle: 'Refreshing Feed...',
    refreshingFeedDesc: 'Fetching the latest updates for you.',
    techStackList: ["Next.js", "React", "Tailwind CSS", "Firebase", "Firestore", "Gemini AI", "Google Maps API"],
    toggleMenu: 'Toggle Menu',
    toggleTheme: 'Toggle theme',
    status: {
        pending: 'Pending',
        approved: 'Approved',
        flagged: 'Flagged',
    },
    signUp: 'Sign Up',
    createAnAccount: 'Create an Account',
    createAnAccountDesc: "Enter your details below to get started.",
    fullName: 'Full Name',
    fullNamePlaceholder: 'e.g. Alex Doe',
    email: 'Email',
    password: 'Password',
    welcomeBack: 'Welcome Back!',
    welcomeBackDesc: 'Sign in to your account to continue.',
    signOut: 'Sign Out',
    signUpSuccessTitle: 'Account Created!',
    signUpSuccessDesc: "Welcome to CitySense! You've been signed in.",
    signInSuccessTitle: 'Signed In!',
    signInSuccessDesc: 'Welcome back to CitySense!',
    userNotFoundTitle: 'User Not Found',
    userNotFoundDescSignup: 'No account found with this email. Please sign up.',
    userNotFoundDescGeneric: 'No account found. Please sign up first.',
    signInErrorDesc: 'An unexpected error occurred during sign in.',
    profileUpdatedTitle: 'Profile Updated',
    profileUpdatedDesc: 'Your changes have been saved successfully.',
    editProfileDesc: "Make changes to your profile here. Click save when you're done.",
    cancel: 'Cancel',
    saveChanges: 'Save Changes',
};

const translations: { [key: string]: Translations } = {
  en: enTranslations,
  hi: {
    dashboard: 'डैशबोर्ड',
    updates: 'अपडेट्स',
    reportIssue: 'समस्या रिपोर्ट करें',
    summary: 'सारांश',
    visuals: 'विजुअल्स',
    profile: 'प्रोफ़ाइल',
    searchPlaceholder: 'क्षेत्र, घटना, या कीवर्ड खोजें...',
    signIn: 'साइन इन करें',
    citySense: 'सिटीसेंस',
    welcomeToCitySense: 'सिटीसेंस में आपका स्वागत है',
    welcomeSubtitle: 'आपके शहर की जीवंत धड़कन। हम वास्तविक समय की जानकारी प्रदान करने के लिए उन्नत AI का लाभ उठाते हैं, जिससे आपको सूचित रहने और हर दिन बेहतर निर्णय लेने में मदद मिलती है।',
    exploreLiveUpdates: 'लाइव अपडेट्स देखें',
    keyApplications: 'मुख्य अनुप्रयोग',
    urbanMobility: 'शहरी गतिशीलता',
    urbanMobilityDesc: 'यातायात, सार्वजनिक परिवहन और सड़क बंद होने पर वास्तविक समय के अपडेट।',
    civicEngagement: 'नागरिक सहभागिता',
    civicEngagementDesc: 'जलभराव और बिजली कटौती जैसे स्थानीय मुद्दों के बारे में सूचित रहें।',
    publicSafety: 'सार्वजनिक सुरक्षा',
    publicSafetyDesc: 'सार्वजनिक कार्यक्रमों, विरोध प्रदर्शनों या अन्य स्थितियों के बारे में समय पर अलर्ट प्राप्त करें।',
    communityAwareness: 'सामुदायिक जागरूकता',
    communityAwarenessDesc: 'स्थानीय सामुदायिक कार्यक्रमों, त्योहारों और समारोहों की खोज करें।',
    userSince: '2024 से सिटीसेंस उपयोगकर्ता। कोरमंगला क्षेत्र के लिए सक्रिय रिपोर्टर।',
    editProfile: 'प्रोफ़ाइल संपादित करें',
    reportAnIssue: 'समस्या की रिपोर्ट करें',
    reportAnIssueDesc: 'शहर में किसी घटना या मुद्दे की रिपोर्ट करने के लिए नीचे दिया गया फॉर्म भरें।',
    description: 'विवरण',
    descriptionPlaceholder: 'घटना या मुद्दे का विस्तृत विवरण प्रदान करें...',
    eventType: 'घटना का प्रकार',
    eventTypePlaceholder: 'एक घटना का प्रकार चुनें',
    traffic: 'यातायात',
    civicIssue: 'नागरिक समस्या (जैसे, जलभराव, गड्ढे)',
    publicEvent: 'सार्वजनिक कार्यक्रम (जैसे, विरोध, त्योहार)',
    other: 'अन्य',
    location: 'स्थान',
    locationPlaceholder: 'उदा., कोरमंगला 5वां ब्लॉक',
    locationDesc: 'यथासंभव विशिष्ट रहें।',
    uploadMedia: 'मीडिया अपलोड करें',
    uploadMediaDesc: 'एक प्रासंगिक छवि या वीडियो अपलोड करें (वैकल्पिक)।',
    submitReport: 'रिपोर्ट सबमिट करें',
    submitting: 'सबमिट हो रहा है...',
    reportSubmitted: 'रिपोर्ट सबमिट हो गई!',
    reportSubmittedDesc: 'बेंगलुरु को बेहतर बनाने में मदद करने के लिए धन्यवाद। आपकी रिपोर्ट पर कार्रवाई की जा रही है।',
    searchCityPlaceholder: 'एक शहर या पड़ोस दर्ज करें...',
    search: 'खोजें',
    initializing: 'प्रारंभ हो रहा है...',
    requestingLocation: 'स्थान पहुंच का अनुरोध किया जा रहा है...',
    fetchingUpdatesFor: 'के लिए अपडेट प्राप्त किए जा रहे हैं',
    locationAccessDenied: 'स्थान पहुंच अस्वीकृत',
    locationAccessDeniedDesc: 'कृपया मैन्युअल रूप से किसी स्थान की खोज करें।',
    geolocationNotSupported: 'जियोलोकेशन समर्थित नहीं है',
    geolocationNotSupportedDesc: 'कृपया मैन्युअल रूप से किसी स्थान की खोज करें।',
    invalidSearch: 'अमान्य खोज',
    invalidSearchDesc: 'कृपया एक स्थान दर्ज करें।',
    noUpdatesFound: 'इस स्थान के लिए कोई अपडेट नहीं मिला।',
    showingUpdates: '{{count}} अपडेट दिखाए जा रहे हैं',
    viewSource: 'स्रोत देखें',
    detailedSummary: 'विस्तृत सारांश',
    resolutionSteps: 'समाधान के चरण',
    error: 'त्रुटि',
    errorFetchSummary: 'घटना का सारांश प्राप्त नहीं किया जा सका।',
    errorFetchUpdates: 'समाचार अपडेट प्राप्त नहीं किए जा सके। कृपया बाद में पुन: प्रयास करें।',
    showingDefault: 'स्थान पहुंच अस्वीकृत। बेंगलुरु के लिए डिफ़ॉल्ट परिणाम दिखाए जा रहे हैं।',
    aboutCitySense: 'सिटीसेंस के बारे में',
    aboutSubtitle: 'बेंगलुरु की नब्ज के पीछे की तकनीक।',
    ourMission: 'हमारा लक्ष्य',
    missionP1: 'सिटीसेंस का उद्देश्य एक पारदर्शी, वास्तविक समय डेटा पारिस्थितिकी तंत्र बनाकर नागरिकों और शहर प्रशासन के बीच की खाई को पाटना है। हमारा मानना ​​है कि शहरी घटनाओं के बारे में सुलभ, कार्रवाई योग्य जानकारी प्रदान करके, हम व्यक्तियों को बेहतर निर्णय लेने के लिए सशक्त बना सकते हैं और शहर प्रबंधन के लिए अधिक सहयोगात्मक दृष्टिकोण को बढ़ावा दे सकते हैं।',
    missionP2: 'दैनिक आवागमन को नेविगेट करने से लेकर स्थानीय नागरिक मुद्दों को समझने तक, सिटीसेंस बेंगलुरु के गतिशील परिदृश्य के लिए आपका बुद्धिमान मार्गदर्शक है।',
    techStack: 'प्रौद्योगिकी स्टैक',
    techStackDesc: 'सिटीसेंस प्लेटफॉर्म को शक्ति देने वाली मुख्य प्रौद्योगिकियां।',
    dataSources: 'डेटा स्रोत',
    dataSourcesP1: 'इस प्रदर्शन में शहर के अपडेट और घटना सारांश एक शक्तिशाली एआई मॉडल (Google का जेमिनी) द्वारा उत्पन्न किए जाते हैं ताकि एक वास्तविक समय के स्मार्ट सिटी प्लेटफॉर्म का अनुकरण किया जा सके। यथार्थवादी और संदर्भ-जागरूक होने के लिए डिज़ाइन किए जाने पर, प्रस्तुत जानकारी उदाहरणात्मक है और लाइव समाचार फ़ीड पर आधारित नहीं है।',
    dataSourcesP2: 'एक उत्पादन वातावरण में, सिटीसेंस सटीक, वास्तविक दुनिया की जानकारी प्रदान करने के लिए आधिकारिक नगरपालिका डेटा धाराओं, सार्वजनिक पारगमन एपीआई और सत्यापित नागरिक रिपोर्टों के साथ एकीकृत होगा।',
    contactUs: 'संपर्क करें',
    contactUsP1: 'पूछताछ, साझेदारी या प्रतिक्रिया के लिए, कृपया हम तक पहुंचें:',
    adminTitle: 'एडमिन मॉडरेटर पैनल',
    adminDesc: 'उपयोगकर्ता द्वारा सबमिट की गई रिपोर्ट की समीक्षा और प्रबंधन करें।',
    reporterId: 'रिपोर्टर आईडी',
    summaryTitle: 'घटना सारांश',
    summaryDesc: 'यह पृष्ठ घटनाओं का सारांश प्रदान करता है।',
    visualsTitle: 'डेटा विज़ुअलाइज़ेशन',
    visualsDesc: 'यह पृष्ठ विज़ुअल डेटा अभ्यावेदन प्रदर्शित करता है।',
    comingSoon: 'सामग्री जल्द ही आ रही है।',
    category: 'श्रेणी',
    status: 'स्थिति',
    media: 'मीडिया',
    actions: 'कार्रवाइयां',
    approve: 'अनुमोदन करें',
    flagForReview: 'समीक्षा के लिए फ़्लैग करें',
    remove: 'हटाएं',
    language: "भाषा",
    english: "अंग्रेज़ी",
    hindi: "हिंदी",
    telugu: "तेलुगू",
    refreshingFeedTitle: 'फ़ीड रिफ़्रेश हो रहा है...',
    refreshingFeedDesc: 'आपके लिए नवीनतम अपडेट लाए जा रहे हैं।',
    techStackList: ["Next.js", "React", "Tailwind CSS", "Firebase", "Firestore", "Gemini AI", "Google Maps API"],
    toggleMenu: 'मेनू टॉगल करें',
    toggleTheme: 'थीम टॉगल करें',
    status: {
        pending: 'लंबित',
        approved: 'स्वीकृत',
        flagged: 'फ़्लैग किया गया',
    },
    signUp: 'साइन अप करें',
    createAnAccount: 'खाता बनाएं',
    createAnAccountDesc: "शुरू करने के लिए नीचे अपना विवरण दर्ज करें।",
    fullName: 'पूरा नाम',
    fullNamePlaceholder: 'जैसे एलेक्स डो',
    email: 'ईमेल',
    password: 'पासवर्ड',
    welcomeBack: 'वापसी पर स्वागत है!',
    welcomeBackDesc: 'जारी रखने के लिए अपने खाते में साइन इन करें।',
    signOut: 'साइन आउट',
    signUpSuccessTitle: 'खाता बन गया!',
    signUpSuccessDesc: "सिटीसेंस में आपका स्वागत है! आपने साइन इन कर लिया है।",
    signInSuccessTitle: 'साइन इन!',
    signInSuccessDesc: 'सिटीसेंस में वापस स्वागत है!',
    userNotFoundTitle: 'उपयोगकर्ता नहीं मिला',
    userNotFoundDescSignup: 'इस ईमेल से कोई खाता नहीं मिला। कृपया साइन अप करें।',
    userNotFoundDescGeneric: 'कोई खाता नहीं मिला। कृपया पहले साइन अप करें।',
    signInErrorDesc: 'साइन इन के दौरान एक अप्रत्याशित त्रुटि हुई।',
    profileUpdatedTitle: 'प्रोफ़ाइल अपडेट की गई',
    profileUpdatedDesc: 'आपके परिवर्तन सफलतापूर्वक सहेज लिए गए हैं।',
    editProfileDesc: "यहां अपनी प्रोफ़ाइल में परिवर्तन करें। जब आप पूरा कर लें तो सहेजें पर क्लिक करें।",
    cancel: 'रद्द करें',
    saveChanges: 'परिवर्तनों को सहेजें',
  },
  te: {
    dashboard: 'డాష్‌బోర్డ్',
    updates: 'నవీకరణలు',
    reportIssue: 'సమస్యను నివేదించండి',
    summary: 'సారాంశం',
    visuals: 'విజువల్స్',
    profile: 'ప్రొఫైల్',
    searchPlaceholder: 'ప్రాంతం, ఈవెంట్ లేదా కీవర్డ్ కోసం శోధించండి...',
    signIn: 'సైన్ ఇన్ చేయండి',
    citySense: 'సిటీసెన్స్',
    welcomeToCitySense: 'సిటీసెన్స్‌కు స్వాగతం',
    welcomeSubtitle: 'మీ నగరం యొక్క జీవనాడి. మేము నిజ-సమయ అంతర్దృష్టులను అందించడానికి అధునాతన AIని ఉపయోగిస్తాము, మీరు ప్రతిరోజూ సమాచారం తెలుసుకోవడానికి మరియు తెలివైన నిర్ణయాలు తీసుకోవడానికి సహాయపడతాము.',
    exploreLiveUpdates: 'ప్రత్యక్ష నవీకరణలను అన్వేషించండి',
    keyApplications: 'కీలక అనువర్తనాలు',
    urbanMobility: 'పట్టణ చలనశీలత',
    urbanMobilityDesc: 'ట్రాఫిక్, ప్రజా రవాణా మరియు రహదారి మూసివేతలపై నిజ-సమయ నవీకరణలు.',
    civicEngagement: 'పౌర భాగస్వామ్యం',
    civicEngagementDesc: 'నీటి ఎద్దడి మరియు విద్యుత్ కోతల వంటి స్థానిక సమస్యల గురించి సమాచారం తెలుసుకోండి.',
    publicSafety: 'ప్రజా భద్రత',
    publicSafetyDesc: 'ప్రజా కార్యక్రమాలు, నిరసనలు లేదా ఇతర పరిస్థితుల గురించి సకాలంలో హెచ్చరికలను స్వీకరించండి.',
    communityAwareness: 'సంఘం అవగాహన',
    communityAwarenessDesc: 'స్థానిక సంఘం కార్యక్రమాలు, పండుగలు మరియు సమావేశాలను కనుగొనండి.',
    userSince: '2024 నుండి సిటీసెన్స్ వినియోగదారు. కోరమంగళ ప్రాంతానికి చురుకైన రిపోర్టర్.',
    editProfile: 'ప్రొఫైల్ ను మార్చు',
    reportAnIssue: 'సమస్యను నివేదించండి',
    reportAnIssueDesc: 'నగరంలో ఒక సంఘటన లేదా సమస్యను నివేదించడానికి దిగువ ఫారమ్‌ను పూరించండి.',
    description: 'వివరణ',
    descriptionPlaceholder: 'సంఘటన లేదా సమస్య యొక్క వివరణాత్మక వివరణను అందించండి...',
    eventType: 'ఈవెంట్ రకం',
    eventTypePlaceholder: 'ఈవెంట్ రకాన్ని ఎంచుకోండి',
    traffic: 'ట్రాఫిక్',
    civicIssue: 'పౌర సమస్య (ఉదా., నీటి ఎద్దడి, గుంతలు)',
    publicEvent: 'ప్రజా కార్యక్రమం (ఉదా., నిరసన, పండుగ)',
    other: 'ఇతర',
    location: 'స్థానం',
    locationPlaceholder: 'ఉదా., కోరమంగళ 5వ బ్లాక్',
    locationDesc: 'వీలైనంత నిర్దిష్టంగా ఉండండి.',
    uploadMedia: 'మీడియాను అప్‌లోడ్ చేయండి',
    uploadMediaDesc: 'సంబంధిత చిత్రం లేదా వీడియోను అప్‌లోడ్ చేయండి (ఐచ్ఛికం).',
    submitReport: 'నివేదికను సమర్పించండి',
    submitting: 'సమర్పిస్తోంది...',
    reportSubmitted: 'నివేదిక సమర్పించబడింది!',
    reportSubmittedDesc: 'బెంగళూరును మెరుగుపరచడంలో సహాయపడినందుకు ధన్యవాదాలు. మీ నివేదిక ప్రాసెస్ చేయబడుతోంది.',
    searchCityPlaceholder: 'ఒక నగరం లేదా పరిసర ప్రాంతాన్ని నమోదు చేయండి...',
    search: 'శోధించండి',
    initializing: 'ప్రారంభమవుతోంది...',
    requestingLocation: 'స్థాన ప్రాప్యతను అభ్యర్థిస్తోంది...',
    fetchingUpdatesFor: 'కోసం నవీకరణలను పొందుతోంది',
    locationAccessDenied: 'స్థాన ప్రాప్యత నిరాకరించబడింది',
    locationAccessDeniedDesc: 'దయచేసి ఒక స్థానం కోసం మాన్యువల్‌గా శోధించండి.',
    geolocationNotSupported: 'జియోలొకేషన్ మద్దతు లేదు',
    geolocationNotSupportedDesc: 'దయచేసి ఒక స్థానం కోసం మాన్యువల్‌గా శోధించండి.',
    invalidSearch: 'చెల్లని శోధన',
    invalidSearchDesc: 'దయచేసి ఒక స్థానాన్ని నమోదు చేయండి.',
    noUpdatesFound: 'ఈ స్థానం కోసం నవీకరణలు కనుగొనబడలేదు.',
    showingUpdates: '{{count}} నవీకరణలు చూపుతోంది',
    viewSource: 'మూలాన్ని వీక్షించండి',
    detailedSummary: 'వివరణాత్మక సారాంశం',
    resolutionSteps: 'పరిష్కార దశలు',
    error: 'లోపం',
    errorFetchSummary: 'ఈవెంట్ సారాంశాన్ని పొందడం సాధ్యం కాలేదు.',
    errorFetchUpdates: 'వార్తా నవీకరణలను పొందడం సాధ్యం కాలేదు. దయచేసి తర్వాత మళ్లీ ప్రయత్నించండి.',
    showingDefault: 'స్థాన ప్రాప్యత నిరాకరించబడింది. బెంగళూరు కోసం డిఫాల్ట్ ఫలితాలు చూపుతోంది.',
    aboutCitySense: 'సిటీసెన్స్ గురించి',
    aboutSubtitle: 'బెంగళూరు నాడి వెనుక ఉన్న సాంకేతికత.',
    ourMission: 'మా లక్ష్యం',
    missionP1: 'సిటీసెన్స్ పౌరులు మరియు నగర పరిపాలన మధ్య అంతరాన్ని తగ్గించడానికి ఒక పారదర్శక, నిజ-సమయ డేటా పర్యావరణ వ్యవస్థను సృష్టించడం లక్ష్యంగా పెట్టుకుంది. పట్టణ సంఘటనల గురించి ప్రాప్యత చేయగల, చర్య తీసుకోగల సమాచారాన్ని అందించడం ద్వారా, మేము వ్యక్తులను తెలివైన నిర్ణయాలు తీసుకోవడానికి మరియు నగర నిర్వహణకు మరింత సహకార విధానాన్ని ప్రోత్సహించడానికి శక్తివంతం చేయగలమని మేము నమ్ముతున్నాము.',
    missionP2: 'రోజువారీ ప్రయాణాలను నావిగేట్ చేయడం నుండి స్థానిక పౌర సమస్యలను అర్థం చేసుకోవడం వరకు, బెంగళూరు యొక్క డైనమిక్ ల్యాండ్‌స్కేప్‌కు సిటీసెన్స్ మీ తెలివైన మార్గదర్శి.',
    techStack: 'టెక్నాలజీ స్టాక్',
    techStackDesc: 'సిటీసెన్స్ ప్లాట్‌ఫారమ్‌కు శక్తినిచ్చే ప్రధాన సాంకేతికతలు.',
    dataSources: 'డేటా మూలాలు',
    dataSourcesP1: "ఈ ప్రదర్శనలోని నగర నవీకరణలు మరియు ఈవెంట్ సారాంశాలు నిజ-సమయ స్మార్ట్ సిటీ ప్లాట్‌ఫారమ్‌ను అనుకరించడానికి శక్తివంతమైన AI మోడల్ (Google యొక్క జెమినీ) ద్వారా రూపొందించబడ్డాయి. వాస్తవికంగా మరియు సందర్భోచితంగా రూపొందించబడినప్పటికీ, సమర్పించిన సమాచారం దృష్టాంతరమైనది మరియు ప్రత్యక్ష వార్తా ఫీడ్‌లపై ఆధారపడి ఉండదు.",
    dataSourcesP2: 'ఉత్పత్తి వాతావరణంలో, సిటీసెన్స్ ఖచ్చితమైన, వాస్తవ-ప్రపంచ సమాచారాన్ని అందించడానికి అధికారిక మునిసిపల్ డేటా స్ట్రీమ్‌లు, పబ్లిక్ ట్రాన్సిట్ APIలు మరియు ధృవీకరించబడిన పౌర నివేదికలతో ఏకీకృతం అవుతుంది.',
    contactUs: 'మమ్మల్ని సంప్రదించండి',
    contactUsP1: 'విచారణలు, భాగస్వామ్యాలు లేదా అభిప్రాయాల కోసం, దయచేసి మమ్మల్ని ఇక్కడ సంప్రదించండి:',
    adminTitle: 'అడ్మిన్ మోడరేటర్ ప్యానెల్',
    adminDesc: 'వినియోగదారు సమర్పించిన నివేదికలను సమీక్షించండి మరియు నిర్వహించండి.',
    reporterId: 'రిపోర్టర్ ఐడి',
    summaryTitle: 'ఈవెంట్ సారాంశం',
    summaryDesc: 'ఈ పేజీ ఈవెంట్‌ల సారాంశాన్ని అందిస్తుంది.',
    visualsTitle: 'డేటా విజువలైజేషన్లు',
    visualsDesc: 'ఈ పేజీ దృశ్య డేటా ప్రాతినిధ్యాలను ప్రదర్శిస్తుంది.',
    comingSoon: 'విషయాలు త్వరలో వస్తున్నాయి.',
    category: 'వర్గం',
    status: 'స్థితి',
    media: 'మీడియా',
    actions: 'చర్యలు',
    approve: 'ఆమోదించండి',
    flagForReview: 'సమీక్ష కోసం ఫ్లాగ్ చేయండి',
    remove: 'తొలగించండి',
    language: "భాష",
    english: "ఆంగ్లము",
    hindi: "హిందీ",
    telugu: "తెలుగు",
    refreshingFeedTitle: 'ఫీడ్‌ను రిఫ్రెష్ చేస్తోంది...',
    refreshingFeedDesc: 'మీ కోసం తాజా అప్‌డేట్‌లను పొందుతోంది.',
    techStackList: ["Next.js", "React", "Tailwind CSS", "Firebase", "Firestore", "Gemini AI", "Google Maps API"],
    toggleMenu: 'మెనూను టోగుల్ చేయండి',
    toggleTheme: 'థీమ్‌ను టోగుల్ చేయండి',
    status: {
        pending: 'పెండింగ్‌లో ఉంది',
        approved: 'ఆమోదించబడింది',
        flagged: 'ఫ్లాగ్ చేయబడింది',
    },
    signUp: 'సైన్ అప్ చేయండి',
    createAnAccount: 'ఖాతాను సృష్టించండి',
    createAnAccountDesc: "ప్రారంభించడానికి మీ వివరాలను క్రింద నమోదు చేయండి.",
    fullName: 'పూర్తి పేరు',
    fullNamePlaceholder: 'ఉదా. అలెక్స్ డో',
    email: 'ఇమెయిల్',
    password: 'పాస్‌వర్డ్',
    welcomeBack: ' తిరిగి స్వాగతం!',
    welcomeBackDesc: 'కొనసాగించడానికి మీ ఖాతాలోకి సైన్ ఇన్ చేయండి.',
    signOut: 'సైన్ అవుట్',
    signUpSuccessTitle: 'ఖాతా సృష్టించబడింది!',
    signUpSuccessDesc: "సిటీసెన్స్‌కు స్వాగతం! మీరు సైన్ ఇన్ చేసారు.",
    signInSuccessTitle: 'సైన్ ఇన్ చేసారు!',
    signInSuccessDesc: 'సిటీసెన్స్‌కు తిరిగి స్వాగతం!',
    userNotFoundTitle: 'వినియోగదారు కనుగొనబడలేదు',
    userNotFoundDescSignup: 'ఈ ఇమెయిల్‌తో ఖాతా కనుగొనబడలేదు. దయచేసి సైన్ అప్ చేయండి.',
    userNotFoundDescGeneric: 'ఖాతా కనుగొనబడలేదు. దయచేసి ముందుగా సైన్ అప్ చేయండి.',
    signInErrorDesc: 'సైన్ ఇన్ సమయంలో ఊహించని లోపం సంభవించింది.',
    profileUpdatedTitle: 'ప్రొఫైల్ నవీకరించబడింది',
    profileUpdatedDesc: 'మీ మార్పులు విజయవంతంగా సేవ్ చేయబడ్డాయి.',
    editProfileDesc: "ఇక్కడ మీ ప్రొఫైల్‌లో మార్పులు చేయండి. పూర్తయిన తర్వాత సేవ్ క్లిక్ చేయండి.",
    cancel: 'రద్దు చేయి',
    saveChanges: 'మార్పులను పదిల పరచు',
  },
  // Add fallbacks for other languages. NOTE: This is a simplified approach.
  // In a real application, you would provide actual translations.
  ...Object.fromEntries(languageList.filter(l => !['en', 'hi', 'te'].includes(l.code)).map(l => [l.code, enTranslations]))
};

const languageNativeNameMap: { [key in Language]: string } = Object.fromEntries(
  languageList.map(l => [l.code, l.nativeName])
) as { [key in Language]: string };

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string,
    options?: { [key: string]: string | number }
  ) => string;
  languageName: string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<Language>('en');
  
  useEffect(() => {
    const savedLanguage = localStorage.getItem('language') as Language;
    if (savedLanguage && languageCodes.includes(savedLanguage)) {
      setLanguage(savedLanguage);
    }
  }, []);

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
  }

  const t = useCallback((key: string, options?: { [key: string]: string | number }) => {
    const keys = key.split('.');
    let result: any = translations[language];
    for(const k of keys) {
        result = result?.[k];
        if (result === undefined) {
            // Fallback to English if key not found
            let fallbackResult: any = translations.en;
            for(const fk of keys) {
              fallbackResult = fallbackResult?.[fk];
            }
            if(fallbackResult === undefined) return key;
            result = fallbackResult;
            break;
        }
    }

    if (typeof result === 'string' && options) {
      Object.keys(options).forEach((optKey) => {
        result = result.replace(`{{${optKey}}}`, String(options[optKey]));
      });
    }

    return result || key;
  }, [language]);

  const languageName = languageNativeNameMap[language];

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t, languageName }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
