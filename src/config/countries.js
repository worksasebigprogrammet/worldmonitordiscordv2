// src/config/countries.js
// Base de données complète des pays pour la détection géographique
// Fix natif : utilisation de \b (word boundaries) pour éviter les faux positifs
// Priorité : nom exact > alias > ville

'use strict';

/**
 * Échappe les caractères spéciaux regex
 */
function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Construit un regex avec word boundaries pour la détection
 */
function buildRegex(keyword) {
    return new RegExp(`\\b${escapeRegex(keyword)}\\b`, 'i');
}

// ─── Table complète des pays ─────────────────────────────────────────────────
// Format : { code: 'ISO_A2', name: string, continent: string, aliases: string[], cities: string[], emoji: string }
const COUNTRIES = [
    // ── Europe ──────────────────────────────────────────────────────────────
    {
        code: 'FR', name: 'France', continent: 'europe',
        aliases: ['French', 'française', 'française', 'Français'],
        cities: ['Paris', 'Lyon', 'Marseille', 'Bordeaux', 'Toulouse', 'Nice', 'Strasbourg'],
        emoji: '🇫🇷',
    },
    {
        code: 'DE', name: 'Germany', continent: 'europe',
        aliases: ['Deutschland', 'German', 'allemand', 'Allemagne'],
        cities: ['Berlin', 'Munich', 'Hamburg', 'Frankfurt', 'Cologne', 'Stuttgart'],
        emoji: '🇩🇪',
    },
    {
        code: 'GB', name: 'United Kingdom', continent: 'europe',
        aliases: ['UK', 'Britain', 'British', 'England', 'Royaume-Uni', 'Grande-Bretagne', 'anglais'],
        cities: ['London', 'Manchester', 'Birmingham', 'Edinburgh', 'Glasgow'],
        emoji: '🇬🇧',
    },
    {
        code: 'UA', name: 'Ukraine', continent: 'europe',
        aliases: ['Ukrainian', 'ukrainien'],
        cities: ['Kyiv', 'Kiev', 'Kharkiv', 'Odessa', 'Lviv', 'Zaporizhzhia', 'Kherson', 'Mariupol', 'Bakhmut'],
        emoji: '🇺🇦',
    },
    {
        code: 'RU', name: 'Russia', continent: 'europe',
        aliases: ['Russian', 'Russie', 'russe', 'Kremlin', 'Moscow'],
        cities: ['Moscow', 'Moscou', 'Saint Petersburg', 'Vladivostok', 'Novosibirsk'],
        emoji: '🇷🇺',
    },
    {
        code: 'PL', name: 'Poland', continent: 'europe',
        aliases: ['Polish', 'Pologne', 'polonais'],
        cities: ['Warsaw', 'Varsovie', 'Krakow', 'Kraków', 'Wroclaw'],
        emoji: '🇵🇱',
    },
    {
        code: 'IT', name: 'Italy', continent: 'europe',
        aliases: ['Italian', 'Italie', 'italien'],
        cities: ['Rome', 'Roma', 'Milan', 'Milano', 'Naples', 'Turin', 'Florence'],
        emoji: '🇮🇹',
    },
    {
        code: 'ES', name: 'Spain', continent: 'europe',
        aliases: ['Spanish', 'Espagne', 'espagnol'],
        cities: ['Madrid', 'Barcelona', 'Seville', 'Valencia', 'Bilbao'],
        emoji: '🇪🇸',
    },
    {
        code: 'NL', name: 'Netherlands', continent: 'europe',
        aliases: ['Dutch', 'Holland', 'Pays-Bas', 'néerlandais'],
        cities: ['Amsterdam', 'Rotterdam', 'The Hague', 'Utrecht'],
        emoji: '🇳🇱',
    },
    {
        code: 'BE', name: 'Belgium', continent: 'europe',
        aliases: ['Belgian', 'Belgique', 'belge'],
        cities: ['Brussels', 'Bruxelles', 'Antwerp', 'Ghent', 'Bruges'],
        emoji: '🇧🇪',
    },
    {
        code: 'CH', name: 'Switzerland', continent: 'europe',
        aliases: ['Swiss', 'Suisse', 'suisse'],
        cities: ['Zurich', 'Geneva', 'Genève', 'Bern', 'Basel'],
        emoji: '🇨🇭',
    },
    {
        code: 'SE', name: 'Sweden', continent: 'europe',
        aliases: ['Swedish', 'Suède', 'suédois'],
        cities: ['Stockholm', 'Gothenburg', 'Malmö'],
        emoji: '🇸🇪',
    },
    {
        code: 'NO', name: 'Norway', continent: 'europe',
        aliases: ['Norwegian', 'Norvège', 'norvégien'],
        cities: ['Oslo', 'Bergen', 'Trondheim'],
        emoji: '🇳🇴',
    },
    {
        code: 'FI', name: 'Finland', continent: 'europe',
        aliases: ['Finnish', 'Finlande', 'finlandais'],
        cities: ['Helsinki', 'Tampere', 'Turku'],
        emoji: '🇫🇮',
    },
    {
        code: 'DK', name: 'Denmark', continent: 'europe',
        aliases: ['Danish', 'Danemark', 'danois'],
        cities: ['Copenhagen', 'Copenhague', 'Aarhus'],
        emoji: '🇩🇰',
    },
    {
        code: 'GR', name: 'Greece', continent: 'europe',
        aliases: ['Greek', 'Grèce', 'grec'],
        cities: ['Athens', 'Athènes', 'Thessaloniki', 'Piraeus'],
        emoji: '🇬🇷',
    },
    {
        code: 'PT', name: 'Portugal', continent: 'europe',
        aliases: ['Portuguese', 'portugais'],
        cities: ['Lisbon', 'Lisbonne', 'Porto'],
        emoji: '🇵🇹',
    },
    {
        code: 'RO', name: 'Romania', continent: 'europe',
        aliases: ['Romanian', 'Roumanie', 'roumain'],
        cities: ['Bucharest', 'Bucarest', 'Cluj', 'Timisoara'],
        emoji: '🇷🇴',
    },
    {
        code: 'CZ', name: 'Czech Republic', continent: 'europe',
        aliases: ['Czech', 'Czechia', 'République tchèque', 'tchèque'],
        cities: ['Prague', 'Praha', 'Brno'],
        emoji: '🇨🇿',
    },
    {
        code: 'HU', name: 'Hungary', continent: 'europe',
        aliases: ['Hungarian', 'Hongrie', 'hongrois'],
        cities: ['Budapest', 'Debrecen'],
        emoji: '🇭🇺',
    },
    {
        code: 'AT', name: 'Austria', continent: 'europe',
        aliases: ['Austrian', 'Autriche', 'autrichien'],
        cities: ['Vienna', 'Vienne', 'Graz', 'Salzburg'],
        emoji: '🇦🇹',
    },
    {
        code: 'RS', name: 'Serbia', continent: 'europe',
        aliases: ['Serbian', 'Serbie', 'serbe'],
        cities: ['Belgrade', 'Beograd', 'Novi Sad'],
        emoji: '🇷🇸',
    },
    {
        code: 'HR', name: 'Croatia', continent: 'europe',
        aliases: ['Croatian', 'Croatie', 'croate'],
        cities: ['Zagreb', 'Split', 'Dubrovnik'],
        emoji: '🇭🇷',
    },
    {
        code: 'SK', name: 'Slovakia', continent: 'europe',
        aliases: ['Slovak', 'Slovaquie', 'slovaque'],
        cities: ['Bratislava', 'Košice'],
        emoji: '🇸🇰',
    },
    {
        code: 'BG', name: 'Bulgaria', continent: 'europe',
        aliases: ['Bulgarian', 'Bulgarie', 'bulgare'],
        cities: ['Sofia', 'Plovdiv', 'Varna'],
        emoji: '🇧🇬',
    },
    {
        code: 'BY', name: 'Belarus', continent: 'europe',
        aliases: ['Belarusian', 'Biélorussie', 'biélorusse'],
        cities: ['Minsk', 'Gomel'],
        emoji: '🇧🇾',
    },
    {
        code: 'MD', name: 'Moldova', continent: 'europe',
        aliases: ['Moldovan', 'Moldavie', 'moldave'],
        cities: ['Chisinau', 'Chișinău'],
        emoji: '🇲🇩',
    },
    {
        code: 'BA', name: 'Bosnia and Herzegovina', continent: 'europe',
        aliases: ['Bosnian', 'Bosnie', 'bosniaque', 'BiH'],
        cities: ['Sarajevo', 'Banja Luka', 'Mostar'],
        emoji: '🇧🇦',
    },
    {
        code: 'AL', name: 'Albania', continent: 'europe',
        aliases: ['Albanian', 'Albanie', 'albanais'],
        cities: ['Tirana', 'Shkodër'],
        emoji: '🇦🇱',
    },
    {
        code: 'MK', name: 'North Macedonia', continent: 'europe',
        aliases: ['Macedonian', 'Macédoine', 'macédonien'],
        cities: ['Skopje'],
        emoji: '🇲🇰',
    },
    {
        code: 'ME', name: 'Montenegro', continent: 'europe',
        aliases: ['Montenegrin', 'Monténégro'],
        cities: ['Podgorica'],
        emoji: '🇲🇪',
    },
    {
        code: 'XK', name: 'Kosovo', continent: 'europe',
        aliases: ['Kosovar'],
        cities: ['Pristina', 'Prishtina'],
        emoji: '🇽🇰',
    },
    {
        code: 'LT', name: 'Lithuania', continent: 'europe',
        aliases: ['Lithuanian', 'Lituanie', 'lituanien'],
        cities: ['Vilnius', 'Kaunas'],
        emoji: '🇱🇹',
    },
    {
        code: 'LV', name: 'Latvia', continent: 'europe',
        aliases: ['Latvian', 'Lettonie', 'letton'],
        cities: ['Riga'],
        emoji: '🇱🇻',
    },
    {
        code: 'EE', name: 'Estonia', continent: 'europe',
        aliases: ['Estonian', 'Estonie', 'estonien'],
        cities: ['Tallinn', 'Tartu'],
        emoji: '🇪🇪',
    },
    {
        code: 'LU', name: 'Luxembourg', continent: 'europe',
        aliases: ['Luxembourgish'],
        cities: ['Luxembourg City'],
        emoji: '🇱🇺',
    },
    {
        code: 'IE', name: 'Ireland', continent: 'europe',
        aliases: ['Irish', 'Irlande', 'irlandais'],
        cities: ['Dublin', 'Cork', 'Galway'],
        emoji: '🇮🇪',
    },

    // ── Moyen-Orient ────────────────────────────────────────────────────────
    {
        code: 'IL', name: 'Israel', continent: 'moyen-orient',
        aliases: ['Israeli', 'Israël', 'israélien', 'IDF', 'Tsahal'],
        cities: ['Tel Aviv', 'Jerusalem', 'Jérusalem', 'Haifa', 'Beer Sheva', 'Gaza'],
        emoji: '🇮🇱',
    },
    {
        code: 'PS', name: 'Palestine', continent: 'moyen-orient',
        aliases: ['Palestinian', 'palestinien', 'Gaza Strip', 'West Bank', 'Cisjordanie', 'Hamas'],
        cities: ['Gaza', 'Ramallah', 'Hebron', 'Nablus', 'Rafah', 'Khan Younis'],
        emoji: '🇵🇸',
    },
    {
        code: 'IR', name: 'Iran', continent: 'moyen-orient',
        aliases: ['Iranian', 'Iranien', 'Persia', 'IRGC', 'Pasdarans'],
        cities: ['Tehran', 'Téhéran', 'Isfahan', 'Mashhad', 'Tabriz', 'Shiraz'],
        emoji: '🇮🇷',
    },
    {
        code: 'IQ', name: 'Iraq', continent: 'moyen-orient',
        aliases: ['Iraqi', 'irakien'],
        cities: ['Baghdad', 'Bagdad', 'Mosul', 'Basra', 'Erbil', 'Kirkuk'],
        emoji: '🇮🇶',
    },
    {
        code: 'SY', name: 'Syria', continent: 'moyen-orient',
        aliases: ['Syrian', 'Syrie', 'syrien'],
        cities: ['Damascus', 'Damas', 'Aleppo', 'Alep', 'Homs', 'Idlib', 'Latakia'],
        emoji: '🇸🇾',
    },
    {
        code: 'SA', name: 'Saudi Arabia', continent: 'moyen-orient',
        aliases: ['Saudi', 'saoudien', 'Arabie saoudite'],
        cities: ['Riyadh', 'Riyad', 'Jeddah', 'Mecca', 'La Mecque', 'Medina', 'Dhahran'],
        emoji: '🇸🇦',
    },
    {
        code: 'TR', name: 'Turkey', continent: 'moyen-orient',
        aliases: ['Turkish', 'Turquie', 'turc', 'Türkiye'],
        cities: ['Ankara', 'Istanbul', 'Izmir', 'Bursa', 'Antalya'],
        emoji: '🇹🇷',
    },
    {
        code: 'YE', name: 'Yemen', continent: 'moyen-orient',
        aliases: ['Yemeni', 'yéménite', 'Houthi', 'Houthis', 'Ansarallah'],
        cities: ["Sana'a", 'Sanaa', 'Aden', 'Hodeidah', 'Hudaydah', 'Taiz'],
        emoji: '🇾🇪',
    },
    {
        code: 'LB', name: 'Lebanon', continent: 'moyen-orient',
        aliases: ['Lebanese', 'Liban', 'libanais', 'Hezbollah'],
        cities: ['Beirut', 'Beyrouth', 'Tripoli', 'Sidon', 'Tyre'],
        emoji: '🇱🇧',
    },
    {
        code: 'JO', name: 'Jordan', continent: 'moyen-orient',
        aliases: ['Jordanian', 'Jordanie', 'jordanien'],
        cities: ['Amman', 'Aqaba', 'Zarqa'],
        emoji: '🇯🇴',
    },
    {
        code: 'AE', name: 'United Arab Emirates', continent: 'moyen-orient',
        aliases: ['UAE', 'Emirati', 'EAU', 'Émirats arabes unis'],
        cities: ['Dubai', 'Dubaï', 'Abu Dhabi', 'Sharjah'],
        emoji: '🇦🇪',
    },
    {
        code: 'QA', name: 'Qatar', continent: 'moyen-orient',
        aliases: ['Qatari', 'qatarien'],
        cities: ['Doha'],
        emoji: '🇶🇦',
    },
    {
        code: 'KW', name: 'Kuwait', continent: 'moyen-orient',
        aliases: ['Kuwaiti', 'Koweït', 'koweïtien'],
        cities: ['Kuwait City', 'Koweït'],
        emoji: '🇰🇼',
    },
    {
        code: 'BH', name: 'Bahrain', continent: 'moyen-orient',
        aliases: ['Bahraini', 'Bahreïn'],
        cities: ['Manama'],
        emoji: '🇧🇭',
    },
    {
        code: 'OM', name: 'Oman', continent: 'moyen-orient',
        aliases: ['Omani', 'omanais'],
        cities: ['Muscat', 'Mascate'],
        emoji: '🇴🇲',
    },

    // ── Asie ────────────────────────────────────────────────────────────────
    {
        code: 'CN', name: 'China', continent: 'asie',
        aliases: ['Chinese', 'Chine', 'chinois', 'PRC', 'PLA', 'CCP', 'PCC', 'Beijing', 'Pékin'],
        cities: ['Beijing', 'Pékin', 'Shanghai', 'Guangzhou', 'Shenzhen', 'Chengdu', 'Wuhan', 'Taipei'],
        emoji: '🇨🇳',
    },
    {
        code: 'TW', name: 'Taiwan', continent: 'asie',
        aliases: ['Taiwanese', 'taïwanais', 'ROC', 'Formosa'],
        cities: ['Taipei', 'Taichung', 'Kaohsiung', 'Tainan'],
        emoji: '🇹🇼',
    },
    {
        code: 'KP', name: 'North Korea', continent: 'asie',
        aliases: ['DPRK', 'Corée du Nord', 'north korean', 'nord-coréen', 'Kim Jong-un', 'Pyongyang'],
        cities: ['Pyongyang', 'Wonsan', 'Kaesong', 'Hamhung'],
        emoji: '🇰🇵',
    },
    {
        code: 'KR', name: 'South Korea', continent: 'asie',
        aliases: ['ROK', 'Corée du Sud', 'south korean', 'sud-coréen'],
        cities: ['Seoul', 'Séoul', 'Busan', 'Incheon', 'Daegu'],
        emoji: '🇰🇷',
    },
    {
        code: 'JP', name: 'Japan', continent: 'asie',
        aliases: ['Japanese', 'Japon', 'japonais', 'Tokyo'],
        cities: ['Tokyo', 'Osaka', 'Kyoto', 'Hiroshima', 'Nagasaki', 'Yokohama', 'Fukuoka'],
        emoji: '🇯🇵',
    },
    {
        code: 'IN', name: 'India', continent: 'asie',
        aliases: ['Indian', 'Inde', 'indien', 'New Delhi', 'Hindoustan'],
        cities: ['New Delhi', 'Mumbai', 'Bombay', 'Kolkata', 'Calcutta', 'Chennai', 'Bangalore', 'Hyderabad'],
        emoji: '🇮🇳',
    },
    {
        code: 'PK', name: 'Pakistan', continent: 'asie',
        aliases: ['Pakistani', 'pakistanais'],
        cities: ['Islamabad', 'Karachi', 'Lahore', 'Peshawar', 'Quetta'],
        emoji: '🇵🇰',
    },
    {
        code: 'AF', name: 'Afghanistan', continent: 'asie',
        aliases: ['Afghan', 'afghane', 'Taliban', 'Talibans'],
        cities: ['Kabul', 'Kaboul', 'Kandahar', 'Herat', 'Mazar-i-Sharif'],
        emoji: '🇦🇫',
    },
    {
        code: 'BD', name: 'Bangladesh', continent: 'asie',
        aliases: ['Bangladeshi', 'bangladchais'],
        cities: ['Dhaka', 'Chittagong'],
        emoji: '🇧🇩',
    },
    {
        code: 'MM', name: 'Myanmar', continent: 'asie',
        aliases: ['Burma', 'Burmese', 'Birmanie', 'birman'],
        cities: ['Naypyidaw', 'Yangon', 'Rangoon', 'Mandalay'],
        emoji: '🇲🇲',
    },
    {
        code: 'TH', name: 'Thailand', continent: 'asie',
        aliases: ['Thai', 'Thaïlande', 'thaïlandais'],
        cities: ['Bangkok', 'Chiang Mai', 'Pattaya'],
        emoji: '🇹🇭',
    },
    {
        code: 'VN', name: 'Vietnam', continent: 'asie',
        aliases: ['Vietnamese', 'Viêt Nam', 'vietnamien'],
        cities: ['Hanoi', 'Hanoï', 'Ho Chi Minh City', 'Saigon'],
        emoji: '🇻🇳',
    },
    {
        code: 'PH', name: 'Philippines', continent: 'asie',
        aliases: ['Filipino', 'philippin'],
        cities: ['Manila', 'Manille', 'Cebu', 'Davao'],
        emoji: '🇵🇭',
    },
    {
        code: 'ID', name: 'Indonesia', continent: 'asie',
        aliases: ['Indonesian', 'indonésien'],
        cities: ['Jakarta', 'Surabaya', 'Bali', 'Medan', 'Bandung'],
        emoji: '🇮🇩',
    },
    {
        code: 'MY', name: 'Malaysia', continent: 'asie',
        aliases: ['Malaysian', 'malaisien'],
        cities: ['Kuala Lumpur', 'Penang', 'Johor Bahru'],
        emoji: '🇲🇾',
    },
    {
        code: 'SG', name: 'Singapore', continent: 'asie',
        aliases: ['Singaporean', 'singapourien'],
        cities: ['Singapore', 'Singapour'],
        emoji: '🇸🇬',
    },
    {
        code: 'KZ', name: 'Kazakhstan', continent: 'asie',
        aliases: ['Kazakh'],
        cities: ['Astana', 'Almaty'],
        emoji: '🇰🇿',
    },
    {
        code: 'NP', name: 'Nepal', continent: 'asie',
        aliases: ['Nepalese', 'népalais'],
        cities: ['Kathmandu', 'Katmandou'],
        emoji: '🇳🇵',
    },
    {
        code: 'LK', name: 'Sri Lanka', continent: 'asie',
        aliases: ['Sri Lankan', 'srilankais'],
        cities: ['Colombo', 'Kandy'],
        emoji: '🇱🇰',
    },

    // ── Afrique ─────────────────────────────────────────────────────────────
    {
        code: 'EG', name: 'Egypt', continent: 'afrique',
        aliases: ['Egyptian', 'Égypte', 'égyptien'],
        cities: ['Cairo', 'Le Caire', 'Alexandria', 'Alexandrie', 'Aswan', 'Suez'],
        emoji: '🇪🇬',
    },
    {
        code: 'SD', name: 'Sudan', continent: 'afrique',
        aliases: ['Sudanese', 'Soudan', 'soudanais', 'SAF', 'RSF'],
        cities: ['Khartoum', 'Omdurman', 'Port Sudan'],
        emoji: '🇸🇩',
    },
    {
        code: 'SS', name: 'South Sudan', continent: 'afrique',
        aliases: ['South Sudanese', 'Soudan du Sud'],
        cities: ['Juba'],
        emoji: '🇸🇸',
    },
    {
        code: 'NG', name: 'Nigeria', continent: 'afrique',
        aliases: ['Nigerian', 'nigérian', 'Boko Haram'],
        cities: ['Lagos', 'Abuja', 'Kano', 'Ibadan', 'Port Harcourt'],
        emoji: '🇳🇬',
    },
    {
        code: 'ET', name: 'Ethiopia', continent: 'afrique',
        aliases: ['Ethiopian', 'éthiopien', 'Abyssinia'],
        cities: ['Addis Ababa', 'Addis-Abeba', 'Dire Dawa', 'Mekele', 'Tigray'],
        emoji: '🇪🇹',
    },
    {
        code: 'SO', name: 'Somalia', continent: 'afrique',
        aliases: ['Somali', 'somalien', 'Al-Shabaab', 'Al Shabaab'],
        cities: ['Mogadishu', 'Mogadiscio', 'Hargeisa', 'Kismayo'],
        emoji: '🇸🇴',
    },
    {
        code: 'LY', name: 'Libya', continent: 'afrique',
        aliases: ['Libyan', 'Libye', 'libyen'],
        cities: ['Tripoli', 'Benghazi', 'Misrata'],
        emoji: '🇱🇾',
    },
    {
        code: 'MA', name: 'Morocco', continent: 'afrique',
        aliases: ['Moroccan', 'Maroc', 'marocain'],
        cities: ['Rabat', 'Casablanca', 'Marrakech', 'Fès', 'Fez', 'Tangier'],
        emoji: '🇲🇦',
    },
    {
        code: 'DZ', name: 'Algeria', continent: 'afrique',
        aliases: ['Algerian', 'Algérie', 'algérien'],
        cities: ['Algiers', 'Alger', 'Oran', 'Constantine'],
        emoji: '🇩🇿',
    },
    {
        code: 'TN', name: 'Tunisia', continent: 'afrique',
        aliases: ['Tunisian', 'Tunisie', 'tunisien'],
        cities: ['Tunis', 'Sfax', 'Sousse'],
        emoji: '🇹🇳',
    },
    {
        code: 'ML', name: 'Mali', continent: 'afrique',
        aliases: ['Malian', 'malien', 'Wagner'],
        cities: ['Bamako', 'Timbuktu', 'Tombouctou', 'Gao'],
        emoji: '🇲🇱',
    },
    {
        code: 'BF', name: 'Burkina Faso', continent: 'afrique',
        aliases: ['Burkinabe', 'burkinabè'],
        cities: ['Ouagadougou', 'Bobo-Dioulasso'],
        emoji: '🇧🇫',
    },
    {
        code: 'NE', name: 'Niger', continent: 'afrique',
        aliases: ['Nigerien', 'nigérien'],
        cities: ['Niamey', 'Zinder', 'Agadez'],
        emoji: '🇳🇪',
    },
    {
        code: 'TD', name: 'Chad', continent: 'afrique',
        aliases: ['Chadian', 'Tchad', 'tchadien'],
        cities: ["N'Djamena"],
        emoji: '🇹🇩',
    },
    {
        code: 'CD', name: 'DR Congo', continent: 'afrique',
        aliases: ['DRC', 'RDC', 'Zaire', 'Zaïre', 'congolais', 'Democratic Republic of Congo', 'M23'],
        cities: ['Kinshasa', 'Goma', 'Lubumbashi', 'Bukavu', 'Bunia'],
        emoji: '🇨🇩',
    },
    {
        code: 'CG', name: 'Republic of Congo', continent: 'afrique',
        aliases: ['Congo-Brazzaville', 'République du Congo'],
        cities: ['Brazzaville', 'Pointe-Noire'],
        emoji: '🇨🇬',
    },
    {
        code: 'KE', name: 'Kenya', continent: 'afrique',
        aliases: ['Kenyan', 'kényan'],
        cities: ['Nairobi', 'Mombasa', 'Kisumu'],
        emoji: '🇰🇪',
    },
    {
        code: 'TZ', name: 'Tanzania', continent: 'afrique',
        aliases: ['Tanzanian', 'tanzanien'],
        cities: ['Dodoma', 'Dar es Salaam'],
        emoji: '🇹🇿',
    },
    {
        code: 'ZA', name: 'South Africa', continent: 'afrique',
        aliases: ['South African', 'Afrique du Sud', 'sud-africain'],
        cities: ['Johannesburg', 'Cape Town', 'Le Cap', 'Pretoria', 'Durban'],
        emoji: '🇿🇦',
    },
    {
        code: 'GH', name: 'Ghana', continent: 'afrique',
        aliases: ['Ghanaian', 'ghanéen'],
        cities: ['Accra', 'Kumasi'],
        emoji: '🇬🇭',
    },
    {
        code: 'SN', name: 'Senegal', continent: 'afrique',
        aliases: ['Senegalese', 'Sénégal', 'sénégalais'],
        cities: ['Dakar', 'Saint-Louis'],
        emoji: '🇸🇳',
    },
    {
        code: 'CI', name: "Côte d'Ivoire", continent: 'afrique',
        aliases: ["Ivory Coast", "Ivorian", "ivoirien"],
        cities: ['Abidjan', 'Yamoussoukro', 'Bouaké'],
        emoji: '🇨🇮',
    },
    {
        code: 'CM', name: 'Cameroon', continent: 'afrique',
        aliases: ['Cameroonian', 'Cameroun', 'camerounais'],
        cities: ['Yaoundé', 'Douala'],
        emoji: '🇨🇲',
    },
    {
        code: 'MZ', name: 'Mozambique', continent: 'afrique',
        aliases: ['Mozambican', 'mozambicain'],
        cities: ['Maputo', 'Beira', 'Nampula', 'Cabo Delgado'],
        emoji: '🇲🇿',
    },
    {
        code: 'ZW', name: 'Zimbabwe', continent: 'afrique',
        aliases: ['Zimbabwean', 'zimbabwéen'],
        cities: ['Harare', 'Bulawayo'],
        emoji: '🇿🇼',
    },

    // ── Amériques ───────────────────────────────────────────────────────────
    {
        code: 'US', name: 'United States', continent: 'ameriques',
        aliases: ['USA', 'American', 'américain', 'US Government', 'Pentagon', 'White House', 'Maison Blanche', 'Washington DC'],
        cities: ['Washington', 'New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Miami', 'Seattle'],
        emoji: '🇺🇸',
    },
    {
        code: 'CA', name: 'Canada', continent: 'ameriques',
        aliases: ['Canadian', 'canadien'],
        cities: ['Ottawa', 'Toronto', 'Montreal', 'Montréal', 'Vancouver', 'Quebec'],
        emoji: '🇨🇦',
    },
    {
        code: 'MX', name: 'Mexico', continent: 'ameriques',
        aliases: ['Mexican', 'Mexique', 'mexicain', 'cartel'],
        cities: ['Mexico City', 'Mexico', 'Guadalajara', 'Monterrey', 'Tijuana', 'Ciudad Juárez'],
        emoji: '🇲🇽',
    },
    {
        code: 'BR', name: 'Brazil', continent: 'ameriques',
        aliases: ['Brazilian', 'Brésil', 'brésilien'],
        cities: ['Brasilia', 'São Paulo', 'Rio de Janeiro', 'Manaus', 'Salvador', 'Fortaleza'],
        emoji: '🇧🇷',
    },
    {
        code: 'AR', name: 'Argentina', continent: 'ameriques',
        aliases: ['Argentine', 'Argentinian', 'argentin'],
        cities: ['Buenos Aires', 'Córdoba', 'Rosario', 'Mendoza'],
        emoji: '🇦🇷',
    },
    {
        code: 'VE', name: 'Venezuela', continent: 'ameriques',
        aliases: ['Venezuelan', 'vénézuélien', 'Maduro'],
        cities: ['Caracas', 'Maracaibo', 'Valencia'],
        emoji: '🇻🇪',
    },
    {
        code: 'CO', name: 'Colombia', continent: 'ameriques',
        aliases: ['Colombian', 'Colombie', 'colombien', 'FARC', 'ELN'],
        cities: ['Bogotá', 'Bogota', 'Medellín', 'Medellin', 'Cali', 'Barranquilla'],
        emoji: '🇨🇴',
    },
    {
        code: 'CU', name: 'Cuba', continent: 'ameriques',
        aliases: ['Cuban', 'cubain'],
        cities: ['Havana', 'La Havane', 'Santiago de Cuba'],
        emoji: '🇨🇺',
    },
    {
        code: 'HT', name: 'Haiti', continent: 'ameriques',
        aliases: ['Haitian', 'Haïti', 'haïtien'],
        cities: ['Port-au-Prince', 'Cap-Haïtien'],
        emoji: '🇭🇹',
    },
    {
        code: 'PE', name: 'Peru', continent: 'ameriques',
        aliases: ['Peruvian', 'Pérou', 'péruvien'],
        cities: ['Lima', 'Cusco', 'Arequipa'],
        emoji: '🇵🇪',
    },
    {
        code: 'CL', name: 'Chile', continent: 'ameriques',
        aliases: ['Chilean', 'Chili', 'chilien'],
        cities: ['Santiago', 'Valparaíso', 'Concepción'],
        emoji: '🇨🇱',
    },
    {
        code: 'EC', name: 'Ecuador', continent: 'ameriques',
        aliases: ['Ecuadorian', 'Équateur', 'équatorien'],
        cities: ['Quito', 'Guayaquil'],
        emoji: '🇪🇨',
    },
    {
        code: 'BO', name: 'Bolivia', continent: 'ameriques',
        aliases: ['Bolivian', 'bolivien'],
        cities: ['La Paz', 'Cochabamba', 'Santa Cruz'],
        emoji: '🇧🇴',
    },

    // ── Océanie ─────────────────────────────────────────────────────────────
    {
        code: 'AU', name: 'Australia', continent: 'oceanie',
        aliases: ['Australian', 'Australie', 'australien'],
        cities: ['Canberra', 'Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide'],
        emoji: '🇦🇺',
    },
    {
        code: 'NZ', name: 'New Zealand', continent: 'oceanie',
        aliases: ['New Zealander', 'Nouvelle-Zélande', 'néo-zélandais'],
        cities: ['Wellington', 'Auckland', 'Christchurch'],
        emoji: '🇳🇿',
    },
    {
        code: 'PG', name: 'Papua New Guinea', continent: 'oceanie',
        aliases: ['Papua New Guinean', 'Papouasie-Nouvelle-Guinée'],
        cities: ['Port Moresby'],
        emoji: '🇵🇬',
    },
    {
        code: 'FJ', name: 'Fiji', continent: 'oceanie',
        aliases: ['Fijian', 'fidjien'],
        cities: ['Suva', 'Nadi'],
        emoji: '🇫🇯',
    },
    {
        code: 'VU', name: 'Vanuatu', continent: 'oceanie',
        aliases: ['ni-Vanuatu', 'vanuatais'],
        cities: ['Port Vila'],
        emoji: '🇻🇺',
    },
    {
        code: 'TO', name: 'Tonga', continent: 'oceanie',
        aliases: ['Tongan', 'tongien'],
        cities: ["Nuku'alofa"],
        emoji: '🇹🇴',
    },
    {
        code: 'SB', name: 'Solomon Islands', continent: 'oceanie',
        aliases: ['Solomon Islander', 'îles Salomon'],
        cities: ['Honiara'],
        emoji: '🇸🇧',
    },
];

// ─── Carte code → pays ───────────────────────────────────────────────────────
const COUNTRY_MAP = {};
for (const country of COUNTRIES) {
    COUNTRY_MAP[country.code] = country;
}

// ─── Détection de pays dans un texte ────────────────────────────────────────
/**
 * Détecte les pays mentionnés dans un texte
 * Priorité : nom exact > alias > ville
 * Fix : word boundaries pour éviter "South" → "South Africa"
 * @param {string} text - Texte à analyser (titre + description)
 * @returns {string[]} - Tableau de codes ISO des pays détectés
 */
function detectCountries(text) {
    if (!text || typeof text !== 'string') return [];

    const detected = new Set();

    // Passe 1 : noms exacts (priorité haute)
    for (const country of COUNTRIES) {
        if (buildRegex(country.name).test(text)) {
            detected.add(country.code);
        }
    }

    // Passe 2 : aliases
    for (const country of COUNTRIES) {
        if (detected.has(country.code)) continue;
        for (const alias of country.aliases) {
            if (buildRegex(alias).test(text)) {
                detected.add(country.code);
                break;
            }
        }
    }

    // Passe 3 : villes (priorité basse)
    for (const country of COUNTRIES) {
        if (detected.has(country.code)) continue;
        for (const city of country.cities) {
            if (buildRegex(city).test(text)) {
                detected.add(country.code);
                break;
            }
        }
    }

    return Array.from(detected);
}

/**
 * Retourne le continent d'un code pays ISO
 * @param {string} code - Code ISO A2
 * @returns {string|null}
 */
function getContinentForCountry(code) {
    return COUNTRY_MAP[code]?.continent || null;
}

/**
 * Retourne les informations d'un pays par son code ISO
 * @param {string} code
 * @returns {object|null}
 */
function getCountryInfo(code) {
    return COUNTRY_MAP[code] || null;
}

module.exports = {
    COUNTRIES,
    COUNTRY_MAP,
    detectCountries,
    getContinentForCountry,
    getCountryInfo,
    escapeRegex,
    buildRegex,
};
