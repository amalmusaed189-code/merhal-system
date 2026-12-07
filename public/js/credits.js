/* Photo credits for the demo images (the same images as the approved v3 prototype). */
const CREDITS = {
  riyadh: {
    title: 'Riyadh Skyline.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Riyadh_Skyline.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    author: 'B.alotaby',
    width: 4109,
    height: 2311
  },
  kingdom: {
    title: 'Kingdom Centre, Riyadh (6129688934).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Kingdom_Centre%2C_Riyadh_%286129688934%29.jpg',
    license: 'CC BY-SA 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0',
    author: 'Wajahat Mahmood from Perth, Australia',
    width: 1600,
    height: 1063
  },
  masmak: {
    title: 'Masmak Fortress (6329473680).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Masmak_Fortress_%286329473680%29.jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
    author: 'Sammy Six',
    width: 4608,
    height: 3072
  },
  alula_old: {
    title: 'Al Ula old town, Saudi Arabia 2011.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Al_Ula_old_town%2C_Saudi_Arabia_2011.jpg',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
    author: 'Pteropus conspicillatus',
    width: 3648,
    height: 2736
  },
  elephant: {
    title: "Elephant rock, Al-'Ula.jpg",
    page: 'https://commons.wikimedia.org/wiki/File:Elephant_rock%2C_Al-%27Ula.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    author: 'Uhooep',
    width: 5184,
    height: 3888
  },
  hegra: {
    title: 'Qasr al-Farid, Hegra (Madain Salih), 1st cent. CE, Saudi Arabia (12).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Qasr_al-Farid%2C_Hegra_%28Madain_Salih%29%2C_1st_cent._CE%2C_Saudi_Arabia_%2812%29.jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
    author: 'Richard Mortel',
    width: 6000,
    height: 4000
  },
  turaif: {
    title: 'Saudi Ardha (Najdi Sword Dance) in At-Turaif district, Diriyah, Saudi Arabia.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Saudi_Ardha_%28Najdi_Sword_Dance%29_in_At-Turaif_district%2C_Diriyah%2C_Saudi_Arabia.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    author: 'Ahad.F',
    width: 5712,
    height: 4284
  },
  edge: {
    title: 'Edge of the World.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Edge_of_the_World.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    author: 'S0lL0 TRAVELER',
    width: 2992,
    height: 2000
  },
  alula: {
    title: 'Madaan-saleh.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Madaan-saleh.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    author: 'رومان',
    width: 4000,
    height: 3000
  },
  ahsa: {
    title: 'Original illustration: Al-Ahsa Oasis',
    page: '',
    license: 'Original illustration',
    licenseUrl: '',
    author: 'Merhal project',
    width: 1280,
    height: 800,
    kind: 'drawn'
  },
  qarah: {
    title: 'Al-Qarah Mountain, Saudi Arabia.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Al-Qarah_Mountain%2C_Saudi_Arabia.jpg',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0',
    author: 'Dr. Ondřej Havelka (cestovatel)',
    width: 4608,
    height: 2134
  },
  souq: {
    title: 'Craftsmen Market in al-Ahsa, Hofuf - Mar 7, 2020 20.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Craftsmen_Market_in_al-Ahsa%2C_Hofuf_-_Mar_7%2C_2020_20.jpg',
    license: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0',
    author: 'Saleh Abd al-Salam / صالح العبد السلام',
    width: 1920,
    height: 1080
  },
  jeddah: {
    title: 'Jeddah Corniche at night.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Jeddah_Corniche_at_night.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    author: 'Joseph Azrak',
    width: 4032,
    height: 3024
  },
  balad: {
    title: 'Traditional house interior in Historic Jeddah, Saudi Arabia.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Traditional_house_interior_in_Historic_Jeddah%2C_Saudi_Arabia.jpg',
    license: 'Public domain',
    licenseUrl: 'false',
    author: 'Anne and David',
    width: 5279,
    height: 3978
  },
  fountain: {
    title: "King Fahd's Fountain Jeddah Fountain (5129797428).jpg",
    page: 'https://commons.wikimedia.org/wiki/File:King_Fahd%27s_Fountain_Jeddah_Fountain_%285129797428%29.jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
    author: 'Basheer Olakara',
    width: 2150,
    height: 1506
  },
  abha: {
    title: 'تلفريك أبها.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:%D8%AA%D9%84%D9%81%D8%B1%D9%8A%D9%83_%D8%A3%D8%A8%D9%87%D8%A7.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    author: 'Elyas4320',
    width: 1920,
    height: 1080
  },
  rijal: {
    title: 'Rijal Almaa village 2021.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Rijal_Almaa_village_2021.jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
    author: 'Richard Mortel',
    width: 4032,
    height: 3024
  },
  soudah: {
    title: 'Original illustration: Al Soudah Park',
    page: '',
    license: 'Original illustration',
    licenseUrl: '',
    author: 'Merhal project',
    width: 1280,
    height: 800,
    kind: 'drawn'
  },
  taif: {
    title: 'Taif -saudi arabia- 2015.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Taif_-saudi_arabia-_2015.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    author: 'Yousef botet',
    width: 1280,
    height: 960
  },
  rose: {
    title: 'حصاد الورد الطائفي في السعودية سنة 2026م.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:%D8%AD%D8%B5%D8%A7%D8%AF_%D8%A7%D9%84%D9%88%D8%B1%D8%AF_%D8%A7%D9%84%D8%B7%D8%A7%D8%A6%D9%81%D9%8A_%D9%81%D9%8A_%D8%A7%D9%84%D8%B3%D8%B9%D9%88%D8%AF%D9%8A%D8%A9_%D8%B3%D9%86%D8%A9_2026%D9%85.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    author: 'وكالة الأنباء السعودية',
    width: 2500,
    height: 1667
  },
  dates: {
    title: 'Original illustration: Al-Ahsa Dates Festival',
    page: '',
    license: 'Original illustration',
    licenseUrl: '',
    author: 'Merhal project',
    width: 1280,
    height: 800,
    kind: 'drawn'
  },
  waterfront: {
    title: 'Jeddah Waterfront, Western Saudi Arabia (2026).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Jeddah_Waterfront%2C_Western_Saudi_Arabia_%282026%29.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    author: 'Unknown authorUnknown author',
    width: 2018,
    height: 1350
  },
  c_dammam: {
    title: 'Dammam Corniche (2).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Dammam_Corniche_(2).jpg',
    license: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
    author: 'Radosław Botev',
    width: 4000,
    height: 3000,
    kind: 'place'
  },
  c_khobar: {
    title: 'Al Khobar skyline (30522201253).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Al_Khobar_skyline_(30522201253).jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    author: 'Francisco Anzola',
    width: 4032,
    height: 3024,
    kind: 'place'
  },
  c_dhahran: {
    title: 'KFUPM.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:KFUPM.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Ahmed',
    width: 1280,
    height: 854,
    kind: 'place'
  },
  c_jubail: {
    title: 'Jubail, Saudi Arabia, March 2013 01.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Jubail,_Saudi_Arabia,_March_2013_01.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Ahmed',
    width: 3264,
    height: 2448,
    kind: 'place'
  },
  c_qatif: {
    title: 'Qatif corniche.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Qatif_corniche.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'AhmadElq',
    width: 1280,
    height: 720,
    kind: 'place'
  },
  c_madinah: {
    title: 'Medina - المدينة المنورة.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Medina_-_%D8%A7%D9%84%D9%85%D8%AF%D9%8A%D9%86%D8%A9_%D8%A7%D9%84%D9%85%D9%86%D9%88%D8%B1%D8%A9.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Aymanzaid2',
    width: 1280,
    height: 853,
    kind: 'place'
  },
  c_tabuk: {
    title: 'Tabuk desert.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Tabuk_desert.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'DanyelODACI',
    width: 1280,
    height: 960,
    kind: 'place'
  },
  c_hail: {
    title: 'Hail heritage.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Hail_heritage.jpg',
    license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    author: 'Pointedstick',
    width: 3648,
    height: 2736,
    kind: 'place'
  },
  c_jazan: {
    title: 'Sunset in Jazan.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Sunset_in_Jazan.jpg',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    author: 'MrJoker07',
    width: 2048,
    height: 1536,
    kind: 'place'
  },
  c_baha: {
    title: 'Al-Baha City.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Al-Baha_City.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'أسامة الحسني الزهراني',
    width: 5184,
    height: 3166,
    kind: 'place'
  },
  c_najran: {
    title: 'Mud architecture of Najran, Saudi Arabia.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Mud_architecture_of_Najran,_Saudi_Arabia.jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    author: 'Richard Mortel',
    width: 6000,
    height: 4000,
    kind: 'place'
  },
  c_buraydah: {
    title: 'King Fahad Road in Buraydah.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:King_Fahad_Road_in_Buraydah.jpg',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    author: 'Kskhh',
    width: 4032,
    height: 1908,
    kind: 'place'
  },
  c_hofuf: {
    title: 'Palm trees in Hofuf.JPG',
    page: 'https://commons.wikimedia.org/wiki/File:Palm_trees_in_Hofuf.JPG',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'King Eliot',
    width: 3345,
    height: 2511,
    kind: 'place'
  },
  wadi_hanifah: {
    title: 'Lake at Wadi Hanifah (5218227168).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Lake_at_Wadi_Hanifah_(5218227168).jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    author: 'Peter Dowley from Dubai, United Arab Emirates',
    width: 3264,
    height: 2448,
    kind: 'place'
  },
  bujairi: {
    title: 'Diriyah Gate (2021).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Diriyah_Gate_(2021).jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Saudi press Agency (SPA)',
    width: 1280,
    height: 484,
    kind: 'place'
  },
  red_sands: {
    title: 'Khurais Red Sand Dunes.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Khurais_Red_Sand_Dunes.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Arif917',
    width: 4000,
    height: 3000,
    kind: 'illustrative'
  },
  dadan: {
    title: 'Ancient site of Dadan at al-Ula, 1st millenium BCE, Saudi Arabia 23.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Ancient_site_of_Dadan_at_al-Ula,_1st_millenium_BCE,_Saudi_Arabia_23.jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    author: 'Richard Mortel',
    width: 6000,
    height: 4000,
    kind: 'place'
  },
  sharaan: {
    title: 'Geological Wonders of Sharaan Nature Reserve (2021).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Geological_Wonders_of_Sharaan_Nature_Reserve_(2021).jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Saudi Press Agency (SPA)',
    width: 5621,
    height: 3828,
    kind: 'place'
  },
  uqair: {
    title: 'Al-Uqayr Fort, east coast of Saudi Arabia (1) (50620669371).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Al-Uqayr_Fort,_east_coast_of_Saudi_Arabia_(1)_(50620669371).jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    author: 'Richard Mortel from Riyadh, Saudi Arabia',
    width: 4032,
    height: 2268,
    kind: 'place'
  },
  yellow_lake: {
    title: 'Mihayris Fort, 1793-94, al-Ahsa (2).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Mihayris_Fort,_1793-94,_al-Ahsa_(2).jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    author: 'Richard Mortel',
    width: 1280,
    height: 853,
    kind: 'place'
  },
  obhur: {
    title: 'Obhur Jeddah 1.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Obhur_Jeddah_1.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Tahir mq',
    width: 2048,
    height: 1152,
    kind: 'place'
  },
  habala: {
    title: 'Living on the verge of Habala Valley.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Living_on_the_verge_of_Habala_Valley.jpg',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    author: 'Wajahatmr',
    width: 1600,
    height: 1063,
    kind: 'place'
  },
  muftaha: {
    title: 'المفتاحة.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:%D8%A7%D9%84%D9%85%D9%81%D8%AA%D8%A7%D8%AD%D8%A9.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Heritage Commission',
    width: 4496,
    height: 3000,
    kind: 'place'
  },
  hada: {
    title: 'Al-Hada sunset, al-Taif, Saudi Arabia (3).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Al-Hada_sunset,_al-Taif,_Saudi_Arabia_(3).jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    author: 'Richard Mortel',
    width: 6000,
    height: 4000,
    kind: 'place'
  },
  shafa: {
    title: 'View from Al Shafa Road - Taif (7833873918).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:View_from_Al_Shafa_Road_-_Taif_(7833873918).jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    author: 'Basheer Olakara',
    width: 5656,
    height: 3929,
    kind: 'place'
  },
  okaz_site: {
    title: 'Old camel trail from al-Taif to Meca, Saudi Arabia (1).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Old_camel_trail_from_al-Taif_to_Meca,_Saudi_Arabia_(1).jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    author: 'Richard Mortel',
    width: 6000,
    height: 4000,
    kind: 'place'
  },
  dammam_corniche: {
    title: 'Dammam Corniche (1).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Dammam_Corniche_(1).jpg',
    license: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
    author: 'Radosław Botev',
    width: 4000,
    height: 3000,
    kind: 'place'
  },
  marjan: {
    title: 'جزيرة المرجان - panoramio.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:%D8%AC%D8%B2%D9%8A%D8%B1%D8%A9_%D8%A7%D9%84%D9%85%D8%B1%D8%AC%D8%A7%D9%86_-_panoramio.jpg',
    license: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
    author: 'AAlsaiad',
    width: 1280,
    height: 853,
    kind: 'place'
  },
  khobar_corniche: {
    title: 'Al Khobar Corniche (12482233074).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Al_Khobar_Corniche_(12482233074).jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    author: 'Francisco Anzola',
    width: 5530,
    height: 4000,
    kind: 'place'
  },
  half_moon: {
    title: 'شاطئ نصف القمر عند الغروب.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:%D8%B4%D8%A7%D8%B7%D8%A6_%D9%86%D8%B5%D9%81_%D8%A7%D9%84%D9%82%D9%85%D8%B1_%D8%B9%D9%86%D8%AF_%D8%A7%D9%84%D8%BA%D8%B1%D9%88%D8%A8.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Ibtihal nasser Alsalman',
    width: 1280,
    height: 960,
    kind: 'place'
  },
  fanateer: {
    title: 'Al Fanateer park -20120223-0958.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Al_Fanateer_park_-20120223-0958.jpg',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    author: 'Ahmed',
    width: 1600,
    height: 1200,
    kind: 'place'
  },
  tarout: {
    title: 'The old town of Tarout island, al derah.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:The_old_town_of_Tarout_island,_al_derah.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'AhmadElq',
    width: 6000,
    height: 4000,
    kind: 'place'
  },
  uhud: {
    title: 'Mount Uhud, Medina 20241002 091205 889.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Mount_Uhud,_Medina_20241002_091205_889.jpg',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    author: 'Ahmed',
    width: 4032,
    height: 2268,
    kind: 'place'
  },
  disah: {
    title: 'Wadi al-Disah1.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Wadi_al-Disah1.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Clemens Schmillen',
    width: 1024,
    height: 683,
    kind: 'place'
  },
  lawz: {
    title: 'الثلوج تغطي جبل اللوز في تبوك 2022.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:%D8%A7%D9%84%D8%AB%D9%84%D9%88%D8%AC_%D8%AA%D8%BA%D8%B7%D9%8A_%D8%AC%D8%A8%D9%84_%D8%A7%D9%84%D9%84%D9%88%D8%B2_%D9%81%D9%8A_%D8%AA%D8%A8%D9%88%D9%83_2022.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'وكالة الأنباء السعودية',
    width: 2500,
    height: 1405,
    kind: 'place'
  },
  haql: {
    title: 'بحر حقل (15037998121).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:%D8%A8%D8%AD%D8%B1_%D8%AD%D9%82%D9%84_(15037998121).jpg',
    license: 'CC BY-SA 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/',
    author: 'ADEL AL-OMRANI',
    width: 6432,
    height: 3967,
    kind: 'place'
  },
  jubbah: {
    title: 'Petroglyphs at Jubbah rock art site, Saudi Arabia (3).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Petroglyphs_at_Jubbah_rock_art_site,_Saudi_Arabia_(3).jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    author: 'Richard Mortel',
    width: 6000,
    height: 4000,
    kind: 'place'
  },
  shuwaymis: {
    title: 'من آثار الرسوم الصخرية في موقع جبة والشويمس بحائل.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:%D9%85%D9%86_%D8%A2%D8%AB%D8%A7%D8%B1_%D8%A7%D9%84%D8%B1%D8%B3%D9%88%D9%85_%D8%A7%D9%84%D8%B5%D8%AE%D8%B1%D9%8A%D8%A9_%D9%81%D9%8A_%D9%85%D9%88%D9%82%D8%B9_%D8%AC%D8%A8%D8%A9_%D9%88%D8%A7%D9%84%D8%B4%D9%88%D9%8A%D9%85%D8%B3_%D8%A8%D8%AD%D8%A7%D8%A6%D9%84.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Heritage Commission',
    width: 1280,
    height: 960,
    kind: 'place'
  },
  farasan: {
    title: 'Red Sea at Farasan Island, Jazan Region, Saudi Arabia.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Red_Sea_at_Farasan_Island,_Jazan_Region,_Saudi_Arabia.jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    author: 'Richard Mortel',
    width: 6000,
    height: 4000,
    kind: 'place'
  },
  fayfa: {
    title: "Jazan's Fayfa Mountains (2025).jpg",
    page: "https://commons.wikimedia.org/wiki/File:Jazan's_Fayfa_Mountains_(2025).jpg",
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Saudi Press Agency (SPA)',
    width: 3840,
    height: 2160,
    kind: 'place'
  },
  dhee_ain: {
    title: 'Thi Ain Ancient Village 05.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Thi_Ain_Ancient_Village_05.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Saracen Count',
    width: 4032,
    height: 3024,
    kind: 'place'
  },
  raghadan: {
    title: 'منتزه غابة رغدان1W9828.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:%D9%85%D9%86%D8%AA%D8%B2%D9%87_%D8%BA%D8%A7%D8%A8%D8%A9_%D8%B1%D8%BA%D8%AF%D8%A7%D9%861W9828.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Yasser.Bakhsh',
    width: 1280,
    height: 773,
    kind: 'place'
  },
  ukhdood: {
    title: 'AlUkhdood Village 02.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:AlUkhdood_Village_02.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Mohammad Umair Yaqub',
    width: 4608,
    height: 3440,
    kind: 'place'
  },
  nat_museum: {
    title: 'National Museum Riyadh (6329553512).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:National_Museum_Riyadh_(6329553512).jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    author: 'Sammy Six',
    width: 4608,
    height: 3072,
    kind: 'place'
  },
  murabba: {
    title: 'Murabba Palace.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Murabba_Palace.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'saudipics',
    width: 5184,
    height: 3456,
    kind: 'place'
  },
  faisaliah: {
    title: 'برج الفيصلية - الرياض - المملكة العربية السعودية.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:%D8%A8%D8%B1%D8%AC_%D8%A7%D9%84%D9%81%D9%8A%D8%B5%D9%84%D9%8A%D8%A9_-_%D8%A7%D9%84%D8%B1%D9%8A%D8%A7%D8%B6_-_%D8%A7%D9%84%D9%85%D9%85%D9%84%D9%83%D8%A9_%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9_%D8%A7%D9%84%D8%B3%D8%B9%D9%88%D8%AF%D9%8A%D8%A9.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Amshehri',
    width: 3840,
    height: 2563,
    kind: 'place'
  },
  ikmah: {
    title: 'Inschriften Jabal Ikmah 20260129 1.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Inschriften_Jabal_Ikmah_20260129_1.jpg',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    author: 'Z thomas',
    width: 4000,
    height: 2252,
    kind: 'place'
  },
  maraya: {
    title: 'Maraya Concert Hall 20260130 7.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Maraya_Concert_Hall_20260130_7.jpg',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    author: 'Z thomas',
    width: 4000,
    height: 2252,
    kind: 'place'
  },
  farid: {
    title: 'Qasr al-Farid, Hegra (Madain Salih), 1st cent. CE, Saudi Arabia (10).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Qasr_al-Farid,_Hegra_(Madain_Salih),_1st_cent._CE,_Saudi_Arabia_(10).jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    author: 'Richard Mortel',
    width: 6000,
    height: 4000,
    kind: 'place'
  },
  ibrahim_palace: {
    title: 'Qasr Ibrahim, al-Hofuf.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Qasr_Ibrahim,_al-Hofuf.jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    author: 'Richard Mortel',
    width: 6000,
    height: 4000,
    kind: 'place'
  },
  jawatha: {
    title: 'Juwatha Mosque, ca. 628. al-Ahsa (1) (50619841523).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Juwatha_Mosque,_ca._628._al-Ahsa_(1)_(50619841523).jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    author: 'Richard Mortel from Riyadh, Saudi Arabia',
    width: 6000,
    height: 4000,
    kind: 'place'
  },
  rahmah: {
    title: 'Floating Mosque, Jeddah (6573494757).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Floating_Mosque,_Jeddah_(6573494757).jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    author: 'Sammy Six',
    width: 4608,
    height: 3072,
    kind: 'place'
  },
  nassif: {
    title: 'Al-Naseef House (6573572949).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Al-Naseef_House_(6573572949).jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    author: 'Sammy Six',
    width: 4475,
    height: 2974,
    kind: 'place'
  },
  tayebat: {
    title: 'Tayebat City Museum, Jeddah, Saudi Arabia (2025).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Tayebat_City_Museum,_Jeddah,_Saudi_Arabia_(2025).jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Saudi press Agency (SPA)',
    width: 4128,
    height: 6192,
    kind: 'place'
  },
  flagpole: {
    title: 'Jeddah Fahne.JPG',
    page: 'https://commons.wikimedia.org/wiki/File:Jeddah_Fahne.JPG',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Gregor Rom',
    width: 2349,
    height: 1525,
    kind: 'place'
  },
  shada: {
    title: 'قصر شدا.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:%D9%82%D8%B5%D8%B1_%D8%B4%D8%AF%D8%A7.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Heritage Commission',
    width: 1280,
    height: 854,
    kind: 'place'
  },
  green_mtn: {
    title: 'Green Mountain - Abha, Saudi Arabia (6702611457).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Green_Mountain_-_Abha,_Saudi_Arabia_(6702611457).jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    author: 'Basheer Olakara',
    width: 4000,
    height: 3000,
    kind: 'place'
  },
  shubra: {
    title: 'Shubra Palace, 1905, al-Taif, Saudi Arabia.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Shubra_Palace,_1905,_al-Taif,_Saudi_Arabia.jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    author: 'Richard Mortel',
    width: 6000,
    height: 4000,
    kind: 'place'
  },
  heritage_dammam: {
    title: 'Corniche Mosque AL-Khobar.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Corniche_Mosque_AL-Khobar.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Rizwan Nadeem',
    width: 2048,
    height: 1536,
    kind: 'place'
  },
  causeway: {
    title: 'King Fahd Causeway (5972741629).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:King_Fahd_Causeway_(5972741629).jpg',
    license: 'CC BY-SA 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/',
    author: 'edward musiak from Riyadh, Saudi Arabia',
    width: 3684,
    height: 2760,
    kind: 'place'
  },
  water_tower: {
    title: 'Al khobar water tower.JPG',
    page: 'https://commons.wikimedia.org/wiki/File:Al_khobar_water_tower.JPG',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Ahsan Ismail',
    width: 4608,
    height: 3456,
    kind: 'place'
  },
  ithra: {
    title: 'King Abdulaziz Center for World Culture facade sunset.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:King_Abdulaziz_Center_for_World_Culture_facade_sunset.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'AhmadElq',
    width: 4160,
    height: 2340,
    kind: 'place'
  },
  well7: {
    title: 'Dammam Well-7, 1938 01.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Dammam_Well-7,_1938_01.jpg',
    license: 'Public domain',
    licenseUrl: '',
    author: 'Unknown Author',
    width: 1200,
    height: 692,
    kind: 'historic'
  },
  dhahran_hills: {
    title: 'King Abdulaziz Center for World Culture facade.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:King_Abdulaziz_Center_for_World_Culture_facade.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'AhmadElq',
    width: 4160,
    height: 2340,
    kind: 'place'
  },
  jubail_church: {
    title: 'Jubail Church.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Jubail_Church.jpg',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    author: 'Harold Brockwell',
    width: 3216,
    height: 2136,
    kind: 'place'
  },
  e_global_city: {
    title: 'Global City Entrance.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Global_City_Entrance.jpg',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    author: 'ساجد امجد ساجد',
    width: 1280,
    height: 1427,
    kind: 'event'
  },
  kfp_dammam: {
    title: 'حديقة الملك فهد المركزية.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:%D8%AD%D8%AF%D9%8A%D9%82%D8%A9_%D8%A7%D9%84%D9%85%D9%84%D9%83_%D9%81%D9%87%D8%AF_%D8%A7%D9%84%D9%85%D8%B1%D9%83%D8%B2%D9%8A%D8%A9.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: '99Abdullah99',
    width: 1024,
    height: 768,
    kind: 'place'
  },
  tayeb_ism: {
    title: 'المها العربي وسط الغطاء النباتي في محمية الملك سلمان الملكية بمنطقة تبوك (2023).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:%D8%A7%D9%84%D9%85%D9%87%D8%A7_%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A_%D9%88%D8%B3%D8%B7_%D8%A7%D9%84%D8%BA%D8%B7%D8%A7%D8%A1_%D8%A7%D9%84%D9%86%D8%A8%D8%A7%D8%AA%D9%8A_%D9%81%D9%8A_%D9%85%D8%AD%D9%85%D9%8A%D8%A9_%D8%A7%D9%84%D9%85%D9%84%D9%83_%D8%B3%D9%84%D9%85%D8%A7%D9%86_%D8%A7%D9%84%D9%85%D9%84%D9%83%D9%8A%D8%A9_%D8%A8%D9%85%D9%86%D8%B7%D9%82%D8%A9_%D8%AA%D8%A8%D9%88%D9%83_(2023).jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Saudi Press Agency (SPA)',
    width: 4276,
    height: 2621,
    kind: 'place'
  },
  tarout_castle: {
    title: 'Tarout Castle, March 2021.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Tarout_Castle,_March_2021.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'AhmadElq',
    width: 3648,
    height: 2736,
    kind: 'place'
  },
  darin: {
    title: 'جزيرة دارين.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:%D8%AC%D8%B2%D9%8A%D8%B1%D8%A9_%D8%AF%D8%A7%D8%B1%D9%8A%D9%86.jpg',
    license: 'Public domain',
    licenseUrl: '',
    author: 'Unknown Author',
    width: 3599,
    height: 2551,
    kind: 'place'
  },
  e_ithra_summer: {
    title: 'King Abdulaziz Center for World Culture, Fountain.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:King_Abdulaziz_Center_for_World_Culture,_Fountain.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'AhmadElq',
    width: 4160,
    height: 2340,
    kind: 'venue'
  },
  e_tanween: {
    title: 'King Abdulaziz Center for World Culture 2.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:King_Abdulaziz_Center_for_World_Culture_2.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Ashashyou',
    width: 3968,
    height: 2976,
    kind: 'venue'
  },
  e_sff: {
    title: 'King Abdulaziz Center for World Culture facade 2.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:King_Abdulaziz_Center_for_World_Culture_facade_2.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'AhmadElq',
    width: 4160,
    height: 2340,
    kind: 'venue'
  },
  e_iqraa: {
    title: 'Ithra Library.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Ithra_Library.jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    author: 'amanderson2',
    width: 3888,
    height: 5184,
    kind: 'venue'
  },
  e_book_east: {
    title: 'Khobar this morning - A view from my bedroom window (5309046123).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Khobar_this_morning_-_A_view_from_my_bedroom_window_(5309046123).jpg',
    license: 'CC BY-SA 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/',
    author: 'marviikad from Al Khobar, Saudi Arabia',
    width: 1920,
    height: 1079,
    kind: 'city'
  },
  e_natday_khobar: {
    title: 'Saudi national day.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Saudi_national_day.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Ashashyou',
    width: 1280,
    height: 2276,
    kind: 'illustrative'
  },
  e_doukhla: {
    title: 'Sanabis, 2021.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Sanabis,_2021.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'AhmadElq',
    width: 1280,
    height: 1707,
    kind: 'venue'
  },
  nabawi: {
    title: 'Masjid Nabawi (Umroh Ramadhan 2023)-1.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Masjid_Nabawi_(Umroh_Ramadhan_2023)-1.jpg',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    author: 'Indonesiagood',
    width: 4000,
    height: 3000,
    kind: 'place'
  },
  quba: {
    title: 'Quba Mosque (2024).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Quba_Mosque_(2024).jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Kaliper1',
    width: 4000,
    height: 3000,
    kind: 'place'
  },
  hejaz_museum: {
    title: 'القطار المسخدم في السكة الحديدية الحجازية.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:%D8%A7%D9%84%D9%82%D8%B7%D8%A7%D8%B1_%D8%A7%D9%84%D9%85%D8%B3%D8%AE%D8%AF%D9%85_%D9%81%D9%8A_%D8%A7%D9%84%D8%B3%D9%83%D8%A9_%D8%A7%D9%84%D8%AD%D8%AF%D9%8A%D8%AF%D9%8A%D8%A9_%D8%A7%D9%84%D8%AD%D8%AC%D8%A7%D8%B2%D9%8A%D8%A9.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Imam Khairul Annas',
    width: 1280,
    height: 720,
    kind: 'place'
  },
  tabuk_castle: {
    title: 'Tabuk Fortress 2022.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Tabuk_Fortress_2022.jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    author: 'amanderson2',
    width: 5184,
    height: 3888,
    kind: 'place'
  },
  tabuk_station: {
    title: 'Hejaz Railway Station of Tabuk - museum.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Hejaz_Railway_Station_of_Tabuk_-_museum.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Clemens Schmillen',
    width: 1024,
    height: 683,
    kind: null
  },
  aarif: {
    title: 'View of Aarif Fort, Hail, Saudi.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:View_of_Aarif_Fort,_Hail,_Saudi.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Iain Cheyne',
    width: 4032,
    height: 3024,
    kind: 'place'
  },
  qishlah: {
    title: 'Qishlah.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Qishlah.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'saudipics',
    width: 3500,
    height: 2481,
    kind: 'place'
  },
  dosariyah: {
    title: 'القلعة الدوسرية.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:%D8%A7%D9%84%D9%82%D9%84%D8%B9%D8%A9_%D8%A7%D9%84%D8%AF%D9%88%D8%B3%D8%B1%D9%8A%D8%A9.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Heritage Commission',
    width: 1280,
    height: 854,
    kind: 'place'
  },
  emara: {
    title: 'Imarah Palace.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Imarah_Palace.jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    author: 'Richard Mortel',
    width: 6000,
    height: 4000,
    kind: 'place'
  },
  buraydah_market: {
    title: 'Date City in Buraidah 1.JPG',
    page: 'https://commons.wikimedia.org/wiki/File:Date_City_in_Buraidah_1.JPG',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    author: 'Suliman Al-Kurishan from Unaizah , Saudi Arabia',
    width: 3216,
    height: 2136,
    kind: 'place'
  },
  baha_museum: {
    title: 'جبل شدا.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:%D8%AC%D8%A8%D9%84_%D8%B4%D8%AF%D8%A7.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'أسامة الكاشف',
    width: 1280,
    height: 729,
    kind: 'place'
  },
  e_blvd_world: {
    title: 'Boulevard World in Riyadh (2023).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Boulevard_World_in_Riyadh_(2023).jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Saudi Press Agency (SPA)',
    width: 5272,
    height: 2962,
    kind: 'event'
  },
  e_blvd_city: {
    title: 'Boulevard Riyadh City.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Boulevard_Riyadh_City.jpg',
    license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    author: 'Humanized',
    width: 1600,
    height: 1067,
    kind: 'event'
  },
  e_noor: {
    title: 'Noor-Riyadh-Amplexus.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Noor-Riyadh-Amplexus.jpg',
    license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    author: 'Twillyke',
    width: 2500,
    height: 1667,
    kind: 'event'
  },
  e_book_ryd: {
    title: 'Riyadh International Book Fair (16).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Riyadh_International_Book_Fair_(16).jpg',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    author: 'Ahmed',
    width: 2736,
    height: 3648,
    kind: 'event'
  },
  e_eprix: {
    title: 'Diriyah 8.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Diriyah_8.jpg',
    license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    author: 'Matti&Keti',
    width: 1280,
    height: 1280,
    kind: 'venue'
  },
  e_mdl: {
    title: 'Original illustration: MDLBEAST Soundstorm',
    page: '',
    license: 'Original illustration',
    licenseUrl: '',
    author: 'Merhal project',
    width: 1280,
    height: 800,
    kind: 'drawn'
  },
  e_saudicup: {
    title: 'Horse Club Riyadh (6335938717).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Horse_Club_Riyadh_(6335938717).jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    author: 'Sammy Six',
    width: 1280,
    height: 853,
    kind: 'venue'
  },
  e_biennale_dir: {
    title: 'Diriyah 9.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Diriyah_9.jpg',
    license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    author: 'Matti&Keti',
    width: 1280,
    height: 1280,
    kind: 'venue'
  },
  e_falcon: {
    title: 'Falcons Club Cup in Hafar Al-Batin, Saudi Arabia (2025).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Falcons_Club_Cup_in_Hafar_Al-Batin,_Saudi_Arabia_(2025).jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Saudi press Agency (SPA)',
    width: 4160,
    height: 2774,
    kind: 'illustrative'
  },
  e_skies: {
    title: 'AlUla Hot Air Balloon (2023).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:AlUla_Hot_Air_Balloon_(2023).jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Saudi Press Agency (SPA)',
    width: 4240,
    height: 2828,
    kind: 'illustrative'
  },
  e_hail_rally: {
    title: 'Hail Toyota International Rally (2024).jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Hail_Toyota_International_Rally_(2024).jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'Saudi Press Agency (SPA)',
    width: 3000,
    height: 2000,
    kind: null
  },
  e_rose_season: {
    title: 'حصاد الورد الطائفي في السعودية سنة 2026م.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:%D8%AD%D8%B5%D8%A7%D8%AF_%D8%A7%D9%84%D9%88%D8%B1%D8%AF_%D8%A7%D9%84%D8%B7%D8%A7%D8%A6%D9%81%D9%8A_%D9%81%D9%8A_%D8%A7%D9%84%D8%B3%D8%B9%D9%88%D8%AF%D9%8A%D8%A9_%D8%B3%D9%86%D8%A9_2026%D9%85.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: 'وكالة الأنباء السعودية',
    width: 2500,
    height: 1667,
    kind: null
  },
  e_camel: {
    title: 'Original illustration: King Abdulaziz Camel Festival',
    page: '',
    license: 'Original illustration',
    licenseUrl: '',
    author: 'Merhal project',
    width: 1280,
    height: 800,
    kind: 'drawn'
  },
  e_founding: {
    title: 'Original illustration: Founding Day Celebrations in Diriyah',
    page: '',
    license: 'Original illustration',
    licenseUrl: '',
    author: 'Merhal project',
    width: 1280,
    height: 800,
    kind: 'drawn'
  },
  e_f1: {
    title: 'Original illustration: Formula 1 Saudi Arabian Grand Prix',
    page: '',
    license: 'Original illustration',
    licenseUrl: '',
    author: 'Merhal project',
    width: 1280,
    height: 800,
    kind: 'drawn'
  },
  e_ewc: {
    title: 'Original illustration: Esports World Cup',
    page: '',
    license: 'Original illustration',
    licenseUrl: '',
    author: 'Merhal project',
    width: 1280,
    height: 800,
    kind: 'drawn'
  },
  e_rsiff: {
    title: 'Original illustration: Red Sea International Film Festival',
    page: '',
    license: 'Original illustration',
    licenseUrl: '',
    author: 'Merhal project',
    width: 1280,
    height: 800,
    kind: 'drawn'
  },
  e_jeddah_season: {
    title: 'Original illustration: Jeddah Season',
    page: '',
    license: 'Original illustration',
    licenseUrl: '',
    author: 'Merhal project',
    width: 1280,
    height: 800,
    kind: 'drawn'
  },
  e_tantora: {
    title: 'Original illustration: Winter at Tantora',
    page: '',
    license: 'Original illustration',
    licenseUrl: '',
    author: 'Merhal project',
    width: 1280,
    height: 800,
    kind: 'drawn'
  },
  e_islamic_bien: {
    title: 'Original illustration: Islamic Arts Biennale',
    page: '',
    license: 'Original illustration',
    licenseUrl: '',
    author: 'Merhal project',
    width: 1280,
    height: 800,
    kind: 'drawn'
  },
  e_camel_taif: {
    title: 'Original illustration: Crown Prince Camel Festival',
    page: '',
    license: 'Original illustration',
    licenseUrl: '',
    author: 'Merhal project',
    width: 1280,
    height: 800,
    kind: 'drawn'
  },
  e_okaz: {
    title: "Original illustration: King's Cup Final",
    page: '',
    license: 'Original illustration',
    licenseUrl: '',
    author: 'Merhal project',
    width: 1280,
    height: 800,
    kind: 'drawn'
  },
  e_dates_buraydah: {
    title: 'Original illustration: Buraydah Dates Festival',
    page: '',
    license: 'Original illustration',
    licenseUrl: '',
    author: 'Merhal project',
    width: 1280,
    height: 800,
    kind: 'drawn'
  },
  e_soudah: {
    title: 'Original illustration: Soudah Season',
    page: '',
    license: 'Original illustration',
    licenseUrl: '',
    author: 'Merhal project',
    width: 1280,
    height: 800,
    kind: 'drawn'
  },
  e_book_jed: {
    title: 'Original illustration: Jeddah International Book Fair',
    page: '',
    license: 'Original illustration',
    licenseUrl: '',
    author: 'Merhal project',
    width: 1280,
    height: 800,
    kind: 'drawn'
  }
};
