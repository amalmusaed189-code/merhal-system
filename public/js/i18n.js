/* Merhal interface texts [English, Arabic]. Content (city and place names) is stored in Arabic only. */
const I18N = {
  /* navigation & shell */
  nav_home: ['Home', 'الرئيسية'],
  nav_explore: ['Explore', 'استكشف'],
  nav_guides: ['Tour Guides', 'المرشدون السياحيون'],
  nav_plans: ['My Travel Plans', 'خطط رحلاتي'],
  nav_favorites: ['Favorites', 'المفضلة'],
  nav_myreq: ['My Requests', 'طلباتي'],
  nav_dashboard: ['Dashboard', 'لوحة التحكم'],
  nav_received: ['Requests', 'الطلبات الواردة'],
  nav_services: ['My Services', 'خدماتي'],
  nav_availability: ['Availability', 'أوقات التوفر'],
  nav_profile: ['My Profile', 'ملفي الشخصي'],
  nav_accounts: ['Accounts', 'الحسابات'],
  nav_content: ['Content', 'المحتوى'],
  nav_reviews: ['Reviews', 'المراجعات'],
  nav_notifications: ['Notifications', 'الإشعارات'],
  nav_settings: ['Account Settings', 'إعدادات الحساب'],
  nav_credits: ['Image Credits', 'مصادر الصور'],
  main_nav: ['Main navigation', 'التنقل الرئيسي'],
  menu: ['Menu', 'القائمة'],
  account_menu: ['Account menu', 'قائمة الحساب'],
  login: ['Log In', 'تسجيل الدخول'],
  signup: ['Sign Up', 'إنشاء حساب'],
  logout: ['Log Out', 'تسجيل الخروج'],
  logged_out: ['You have been logged out.', 'تم تسجيل خروجك.'],
  login_required: ['Please log in to continue.', 'يرجى تسجيل الدخول للمتابعة.'],
  footer_about: [
    'Merhal helps you discover Saudi cities, destinations, attractions and events, plan your trips day by day, and connect with local tour guides.',
    'يساعدك مرحال على اكتشاف المدن والوجهات والمعالم والفعاليات في المملكة، وتخطيط رحلاتك يومًا بيوم، والتواصل مع مرشدين سياحيين محليين.'
  ],
  f_discover: ['Discover', 'اكتشف'],
  f_explore: ['Plan & explore', 'خطّط واستكشف'],
  go_home: ['Back to home', 'العودة للرئيسية'],
  denied_title: ['This page is not available for your account', 'هذه الصفحة غير متاحة لحسابك'],
  denied_text: [
    'Your account type does not have permission to open this page.',
    'نوع حسابك لا يملك صلاحية فتح هذه الصفحة.'
  ],
  nf_title: ['Page not found', 'الصفحة غير موجودة'],
  nf_text: [
    'The page you are looking for does not exist or is no longer available.',
    'الصفحة التي تبحث عنها غير موجودة أو لم تعد متاحة.'
  ],
  /* common words */
  all: ['All', 'الكل'],
  add: ['Add', 'إضافة'],
  edit: ['Edit', 'تعديل'],
  delete: ['Delete', 'حذف'],
  remove: ['Remove', 'إزالة'],
  save: ['Save', 'حفظ'],
  save_changes: ['Save Changes', 'حفظ التغييرات'],
  cancel: ['Cancel', 'إلغاء'],
  close: ['Close', 'إغلاق'],
  confirm: ['Confirm', 'تأكيد'],
  choose: ['Choose…', 'اختر…'],
  search: ['Search', 'بحث'],
  retry: ['Try Again', 'إعادة المحاولة'],
  actions: ['Actions', 'الإجراءات'],
  status: ['Status', 'الحالة'],
  created: ['Created', 'تاريخ الإنشاء'],
  updated: ['Last Updated', 'آخر تحديث'],
  optional: ['Optional', 'اختياري'],
  saved: ['Saved.', 'تم الحفظ.'],
  edited: ['Edited', 'عُدّل'],
  read: ['Read', 'مقروء'],
  today: ['Today', 'اليوم'],
  hour: ['hour', 'ساعة'],
  day: ['day', 'يوم'],
  days: ['days', 'أيام'],
  name: ['Name', 'الاسم'],
  description: ['Description', 'الوصف'],
  city: ['City', 'المدينة'],
  location: ['Location', 'الموقع'],
  date: ['Date', 'التاريخ'],
  start: ['Start', 'البداية'],
  end: ['End', 'النهاية'],
  start_date: ['Start date', 'تاريخ البداية'],
  end_date: ['End date', 'تاريخ النهاية'],
  start_time: ['Start time', 'وقت البداية'],
  end_time: ['End time', 'وقت النهاية'],
  image: ['Image', 'الصورة'],
  photo: ['Photo', 'الصورة'],
  map: ['Map', 'الخريطة'],
  price: ['Price', 'السعر'],
  free: ['Free', 'مجاني'],
  paid: ['Paid', 'مدفوع'],
  sar: ['{n} SAR', '{n} ريال'],
  content: ['Content', 'المحتوى'],
  role: ['Account type', 'نوع الحساب'],
  username: ['Username', 'اسم المستخدم'],
  password: ['Password', 'كلمة المرور'],
  confirm_password: ['Confirm password', 'تأكيد كلمة المرور'],
  current_password: ['Current password', 'كلمة المرور الحالية'],
  new_password: ['New password', 'كلمة المرور الجديدة'],
  none_yet: ['None yet', 'لا يوجد بعد'],
  welcome_user: ['Welcome, {u}!', 'أهلًا بك، {u}!'],
  hello_user: ['Hello, {u}', 'مرحبًا، {u}'],
  see_all: ['See all', 'عرض الكل'],
  view_profile: ['View Profile', 'عرض الملف'],
  quick_actions: ['Quick actions', 'إجراءات سريعة'],
  /* counts */
  n_results: ['{n} results', '{n} نتيجة'],
  n_places: ['{n} places', '{n} مكانًا'],
  n_ratings: ['Ratings: {n}', '{n} تقييم'],
  n_guides: ['{n} tour guides', '{n} مرشد سياحي'],
  n_items: ['{n} items', '{n} عنصر'],
  n_days: ['{n} days', '{n} أيام'],
  n_plans: ['{n} plans', '{n} خطة'],
  n_services: ['{n} services', '{n} خدمة'],
  n_periods: ['{n} periods', '{n} فترة'],
  n_accounts: ['{n} accounts', '{n} حساب'],
  /* statuses & types */
  st_pending: ['Pending', 'قيد الانتظار'],
  st_accepted: ['Accepted', 'مقبول'],
  st_rejected: ['Rejected', 'مرفوض'],
  st_cancelled: ['Cancelled', 'ملغى'],
  st_upcoming: ['Upcoming', 'قادمة'],
  st_ongoing: ['Ongoing', 'جارية'],
  st_ended: ['Ended', 'منتهية'],
  st_completed: ['Completed', 'مكتملة'],
  st_active: ['Active', 'نشط'],
  st_inactive: ['Inactive', 'غير نشط'],
  st_deleted: ['Deleted', 'محذوف'],
  st_free: ['Free', 'مجاني'],
  st_paid: ['Paid', 'مدفوع'],
  type_city: ['City', 'مدينة'],
  type_destination: ['Destination', 'وجهة'],
  type_attraction: ['Attraction', 'معلم'],
  type_event: ['Event', 'فعالية'],
  svc_historical: ['Historical', 'تاريخية'],
  svc_cultural: ['Cultural', 'ثقافية'],
  svc_nature: ['Nature', 'طبيعة'],
  svc_adventure: ['Adventure', 'مغامرة'],
  svc_city: ['City tour', 'جولة في المدينة'],
  svc_other: ['Other', 'أخرى'],
  lang_Arabic: ['Arabic', 'العربية'],
  lang_English: ['English', 'الإنجليزية'],
  lang_French: ['French', 'الفرنسية'],
  lang_Spanish: ['Spanish', 'الإسبانية'],
  lang_Chinese: ['Chinese', 'الصينية'],
  lang_Urdu: ['Urdu', 'الأردية'],
  lang_Turkish: ['Turkish', 'التركية'],
  lang_Other: ['Other', 'أخرى'],
  role_user: ['Registered User', 'مستخدم مسجّل'],
  role_guide: ['Tour Guide', 'مرشد سياحي'],
  role_admin: ['Administrator', 'مدير النظام'],
  role_guide_new: ['Tour Guide (profile not created yet)', 'مرشد سياحي (لم يُنشئ ملفه بعد)'],
  role_self_deact: ['Deactivated by the user', 'حساب عطّله صاحبه'],
  role_admin_deact: ['Deactivated by the administrator', 'حساب عطّله مدير النظام'],
  role_user_desc: [
    'Plan trips, save favorites, rate places and request tour guide services.',
    'خطّط رحلاتك واحفظ المفضلة وقيّم الأماكن واطلب خدمات المرشدين.'
  ],
  role_guide_desc: [
    'Offer your tour services, set your availability and manage requests.',
    'اعرض خدماتك السياحية وحدّد أوقات توفرك وأدر الطلبات.'
  ],
  by_self: ['By the user', 'بواسطة المستخدم'],
  by_admin: ['By the administrator', 'بواسطة مدير النظام'],
  r1: ['Very Poor', 'ضعيف جدًا'],
  r2: ['Poor', 'ضعيف'],
  r3: ['Average', 'متوسط'],
  r4: ['Good', 'جيد'],
  r5: ['Excellent', 'ممتاز'],
  /* home */
  hero_title: ['Discover the soul of Saudi Arabia', 'اكتشف روح المملكة'],
  hero_sub: [
    'Cities, heritage sites, desert landscapes and seasonal events, with local tour guides ready to show you around.',
    'مدن ومواقع تراثية ومشاهد صحراوية وفعاليات موسمية، ومرشدون محليون يرافقونك في رحلتك.'
  ],
  search_ph: ['Search for a city, destination, attraction or event', 'ابحث عن مدينة أو وجهة أو معلم أو فعالية'],
  h_cities: ['Saudi cities', 'مدن المملكة'],
  h_cities_sub: ['Start with a city and explore what it offers.', 'ابدأ بمدينة واكتشف ما تقدمه.'],
  h_places: ['Places to visit', 'أماكن تستحق الزيارة'],
  h_places_sub: ['Destinations and attractions loved by visitors.', 'وجهات ومعالم يحبها الزوار.'],
  h_events: ['Upcoming & ongoing events', 'فعاليات قادمة وجارية'],
  h_events_sub: ['Do not miss what is happening across the Kingdom.', 'لا تفوّت ما يحدث في أنحاء المملكة.'],
  h_destinations: ['Destinations', 'الوجهات'],
  h_attractions: ['Attractions', 'المعالم'],
  h_city_events: ['Events', 'الفعاليات'],
  h_reviews: ['Ratings & reviews', 'التقييمات والمراجعات'],
  cta_plan: ['Plan your trip day by day', 'خطّط رحلتك يومًا بيوم'],
  cta_plan_sub: [
    'Create a travel plan, add places and events to each day, and reorder them any time.',
    'أنشئ خطة رحلة، وأضف الأماكن والفعاليات لكل يوم، وأعد ترتيبها متى شئت.'
  ],
  cta_guides: ['Explore with a local tour guide', 'استكشف مع مرشد سياحي محلي'],
  cta_guides_sub: [
    'Browse licensed guides by city, language and service type, then send a request.',
    'تصفّح المرشدين حسب المدينة واللغة ونوع الخدمة، ثم أرسل طلبك.'
  ],
  see_explore: ['Explore all', 'استكشف الكل'],
  /* explore & search */
  explore_title: ['Explore Saudi Arabia', 'استكشف المملكة'],
  explore_sub: [
    'Search and filter cities, destinations, attractions and events.',
    'ابحث وصفِّ المدن والوجهات والمعالم والفعاليات.'
  ],
  f_city: ['City', 'المدينة'],
  f_type: ['Type', 'النوع'],
  f_price: ['Price', 'السعر'],
  f_location: ['Location', 'الموقع'],
  f_language: ['Language', 'اللغة'],
  f_service_type: ['Service type', 'نوع الخدمة'],
  all_cities: ['All cities', 'كل المدن'],
  all_types: ['All types', 'كل الأنواع'],
  all_prices: ['All prices', 'كل الأسعار'],
  all_locations: ['All locations', 'كل المواقع'],
  all_languages: ['All languages', 'كل اللغات'],
  all_service_types: ['All service types', 'كل أنواع الخدمات'],
  reset_filters: ['Reset Filters', 'إعادة ضبط الفلاتر'],
  no_results: ['No results found', 'لا توجد نتائج'],
  no_results_text: ['Try another keyword or reset the filters.', 'جرّب كلمة أخرى أو أعد ضبط الفلاتر.'],
  e_load_title: ['Could not load results', 'تعذّر تحميل النتائج'],
  e_load_text: [
    'Something went wrong while loading. Please try again.',
    'حدث خطأ أثناء التحميل. يرجى المحاولة مرة أخرى.'
  ],
  /* details */
  event_dates: ['Event dates', 'تواريخ الفعالية'],
  event_times: ['Event times', 'أوقات الفعالية'],
  event_status: ['Event status', 'حالة الفعالية'],
  opening_hours: ['Opening hours', 'ساعات العمل'],
  map_none: ['No map is available for this place.', 'لا تتوفر خريطة لهذا المكان.'],
  photo_venue: ['photo of the venue, not of the event itself', 'صورة لمكان الفعالية وليست من الفعالية نفسها'],
  photo_city: ['photo of the host city, not of the event itself', 'صورة للمدينة المستضيفة وليست من الفعالية نفسها'],
  photo_illustrative: [
    'illustrative photo, not taken at this place or event',
    'صورة توضيحية، لم تُلتقط في هذا المكان أو الفعالية'
  ],
  photo_historic: ['historic photo', 'صورة تاريخية'],
  photo_drawn: [
    'Original illustration drawn for Merhal, not a photo',
    'رسم توضيحي أُعدّ لمرحال، وليس صورة فوتوغرافية'
  ],
  drawn_src: ['Drawn for Merhal', 'رُسم لمرحال'],
  list_sep: [', ', '، '],
  info_src: ['Information source', 'مصدر المعلومات'],
  add_to_plan: ['Add to Travel Plan', 'أضف إلى خطة الرحلة'],
  ended_note: ['This event has ended.', 'انتهت هذه الفعالية.'],
  fav_add: ['Add to favorites', 'أضف إلى المفضلة'],
  fav_remove: ['Remove from favorites', 'أزل من المفضلة'],
  view_details: ['View Details', 'عرض التفاصيل'],
  fav_saved: ['Saved to favorites', 'محفوظ في المفضلة'],
  fav_added: ['Added to favorites.', 'أُضيف إلى المفضلة.'],
  fav_removed: ['Removed from favorites.', 'أُزيل من المفضلة.'],
  e_fav_ended: ['Ended events cannot be added to favorites.', 'لا يمكن إضافة فعالية منتهية إلى المفضلة.'],
  no_ratings: ['No ratings yet', 'لا تقييمات بعد'],
  no_ratings_yet: [
    'No ratings yet. Be the first to rate this place.',
    'لا توجد تقييمات بعد. كن أول من يقيّم هذا المكان.'
  ],
  login_to_rate: ['Log in to rate and review this place.', 'سجّل الدخول لتقييم هذا المكان ومراجعته.'],
  your_rating: ['Your rating', 'تقييمك'],
  rate_this: ['Have you been here? Share your rating.', 'هل زرت هذا المكان؟ شاركنا تقييمك.'],
  add_rating: ['Add Rating', 'أضف تقييمًا'],
  edit_rating: ['Edit Rating', 'عدّل التقييم'],
  delete_rating: ['Delete Rating', 'احذف التقييم'],
  delete_text: ['Delete Review Text', 'احذف نص المراجعة'],
  stars: ['Stars', 'النجوم'],
  pick_stars: ['Choose 1 to 5 stars', 'اختر من 1 إلى 5 نجوم'],
  review_text: ['Review', 'المراجعة'],
  review_ph: ['Tell other travellers about your visit', 'أخبر المسافرين الآخرين عن زيارتك'],
  rating_saved: ['Your rating has been saved.', 'حُفظ تقييمك.'],
  rating_deleted: ['Your rating has been deleted.', 'حُذف تقييمك.'],
  text_deleted: ['Your review text has been deleted. Your stars are kept.', 'حُذف نص مراجعتك، وبقي تقييمك بالنجوم.'],
  delete_rating_q: ['Delete your rating and review for this place?', 'هل تريد حذف تقييمك ومراجعتك لهذا المكان؟'],
  delete_text_q: [
    'Delete your review text and keep your star rating?',
    'هل تريد حذف نص المراجعة مع الإبقاء على النجوم؟'
  ],
  e_dup_review: ['You have already rated this place.', 'لقد قيّمت هذا المكان من قبل.'],
  /* add to plan */
  choose_plan: ['Travel plan', 'خطة الرحلة'],
  visit_date: ['Visit date', 'تاريخ الزيارة'],
  visit_hint: ['Only days inside the plan dates are shown.', 'تظهر فقط الأيام الواقعة ضمن تواريخ الخطة.'],
  visit_event_hint: [
    'Only plan days that fall within the event dates are shown.',
    'تظهر فقط أيام الخطة التي تقع ضمن تواريخ الفعالية.'
  ],
  no_open_plans: ['No plan available', 'لا توجد خطة متاحة'],
  no_open_plans_text: [
    'Create an upcoming or ongoing travel plan first, then add places to it.',
    'أنشئ خطة رحلة قادمة أو جارية أولًا، ثم أضف إليها الأماكن.'
  ],
  new_plan: ['New Travel Plan', 'خطة رحلة جديدة'],
  added_to_plan: ['Added to “{p}”.', 'أُضيف إلى «{p}».'],
  e_no_valid_date: [
    'No day in this plan matches the allowed dates.',
    'لا يوجد يوم في هذه الخطة يطابق التواريخ المسموح بها.'
  ],
  e_dup_item: ['This place is already on that day of the plan.', 'هذا المكان موجود مسبقًا في هذا اليوم من الخطة.'],
  /* plans */
  plans_sub: ['Organise your trips day by day.', 'نظّم رحلاتك يومًا بيوم.'],
  no_plans: ['No travel plans yet', 'لا توجد خطط رحلات بعد'],
  no_plans_text: [
    'Create your first plan and start adding places and events.',
    'أنشئ خطتك الأولى وابدأ بإضافة الأماكن والفعاليات.'
  ],
  new_plan_sub: [
    'Give your plan a name and dates. You can add places afterwards.',
    'سمِّ خطتك وحدد تواريخها، ثم أضف الأماكن لاحقًا.'
  ],
  edit_plan: ['Edit Travel Plan', 'تعديل خطة الرحلة'],
  plan_name: ['Plan name', 'اسم الخطة'],
  save_plan: ['Save Plan', 'حفظ الخطة'],
  plan_created: ['Travel plan created.', 'أُنشئت خطة الرحلة.'],
  plan_saved: ['Travel plan saved.', 'حُفظت خطة الرحلة.'],
  plan_deleted: ['Travel plan deleted.', 'حُذفت خطة الرحلة.'],
  delete_plan: ['Delete Plan', 'حذف الخطة'],
  delete_plan_q: [
    'Delete “{p}” and all its items? This cannot be undone.',
    'هل تريد حذف «{p}» وكل عناصرها؟ لا يمكن التراجع عن ذلك.'
  ],
  notes: ['Notes', 'ملاحظات'],
  notes_ph: ['Optional notes for this visit', 'ملاحظات اختيارية لهذه الزيارة'],
  empty_day: ['Nothing planned for this day yet.', 'لا شيء مخطط لهذا اليوم بعد.'],
  add_places: ['Add places', 'أضف أماكن'],
  past_day: ['Past day', 'يوم مضى'],
  move_up: ['Move up', 'تحريك للأعلى'],
  move_down: ['Move down', 'تحريك للأسفل'],
  move_to_day: ['Move to another day', 'نقل إلى يوم آخر'],
  remove_item: ['Remove from plan', 'إزالة من الخطة'],
  remove_item_q: ['Remove “{c}” from this plan?', 'هل تريد إزالة «{c}» من هذه الخطة؟'],
  item_moved: ['Item moved.', 'نُقل العنصر.'],
  item_removed: ['Item removed.', 'أُزيل العنصر.'],
  item_date_warn: ['This date is outside the event dates.', 'هذا التاريخ خارج تواريخ الفعالية.'],
  plan_event_warn: [
    'Some events in this plan are outside their event dates. Move or remove them.',
    'بعض الفعاليات في هذه الخطة خارج تواريخها. انقلها أو أزلها.'
  ],
  plan_completed_note: [
    'This trip is completed. To reuse it, edit the plan and choose new dates from today onwards.',
    'اكتملت هذه الرحلة. لإعادة استخدامها عدّل الخطة واختر تواريخ جديدة ابتداءً من اليوم.'
  ],
  reuse_hint: [
    'Choosing new dates from today reuses this completed plan.',
    'اختيار تواريخ جديدة ابتداءً من اليوم يعيد استخدام هذه الخطة المكتملة.'
  ],
  incomp_title: ['Some items no longer fit the new dates', 'بعض العناصر لم تعد تناسب التواريخ الجديدة'],
  incomp_text: [
    'Remove these items to save the new dates, or keep the old dates.',
    'أزل هذه العناصر لحفظ التواريخ الجديدة، أو أبقِ التواريخ السابقة.'
  ],
  breadcrumb: ['Breadcrumb', 'مسار التنقل'],
  incomp_resolve: [
    'Choose a new day for each item, or remove it, then save.',
    'اختر يومًا جديدًا لكل عنصر أو أزله، ثم احفظ.'
  ],
  incomp_apply: ['Apply and save', 'طبّق واحفظ'],
  incomp_rm_opt: ['Remove from plan', 'إزالة من الخطة'],
  incomp_ended: ['Ended event: can only be removed', 'فعالية منتهية: يمكن إزالتها فقط'],
  incomp_none: ['No valid day: remove', 'لا يوجد يوم مناسب: إزالة'],
  incomp_remove: ['Remove these items', 'أزل هذه العناصر'],
  /* favorites */
  fav_sub: ['Places and events you saved for later.', 'الأماكن والفعاليات التي حفظتها لوقت لاحق.'],
  no_favs: ['No favorites yet', 'لا توجد عناصر في المفضلة'],
  no_favs_text: [
    'Tap the heart on any place or event to save it here.',
    'اضغط على القلب في أي مكان أو فعالية لحفظه هنا.'
  ],
  /* tour guides (public) */
  guides_title: ['Find a tour guide', 'ابحث عن مرشد سياحي'],
  guides_sub: [
    'Licensed local guides offering services across the Kingdom.',
    'مرشدون محليون مرخّصون يقدمون خدماتهم في أنحاء المملكة.'
  ],
  search_guides: ['Search tour guides', 'ابحث عن مرشد'],
  guide_ph: ['Guide name', 'اسم المرشد'],
  no_guides: ['No tour guides match your search', 'لا يوجد مرشدون يطابقون بحثك'],
  about_guide: ['About the guide', 'عن المرشد'],
  languages: ['Languages', 'اللغات'],
  qualifications: ['Qualifications', 'المؤهلات'],
  license_no: ['Tour guide license number', 'رقم رخصة الإرشاد السياحي'],
  license_note: ['Entered by the guide. Merhal does not verify licenses.', 'أدخله المرشد. لا يتحقق مرحال من الرخص.'],
  payments: ['Payment', 'الدفع'],
  no_payments: [
    'Merhal does not process payments. Arrange payment directly with the guide.',
    'لا يعالج مرحال المدفوعات. يُتفق على الدفع مباشرة مع المرشد.'
  ],
  services: ['Services', 'الخدمات'],
  service_name: ['Service name', 'اسم الخدمة'],
  service_type: ['Service type', 'نوع الخدمة'],
  duration: ['Duration', 'المدة'],
  guide_avail: ['Available periods', 'فترات التوفر'],
  guide_booked: ['Already booked', 'أوقات محجوزة'],
  no_avail: ['No upcoming availability.', 'لا توجد فترات توفر قادمة.'],
  request_service: ['Request Service', 'اطلب الخدمة'],
  guide_unavail: ['This tour guide is not available', 'هذا المرشد غير متاح'],
  guide_unavail_text: [
    "The guide's profile is not available right now. Browse other tour guides.",
    'ملف المرشد غير متاح حاليًا. تصفّح مرشدين آخرين.'
  ],
  /* request a service */
  svc_unavail: ['This service is not available', 'هذه الخدمة غير متاحة'],
  svc_unavail_text: [
    'The service was removed or the guide is not available. Choose another service.',
    'حُذفت الخدمة أو أن المرشد غير متاح. اختر خدمة أخرى.'
  ],
  end_calc: ['Ends at (calculated)', 'تنتهي في (محسوب تلقائيًا)'],
  send_request: ['Send Request', 'أرسل الطلب'],
  req_sent: ['Your request was sent. The guide will accept or reject it.', 'أُرسل طلبك. سيقبله المرشد أو يرفضه.'],
  req_rules: [
    "The start time must be in the future and fully inside one of the guide's available periods. It must not overlap a booking the guide has already accepted.",
    'يجب أن يكون وقت البداية في المستقبل وأن تقع مدة الخدمة كاملة ضمن إحدى فترات توفر المرشد، دون تداخل مع حجز قبله المرشد.'
  ],
  e_req_past: ['The start time must be in the future.', 'يجب أن يكون وقت البداية في المستقبل.'],
  e_req_avail: [
    "This time is not fully inside the guide's available periods.",
    'هذا الوقت لا يقع كاملًا ضمن فترات توفر المرشد.'
  ],
  e_req_overlap: ['The guide already has an accepted booking at this time.', 'لدى المرشد حجز مقبول في هذا الوقت.'],
  /* my requests */
  myreq_sub: ['Track the status of your tour guide requests.', 'تابع حالة طلباتك من المرشدين السياحيين.'],
  no_requests: ['No requests yet', 'لا توجد طلبات بعد'],
  no_requests_text: ['Find a tour guide and request one of their services.', 'ابحث عن مرشد سياحي واطلب إحدى خدماته.'],
  with_guide: ['With', 'مع'],
  requested_by: ['Requested by', 'مقدم الطلب'],
  price_snapshot: ['Price at request time', 'السعر وقت الطلب'],
  submitted: ['Submitted', 'تاريخ الإرسال'],
  reason: ['Reason', 'السبب'],
  req_details: ['Request details', 'تفاصيل الطلب'],
  cancel_request: ['Cancel Request', 'إلغاء الطلب'],
  cancel_request_q: ['Cancel this request? The guide will be notified.', 'هل تريد إلغاء هذا الطلب؟ سيُبلّغ المرشد.'],
  req_cancelled: ['Request cancelled.', 'أُلغي الطلب.'],
  cancel_24h_note: [
    'Accepted requests can be cancelled up to 24 hours before the start time.',
    'يمكن إلغاء الطلب المقبول حتى 24 ساعة قبل وقت البداية.'
  ],
  e_cancel_late: ['This request can no longer be cancelled.', 'لم يعد بالإمكان إلغاء هذا الطلب.'],
  /* notifications */
  notif_sub: ['Updates about your requests and content.', 'مستجدات طلباتك والمحتوى.'],
  no_notifs: ['No notifications', 'لا توجد إشعارات'],
  no_notifs_text: ['You will see updates here.', 'ستظهر المستجدات هنا.'],
  mark_read: ['Mark as read', 'تعليم كمقروء'],
  latest_notifs: ['Latest notifications', 'أحدث الإشعارات'],
  n_accepted: [
    '{guide} accepted your request for {service} on {start}.',
    'قبل {guide} طلبك لخدمة {service} بتاريخ {start}.'
  ],
  n_rejected: [
    '{guide} rejected your request for {service}. Reason: {reason}',
    'رفض {guide} طلبك لخدمة {service}. السبب: {reason}'
  ],
  n_rejected_sys: [
    'Your request for {service} with {guide} was rejected automatically. Reason: {reason}',
    'رُفض طلبك لخدمة {service} مع {guide} تلقائيًا. السبب: {reason}'
  ],
  n_cancelled: [
    '{user} cancelled the request for {service} on {start}.',
    'ألغى {user} طلب خدمة {service} بتاريخ {start}.'
  ],
  n_acc_deact_user: [
    'The administrator deactivated the account of {user}. Your accepted booking for {service} on {start} stays Accepted.',
    'عطّل مدير النظام حساب {user}. يبقى طلبك المقبول لخدمة {service} بتاريخ {start} مقبولًا.'
  ],
  n_acc_deact_guide: [
    'The administrator deactivated the account of guide {guide}. Your accepted booking for {service} on {start} stays Accepted.',
    'عطّل مدير النظام حساب المرشد {guide}. يبقى طلبك المقبول لخدمة {service} بتاريخ {start} مقبولًا.'
  ],
  n_cancelled_sys: [
    'The request from {user} for {service} on {start} was cancelled automatically.',
    'أُلغي طلب {user} لخدمة {service} بتاريخ {start} تلقائيًا.'
  ],
  n_new_request: [
    'New request from {user} for {service} on {start}.',
    'طلب جديد من {user} لخدمة {service} بتاريخ {start}.'
  ],
  n_moderated: [
    'Your review text on {content} was removed by the administrator. Reason: {reason}. Your star rating is kept.',
    'أزال مدير النظام نص مراجعتك على {content}. السبب: {reason}. بقي تقييمك بالنجوم.'
  ],
  n_content_deleted: [
    'The {type} {content} was deleted by the administrator and removed from your {where}.',
    'حذف مدير النظام {type} {content} وأُزيل من {where}.'
  ],
  w_fav: ['favorites', 'المفضلة'],
  w_plans: ['travel plans', 'خطط رحلاتك'],
  w_both: ['favorites and travel plans', 'المفضلة وخطط رحلاتك'],
  r_manual: ['Rejected by the guide.', 'رفضه المرشد.'],
  r_overlap: ['Another request at the same time was accepted.', 'قُبل طلب آخر في الوقت نفسه.'],
  r_start_reached: ['The start time arrived before a response.', 'حلّ وقت البداية قبل الرد على الطلب.'],
  r_avail_changed: ["The guide's availability changed.", 'تغيّرت أوقات توفر المرشد.'],
  r_deactivated: ['The account was deactivated.', 'عُطّل الحساب.'],
  r_deleted: ['The account was deleted.', 'حُذف الحساب.'],
  /* settings */
  account_info: ['Account information', 'معلومات الحساب'],
  account_type: ['Account type', 'نوع الحساب'],
  member_since: ['Member since', 'عضو منذ'],
  settings_note: [
    'Usernames and passwords are changed by the administrator.',
    'يغيّر مدير النظام اسم المستخدم وكلمة المرور.'
  ],
  deactivate_account: ['Deactivate Account', 'تعطيل الحساب'],
  delete_account: ['Delete Account', 'حذف الحساب'],
  deact_text_user: [
    'Your account will be hidden and you will be logged out. Pending requests will be cancelled. You can reactivate it later by logging in.',
    'سيُخفى حسابك وتُسجَّل خارجه، وتُلغى طلباتك قيد الانتظار. يمكنك إعادة تفعيله لاحقًا بتسجيل الدخول.'
  ],
  deact_text_guide: [
    'Your profile and services will be hidden and you will be logged out. Pending requests will be rejected. You can reactivate it later by logging in.',
    'سيُخفى ملفك وخدماتك وتُسجَّل خارجه، وتُرفض الطلبات قيد الانتظار. يمكنك إعادة تفعيله لاحقًا بتسجيل الدخول.'
  ],
  del_text_user: [
    'Permanently delete your account, travel plans, favorites and ratings. Pending requests will be cancelled.',
    'احذف حسابك وخطط رحلاتك والمفضلة وتقييماتك نهائيًا، وستُلغى طلباتك قيد الانتظار.'
  ],
  del_text_guide: [
    'Permanently delete your account, profile, services and availability. Pending requests will be rejected.',
    'احذف حسابك وملفك وخدماتك وأوقات توفرك نهائيًا، وستُرفض الطلبات قيد الانتظار.'
  ],
  deact_warn: ['You will be logged out right away.', 'ستُسجَّل خارج حسابك فورًا.'],
  del_warn: ['This cannot be undone.', 'لا يمكن التراجع عن هذا الإجراء.'],
  deact_confirm_chk: ['I understand and want to deactivate my account.', 'أفهم ذلك وأريد تعطيل حسابي.'],
  del_confirm_chk: ['I understand that my account will be permanently deleted.', 'أفهم أن حسابي سيُحذف نهائيًا.'],
  confirm_needed: ['Please tick the confirmation box.', 'يرجى تحديد مربع التأكيد.'],
  deact_ok: ['Your account has been deactivated.', 'عُطّل حسابك.'],
  deleted_ok: ['Your account has been deleted.', 'حُذف حسابك.'],
  e_wrong_pw: ['The password is incorrect.', 'كلمة المرور غير صحيحة.'],
  e_has_accepted: [
    'You have an accepted request that has not ended yet. Wait until it ends, or cancel it if still allowed.',
    'لديك طلب مقبول لم ينتهِ بعد. انتظر حتى ينتهي أو ألغِه إن كان ذلك مسموحًا.'
  ],
  /* auth */
  login_sub: ['Welcome back to Merhal.', 'أهلًا بعودتك إلى مرحال.'],
  login_art: ['Your next journey starts here', 'رحلتك القادمة تبدأ من هنا'],
  login_art_sub: ['Edge of the World, Riyadh', 'حافة العالم، الرياض'],
  signup_sub: ['Create your free account.', 'أنشئ حسابك مجانًا.'],
  signup_art: ['Join Merhal', 'انضم إلى مرحال'],
  signup_art_sub: ['Rijal Almaa heritage village, Asir', 'قرية رجال ألمع التراثية، عسير'],
  have_account: ['Already have an account?', 'لديك حساب؟'],
  no_account: ['New to Merhal?', 'جديد في مرحال؟'],
  signup_ok: ['Account created. You can now log in.', 'أُنشئ الحساب. يمكنك الآن تسجيل الدخول.'],
  username_hint: ['3 to 30 characters: English letters, numbers and _', 'من 3 إلى 30 حرفًا: حروف إنجليزية وأرقام و _'],
  pw_rule_len: ['12 to 64 characters', 'من 12 إلى 64 حرفًا'],
  pw_rule_common: ['Not a common password', 'ليست كلمة مرور شائعة'],
  e_login: ['Invalid username or password.', 'اسم المستخدم أو كلمة المرور غير صحيحة.'],
  e_locked: ['Too many failed attempts. Try again in 15 minutes.', 'محاولات فاشلة كثيرة. حاول مرة أخرى بعد 15 دقيقة.'],
  e_ip_limit: [
    'Too many login attempts from this device. Try again later.',
    'محاولات دخول كثيرة من هذا الجهاز. حاول لاحقًا.'
  ],
  e_admin_deact: ['This account has been deactivated by the administrator.', 'عطّل مدير النظام هذا الحساب.'],
  reactivate: ['Reactivate', 'إعادة التفعيل'],
  reactivate_title: ['Reactivate your account?', 'هل تريد إعادة تفعيل حسابك؟'],
  reactivate_art: ['Welcome back', 'أهلًا بعودتك'],
  reactivate_text: [
    'The account {u} was deactivated by you. Reactivate it to continue.',
    'الحساب {u} معطّل بطلب منك. أعد تفعيله للمتابعة.'
  ],
  reactivate_b1: ['Your data is kept as it was.', 'بياناتك محفوظة كما هي.'],
  reactivate_b2: ['Cancelled requests stay cancelled.', 'الطلبات الملغاة تبقى ملغاة.'],
  reactivate_confirm: ['Reactivate & Log In', 'أعد التفعيل وسجّل الدخول'],
  reactivated: ['Your account is active again.', 'أصبح حسابك نشطًا من جديد.'],
  reactivate_none: ['There is no account waiting for reactivation.', 'لا يوجد حساب بانتظار إعادة التفعيل.'],
  account_created: ['Account created.', 'أُنشئ الحساب.'],
  /* guide */
  guide_nav: ['Tour guide menu', 'قائمة المرشد'],
  guide_dash_sub: ['Your services, availability and requests at a glance.', 'خدماتك وأوقات توفرك وطلباتك في لمحة.'],
  k_pending: ['Pending requests', 'طلبات قيد الانتظار'],
  k_upcoming: ['Upcoming accepted', 'مقبولة قادمة'],
  k_services: ['Active services', 'خدمات نشطة'],
  k_periods: ['Availability periods', 'فترات التوفر'],
  next_trips: ['Next accepted tours', 'الجولات المقبولة القادمة'],
  no_upcoming: ['No upcoming tours.', 'لا توجد جولات قادمة.'],
  guide_hidden_note: [
    'Your profile is hidden from travellers until you add at least one active service.',
    'ملفك مخفي عن المسافرين حتى تضيف خدمة نشطة واحدة على الأقل.'
  ],
  create_profile: ['Create your tour guide profile', 'أنشئ ملفك كمرشد سياحي'],
  create_profile_sub: ['Complete your profile to start offering services.', 'أكمل ملفك لتبدأ بتقديم خدماتك.'],
  profile_sub: ['This is what travellers see on your public profile.', 'هذا ما يراه المسافرون في ملفك العام.'],
  profile_required: ['Please create your profile first.', 'يرجى إنشاء ملفك أولًا.'],
  profile_created: ['Profile created.', 'أُنشئ الملف.'],
  profile_saved: ['Profile saved.', 'حُفظ الملف.'],
  display_name: ['Display name', 'الاسم الظاهر'],
  display_name_hint: ['Shown to travellers', 'يظهر للمسافرين'],
  biography: ['Biography', 'نبذة تعريفية'],
  other_lang: ['Other languages', 'لغات أخرى'],
  other_lang_hint: ['Enter one language name (up to 50 characters)', 'اكتب اسم لغة واحدة (50 حرفًا كحد أقصى)'],
  license_hint: ['3 to 50 characters: English letters, numbers and -', 'من 3 إلى 50 حرفًا: حروف إنجليزية وأرقام و -'],
  license_disclaimer: [
    'The license number is entered by you and shown on your profile. Merhal does not verify it officially.',
    'تُدخل رقم الرخصة بنفسك ويظهر في ملفك. لا يتحقق مرحال منه رسميًا.'
  ],
  upload_photo: ['Upload photo', 'ارفع صورة'],
  remove_photo: ['Remove photo', 'أزل الصورة'],
  photo_rules: ['JPEG or PNG, up to 5 MB', 'JPEG أو PNG، حتى 5 ميجابايت'],
  services_sub: ['Create and manage the services you offer.', 'أنشئ الخدمات التي تقدمها وأدرها.'],
  add_service: ['Add Service', 'أضف خدمة'],
  edit_service: ['Edit Service', 'عدّل الخدمة'],
  delete_service: ['Delete Service', 'احذف الخدمة'],
  delete_service_q: ['Delete “{s}”? Accepted requests are kept.', 'هل تريد حذف «{s}»؟ تبقى الطلبات المقبولة كما هي.'],
  no_services: ['No services yet', 'لا توجد خدمات بعد'],
  no_services_text: ['Add your first service so travellers can find you.', 'أضف خدمتك الأولى ليجدك المسافرون.'],
  svc_added: ['Service added.', 'أُضيفت الخدمة.'],
  svc_saved: ['Service saved.', 'حُفظت الخدمة.'],
  svc_deleted: ['Service deleted.', 'حُذفت الخدمة.'],
  svc_locked: [
    'Some fields are locked while this service has pending or accepted requests.',
    'بعض الحقول مقفلة لوجود طلبات قيد الانتظار أو مقبولة على هذه الخدمة.'
  ],
  svc_locked_fields: [
    'Service type, location and duration are locked while requests are active. You can always edit the name, description and price.',
    'نوع الخدمة والموقع والمدة مقفلة ما دامت هناك طلبات نشطة. يمكنك دائمًا تعديل الاسم والوصف والسعر.'
  ],
  duration_min: ['Duration (minutes)', 'المدة (بالدقائق)'],
  duration_hint: ['15 to 10080 minutes', 'من 15 إلى 10080 دقيقة'],
  price_sar: ['Price (SAR)', 'السعر (ريال)'],
  price_hint: ['0 means free', '0 تعني مجانية'],
  avail_sub: ['Set the periods when travellers can book you.', 'حدّد الفترات التي يمكن للمسافرين حجزك فيها.'],
  add_period: ['Add Period', 'أضف فترة'],
  edit_period: ['Edit Period', 'عدّل الفترة'],
  delete_period: ['Delete Period', 'احذف الفترة'],
  length: ['Length', 'الطول'],
  booked: ['Accepted bookings', 'حجوزات مقبولة'],
  no_periods: ['No availability yet', 'لا توجد فترات توفر'],
  no_periods_text: [
    'Add a period so travellers can request your services.',
    'أضف فترة ليتمكن المسافرون من طلب خدماتك.'
  ],
  avail_rules: [
    'Periods cannot overlap. A change must still cover every accepted booking. Pending requests no longer covered are rejected automatically.',
    'لا يجوز تداخل الفترات، ويجب أن يغطي أي تعديل كل الحجوزات المقبولة. تُرفض تلقائيًا الطلبات قيد الانتظار التي لم تعد مشمولة.'
  ],
  period_saved: ['Period saved.', 'حُفظت الفترة.'],
  period_saved_n: ['Period saved. Pending requests rejected: {n}.', 'حُفظت الفترة، ورُفض {n} من الطلبات قيد الانتظار.'],
  period_deleted: ['Period deleted.', 'حُذفت الفترة.'],
  period_deleted_n: [
    'Period deleted. Pending requests rejected: {n}.',
    'حُذفت الفترة، ورُفض {n} من الطلبات قيد الانتظار.'
  ],
  period_delete_q: ['Delete this availability period?', 'هل تريد حذف فترة التوفر هذه؟'],
  period_delete_q_pending: [
    'Delete this period? Pending requests that will be rejected: {n}.',
    'هل تريد حذف هذه الفترة؟ سيُرفض {n} من الطلبات قيد الانتظار.'
  ],
  period_pending_warn: [
    'Pending requests no longer covered will be rejected ({n}). Press Save again to confirm.',
    'لن تعود {n} من الطلبات قيد الانتظار مشمولة وسترفض. اضغط حفظ مرة أخرى للتأكيد.'
  ],
  e_avail_accepted: [
    'This change would leave accepted bookings outside your availability ({n}).',
    'هذا التعديل سيترك {n} من الحجوزات المقبولة خارج أوقات توفرك.'
  ],
  received_sub: ["Accept or reject travellers' requests.", 'اقبل طلبات المسافرين أو ارفضها.'],
  no_received_text: ['New requests from travellers will appear here.', 'ستظهر هنا طلبات المسافرين الجديدة.'],
  accept: ['Accept', 'قبول'],
  reject: ['Reject', 'رفض'],
  accept_request: ['Accept Request', 'قبول الطلب'],
  reject_request: ['Reject Request', 'رفض الطلب'],
  accept_q: ['Accept this request? The traveller will be notified.', 'هل تريد قبول هذا الطلب؟ سيُبلّغ المسافر.'],
  accept_overlap_warn: [
    'Other pending requests that overlap this time will be rejected automatically ({n}).',
    '{n} من الطلبات الأخرى قيد الانتظار تتداخل مع هذا الوقت وسترفض تلقائيًا.'
  ],
  accepted_ok: ['Request accepted.', 'قُبل الطلب.'],
  accepted_n: ['Request accepted. Overlapping requests rejected: {n}.', 'قُبل الطلب، ورُفض {n} من الطلبات المتداخلة.'],
  reject_q: ['Reject this request?', 'هل تريد رفض هذا الطلب؟'],
  reject_reason: ['Reason (optional)', 'السبب (اختياري)'],
  rejected_ok: ['Request rejected.', 'رُفض الطلب.'],
  e_not_pending: ['This request is no longer pending.', 'لم يعد هذا الطلب قيد الانتظار.'],
  e_start_passed: ['The start time has already passed.', 'مضى وقت البداية.'],
  e_not_covered: ['The request is no longer inside your availability.', 'لم يعد الطلب ضمن أوقات توفرك.'],
  e_overlap_accepted: ['You already accepted another request at this time.', 'قبلت طلبًا آخر في هذا الوقت.'],
  e_service_inactive: ['This service is no longer active.', 'لم تعد هذه الخدمة نشطة.'],
  /* admin */
  admin_nav: ['Administrator menu', 'قائمة مدير النظام'],
  admin_title: ['Administration', 'الإدارة'],
  admin_sub: ['Accounts, content and reviews at a glance.', 'الحسابات والمحتوى والمراجعات في لمحة.'],
  k_users: ['Registered users', 'المستخدمون المسجّلون'],
  k_guides: ['Tour guides', 'المرشدون'],
  k_inactive: ['Inactive accounts', 'حسابات غير نشطة'],
  k_cities: ['Cities', 'المدن'],
  k_places: ['Destinations & attractions', 'الوجهات والمعالم'],
  k_events: ['Events', 'الفعاليات'],
  k_reviews: ['Reviews', 'المراجعات'],
  admin_limits: ['What administrators cannot do', 'ما لا يستطيعه مدير النظام'],
  admin_l1: ['Browse the public pages as a traveller.', 'تصفح الصفحات العامة كمسافر.'],
  admin_l2: [
    'Create travel plans, favorites, ratings or service requests.',
    'إنشاء خطط رحلات أو مفضلة أو تقييمات أو طلبات خدمة.'
  ],
  admin_l3: [
    'Edit the stars of a review; only review text can be removed.',
    'تعديل نجوم التقييم؛ يمكن فقط إزالة نص المراجعة.'
  ],
  accounts_sub: [
    'Search, create and manage user and tour guide accounts.',
    'ابحث عن حسابات المستخدمين والمرشدين وأنشئها وأدرها.'
  ],
  search_username: ['Search by username', 'ابحث باسم المستخدم'],
  create_account: ['Create Account', 'إنشاء حساب'],
  edit_username: ['Edit Username', 'تعديل اسم المستخدم'],
  new_username: ['New username', 'اسم المستخدم الجديد'],
  username_changed: ['Username changed.', 'تغيّر اسم المستخدم.'],
  reset_password: ['Reset Password', 'إعادة تعيين كلمة المرور'],
  reset_pw_note: [
    'Share the new password with the account owner directly.',
    'أبلغ صاحب الحساب بكلمة المرور الجديدة مباشرة.'
  ],
  pw_reset_ok: ['Password reset.', 'أُعيد تعيين كلمة المرور.'],
  deactivate: ['Deactivate', 'تعطيل'],
  deact_done: ['Account deactivated.', 'عُطّل الحساب.'],
  react_done: ['Account reactivated.', 'أُعيد تفعيل الحساب.'],
  deleted_done: ['Account deleted.', 'حُذف الحساب.'],
  admin_deact_q_user: [
    'Deactivate {u}? The user will be logged out and their pending requests cancelled. Accepted bookings stay Accepted and the guide is notified.',
    'هل تريد تعطيل {u}؟ سيُسجَّل خروجه وتُلغى طلباته قيد الانتظار. تبقى الطلبات المقبولة كما هي ويُشعَر المرشد.'
  ],
  admin_deact_q_guide: [
    'Deactivate {u}? Their profile will be hidden and pending requests rejected. Accepted bookings stay Accepted and the travellers are notified.',
    'هل تريد تعطيل {u}؟ سيُخفى ملفه وتُرفض الطلبات قيد الانتظار. تبقى الطلبات المقبولة كما هي ويُشعَر المسافرون.'
  ],
  admin_react_q: ['Reactivate {u}?', 'هل تريد إعادة تفعيل {u}؟'],
  admin_del_q_user: [
    'Permanently delete {u} with their plans, favorites and ratings?',
    'هل تريد حذف {u} نهائيًا مع خططه والمفضلة وتقييماته؟'
  ],
  admin_del_q_guide: [
    'Permanently delete {u} with their profile, services and availability?',
    'هل تريد حذف {u} نهائيًا مع ملفه وخدماته وأوقات توفره؟'
  ],
  e_admin_del_accepted: [
    'This account has an accepted request that has not ended. It cannot be deleted yet.',
    'لهذا الحساب طلب مقبول لم ينتهِ، ولا يمكن حذفه الآن.'
  ],
  make_admin_deact: ['Keep Deactivated (Admin)', 'إبقاء التعطيل (إداري)'],
  make_admin_deact_q: [
    'Mark this deactivation as done by the administrator? The owner will no longer be able to reactivate it by logging in.',
    'هل تريد اعتبار هذا التعطيل إداريًا؟ لن يتمكن صاحب الحساب من إعادة تفعيله بتسجيل الدخول.'
  ],
  content_sub: [
    'Add, edit and delete cities, destinations, attractions and events.',
    'أضف المدن والوجهات والمعالم والفعاليات وعدّلها واحذفها.'
  ],
  add_city: ['Add City', 'أضف مدينة'],
  add_content: ['Add Content', 'أضف محتوى'],
  edit_city: ['Edit City', 'تعديل المدينة'],
  city_name: ['City name', 'اسم المدينة'],
  city_form_sub: ['Cities group destinations, attractions and events.', 'تجمع المدن الوجهات والمعالم والفعاليات.'],
  content_form_sub: ['Details shown to travellers.', 'التفاصيل التي يراها المسافرون.'],
  city_rules: [
    'A city that has content or tour guide services cannot be deleted.',
    'لا يمكن حذف مدينة مرتبط بها محتوى أو خدمات مرشدين.'
  ],
  delete_city: ['Delete City', 'حذف المدينة'],
  delete_city_q: ['Delete {c}?', 'هل تريد حذف {c}؟'],
  city_deleted: ['City deleted.', 'حُذفت المدينة.'],
  e_city_linked: [
    'This city cannot be deleted. Linked content items: {c} · Linked services: {s}.',
    'لا يمكن حذف هذه المدينة: يرتبط بها {c} من عناصر المحتوى و{s} من الخدمات.'
  ],
  delete_content: ['Delete Content', 'حذف المحتوى'],
  delete_content_q: [
    'Delete {c}? Favorites: {f} · Travel plans: {p} · Reviews: {r}. Affected users will be notified once each ({u}).',
    'هل تريد حذف {c}؟ هو موجود في {f} من المفضلات و{p} من خطط الرحلات وله {r} مراجعات. سيُبلّغ {u} من المستخدمين مرة واحدة لكل منهم.'
  ],
  content_deleted: ['Content deleted. Users notified: {n}.', 'حُذف المحتوى وأُبلغ {n} من المستخدمين.'],
  price_type: ['Price type', 'نوع السعر'],
  price_type_hint: ['Merhal shows the price type only.', 'يعرض مرحال نوع السعر فقط.'],
  map_url: ['Google Maps embed link', 'رابط تضمين Google Maps'],
  map_hint: [
    'Optional. Must start with https://www.google.com/maps/embed?',
    'اختياري. يجب أن يبدأ بـ https://www.google.com/maps/embed?'
  ],
  times_hint: ['Optional. Enter both times or leave both empty.', 'اختياري. أدخل الوقتين أو اتركهما فارغين.'],
  upload_image: ['Upload image', 'ارفع صورة'],
  replace_image: ['Replace image', 'استبدل الصورة'],
  image_rules: ['JPEG or PNG, up to 5 MB and 4096 × 4096 px', 'JPEG أو PNG، حتى 5 ميجابايت و4096 × 4096 بكسل'],
  reviews_sub: [
    'Remove review text that breaks the rules. Star ratings stay.',
    'أزل نصوص المراجعات المخالفة. تبقى التقييمات بالنجوم.'
  ],
  mod_ph: ['Search by place or username', 'ابحث باسم المكان أو المستخدم'],
  f_rating: ['Rating', 'التقييم'],
  all_ratings: ['All ratings', 'كل التقييمات'],
  review_id: ['Review', 'المراجعة'],
  remove_text: ['Remove Text', 'إزالة النص'],
  mod_rules: [
    'Only the review text can be removed, with a reason. The user is notified and the action is recorded in the history.',
    'يمكن إزالة نص المراجعة فقط مع ذكر السبب. يُبلّغ المستخدم ويُسجّل الإجراء في السجل.'
  ],
  mod_reason: ['Reason for removal', 'سبب الإزالة'],
  mod_reason_hint: ['3 to 500 characters', 'من 3 إلى 500 حرف'],
  mod_effect: [
    'The review text will be removed. The star rating will stay.',
    'سيُزال نص المراجعة ويبقى التقييم بالنجوم.'
  ],
  text_removed: ['Review text removed and the user notified.', 'أُزيل نص المراجعة وأُبلغ المستخدم.'],
  mod_history: ['Moderation history', 'سجل الإشراف'],
  /* validation */
  v_required: ['This field is required.', 'هذا الحقل مطلوب.'],
  v_len: ['Enter {min} to {max} characters.', 'أدخل من {min} إلى {max} حرفًا.'],
  v_max: ['Enter up to {max} characters.', 'أدخل {max} حرفًا كحد أقصى.'],
  v_user_len: ['Username must be 3 to 30 characters.', 'يجب أن يكون اسم المستخدم من 3 إلى 30 حرفًا.'],
  v_user_chars: ['Use English letters, numbers and _ only.', 'استخدم الحروف الإنجليزية والأرقام و _ فقط.'],
  v_user_taken: ['This username is already taken.', 'اسم المستخدم مستخدم مسبقًا.'],
  v_pw_len: ['Password must be 12 to 64 characters.', 'يجب أن تكون كلمة المرور من 12 إلى 64 حرفًا.'],
  v_pw_common: ['This password is too common.', 'كلمة المرور هذه شائعة جدًا.'],
  v_pw_match: ['Passwords do not match.', 'كلمتا المرور غير متطابقتين.'],
  v_past_date: ['The start date cannot be in the past.', 'لا يمكن أن يكون تاريخ البداية في الماضي.'],
  v_end_before: ['The end date cannot be before the start date.', 'لا يمكن أن يسبق تاريخ النهاية تاريخ البداية.'],
  v_reuse_date: [
    'To reuse a completed plan, choose a start date from today.',
    'لإعادة استخدام خطة مكتملة اختر تاريخ بداية من اليوم.'
  ],
  v_stars: ['Choose a star rating.', 'اختر عدد النجوم.'],
  v_city_dup: ['A city with this name already exists.', 'توجد مدينة بهذا الاسم.'],
  v_content_dup: ['Content with this name already exists in this city.', 'يوجد محتوى بهذا الاسم في هذه المدينة.'],
  v_map: ['Enter a valid Google Maps embed link.', 'أدخل رابط تضمين صالحًا من Google Maps.'],
  v_image: ['An image is required.', 'الصورة مطلوبة.'],
  v_img_type: ['Only JPEG or PNG images are allowed.', 'يُسمح بصور JPEG أو PNG فقط.'],
  v_img_size: ['The image must be 5 MB or less.', 'يجب ألا يتجاوز حجم الصورة 5 ميجابايت.'],
  v_img_dim: ['The image must be 4096 × 4096 px or smaller.', 'يجب ألا تتجاوز أبعاد الصورة 4096 × 4096 بكسل.'],
  v_img_bad: ['This file could not be read as an image.', 'تعذّرت قراءة الملف كصورة.'],
  v_event_ended: ['The end date cannot be in the past.', 'لا يمكن أن يكون تاريخ النهاية في الماضي.'],
  v_times_pair: ['Enter both times or leave both empty.', 'أدخل الوقتين أو اتركهما فارغين.'],
  v_time_after: ['The end time must be after the start time.', 'يجب أن يكون وقت النهاية بعد وقت البداية.'],
  v_langs: ['Choose at least one language.', 'اختر لغة واحدة على الأقل.'],
  v_lang_dup: ['This language is already selected.', 'هذه اللغة مختارة مسبقًا.'],
  v_license_chars: ['Use English letters, numbers and - only.', 'استخدم الحروف الإنجليزية والأرقام و - فقط.'],
  v_license_taken: ['This license number is already used by another guide.', 'رقم الرخصة مستخدم من مرشد آخر.'],
  v_svc_dup: ['You already have an active service with this name.', 'لديك خدمة نشطة بهذا الاسم.'],
  v_duration: ['Enter whole minutes from 15 to 10080.', 'أدخل عددًا صحيحًا من الدقائق بين 15 و10080.'],
  v_price: ['Enter 0 or a positive amount with up to 2 decimals.', 'أدخل 0 أو مبلغًا موجبًا بخانتين عشريتين كحد أقصى.'],
  v_period_past: ['The period cannot start in the past.', 'لا يمكن أن تبدأ الفترة في الماضي.'],
  v_period_end: ['The end must be after the start.', 'يجب أن تكون النهاية بعد البداية.'],
  v_period_overlap: ['This period overlaps another one.', 'هذه الفترة تتداخل مع فترة أخرى.'],
  /* credits */
  credits_intro: [
    'All photos come from Wikimedia Commons and are used under their free licenses. Each photo is credited below.',
    'جميع الصور من ويكيميديا كومنز، وتُستخدم وفق تراخيصها الحرة. ذُكر مصدر كل صورة أدناه.'
  ],
  credits_extra: [
    'Profile pictures of tour guides are generated initials. No official logos are used.',
    'صور المرشدين الشخصية رموز مولّدة من الأحرف الأولى. لا تُستخدم أي شعارات رسمية.'
  ],
  c_subject: ['File', 'الملف'],
  c_source: ['Source', 'المصدر'],
  c_author: ['Author', 'المؤلف'],
  c_license: ['License', 'الترخيص'],
  c_changes: ['Changes', 'التعديلات'],
  c_changes_text: ['Resized and compressed', 'تغيير الحجم والضغط'],
  no_credits: ['No external photos', 'لا توجد صور خارجية'],
  /* about */
  aspect: ['Aspect', 'الجانب'],
  /* demo panel */
};

/* ---- Additions and overrides for the real system ---- */
Object.assign(I18N, {
  footer_legal: [
    'Merhal – CSC 305 team project (IAU), Semester 1 2026/2027. Demo data; photos by Wikimedia Commons contributors, see Image Credits.',
    'مرحال – مشروع فريق مقرر CSC 305 (جامعة الإمام عبدالرحمن بن فيصل)، الفصل الأول 2026/2027. بيانات للعرض؛ الصور من مساهمي ويكيميديا كومنز، انظر صفحة مصادر الصور.'
  ],
  f_about: ['About', 'حول'],
  e_csrf: ['Your session has expired. Please try again.', 'انتهت صلاحية الجلسة. حاول مرة أخرى.'],
  e_server: ['Something went wrong on the server. Please try again.', 'حدث خطأ في الخادم. حاول مرة أخرى.'],
  e_network: [
    'Cannot reach the server. Check your connection and try again.',
    'تعذر الاتصال بالخادم. تحقق من الاتصال وحاول مرة أخرى.'
  ],
  e_bad_request: ['The request is not valid.', 'الطلب غير صالح.'],
  session_expired: ['Your session has ended. Please log in again.', 'انتهت جلستك. يرجى تسجيل الدخول مرة أخرى.'],
  v_visit_range: ['The visit date must be inside the plan dates.', 'يجب أن يكون تاريخ الزيارة ضمن تواريخ الخطة.'],
  v_visit_past: ['The visit date cannot be in the past.', 'لا يمكن أن يكون تاريخ الزيارة في الماضي.'],
  v_visit_event: ['The visit date must be within the event dates.', 'يجب أن يكون تاريخ الزيارة ضمن تواريخ الفعالية.'],
  e_user_inactive: ["The traveller's account is not active.", 'حساب المسافر غير نشط.'],
  mod_no_text: ['This rating has no written review.', 'لا يحتوي هذا التقييم على نص مراجعة.'],
  deleted_user: ['Deleted User', 'مستخدم محذوف'],
  deleted_guide: ['Deleted Tour Guide', 'مرشد سياحي محذوف'],
  loading: ['Loading…', 'جارٍ التحميل…'],
  mod_history_none: ['No moderation actions yet.', 'لا توجد عمليات إشراف بعد.'],
  reason_none: ['No reason given.', 'لم يُذكر سبب.'],
  period_affected: [
    '{n} pending request(s) will no longer be covered and will be rejected automatically. Continue?',
    'سيصبح {n} من الطلبات قيد الانتظار غير مغطى وسيُرفض تلقائيًا. هل تريد المتابعة؟'
  ],
  e_maintenance: [
    'A backup is running. Please try again in a moment.',
    'يجري الآن نسخ احتياطي. حاول مرة أخرى بعد لحظات.'
  ],
  read_all: ['Mark all as read', 'تعليم الكل كمقروء']
});
