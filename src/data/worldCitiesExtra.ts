import type { Continent } from '../types/travel';

/**
 * Compact directory groups for all additional requested global cities.
 * [country, continent, region, cityNames[]]
 * Any city clicked without pre-bundled inline attractions loads 5 real
 * web-grounded local famous tourist places live via /api/ai/city-guide.
 */
export type CityDirectoryGroup = [
  country: string,
  continent: Continent,
  region: string,
  cities: string[]
];

export const EXTRA_CITY_GROUPS: CityDirectoryGroup[] = [
  // ── SOUTH ASIA ─────────────────────────────────────────────────────────────
  ['India', 'Asia', 'South Asia', [
    'Hajipur', 'Dhanbad', 'Mehsi', 'Jamshedpur', 'Bibhutpur', 'Dhulian', 'Bareilly', 'Maharajganj',
    'Gorakhpur', 'Aligarh', 'Moradabad', 'Vasai-Virar', 'Durg', 'Thrissur', 'Vijayawada',
    'Tiruchirappalli', 'Salem', 'Tiruppur', 'Saharanpur', 'Begusarai', 'Jalandhar', 'Berhampore',
    'Solapur', 'Kottayam', 'Thalassery', 'Barharia', 'Gyanpur', 'Agartala', 'Aizawl', 'Bikaner',
    'Dindigul', 'Durgapur', 'Gaya', 'Haldia', 'Imphal', 'Itanagar', 'Junagadh', 'Kanchipuram',
    'Kavaratti', 'Kurnool', 'Latur', 'Mandi', 'Mangalore', 'Nizamabad', 'Pali', 'Parbhani',
    'Phek', 'Pithapuram', 'Siliguri', 'Amravati', 'Anantapur', 'Bhavnagar', 'Jamnagar', 'Anand',
    'Nadiad', 'Bharuch', 'Valsad', 'Navsari', 'Morbi', 'Mehsana', 'Palanpur', 'Godhra', 'Dahod',
    'Ankleshwar', 'Amreli', 'Botad', 'Surendranagar', 'Veraval', 'Bhilwara', 'Alwar', 'Sikar',
    'Jhansi', 'Firozabad', 'Muzaffarpur', 'Darbhanga', 'Purnia', 'Sambalpur', 'Rourkela',
    'Berhampur', 'Erode', 'Vellore', 'Thanjavur', 'Tirunelveli', 'Kannur', 'Palakkad',
  ]],
  ['Pakistan', 'Asia', 'South Asia', [
    'Mardan', 'Sargodha', 'Mingora', 'Muzaffarabad', 'Gujranwala', 'Gujrat', 'Bahawalpur',
    'Sukkur', 'Larkana', 'Rahim Yar Khan', 'Sheikhupura', 'Abbottabad', 'Hyderabad (Pakistan)',
  ]],
  ['Bangladesh', 'Asia', 'South Asia', [
    'Savar', 'Kishoreganj', 'Kutubdia', 'Barisal', 'Narsingdi', 'Rajshahi', 'Rangpur', 'Cumilla',
    'Mymensingh', 'Jessore', 'Bogura', 'Dinajpur', 'Pabna', 'Kushtia', 'Feni', 'Tangail',
  ]],
  ['Nepal', 'Asia', 'South Asia', [
    'Butwal', 'Lalitpur', 'Biratnagar', 'Bharatpur', 'Birgunj', 'Hetauda', 'Dharan', 'Itahari',
    'Nepalgunj', 'Janakpur', 'Dhangadhi',
  ]],
  ['Sri Lanka', 'Asia', 'South Asia', [
    'Anuradhapura', 'Moratuwa', 'Negombo', 'Trincomalee', 'Matara', 'Badulla', 'Ratnapura',
    'Kurunegala', 'Batticaloa',
  ]],
  ['Bhutan', 'Asia', 'South Asia', ['Phuentsholing']],
  ['Maldives', 'Asia', 'South Asia', ['Addu City', 'Fuvahmulah']],
  ['Afghanistan', 'Asia', 'South Asia', [
    'Herat', 'Mazar-i-Sharif', 'Khowst', 'Kandahar', 'Jalalabad', 'Kunduz',
  ]],

  // ── MIDDLE EAST ────────────────────────────────────────────────────────────
  ['Saudi Arabia', 'Asia', 'Middle East', [
    'Abha', 'Buraidah', 'Taif', 'Tabuk', 'Yanbu', 'Al Khobar', 'Jubail', 'Hail', 'Najran',
    'Jazan', 'Al Bahah',
  ]],
  ['United Arab Emirates', 'Asia', 'Middle East', [
    'Al Ain', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain', 'Khor Fakkan',
  ]],
  ['Oman', 'Asia', 'Middle East', ['Sohar', 'Sur', 'Ibri', 'Barka']],
  ['Qatar', 'Asia', 'Middle East', ['Al Wakrah', 'Al Khor', 'Lusail', 'Dukhan']],
  ['Kuwait', 'Asia', 'Middle East', ['Al Ahmadi', 'Hawalli', 'Salmiya', 'Jahra']],
  ['Bahrain', 'Asia', 'Middle East', ['Riffa', 'Muharraq', 'Hamad Town', 'Isa Town']],
  ['Iraq', 'Asia', 'Middle East', [
    'Basra', 'Mosul', 'Al-Najaf', 'Najaf', 'Kirkuk', 'Al Hillah', 'Hillah', 'Duhok', 'Dohuk',
    'Karbala', 'Nasiriyah', 'Amarah', 'Samawah', 'Sulaymaniyah',
  ]],
  ['Iran', 'Asia', 'Middle East', [
    'Mashhad', 'Karaj', 'Ahwaz', 'Arak', 'Bandar Abbas', 'Bandar Anzali', 'Kerman', 'Kish',
    'Qazvin', 'Qom', 'Rasht', 'Sanandaj', 'Sari', 'Sarvestan', 'Kermanshah', 'Gorgan',
    'Bushehr', 'Zanjan',
  ]],
  ['Jordan', 'Asia', 'Middle East', ['Irbid', 'Zarqa', 'Madaba', 'Salt']],
  ['Lebanon', 'Asia', 'Middle East', ['Tripoli (Lebanon)', 'Sidon', 'Tyre', 'Zahle', 'Jounieh']],
  ['Syria', 'Asia', 'Middle East', ['Hama', 'Homs', 'Latakia', 'Tartus', 'Deir ez-Zor']],
  ['Yemen', 'Asia', 'Middle East', ['Ta’izz', 'Aden', 'Ibb', 'Mukalla', 'Dhamar', 'Al Hudaydah']],
  ['Palestine', 'Asia', 'Middle East', ['Gaza', 'Ramallah', 'Nablus', 'Hebron', 'Jenin', 'Tulkarm']],
  ['Israel', 'Asia', 'Middle East', ['Ashdod', 'Ramat Gan']],
  ['Turkey', 'Asia', 'Middle East', [
    'Iskenderun', 'Sincan', 'Adana', 'Mersin', 'Eskişehir', 'Diyarbakır', 'Kayseri',
  ]],

  // ── SOUTHEAST ASIA ─────────────────────────────────────────────────────────
  ['Myanmar', 'Asia', 'Southeast Asia', [
    'Bago', 'Mawlamyine', 'Pathein', 'Myeik', 'Dawei', 'Sittwe', 'Taunggyi', 'Lashio',
    'Pyay', 'Hpa-An', 'Magway', 'Meiktila',
  ]],
  ['Thailand', 'Asia', 'Southeast Asia', [
    'Chonburi', 'Khon Kaen', 'Nakhon Ratchasima', 'Nakhon Sawan', 'Nakhon Si Thammarat',
    'Udon Thani', 'Lampang', 'Lamphun', 'Phitsanulok', 'Ubon Ratchathani', 'Lopburi',
    'Ratchaburi', 'Surat Thani', 'Songkhla', 'Trang', 'Pattani',
  ]],
  ['Laos', 'Asia', 'Southeast Asia', [
    'Thakhek', 'Savannakhet', 'Pakse', 'Phonsavan', 'Xam Neua', 'Muang Xay', 'Luang Namtha',
    'Attapeu',
  ]],
  ['Cambodia', 'Asia', 'Southeast Asia', [
    'Kampong Cham', 'Kampong Thom', 'Kampot', 'Kep', 'Kratie', 'Pursat', 'Poipet',
    'Preah Sihanouk',
  ]],
  ['Vietnam', 'Asia', 'Southeast Asia', [
    'Cần Thơ', 'Rach Gia', 'Quy Nhon', 'Vinh', 'Thanh Hoa', 'Buon Ma Thuot', 'Pleiku',
    'Bien Hoa', 'Thu Dau Mot', 'Long Xuyen', 'My Tho', 'Vinh Long', 'Cao Lanh', 'Cam Ranh',
    'Dong Hoi',
  ]],
  ['Malaysia', 'Asia', 'Southeast Asia', [
    'Johor Bahru', 'Alor Setar', 'Bintulu', 'Klang', 'Kota Bharu', 'Miri', 'Petaling Jaya',
    'Sandakan', 'Seremban', 'Shah Alam', 'Sibu', 'Taiping', 'Melaka', 'Muar', 'Batu Pahat',
    'Kluang', 'Kangar', 'Kuala Terengganu', 'Temerloh', 'Tawau',
  ]],
  ['Brunei', 'Asia', 'Southeast Asia', ['Kuala Belait', 'Seria', 'Tutong']],
  ['Philippines', 'Asia', 'Southeast Asia', [
    'Angeles', 'Cagayan de Oro', 'Calamba', 'Dipolog', 'Lapu-Lapu', 'Legazpi', 'Malolos',
    'Nasugbu', 'Navotas', 'Olongapo', 'Ormoc', 'Panabo', 'Paranaque', 'San Fernando',
    'San Jose del Monte', 'Sorsogon', 'Subic', 'Tarlac', 'Zamboanga City', 'Naga', 'Pasig',
    'Samar', 'Bacolod', 'Iloilo City', 'General Santos', 'Butuan', 'Tacloban', 'Laoag',
    'Dumaguete', 'Tagum',
  ]],
  ['Indonesia', 'Asia', 'Southeast Asia', [
    'Tarogong', 'Malang', 'Slawi', 'Surakarta', 'Batam City', 'Cirebon', 'Purwokerto',
    'Samarinda', 'Pekanbaru', 'Padang', 'Bandar Lampung', 'Balikpapan', 'Banda Aceh',
    'Banjarmasin', 'Bekasi', 'Bontang', 'Cilegon', 'Cimahi', 'Gresik', 'Jambi', 'Jember',
    'Klaten', 'Kudus', 'Lhokseumawe', 'Lubuklinggau', 'Madiun', 'Magelang', 'Mamuju',
    'Manado', 'Mataram', 'Palu', 'Payakumbuh', 'Pekalongan', 'Pematangsiantar', 'Pontianak',
    'Purwakarta', 'Sawahlunto', 'Semarang', 'Sukabumi', 'Tegal', 'Ternate', 'Bogor',
    'Depok', 'Tangerang', 'Serang', 'Tasikmalaya', 'Garut', 'Probolinggo', 'Pasuruan',
    'Kediri', 'Blitar', 'Kupang', 'Manokwari', 'Ambon',
  ]],

  // ── EAST ASIA & RUSSIAN FAR EAST ───────────────────────────────────────────
  ['China', 'Asia', 'East Asia', [
    'Chaozhou', 'Shenyang', 'Zhengzhou', 'Hefei', 'Wenzhou', 'Taiyuan', 'Puning', 'Ürümqi',
    'Jinan', 'Changsha', 'Changchun', 'Nanchang', 'Nanning', 'Quanzhou', 'Zibo', 'Fuzhou',
    'Shantou', 'Ningbo', 'Guiyang', 'Kunming', 'Foshan', 'Hohhot', 'Putian', 'Yinchuan',
    'Handan', 'Luoyang', 'Nantong', 'Wuhu', 'Datong', 'Baotou', 'Anyang', 'Taizhou',
    'Xiuying District', 'Jilin City', 'Xuzhou', 'Liuzhou', 'Xining', 'Huaiyin District',
    'Zhongshan', 'Anshan', 'Yichang', 'Zhangzhou', 'Ganzhou', 'Yueqing', 'Huizhou',
    'Tianjia’an', 'Yancheng', 'Kaifeng', 'Zhangjiagang', 'Honghuagang', 'Tuen Mun', 'Danyang',
    'Dazhou', 'Jincheng', 'Jinhua', 'Kashi', 'Lianjiang', 'Mianyang', 'Panzhihua', 'Anqing',
    'Baoding', 'Benxi', 'Changde', 'Changzhou', 'Chenzhou', 'Dandong', 'Deyang', 'Dongying',
    'Fushun', 'Fuxin', 'Haikou', 'Hegang', 'Hengyang', 'Huzhou', 'Jiaxing', 'Jiamusi',
    'Jining', 'Jiujiang', 'Jinzhou', 'Jixi', 'Lianyungang', 'Liaoyang', 'Linyi', 'Ma’anshan',
    'Mudanjiang', 'Nanyang', 'Pingdingshan', 'Qinhuangdao', 'Rizhao', 'Shaoxing', 'Shiyan',
    'Weifang', 'Weihai', 'Wuxi', 'Yantai', 'Yichun', 'Zhanjiang', 'Zhuhai',
  ]],
  ['Taiwan', 'Asia', 'East Asia', ['Hsinchu', 'Hualien', 'Taichung', 'Tainan']],
  ['Japan', 'Asia', 'East Asia', [
    'Kitakyushu', 'Chiba', 'Fujisawa', 'Fukuyama', 'Gifu', 'Hachioji', 'Hakodate', 'Hamamatsu',
    'Himeji', 'Kakamigahara', 'Kashiwa', 'Kisarazu', 'Kofu', 'Komatsu', 'Koriyama', 'Koshigaya',
    'Kumamoto', 'Kurashiki', 'Kure', 'Matsuyama', 'Minato', 'Mito', 'Miyazaki', 'Muroran',
    'Nagano', 'Nagaoka', 'Numazu', 'Oita', 'Okayama', 'Otaru', 'Saitama', 'Sakai',
    'Shimonoseki', 'Shizuoka', 'Tokushima', 'Tottori', 'Toyama', 'Ube', 'Uji', 'Utsunomiya',
    'Wakayama', 'Yamagata', 'Yamaguchi', 'Akita', 'Amagasaki', 'Asahikawa', 'Chigasaki',
    'Fukui', 'Hachinohe', 'Ichikawa', 'Iwaki', 'Kagawa', 'Kawagoe', 'Kawaguchi', 'Kiryu',
    'Matsue', 'Morioka', 'Nishinomiya', 'Otsu', 'Saga', 'Takamatsu', 'Toyota',
  ]],
  ['South Korea', 'Asia', 'East Asia', [
    'Goyang', 'Iksan', 'Changwon', 'Cheongju', 'Chuncheon', 'Gimhae', 'Gumi', 'Jeonju',
    'Pohang', 'Seongnam', 'Suwon', 'Ulsan',
  ]],
  ['North Korea', 'Asia', 'East Asia', [
    'Pyongyang', 'Wonsan', 'Chongjin', 'Hamhung', 'Haeju', 'Kaesong', 'Sinuiju',
  ]],
  ['Mongolia', 'Asia', 'East Asia', ['Darkhan', 'Erdenet', 'Choibalsan', 'Dalanzadgad', 'Ölgii']],
  ['Russia', 'Europe', 'East Asia', [
    'Novosibirsk', 'Nizhny Novgorod', 'Yekaterinburg', 'Kazan', 'Rostov-on-Don', 'Kislovodsk',
    'Komsomolsk-on-Amur', 'Blagoveshchensk', 'Ussuriysk', 'Nakhodka', 'Artyom', 'Birobidzhan',
    'Magadan', 'Petropavlovsk-Kamchatsky', 'Yuzhno-Sakhalinsk', 'Anadyr', 'Mirny', 'Chita',
  ]],

  // ── CENTRAL ASIA ───────────────────────────────────────────────────────────
  ['Kazakhstan', 'Asia', 'Central Asia', [
    'Shymkent', 'Karaganda', 'Aktobe', 'Aktau', 'Atyrau', 'Kostanay', 'Kyzylorda', 'Pavlodar',
    'Petropavl', 'Semey', 'Taraz', 'Temirtau', 'Uralsk', 'Ust-Kamenogorsk', 'Zhezkazgan',
    'Ekibastuz', 'Kokshetau', 'Taldykorgan', 'Ridder', 'Balkhash', 'Aksu', 'Arkalyk', 'Atbasar',
    'Ayagoz', 'Baikonur', 'Esik', 'Kapchagay', 'Kentau', 'Lenger', 'Lisakovsk', 'Makinsk',
    'Rudny', 'Saran', 'Satpayev', 'Shakhtinsk', 'Shu', 'Stepnogorsk', 'Tekeli', 'Zaysan',
    'Zhitikara',
  ]],
  ['Uzbekistan', 'Asia', 'Central Asia', [
    'Andijan', 'Fergana', 'Namangan', 'Gulistan', 'Jizzakh', 'Karshi', 'Kokand', 'Margilan',
    'Navoi', 'Nukus', 'Termez', 'Urgench', 'Chirchiq', 'Angren', 'Shahrisabz', 'Zarafshan',
    'Denau', 'Asaka', 'Bekabad', 'Chust', 'Kitab', 'Kattakurgan', 'Kosonsoy', 'Olmaliq',
    'Rishton', 'Uchquduq', 'Yangiyul',
  ]],
  ['Kyrgyzstan', 'Asia', 'Central Asia', [
    'Jalal-Abad', 'Karakol', 'Tokmok', 'Kara-Balta', 'Naryn', 'Talas', 'Batken', 'Balykchy',
    'Cholpon-Ata',
  ]],
  ['Tajikistan', 'Asia', 'Central Asia', [
    'Khujand', 'Kulob', 'Bokhtar', 'Istaravshan', 'Isfara', 'Panjakent', 'Tursunzoda',
    'Konibodom', 'Vahdat', 'Khorugh',
  ]],
  ['Turkmenistan', 'Asia', 'Central Asia', [
    'Turkmenabat', 'Dashoguz', 'Mary', 'Balkanabat', 'Türkmenbaşy', 'Tejen', 'Bayramaly',
    'Serdar', 'Atamyrat', 'Abadan',
  ]],
  ['Azerbaijan', 'Asia', 'Central Asia', ['Ganja']],
  ['Georgia', 'Asia', 'Central Asia', ['Batumi']],

  // ── EUROPE ─────────────────────────────────────────────────────────────────
  ['Germany', 'Europe', 'Europe', [
    'Stuttgart', 'Düsseldorf', 'Essen', 'Dortmund', 'Leipzig', 'Hanover', 'Nuremberg',
    'Aachen', 'Augsburg', 'Bremen', 'Chemnitz', 'Erfurt', 'Freiburg', 'Kiel', 'Bamberg',
    'Bayreuth', 'Bielefeld', 'Bochum', 'Bonn', 'Braunschweig', 'Cottbus', 'Flensburg',
    'Freiburg im Breisgau', 'Gelsenkirchen', 'Göttingen', 'Hildesheim', 'Koblenz', 'Lübeck',
    'Magdeburg', 'Mannheim', 'Osnabrück', 'Potsdam', 'Regensburg', 'Ulm',
  ]],
  ['France', 'Europe', 'Europe', [
    'Avignon', 'Brest', 'Clermont-Ferrand', 'Dijon', 'Grenoble', 'Lille', 'Montpellier',
    'Nantes', 'Reims', 'Rennes', 'Amiens', 'Angers', 'Annecy', 'Besançon', 'Caen', 'Calais',
    'Chambéry', 'Dunkirk', 'Limoges', 'Metz', 'Nancy', 'Orléans', 'Poitiers', 'Saint-Étienne',
    'Tours',
  ]],
  ['United Kingdom', 'Europe', 'Europe', [
    'Aberdeen', 'Bournemouth', 'Brighton', 'Cardiff', 'Coventry', 'Dundee', 'Newcastle',
    'Nottingham', 'Sheffield',
  ]],
  ['Spain', 'Europe', 'Europe', [
    'Zaragoza', 'Jerez de la Frontera', 'Santander', 'Alicante', 'Almería', 'Cádiz',
    'Córdoba (Spain)', 'Girona', 'Tarragona', 'Valladolid', 'Vigo', 'Murcia',
  ]],
  ['Portugal', 'Europe', 'Europe', ['Braga', 'Faro', 'Coimbra', 'Évora', 'Funchal', 'Ponta Delgada', 'Aveiro']],
  ['Italy', 'Europe', 'Europe', [
    'Bari', 'Cagliari', 'Catania', 'Ferrara', 'Lecce', 'Messina', 'Padua', 'Brescia',
    'Cosenza', 'Parma', 'Perugia',
  ]],
  ['Netherlands', 'Europe', 'Europe', ['Arnhem', 'Eindhoven', 'Groningen', 'Maastricht', 'Utrecht']],
  ['Belgium', 'Europe', 'Europe', ['Charleroi', 'Hasselt', 'Kortrijk', 'Leuven', 'Namur']],
  ['Switzerland', 'Europe', 'Europe', ['Basel', 'Bern', 'Lausanne', 'Lugano']],
  ['Austria', 'Europe', 'Europe', ['Graz']],
  ['Denmark', 'Europe', 'Europe', ['Aarhus', 'Aalborg', 'Esbjerg', 'Odense']],
  ['Finland', 'Europe', 'Europe', ['Turku', 'Tampere', 'Oulu', 'Kuopio', 'Lahti', 'Jyväskylä', 'Lappeenranta']],
  ['Sweden', 'Europe', 'Europe', ['Malmö', 'Umeå', 'Örebro', 'Linköping', 'Västerås', 'Lund']],
  ['Norway', 'Europe', 'Europe', ['Trondheim', 'Stavanger', 'Tromsø', 'Kristiansand', 'Drammen', 'Fredrikstad']],
  ['Poland', 'Europe', 'Europe', ['Białystok', 'Lodz', 'Poznań']],
  ['Czech Republic', 'Europe', 'Europe', ['Brno', 'Ostrava', 'Plzeň', 'Olomouc', 'Liberec']],
  ['Slovakia', 'Europe', 'Europe', ['Košice', 'Nitra', 'Žilina', 'Trenčín']],
  ['Hungary', 'Europe', 'Europe', ['Debrecen', 'Szeged', 'Pécs', 'Győr']],
  ['Romania', 'Europe', 'Europe', ['Timișoara', 'Cluj-Napoca', 'Iași', 'Sibiu']],
  ['Bulgaria', 'Europe', 'Europe', ['Plovdiv', 'Varna', 'Burgas', 'Ruse']],
  ['Ukraine', 'Europe', 'Europe', ['Kharkiv', 'Donetsk']],
  ['Ireland', 'Europe', 'Europe', ['Cork']],
  ['Serbia', 'Europe', 'Europe', ['Novi Sad']],
  ['Croatia', 'Europe', 'Europe', ['Zadar']],
  ['Bosnia and Herzegovina', 'Europe', 'Europe', ['Banja Luka']],
  ['Andorra', 'Europe', 'Europe', ['Andorra la Vella']],

  // ── AFRICA ─────────────────────────────────────────────────────────────────
  ['Egypt', 'Africa', 'Africa', ['El Mansura', 'Al Zaqaziq', 'Asyut', 'El Mahalla El Kubra', 'Suhaj', 'Shubra El Kheima']],
  ['Morocco', 'Africa', 'Africa', [
    'Agadir', 'Meknes', 'Oujda', 'Tétouan', 'Kenitra', 'Safi', 'El Jadida', 'Beni Mellal',
    'Taza', 'Guelmim', 'Nador',
  ]],
  ['Tunisia', 'Africa', 'Africa', ['Kairouan', 'Sfax', 'Sousse', 'Beja', 'Gabès', 'Monastir', 'Bizerte', 'Gafsa']],
  ['Algeria', 'Africa', 'Africa', ['Tlemcen', 'Sétif', 'Béjaïa', 'Skikda', 'Mostaganem']],
  ['Nigeria', 'Africa', 'Africa', [
    'Onitsha', 'Kano', 'Owerri', 'Ibadan', 'Kaduna', 'Benin City', 'Warri', 'Uyo', 'Aba',
    'Aboh', 'Ilorin', 'Maiduguri', 'Enugu', 'Port Harcourt', 'Ilé-Ifè',
  ]],
  ['Ghana', 'Africa', 'Africa', [
    'Sekondi-Takoradi', 'Tamale', 'Sunyani', 'Ho', 'Koforidua', 'Wa', 'Bolgatanga', 'Techiman',
  ]],
  ['Senegal', 'Africa', 'Africa', ['Touba', 'Ziguinchor', 'Saint-Louis', 'Kaolack', 'Thiès', 'Tambacounda']],
  ['Gambia', 'Africa', 'Africa', ['Serrekunda', 'Banjul', 'Brikama']],
  ['Guinea-Bissau', 'Africa', 'Africa', ['Bissau']],
  ['Mali', 'Africa', 'Africa', ['Bamako', 'Sikasso', 'Ségou', 'Mopti', 'Kayes']],
  ['Burkina Faso', 'Africa', 'Africa', ['Bobo-Dioulasso', 'Koudougou', 'Dori']],
  ['Niger', 'Africa', 'Africa', ['Niamey', 'Zinder']],
  ['Guinea', 'Africa', 'Africa', ['Conakry', 'Kankan', 'Kérouané']],
  ['Sierra Leone', 'Africa', 'Africa', ['Freetown']],
  ['Liberia', 'Africa', 'Africa', ['Monrovia']],
  ['Togo', 'Africa', 'Africa', ['Lomé']],
  ['Benin', 'Africa', 'Africa', ['Cotonou']],
  ['Mauritania', 'Africa', 'Africa', ['Nouakchott']],
  ['Cabo Verde', 'Africa', 'Africa', ['Praia']],
  ['Cameroon', 'Africa', 'Africa', [
    'Yaoundé', 'Douala', 'Bafoussam', 'Garoua', 'Maroua', 'Bertoua', 'Ebolowa',
    'Nkongsamba', 'Dschang', 'Buea', 'Limbe', 'Kumba', 'Kousséri',
  ]],
  ['DR Congo', 'Africa', 'Africa', ['Kasaï-Oriental', 'Beni', 'Kananga', 'Tshikapa', 'Goma', 'Kikwit', 'Kisangani']],
  ['Republic of the Congo', 'Africa', 'Africa', ['Brazzaville', 'Pointe-Noire', 'Dolisie', 'Nkayi']],
  ['Gabon', 'Africa', 'Africa', ['Libreville', 'Franceville', 'Oyem', 'Port-Gentil']],
  ['Equatorial Guinea', 'Africa', 'Africa', ['Bata']],
  ['Chad', 'Africa', 'Africa', ['N’Djamena', 'Toukra', 'Moundou', 'Sarh', 'Abéché']],
  ['Central African Republic', 'Africa', 'Africa', ['Bangui']],
  ['Angola', 'Africa', 'Africa', ['Lubango', 'Cabinda', 'Huambo', 'Uíge']],
  ['Ethiopia', 'Africa', 'Africa', ['Bahir Dar', 'Mekelle', 'Dire Dawa', 'Hawassa', 'Jimma', 'Gondar', 'Dessie', 'Adama', 'Shashemene', 'Arba Minch']],
  ['Somalia', 'Africa', 'Africa', ['Mogadishu', 'Hargeisa']],
  ['Djibouti', 'Africa', 'Africa', ['Djibouti City']],
  ['South Sudan', 'Africa', 'Africa', ['Juba']],
  ['Sudan', 'Africa', 'Africa', ['Omdurman']],
  ['Kenya', 'Africa', 'Africa', ['Eldoret', 'Nakuru', 'Kisumu', 'Nyeri', 'Thika', 'Malindi']],
  ['Tanzania', 'Africa', 'Africa', ['Mtwara', 'Tanga', 'Mbeya', 'Morogoro', 'Dodoma', 'Iringa', 'Moshi']],
  ['Burundi', 'Africa', 'Africa', ['Bujumbura']],
  ['Mozambique', 'Africa', 'Africa', ['Nampula', 'Tete']],
  ['Malawi', 'Africa', 'Africa', ['Blantyre', 'Lilongwe']],
  ['Zambia', 'Africa', 'Africa', ['Ndola', 'Kitwe', 'Chingola']],
  ['Namibia', 'Africa', 'Africa', ['Swakopmund', 'Walvis Bay', 'Oshakati', 'Rundu']],
  ['Botswana', 'Africa', 'Africa', ['Francistown', 'Maun']],
  ['Madagascar', 'Africa', 'Africa', ['Toamasina', 'Toliara']],
  ['Lesotho', 'Africa', 'Africa', ['Maseru']],
  ['Eswatini', 'Africa', 'Africa', ['Mbabane', 'Manzini']],
  ['South Africa', 'Africa', 'Africa', [
    'Klipgat', 'Tembisa', 'East London', 'Kimberley', 'Polokwane', 'Mbombela', 'Rustenburg',
    'Pietermaritzburg', 'Stellenbosch', 'Paarl', 'Welkom',
  ]],

  // ── AMERICAS ───────────────────────────────────────────────────────────────
  ['United States', 'North America', 'Americas', [
    'Tampa', 'San Antonio', 'Mesa', 'Fort Lauderdale', 'Sacramento', 'Oakland',
    'Minneapolis–Saint Paul', 'Albuquerque', 'Anchorage', 'Birmingham (USA)', 'Buffalo',
    'Charlotte', 'Cincinnati', 'Cleveland', 'Colorado Springs', 'Columbus', 'Des Moines',
    'El Paso', 'Fort Worth', 'Fresno', 'Hartford', 'Indianapolis', 'Jacksonville',
    'Kansas City', 'Louisville', 'Memphis', 'Milwaukee', 'Nashville', 'Oklahoma City',
    'Omaha', 'Pittsburgh', 'Raleigh', 'Richmond', 'Rochester', 'Tucson', 'Virginia Beach',
    'Mankato', 'Spokane', 'Boise', 'Reno', 'Modesto', 'Stockton', 'Bakersfield', 'Santa Barbara',
    'Eugene', 'Salem (USA)', 'Tacoma', 'Spokane Valley', 'Lubbock', 'Amarillo', 'Corpus Christi',
    'Brownsville', 'Shreveport', 'Baton Rouge', 'Little Rock', 'Lexington', 'Knoxville',
  ]],
  ['Canada', 'North America', 'Americas', [
    'Winnipeg', 'Edmonton', 'Halifax', 'Hamilton', 'Victoria', 'Mississauga', 'Saskatoon',
    'Regina', 'Kelowna', 'Abbotsford', 'Barrie', 'Guelph', 'Windsor', 'London (Canada)',
    'Moncton', 'Saint John', 'Sherbrooke', 'Trois-Rivières', 'Saguenay', 'St. John’s',
    'Red Deer',
  ]],
  ['Mexico', 'North America', 'Americas', [
    'Puebla', 'Tijuana', 'Toluca', 'León', 'Torreón', 'Ciudad Juárez', 'Acapulco',
    'Aguascalientes', 'Chihuahua', 'Culiacán', 'Hermosillo', 'Morelia', 'Querétaro',
    'Saltillo', 'San Luis Potosí', 'Tlalnepantla', 'Veracruz', 'Durango', 'Mazatlán',
    'Tepic', 'Colima', 'Manzanillo', 'Campeche', 'Chetumal', 'Tuxtla Gutiérrez',
    'Villahermosa', 'Chilpancingo', 'Pachuca', 'Cuernavaca', 'Xalapa', 'Celaya', 'Irapuato',
    'Salamanca', 'Ensenada', 'La Paz (Mexico)', 'Los Mochis', 'Ciudad Obregón', 'Nogales',
    'Zacatecas', 'San Cristóbal de las Casas', 'Uruapan', 'Puerto Vallarta',
  ]],
  ['El Salvador', 'North America', 'Americas', ['San Salvador']],
  ['Honduras', 'North America', 'Americas', ['Tegucigalpa', 'San Pedro Sula', 'La Ceiba', 'Comayagua']],
  ['Nicaragua', 'North America', 'Americas', ['Managua', 'León (Nicaragua)', 'Granada (Nicaragua)', 'Bluefields']],
  ['Belize', 'North America', 'Americas', ['Belmopan', 'Belize City']],
  ['Costa Rica', 'North America', 'Americas', ['Liberia (Costa Rica)', 'Alajuela', 'Heredia', 'Cartago']],
  ['Dominican Republic', 'North America', 'Americas', ['Santiago de los Caballeros', 'La Romana', 'San Pedro de Macorís']],
  ['Haiti', 'North America', 'Americas', ['Port-au-Prince', 'Cap-Haïtien', 'Les Cayes', 'Jacmel']],
  ['Cuba', 'North America', 'Americas', ['Santiago de Cuba', 'Holguín']],
  ['Jamaica', 'North America', 'Americas', ['Kingston']],
  ['Trinidad and Tobago', 'North America', 'Americas', ['Port of Spain']],
  ['Brazil', 'South America', 'Americas', [
    'São Gonçalo', 'Campinas', 'São Luís', 'Vitória', 'Natal', 'João Pessoa', 'Santos',
    'Maceió', 'Belém', 'Campo Grande', 'Goiânia', 'Joinville', 'Juiz de Fora', 'Londrina',
    'Macapá', 'Palmas', 'Ponta Grossa', 'Ribeirão Preto', 'São José dos Campos', 'São Vicente',
  ]],
  ['Venezuela', 'South America', 'Americas', [
    'Maracaibo', 'Valencia (Venezuela)', 'Maracay', 'Puerto Ordaz', 'Barquisimeto',
    'Ciudad Bolívar', 'Maturín', 'Punto Fijo', 'Barinas', 'Ciudad Guayana',
    'San Cristóbal (Venezuela)', 'Cumaná', 'Barcelona (Venezuela)',
  ]],
  ['Colombia', 'South America', 'Americas', ['Barranquilla', 'Bucaramanga', 'Pereira', 'Santa Marta']],
  ['Argentina', 'South America', 'Americas', [
    'Rosario', 'Mar del Plata', 'Neuquén', 'Santa Fe', 'San Juan (Argentina)',
    'San Miguel de Tucumán', 'Bahía Blanca', 'Posadas', 'Río Cuarto', 'Santa Rosa',
  ]],
  ['Bolivia', 'South America', 'Americas', ['Santa Cruz de la Sierra', 'Cochabamba', 'Sucre']],
  ['Chile', 'South America', 'Americas', ['Concepción', 'Iquique', 'La Serena', 'Puerto Montt', 'Viña del Mar']],
  ['Ecuador', 'South America', 'Americas', ['Manta']],
  ['Paraguay', 'South America', 'Americas', ['Encarnación', 'Ciudad del Este', 'Pedro Juan Caballero']],
  ['Suriname', 'South America', 'Americas', ['Paramaribo']],

  // ── OCEANIA ────────────────────────────────────────────────────────────────
  ['Australia', 'Oceania', 'Oceania', [
    'Armidale', 'Ballarat', 'Bendigo', 'Bunbury', 'Geelong', 'Launceston', 'Mackay',
    'Newcastle (Australia)', 'Rockhampton', 'Townsville', 'Wollongong', 'Wagga Wagga',
    'Toowoomba', 'Alice Springs', 'Broome', 'Geraldton', 'Kalgoorlie', 'Albany', 'Devonport',
    'Mildura', 'Shepparton', 'Warrnambool', 'Orange', 'Dubbo', 'Tamworth',
  ]],
  ['New Zealand', 'Oceania', 'Oceania', [
    'Nelson', 'Taupō', 'Napier', 'Hastings', 'Whangārei', 'New Plymouth', 'Palmerston North',
    'Invercargill', 'Timaru',
  ]],
  ['Fiji', 'Oceania', 'Oceania', ['Lautoka', 'Nadi', 'Labasa']],
  ['Tonga', 'Oceania', 'Oceania', ['Nukuʻalofa']],
  ['Papua New Guinea', 'Oceania', 'Oceania', ['Lae', 'Madang']],
  ['Northern Mariana Islands', 'Oceania', 'Oceania', ['Saipan']],
];
