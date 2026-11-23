import { GenderCategory } from '../types/fragrance';
import type { SupportedLocale } from './translations';

type NonIdLocale = Exclude<SupportedLocale, 'ID'>;

export const BRAND_PHILOSOPHY_TRANSLATIONS: Record<
  string,
  Record<NonIdLocale, string>
> = {
  'louis-vuitton': {
    EN: 'Les Parfums Louis Vuitton — transcontinental olfactory journeys composed by Jacques Cavallier Belletrud in minimalist apothecary flacons.',
    FR: 'Les Parfums Louis Vuitton — voyages olfactifs transcontinentaux signés Jacques Cavallier Belletrud dans des flacons d’apothicaire minimalistes.',
    AR: 'عطور لويس فويتون — رحلات عطرية عابرة للقارات من إبداع جاك كافالييه بيلترود في قوارير صيدلانية فاخرة.',
    ZH: '路易威登高定香氛——由调香大师 Jacques Cavallier Belletrud 倾心缔造的跨洲际嗅觉之旅，盛载于极简药剂瓶中。',
  },
  dior: {
    EN: 'The opulence of Grasse florals and commanding masculine character from France’s legendary haute couture maison.',
    FR: 'La splendeur des fleurs de Grasse et un tempérament masculin affirmé issus de la légendaire maison de couture parisienne.',
    AR: 'فخامة أزهار غراس والحضور الرجولي القوي من أعرق دور الأزياء الراقية الفرنسية.',
    ZH: '源自法国传奇高定时装屋，将格拉斯繁花的华美与充满力量感的绅士气度融为一体。',
  },
  'tom-ford': {
    EN: 'Provocative, sensual, and architectural glamour housed in iconic Private Blend and Signature flacons.',
    FR: 'Un glamour provocateur, sensuel et architectural au cœur des célèbres flacons Private Blend et Signature.',
    AR: 'جاذبية جريئة وحسية بتصميم معماري أيقوني ضمن مجموعتي Private Blend و Signature.',
    ZH: '以极具辨识度的私人调配与经典瓶身，演绎挑动感官、奢华摩登的建筑美学香调。',
  },
  ysl: {
    EN: 'Parisian Left Bank couture audacity uniting crisp masculine aromatics with modern nocturnal sensuality.',
    FR: 'L’audace couture de la Rive Gauche parisienne, alliant fraîcheur aromatique masculine et sensualité nocturne moderne.',
    AR: 'جرأة الأزياء الباريسية الراقية التي تمزج بين الحدة العطرية الرجولية والجاذبية الليلية المعاصرة.',
    ZH: '巴黎左岸高定锋芒，将利落的男士芳香草木调与摩登夜色感性魅力完美交织。',
  },
  creed: {
    EN: 'European royal perfumery heritage crafted through peerless traditional Millésime infusion techniques.',
    FR: 'Un héritage de parfumerie royale européenne élaboré selon les techniques traditionnelles d’infusion Millésime.',
    AR: 'إرث العطور الملكية الأوروبية المصاغة بأسلوب التقطير التقليدي الفاخر Millésime.',
    ZH: '承袭欧洲皇室制香传奇，以无可比拟的传统年份香精浸泡工艺匠心萃炼。',
  },
  mfk: {
    EN: 'Contemporary French crystal precision radiating legendary saffron, ambergris, and radiant rose sillage.',
    FR: 'La précision cristalline contemporaine française rayonnant d’ambre gris, de safran et de roses légendaires.',
    AR: 'دقة الكريستال الفرنسي المعاصر مع فوحان أسطوري من العنبر والزعفران والورود الفاخرة.',
    ZH: '当代法式水晶几何精密美学，绽放传奇藏红花、龙涎香与瑰丽玫瑰的悠长尾韵。',
  },
  'le-labo': {
    EN: 'Wabi-sabi apothecary aesthetics featuring pure wood and musk concentrates under iconic typewriter-labeled bottles.',
    FR: 'Une esthétique d’apothicaire wabi-sabi aux concentrés purs de bois et de musc étiquetés à la machine à écrire.',
    AR: 'جماليات الصيدلة اليابانية البسيطة بتركيزات الأخشاب النقية والمسك مع ملصقات الآلة الكاتبة الأيقونية.',
    ZH: '侘寂美学实验室格调，以纯正木质与麝香浓缩配方搭配标志性打字机风格标签。',
  },
  celine: {
    EN: 'Hedi Slimane’s Haute Parfumerie collection celebrating powdery French iris elegance and Parisian couture silhouettes.',
    FR: 'La collection Haute Parfumerie imaginée par Hedi Slimane, célébrant l’iris poudré français et la silhouette couture parisienne.',
    AR: 'مجموعة العطور الراقية من تصميم هادي سليمان احتفاءً بأناقة السوسن الفرنسي الفاخر وتصاميم باريس الكلاسيكية.',
    ZH: 'Hedi Slimane 倾力呈献的高定香氛系列，致敬粉质法式鸢尾花优雅格调与巴黎高定廓形。',
  },
  chanel: {
    EN: 'Timeless Parisian haute couture grace through luminous aldehydes, noble citruses, and New Caledonian sandalwood.',
    FR: 'La grâce intemporelle de la haute couture parisienne à travers aldéhydes lumineux, agrumes nobles et santal de Nouvelle-Calédonie.',
    AR: 'الأناقة الباريسية الخالدة من خلال الألدهيدات المشرقة والحمضيات النبيلة وخشب الصندل الفاخر.',
    ZH: '隽永的巴黎高定典雅，借由璀璨醛香、珍贵柑橘与新喀里多尼亚檀木娓娓道来。',
  },
  armani: {
    EN: 'Impeccable equilibrium between Mediterranean mineral freshness and Milanese sartorial gourmand-amber warmth.',
    FR: 'Un équilibre parfait entre fraîcheur minérale méditerranéenne et chaleur gourmande-ambrée à l’élégance milanaise.',
    AR: 'توازن مثالي بين انتعاش البحر الأبيض المتوسط المعدني ودفء العنبر الراقي بأسلوب ميلانو.',
    ZH: '地中海矿物清新感与米兰高定剪裁般的美食琥珀暖意在此达成平衡美学。',
  },
  jpg: {
    EN: 'French avant-garde theatricality pairing magnetic gourmand-amber accords with captivating tuberose depth.',
    FR: 'Une théâtralité française d’avant-garde mêlant accords gourmands-ambrés et tubéreuse envoûtante.',
    AR: 'مسرحية فرنسية جريئة تمزج بين دفء العنبر الجذاب وأزهار مسك الروم الآسرة.',
    ZH: '法式先锋戏剧美学，将迷人的美食琥珀辛甜与撩人心弦的晚香玉融于一身。',
  },
  versace: {
    EN: 'Mediterranean glamour and mythology fusing vibrant Italian citruses with bold sensual magnetism.',
    FR: 'La mythologie glamour méditerranéenne unissant la fraîcheur des agrumes italiens à une sensualité audacieuse.',
    AR: 'سحر الأساطير المتوسطية التي تمزج بين حمضيات إيطاليا المنعشة والجاذبية الجريئة.',
    ZH: '地中海神话般的璀璨魅力，将意式鲜明柑橘与大胆性感的诱惑张力交融。',
  },
  byredo: {
    EN: 'Scandinavian minimalism translating collective memories and emotional landscapes into modern olfactory art.',
    FR: 'Un minimalisme scandinave traduisant mémoires collectives et paysages émotionnels en art olfactif contemporain.',
    AR: 'بساطة إسكندنافية راقية تترجم الذكريات والمشاعر الإنسانية إلى فن عطري معاصر.',
    ZH: '北欧极简主义艺术，将集体记忆与情感风景化作诗意盎然的现代嗅觉语言。',
  },
  diptyque: {
    EN: 'Artistic botanical poetry and classic Rive Gauche herbarium heritage inside iconic oval calligraphy flacons.',
    FR: 'Poésie botanique artistique et herbier classique de la Rive Gauche dans des flacons ovales calligraphiés iconiques.',
    AR: 'شاعرية نباتية فنية وإرث عشبي كلاسيكي من قلب باريس في قوارير بيضاوية مزخرفة بالخط الأيقوني.',
    ZH: '源自巴黎左岸的植物诗意与经典草本档案，盛放于标志性椭圆书法瓶身之中。',
  },
  'maison-margiela': {
    EN: 'The REPLICA collection reconstructing intimate fragments of memory, place, and atmosphere with olfactory precision.',
    FR: 'La collection REPLICA reconstituant des fragments intimes de mémoire, de lieux et d’instants avec précision.',
    AR: 'مجموعة REPLICA التي تعيد إحياء لحظات الذكريات والأماكن الحميمة بدقة عطرية فريدة.',
    ZH: 'REPLICA 复刻系列以精准嗅觉笔触，重现私密记忆片段、远方风景与时空氛围。',
  },
  'jo-malone': {
    EN: 'Classic British refinement celebrating crisp, natural botanical clarity and the bespoke art of Fragrance Combining.',
    FR: 'Le raffinement britannique classique célébrant la clarté botanique naturelle et l’art du Fragrance Combining.',
    AR: 'الرقي البريطاني الكلاسيكي الذي يحتفي بالنقاء النباتي الطبيعي وفن مزج العطور.',
    ZH: '经典英伦雅致格调，礼赞清澈自然的植物本味与专属叠香艺术。',
  },
  prada: {
    EN: 'Milanese avant-garde intellect blending modern biotechnological musks with classic florals in triangular flacons.',
    FR: 'L’intellect avant-gardiste milanais alliant muscs modernes et fleurs classiques dans un flacon triangulaire iconique.',
    AR: 'رقي ميلانو المعاصر الذي يجمع بين المسك الحديث والأزهار الكلاسيكية في قوارير مثلثة أيقونية.',
    ZH: '米兰先锋知性美学，在标志性三角瓶身内交融现代科研麝香与经典花韵。',
  },
  gucci: {
    EN: 'Florentine eclectic romanticism celebrating expressive freedom through noble white florals and modern spice.',
    FR: 'Le romantisme éclectique florentin célébrant la liberté d’expression à travers bouquets nobles et épices contemporaines.',
    AR: 'رومانسية فلورنسا الانتقائية التي تحتفي بحرية التعبير عبر باقات الأزهار النبيلة والتوابل المعاصرة.',
    ZH: '佛罗伦萨折衷主义浪漫格调，借由华美白色繁花与摩登辛香颂扬自由表达。',
  },
  valentino: {
    EN: 'Roman aristocratic splendor in iconic Rockstud pyramid glass uniting bourbon vanilla, vetiver, and couture florals.',
    FR: 'La splendeur aristocratique romaine en flacon pyramidal Rockstud unissant vanille Bourbon, vétiver et fleurs couture.',
    AR: 'فخامة روما الأرستقراطية في قوارير Rockstud الهرمية التي تمزج فانيليا بوربون ونجيل الهند والأزهار الراقية.',
    ZH: '罗马贵族华贵气韵，在标志性铆钉金字塔玻璃瓶中交织波旁香草、香根草与高定花卉。',
  },
};

export const FRAGRANCE_EDITORIAL_TRANSLATIONS: Record<
  string,
  Record<NonIdLocale, string>
> = {
  'lv-afternoon-swim': {
    EN: 'An exhilarating burst of Sicilian citrus radiating endless summer Riviera brilliance.',
    FR: 'Une explosion d’agrumes de Sicile rayonnant d’une fraîcheur estivale sans limites.',
    AR: 'انفجار منعش من الحمضيات الصقلية يشع بطاقة صيفية فاخرة بلا حدود.',
    ZH: '迸发西西里柑橘的澄澈活力，绽放无尽夏日 Riviera 阳光奢华气韵。',
  },
  'lv-ombre-nomade': {
    EN: 'A mystical, smoky dark oud masterpiece leaving an unforgettable aura of quiet authority.',
    FR: 'Un chef-d’œuvre de oud sombre, mystique et fumé, laissant un sillage d’une majesté rare.',
    AR: 'تحفة من العود الداكن الدخاني الغامض الذي يترك أثراً مهيباً لا يُنسى.',
    ZH: '神秘深邃的烟熏沉香杰作，留下令人敬畏且难忘的王者气场。',
  },
  'lv-les-sables-roses': {
    EN: 'A timeless duet between dewy Centifolia rose petals and sensual desert agarwood warmth.',
    FR: 'Une union éternelle entre la rose Centifolia fraîche et la chaleur sensuelle du bois de oud.',
    AR: 'تناغم أبدي بين بتلات الورد المنعشة ودفء خشب العود الصحراوي الآسر.',
    ZH: '清露千叶玫瑰与温润大漠沉香的永恒邂逅，绵延感性奢华余韵。',
  },
  'lv-imagination': {
    EN: 'A crisp, luminous black tea and citrus composition reflecting visionary masculine charisma.',
    FR: 'Une composition moderne de thé noir et d’agrumes vifs incarnant le charisme visionnaire.',
    AR: 'تركيبة عصرية من الشاي الأسود والحمضيات النقية تجسد كاريزما الرجل الطموح.',
    ZH: '清冽明朗的黑茶与柑橘现代协奏，映照远见男士的睿智魅力。',
  },
  'lv-limmensite': {
    EN: 'Vibrant aromatic ginger and grapefruit anchored by an irresistibly seductive masculine amber trail.',
    FR: 'Fraîcheur aromatique de gingembre et pamplemousse portée par un sillage ambré masculin captivant.',
    AR: 'انتعاش عطري من الزنجبيل والجريب فروت على قاعدة عنبرية رجولية جذابة.',
    ZH: '鲜活辛香生姜与葡萄柚碰撞深邃男士琥珀木质基底，风度翩翩。',
  },
  'lv-attrape-reves': {
    EN: 'A graceful bouquet of peony blooms and raw cacao celebrating unforgettable feminine allure.',
    FR: 'Un bouquet raffiné de pivoine et de cacao brut célébrant une féminité inoubliable.',
    AR: 'باقة أنيقة من زهور الفاوانيا ولمسة الكاكاو الخام التي تحتفي بالأنوثة الساحرة.',
    ZH: '优雅牡丹花束与醇厚生可可精妙交融，颂扬令人过目难忘的女性魅力。',
  },
  'lv-spell-on-you': {
    EN: 'A magnetic veil of Florentine iris and noble rose weaving an intoxicating romantic spell.',
    FR: 'Une aura magnétique d’iris de Florence et de rose précieuse tel un sortilège romantique.',
    AR: 'هالة جذابة من السوسن الفلورنسي والورد الفاخر تأسرك كتعويذة رومانسية.',
    ZH: '佛罗伦萨鸢尾与华贵玫瑰织就撩人心魄的磁感香幕，宛如浪漫咒语。',
  },
  'lv-rose-des-vents': {
    EN: 'A delicate whisper of three royal rose varietals resting on soothing Virginia cedarwood.',
    FR: 'Un souffle délicat de trois variétés de roses nobles apaisées par le bois de cèdre.',
    AR: 'همسة ناعمة من ثلاثة أنواع من الورود الملكية تمتزج بخشب الأرز الهادئ.',
    ZH: '三重皇家玫瑰细语轻拂，在温润雪松木的衬托下更显静谧高雅。',
  },
  'dior-sauvage-edp': {
    EN: 'An icon of modern masculinity uniting spicy Calabrian bergamot with nocturnal vanilla warmth.',
    FR: 'Icône de masculinité moderne unissant bergamote épicée et vanille nocturne chaleureuse.',
    AR: 'أيقونة الرجولة العصرية التي تجمع بين البرغموت المتبل ودفء الفانيليا الليلية.',
    ZH: '当代阳刚典范之作，辛香佛手柑邂逅沉稳夜色香草，尽显深邃魅力。',
  },
  'dior-sauvage-edt': {
    EN: 'Raw, incisive freshness that commands every room from the very first mist.',
    FR: 'Une fraîcheur brute et tranchante qui affirme sa présence dès la première vaporisation.',
    AR: 'انتعاش نقي وحاد يفرض حضوره القوي منذ الرشة الأولى.',
    ZH: '凛冽鲜明的原始清新感，自第一缕喷雾起便主宰全场焦点。',
  },
  'dior-fahrenheit': {
    EN: 'A bold, warm legend of burnished leather and violet leaf steeped in classic character.',
    FR: 'Une légende audacieuse de cuir raffiné et de feuille de violette au caractère intemporel.',
    AR: 'أسطورة عطرية جريئة من الجلد الفاخر وأوراق البنفسج بطابع كلاسيكي دافئ.',
    ZH: '大胆醇厚的皮革与紫罗兰叶传奇之作，散发难以复刻的经典风骨。',
  },
  'dior-miss-dior-edp': {
    EN: 'A soft, luminous millefiori floral bouquet radiating unmistakable Parisian elegance.',
    FR: 'Un bouquet millefiori doux et velouté incarnant toute l’élégance couture parisienne.',
    AR: 'باقة ناعمة من ألف زهرة وزهرة تشع بالأناقة الباريسية الراقية.',
    ZH: '柔美甜蜜的繁花千花香束，洋溢着纯正不凡的巴黎优雅气韵。',
  },
  'dior-miss-dior-rose-n-roses': {
    EN: 'Expansive fields of sparkling Grasse roses brightened by cheerful Italian citrus.',
    FR: 'Des champs de roses de Grasse pétillants illuminés par une touche vive d’agrumes.',
    AR: 'حقول مشرقة من ورد غراس المنعش تتلألأ بلمسة حمضيات مبهجة.',
    ZH: '漫山遍野的格拉斯玫瑰在欢快柑橘的点缀下闪耀动人光采。',
  },
  'dior-miss-dior-blooming-bouquet': {
    EN: 'An ultra-delicate, clean spring blossom veil with effortless natural charm.',
    FR: 'Une fleur printanière d’une finesse exquise, limpide et naturellement captivante.',
    AR: 'عبير ربيعي فائق النعومة والنقاء ينبض بجاذبية طبيعية آسرة.',
    ZH: '极致细腻清透的春日繁花气息，散发浑然天成的灵动优雅。',
  },
  'dior-jadore-edp': {
    EN: 'An emblem of liquid gold luxury shaped by a glamorous, timeless harmony of white florals.',
    FR: 'Symbole d’or liquide sculpté autour d’une harmonie glorieuse et intemporelle de fleurs blanches.',
    AR: 'رمز الفخامة الذهبية بتناغم ساحر وخالد من الأزهار البيضاء الفاخرة.',
    ZH: '如流动黄金般的华贵象征，演绎璀璨隽永的白色繁花交响曲。',
  },
  'dior-oud-ispahan-edp': {
    EN: 'Middle Eastern palatial grandeur draped in opulent Damask rose and smoky oud wood.',
    FR: 'La majesté d’un palais d’Orient paré de rose de Damas et de bois de oud précieux.',
    AR: 'فخامة القصور الشرقية في إطلالة مهيبة من الورد الدمشقي وخشب العود الفاخر.',
    ZH: '中东宫廷般的恢弘气象，大马士革玫瑰与深沉沉香木交织出庄严华美。',
  },
  'dior-oud-ispahan-esprit': {
    EN: 'An ultra-concentrated interpretation of warm spices, velvety dark rose, and noble wood resins.',
    FR: 'Interprétation ultra-concentrée d’épices chaudes, de rose sombre et de résines boisées nobles.',
    AR: 'تركيبة عالية التركيز من التوابل الدافئة والورد الداكن وراتنجات الأخشاب النبيلة.',
    ZH: '高浓度精华演绎温暖辛香、暗夜玫瑰与珍稀木质树脂的奢华交响。',
  },
  'tom-ford-ombre-leather-edp': {
    EN: 'Supple, finely grained black leather accented with spiced cardamom and wild night jasmine.',
    FR: 'Un cuir noir souple et raffiné relevé d’une pointe de cardamome et de jasmin sauvage.',
    AR: 'رائحة الجلد الأسود الفاخر بملمس ناعم ولمسات الهيل والياسمين البري.',
    ZH: '细腻柔滑的黑皮革质感，点缀豆蔻辛香与野茉莉花影，尽显不羁格调。',
  },
  'tom-ford-ombre-leather-parfum': {
    EN: 'A richer, heightened expression of Ombré Leather enriched with violet leaf and noble iris.',
    FR: 'Version plus riche et intense d’Ombré Leather sublimée par la feuille de violette et l’iris.',
    AR: 'نسخة أغنى وأكثر كثافة من عطر Ombré Leather مع لمسات أوراق البنفسج والسوسن الملكي.',
    ZH: '更为醇厚深邃的香精版本，在经典皮革中融入紫罗兰叶与贵族鸢尾花。',
  },
  'tom-ford-soleil-blanc': {
    EN: 'Private island resort opulence blending exotic coconut, sunlit white florals, and warm amber.',
    FR: 'Opulence d’une île privée mêlant noix de coco exotique, fleurs blanches et ambre solaire.',
    AR: 'فخامة المنتجعات الخاصة بمزيج جوز الهند الغريب والأزهار البيضاء والعنبر الدافئ.',
    ZH: '宛若私人海岛度假胜地的奢华阳光气息，椰奶、白花与暖琥珀柔和流淌。',
  },
  'tom-ford-rose-prick': {
    EN: 'A sharp, audacious trilogy of wild roses wrapped in alluring Sichuan pepper spice.',
    FR: 'Une trilogie de roses sauvages piquante et audacieuse enveloppée de poivre du Sichuan.',
    AR: 'ثلاثية جريئة من الورود البرية تتلألأ بدفء فلفل سيتشوان المغري.',
    ZH: '三重野玫瑰交织成锋芒毕露的带刺玫瑰，裹挟着撩人的花椒辛香。',
  },
  'tom-ford-oud-wood-edp': {
    EN: 'The world’s most refined oud composition—smooth, exotic, smoky, and quietly commanding.',
    FR: 'La composition de oud la plus raffinée au monde : lisse, exotique et souverainement distinguée.',
    AR: 'أرقى تركيبة عود في العالم بمزيج ناعم وغريب يفيض بالوقار والهيبة.',
    ZH: '全球最负盛名的优雅沉香典范，温润、异域且透出从容不迫的威仪。',
  },
  'tom-ford-tobacco-vanille': {
    EN: 'London gentleman’s club opulence infused with sweet tobacco leaf, rich vanilla, and warm spices.',
    FR: 'L’opulence d’un club londonien entre feuille de tabac doux, vanille intense et épices chaudes.',
    AR: 'فخامة أندية النبلاء في لندن بعبير أوراق التبغ الحلوة والفانيليا المركزة والتوابل.',
    ZH: '伦敦绅士俱乐部般的复古奢华，甘甜烟叶、醇厚香草与辛香完美交融。',
  },
  'tom-ford-lost-cherry': {
    EN: 'An intoxicating fusion of lush black cherry, bitter almond liqueur, and warm tonka woods.',
    FR: 'Une fusion enivrante de cerise noire mûre, liqueur d’amande amère et bois chaleureux.',
    AR: 'مزيج آسر من الكرز الأسود الناضج واللوز المر والأخشاب الدافئة.',
    ZH: '令人沉醉的饱满黑樱桃、苦杏仁酒香与温暖木质交响，甜美又危险。',
  },
  'tom-ford-fucking-fabulous': {
    EN: 'An uncompromising luxury statement uniting supple leather, bitter almond, and velvety orris.',
    FR: 'Une déclaration de luxe sans compromis mêlant cuir souple, amande amère et iris velouté.',
    AR: 'تعبير جريء عن الفخامة المطلقة بتناغم الجلد الناعم واللوز المر والسوسن.',
    ZH: '毫不妥协的奢华宣言，柔软皮革、苦杏仁与天鹅绒般鸢尾根浑然天成。',
  },
  'tom-ford-neroli-portofino': {
    EN: 'Crisp Mediterranean breezes along the Italian Riviera carried by sparkling neroli blossoms.',
    FR: 'La brise cristalline de la Riviera italienne parfumée aux fleurs d’oranger néroli.',
    AR: 'نسائم الساحل الإيطالي النقية المفعمة بعبير زهور النيرولي المشرقة.',
    ZH: '意式里维埃拉海岸的澄澈海风，拂过盛放的橙花带来无限清朗惬意。',
  },
  'ysl-y-edp': {
    EN: 'A sharp, pristine, long-wearing modern masculine signature suited to every occasion.',
    FR: 'Un parfum masculin moderne, net, affirmé et d’une tenue remarquable en toute circonstance.',
    AR: 'عطر رجالي عصري حاد ونقي يدوم طويلاً ومثالي لكافة المناسبات.',
    ZH: '利落洁净且留香出众的当代男士典范，从容应对全天候多种场合。',
  },
  'ysl-myslf-edp': {
    EN: 'A new expression of modern masculinity pairing luminous orange blossom with warm woods.',
    FR: 'Nouvelle expression masculine mêlant fleur d’oranger lumineuse et bois modernes chaleureux.',
    AR: 'تعبير جديد عن الرجولة الحديثة يمزج زهر البرتقال المنعش بالأخشاب الدافئة.',
    ZH: '诠释当代男性气质的新生表达，将明亮橙花融入温润现代木质基底。',
  },
  'ysl-libre-edp': {
    EN: 'An emblem of poised feminine freedom contrasting French lavender with warm vanilla.',
    FR: 'Symbole de liberté féminine affirmée entre lavande de France et vanille chaleureuse.',
    AR: 'رمز حرية المرأة الواثقة بتباين آسر بين الخزامى الفرنسي والفانيليا الدافئة.',
    ZH: '洒脱自信的现代女性自由象征，法式薰衣草与暖甜香草形成鲜明张力。',
  },
  'ysl-black-opium-edp': {
    EN: 'The adrenaline of dark roasted coffee and sensual vanilla ruling glamorous late nights.',
    FR: 'L’adrénaline du café noir intense et de la vanille sensuelle au cœur des nuits glamour.',
    AR: 'اندفاع القهوة السوداء المركزة والفانيليا الحسية التي تتسيد أمسيات السهر الفاخرة.',
    ZH: '浓醇黑咖啡与感性香草碰撞出的肾上腺素狂欢，主宰奢华摩登之夜。',
  },
  'creed-aventus': {
    EN: 'The reigning king of masculine perfumery symbolizing triumph, authority, and peerless charisma.',
    FR: 'Le roi incontesté des parfums masculins, symbole de réussite, de puissance et de charisme.',
    AR: 'ملك العطور الرجالية عالمياً الذي يرمز للنجاح والقوة والكاريزما التي لا تُضاهى.',
    ZH: '男士香氛界的王者传奇，象征胜利、权威与无可匹敌的非凡气场。',
  },
  'creed-aventus-cologne': {
    EN: 'A crisper, higher-energy interpretation of the legendary Aventus DNA for the dynamic gentleman.',
    FR: 'Interprétation plus vive et dynamique de l’ADN légendaire d’Aventus.',
    AR: 'تفسير أكثر انتعاشاً وحيوية للحمض العطري الأسطوري لـ Aventus للرجل الديناميكي.',
    ZH: '为活力绅士呈献更显清冽振奋的传奇拿破仑水灵魂新作。',
  },
  'creed-silver-mountain-water': {
    EN: 'Pure Swiss Alpine stream clarity infused with crisp green tea and blackcurrant.',
    FR: 'Pureté cristalline des torrents alpins suisses mêlée de thé vert et de cassis frais.',
    AR: 'صفاء ينابيع جبال الألب السويسرية مع عبير الشاي الأخضر والكشمش الأسود البارد.',
    ZH: '如瑞士阿尔卑斯山雪水般清洌纯净，透出绿茶与黑加仑的冷冽优雅。',
  },
  'creed-millesime-imperial': {
    EN: 'The golden standard of royal luxury uniting sun-ripened fruit with shimmering sea salt breeze.',
    FR: 'L’étalon d’or du luxe royal entre fruits gorgés de soleil et brise marine salée.',
    AR: 'المعيار الذهبي للفخامة الملكية بمزيج الفواكه المنعشة ونسيم البحر المالح المتلألئ.',
    ZH: '皇室奢华的黄金标杆，将鲜果芳香与闪耀海盐海风优雅融为一体。',
  },
  'mfk-br540-extrait': {
    EN: 'The pinnacle of red crystal opulence in highest concentration—sweet, warm, and eternal on skin.',
    FR: 'Le sommet du cristal rouge en concentration extrême : ambré, chaleureux et éternel sur la peau.',
    AR: 'قمة الفخامة الكريستالية الحمراء بأعلى تركيز دافئ وحلو يدوم طويلاً على البشرة.',
    ZH: '红水晶奢华巅峰之作，至高香精浓度呈现出甘甜暖意与持久惊艳的肌肤留香。',
  },
  'mfk-br540-edp': {
    EN: 'A global olfactory phenomenon floating gracefully with luminous saffron and airy ambergris.',
    FR: 'Phénomène olfactif mondial porté par un sillage aérien de safran et d’ambre gris.',
    AR: 'ظاهرة عطرية عالمية تفوح بأناقة الزعفران والعنبر الطائر في الأجواء.',
    ZH: '风靡全球的嗅觉传奇，藏红花与轻盈龙涎香如云雾般优雅浮现。',
  },
  'mfk-oud-satin-mood': {
    EN: 'Plush satin softness draped in intense violet rose, velvety vanilla, and refined agarwood.',
    FR: 'Douceur d’une étoffe de satin parée de rose intense, vanille veloutée et oud raffiné.',
    AR: 'نعومة الساتان الفاخر المنسوج من الورد المركز والفانيليا الناعمة وخشب العود الراقي.',
    ZH: '如华美绸缎般柔滑，浓郁玫瑰、丝绒香草与细腻沉香相得益彰。',
  },
  'mfk-aqua-universalis': {
    EN: 'Pristine white linen freshness radiating an aura of effortless purity and tailored elegance.',
    FR: 'Fraîcheur d’une chemise blanche immaculée irradiant pureté et raffinement absolu.',
    AR: 'نقاء القميص الأبيض النظيف الذي يبعث هالة من الأناقة المرتبة والصفاء التام.',
    ZH: '洁白衬衫般的澄净清爽感，散发极致妥帖与高雅脱俗的质感。',
  },
  'mfk-a-la-rose': {
    EN: 'Four hundred hand-picked rose blossoms captured inside one flacon celebrating true feminine grace.',
    FR: 'Quatre cents pétales de roses sélectionnés dans un flacon célébrant la grâce féminine.',
    AR: 'أربعمائة بتلة ورد منتقاة في زجاجة واحدة تفيض بأنوثة نقية وراقية.',
    ZH: '采撷四百朵甄选玫瑰凝萃于一瓶之中，礼赞纯粹优雅的女性风华。',
  },
  'le-labo-another-13': {
    EN: 'A hypnotic elixir of ambroxan and clean musk melting magically with individual skin chemistry.',
    FR: 'Élixir hypnotique d’ambroxan et de musc pur fusionnant à merveille avec la peau.',
    AR: 'مزيج ساحر من الأمبروكسان والمسك النظيف يندمج بسلاسة مع كيمياء البشرة.',
    ZH: '龙涎香醚与洁净麝香的迷人炼金配方，随个人体温绽放独一无二的体香质感。',
  },
  'le-labo-santal-33': {
    EN: 'A global contemporary lifestyle icon defined by dry sandalwood, supple leather, and green cardamom.',
    FR: 'Icône contemporaine mondiale mêlant bois de santal sec, cuir souple et cardamome.',
    AR: 'أيقونة أسلوب الحياة المعاصر بخشب الصندل الجاف والجلد والهيل العطري.',
    ZH: '风靡世界的当代生活方式图腾，干燥檀木、质感皮革与小豆蔻冷艳交织。',
  },
  'le-labo-the-noir-29': {
    EN: 'Warm, artistic depth of steeped black tea leaves and lush fig that calms the senses.',
    FR: 'Profondeur chaleureuse et artistique de thé noir infusé et de figue veloutée.',
    AR: 'عمق دافئ وفني من أوراق الشاي الأسود والتين يبعث السكينة في النفس.',
    ZH: '深沉温暖且充满艺术气息的红茶与无花果香调，令身心沉静舒缓。',
  },
  'celine-parade': {
    EN: 'Parisian haute parfumerie graced with bright neroli and aristocratic powdery musk.',
    FR: 'Haute parfumerie parisienne alliant néroli lumineux et musc poudré aristocratique.',
    AR: 'عطور باريس الراقية بلمسة النيرولي المشرق والمسك البودري الأرستقراطي.',
    ZH: '巴黎高定香氛典范，融合明媚橙花与贵族般细腻的粉感麝香。',
  },
  'celine-black-tie': {
    EN: 'Nocturnal black tuxedo elegance wrapped in smoky vanilla and captivating orris butter.',
    FR: 'L’élégance d’un smoking noir nocturne enveloppé de vanille fumée et de beurre d’iris.',
    AR: 'أناقة بدلة السهرة السوداء بلمسة الفانيليا المدخنة وزبدة السوسن الآسرة.',
    ZH: '暗夜黑色晚礼服般的仪式感，烟熏香草与绵密鸢尾根黄油交织出迷人张力。',
  },
  'chanel-bleu-parfum': {
    EN: 'The highest concentration of Bleu de Chanel anchored by opulent New Caledonian sandalwood.',
    FR: 'La plus haute concentration de Bleu de Chanel sublimée par le santal de Nouvelle-Calédonie.',
    AR: 'أعلى تركيز لعطر Bleu de Chanel بعمق خشب الصندل الفاخر.',
    ZH: '蔚蓝系列的最高香精浓度之作，新喀里多尼亚檀木赋予极致的深沉奢华。',
  },
  'chanel-bleu-edp': {
    EN: 'A masterful equilibrium between crisp citrus brilliance and warm masculine incense woods.',
    FR: 'Équilibre parfait entre fraîcheur d’agrumes et chaleur boisée d’encens masculin.',
    AR: 'توازن مثالي بين انتعاش الحمضيات ودفء البخور الخشبي الرجولي.',
    ZH: '清冽柑橘与温润木质焚香在此达成黄金平衡，尽显深邃绅士气度。',
  },
  'chanel-bleu-edt': {
    EN: 'A crisp, incisive modern classic that awakens confidence from the first spray.',
    FR: 'Un classique moderne vif et tranchant qui éveille immédiatement l’assurance.',
    AR: 'كلاسيكي عصري منعش وحاد يمنحك الثقة منذ الرشة الأولى.',
    ZH: '爽利锋锐的现代经典，瞬间唤醒从容不迫的自信气场。',
  },
  'chanel-coco-mademoiselle-edp': {
    EN: 'The essence of an independent woman uniting sparkling orange, rose, and refined patchouli.',
    FR: 'L’essence de la femme libre entre orange vive, rose lumineuse et patchouli raffiné.',
    AR: 'جوهر المرأة المستقلة بتناغم البرتقال المنعش والورد والباتشولي الراقي.',
    ZH: '诠释独立自信女性之魂，柑橘、玫瑰与精致广藿香奏响优雅乐章。',
  },
  'chanel-chance-eau-tendre': {
    EN: 'Tender romantic softness of quince fruit and delicate jasmine admired around the world.',
    FR: 'Douceur romantique de coing tendre et jasmin délicat d’une élégance universelle.',
    AR: 'نعومة رومانسية من فاكهة السفرجل والياسمين الأنيق المحبوب عالمياً.',
    ZH: '榅桲果与柔美茉莉交织的浪漫气息，温柔雅致且深受世人喜爱。',
  },
  'chanel-chance-eau-fraiche': {
    EN: 'A sparkling splash of zesty citron and vibrant teak wood delivering all-day luxury freshness.',
    FR: 'Éclat vif d’agrumes et de bois de teck offrant une fraîcheur luxueuse tout au long du jour.',
    AR: 'نفحات متألقة من الحمضيات وخشب الساج تمنحك انتعاشاً فاخراً طوال اليوم.',
    ZH: '璀璨柑橘与柚木蓬勃跃动，带来全天候清新高级的活力质感。',
  },
  'armani-acqua-di-gio-profondo': {
    EN: 'The mystery of deep cobalt seas captured with marine minerals and masculine aromatic spices.',
    FR: 'Le mystère des grands fonds marins entre accords minéraux et aromates masculins.',
    AR: 'غموض أعماق المحيط الأزرق بمزيج المعادن البحرية والتوابل العطرية الرجولية.',
    ZH: '潜入深邃蔚蓝海洋的神秘秘境，海洋矿物感与男士芳香辛香完美相融。',
  },
  'armani-acqua-di-gio-profumo': {
    EN: 'A legendary composition meeting crisp ocean waves with volcanic stone incense mist.',
    FR: 'Chef-d’œuvre légendaire confrontant vagues océaniques et volutes d’encens minéral.',
    AR: 'تحفة أسطورية تلتقي فيها أمواج البحر المنعشة بضباب البخور البركاني.',
    ZH: '传奇海风典范，将激荡海浪与火山岩焚香薄雾演绎得浑然天成。',
  },
  'armani-stronger-with-you-intensely': {
    EN: 'Warmth of salted toffee caramel, spiced cinnamon, and rich vanilla crafted for romance.',
    FR: 'Chaleur addictive de caramel toffee, cannelle épicée et vanille intense pour moments intimes.',
    AR: 'دفء الكراميل والقرفة والفانيليا الجذابة المصمم للحظات الرومانسية الدافئة.',
    ZH: '焦糖太妃糖、肉桂与香草织就令人沦陷的甜蜜暖意，为浪漫夜晚而生。',
  },
  'jpg-le-male-elixir': {
    EN: 'A golden elixir rich in warm honey, cured tobacco, and creamy vanilla with magnetic power.',
    FR: 'Élixir doré gorgé de miel chaud, tabac miellé et vanille à la séduction magnétique.',
    AR: 'إكسير ذهبي غني بالعسل الدافئ والتبغ والفانيليا بجاذبية استثنائية.',
    ZH: '金色奢华甘露，温热蜂蜜、烟草与醇厚香草迸发难以抗拒的诱惑力。',
  },
  'jpg-le-beau-le-parfum': {
    EN: 'Tropical freshness of pineapple and coconut wood fused with intoxicating sensual amber.',
    FR: 'Fraîcheur tropicale d’ananas et bois de cocotier mêlée d’ambre sensuel envoûtant.',
    AR: 'انتعاش الأناناس الاستوائي وخشب جوز الهند مع العنبر الحسي الجذاب.',
    ZH: '热带菠萝与椰木的阳光气息碰撞感性琥珀，散发炽热海岛诱惑。',
  },
  'jpg-so-scandal-edp': {
    EN: 'A bold, glamorous explosion of rich tuberose, ruby raspberry, and creamy milk accord.',
    FR: 'Explosion glamour et audacieuse de tubéreuse, framboise rouge et douceur lactée.',
    AR: 'انفجار جريء وساحر من مسك الروم وتوت العليق الأحمر ولمسة الحليب الناعمة.',
    ZH: '浓艳晚香玉、红覆盆子与丝滑奶香大胆爆发，尽显高调闪耀魅力。',
  },
  'versace-eros-edp': {
    EN: 'Greek god vitality brimming with crisp mint leaves, candied apple, and masculine vanilla.',
    FR: 'Énergie mythologique portée par la menthe fraîche, la pomme croquante et la vanille boisée.',
    AR: 'حيوية الأسطورة اليونانية بنفحات النعناع الطازج والتفاح والفانيليا الرجولية.',
    ZH: '希腊爱神般的炽热能量，鲜爽薄荷、脆甜青苹果与男士香草一触即发。',
  },
  'versace-eros-flame-edp': {
    EN: 'A clash of fire and ice uniting Italian blood orange, warm black pepper, and creamy sandalwood.',
    FR: 'Contraste de feu et de glace unissant orange d’Italie, poivre noir et bois de santal.',
    AR: 'تناقض النار والجليد بين البرتقال الإيطالي والفلفل الأسود الدافئ وخشب الصندل.',
    ZH: '冰与火的炽烈交锋，意式柑橘、黑胡椒与檀木迸发强烈感官张力。',
  },
  'versace-bright-crystal-edt': {
    EN: 'Pink diamond clarity glowing with crisp pomegranate seeds and airy peony petals.',
    FR: 'Limpidité d’un diamant rose étincelant de grenade fraîche et de pétales de pivoine.',
    AR: 'صفاء الألماس الوردي بعبير الرمان الطازج وبتلات الفاوانيا الرقيقة.',
    ZH: '粉钻般剔透闪耀，清新石榴与牡丹花瓣绽放甜美迷人的灵动光彩。',
  },
  'byredo-blanche': {
    EN: 'Pure Scandinavian minimalism evoking freshly laundered white linen and serene clarity.',
    FR: 'Minimalisme scandinave pur évoquant le linge blanc frais et une sérénité limpide.',
    AR: 'بساطة الجمال الإسكندنافي بعبير الكتان الأبيض النظيف والنقاء التام.',
    ZH: '北欧极简白净美学，如刚晒干的洁白亚麻床单般纯粹舒心。',
  },
  'byredo-bal-dafrique': {
    EN: 'A joyful celebration of art and warmth blending vibrant citrus, marigold, and silky vetiver.',
    FR: 'Célébration de l’art et de la chaleur entre agrumes vifs, œillet d’Inde et vétiver soyeux.',
    AR: 'احتفاء بالفن والدفء بتناغم الحمضيات المشرقة والقطيفة ونجيل الهند الناعم.',
    ZH: '礼赞艺术与暖阳的绚丽诗篇，明快柑橘、万寿菊与柔滑香根草欢快共舞。',
  },
  'byredo-gypsy-water': {
    EN: 'Sunlit pine forest enchantment harmonized with soothing vanilla and creamy sandalwood.',
    FR: 'Charme d’une forêt de pins apaisé par la douceur de la vanille et du bois de santal.',
    AR: 'سحر غابات الصنوبر المنعشة الممزوج بنعومة الفانيليا وخشب الصندل الهادئ.',
    ZH: '林间松影摇曳的自由浪漫，与温润香草和檀香木温柔交融。',
  },
  'diptyque-fleur-de-peau-edp': {
    EN: 'The ultimate second-skin embrace pairing aristocratic iris with whisper-soft white musk.',
    FR: 'L’ultime parfum seconde peau unissant iris noble et musc cotonneux d’une finesse rare.',
    AR: 'أجمل عطر للبشرة الثانية بتناغم السوسن الملكي والمسك الناعم الحريري.',
    ZH: '宛若第二层肌肤的贴合拥抱，高雅鸢尾花与柔绵麝香勾勒私密温柔。',
  },
  'diptyque-fleur-de-peau-edt': {
    EN: 'A lighter, radiant interpretation of Fleur de Peau illuminated by fresh magnolia blossom.',
    FR: 'Interprétation plus aérienne et lumineuse de Fleur de Peau éclairée de magnolia frais.',
    AR: 'تفسير أخف وأكثر إشراقاً لعطر Fleur de Peau بلمسة أزهار الماغنوليا النقية.',
    ZH: '更添轻盈透亮的肌肤之花新作，清新玉兰花令整体气质愈显明媚。',
  },
  'diptyque-orpheon-edp': {
    EN: 'Nostalgia of an artistic Saint-Germain jazz lounge wrapped in warm cedar, juniper berry, and tonka.',
    FR: 'Nostalgie d’un club de jazz artistique à Saint-Germain mêlant genévrier, cèdre et fève tonka.',
    AR: 'حنين مقاهي الجاز الفنية في باريس بأريج الأخشاب الدافئة وتوت العرعر والتونكا.',
    ZH: '重温巴黎圣日耳曼艺术爵士酒廊的复古余韵，杜松子、雪松与零陵香豆余音缭绕。',
  },
  'margiela-lazy-sunday-morning': {
    EN: 'The serene sensation of waking up wrapped in crisp, sunlit white cotton linens.',
    FR: 'La sensation paisible d’un réveil matinal dans des draps de coton blanc immaculés.',
    AR: 'إحساس الصباح الهادئ على ملاءات القطن الأبيض الناعمة والمنعشة.',
    ZH: '宛若慵懒周日清晨在阳光洒满的洁白纯棉床单中醒来般舒缓治愈。',
  },
  'margiela-jazz-club': {
    EN: 'An intimate private lounge atmosphere brimming with aged rum cocktail, cigar leaf, and smooth vanilla.',
    FR: 'Atmosphère feutrée d’un club privé entre rhum ambré, feuille de tabac et vanille douce.',
    AR: 'أجواء نادٍ ليلي راقٍ تفوح بعبير الروم المعتق وأوراق التبغ والفانيليا الناعمة.',
    ZH: '私密爵士俱乐部的微醺夜色氛围，朗姆酒、烟草叶与顺滑香草弥漫其间。',
  },
  'margiela-by-the-fireplace': {
    EN: 'Crackling hearth wood warmth comforting the senses with roasted chestnuts and smoky sweet vanilla.',
    FR: 'Chaleur d’un feu de cheminée réconfortante mêlant marrons grillés et vanille boisée.',
    AR: 'دفء حطب المدفأة الممزوج بالكستناء المحمصة والفانيليا الدخانية الحلوة.',
    ZH: '壁炉柴火噼啪作响的治愈暖意，烤栗子与烟熏甜香草相伴冬夜。',
  },
  'margiela-springtime-in-a-park': {
    EN: 'A luminous afternoon stroll through a blooming botanical garden accented with crisp green pear.',
    FR: 'Une promenade lumineuse dans un jardin fleuri égayée d’une note fraîche de poire.',
    AR: 'نزهة ربيعية مشرقة في حديقة أزهار متفتحة مع لمسة الكمثرى الطازجة.',
    ZH: '春日午后漫步盛放百花园林，清甜鲜梨为花香增添明媚灵气。',
  },
  'jo-malone-english-pear-and-freesia': {
    EN: 'Just-ripe English orchard pears wrapped delicately in a bouquet of crisp white freesia.',
    FR: 'Poires anglaises fraîchement cueillies délicatement enveloppées d’un bouquet de freesias blancs.',
    AR: 'عبير الكمثرى الإنجليزية الناضجة ملفوفة بباقة أنيقة من أزهار الفريزيا البيضاء.',
    ZH: '刚熟透的英伦秋梨裹挟在清雅洁白的苍兰花束中，清甜婉约。',
  },
  'jo-malone-wood-sage-and-sea-salt': {
    EN: 'Untamed British coastal breeze mingling mineral sea salt spray with grounding woody sage.',
    FR: 'Liberté d’une brise côtière britannique entre embruns salés minéraux et sauge boisée apaisante.',
    AR: 'نسيم السواحل البريطانية المنعش بمزيج ملح البحر المعدني والمريمية الخشبية الهادئة.',
    ZH: '英伦海岸自由海风，矿物海盐浪花与沉稳木本鼠尾草带来自在旷野气息。',
  },
  'prada-paradoxe-edp': {
    EN: 'An emblem of Prada’s multi-dimensional femininity pairing luminous neroli with modern bio-amber.',
    FR: 'Symbole de féminité plurielle Prada unissant néroli rayonnant et ambre moderne.',
    AR: 'رمز الأنوثة متعددة الأبعاد من برادا بانتعاش النيرولي ودفء العنبر العصري.',
    ZH: '诠释 Prada 多维女性魅力之作，明媚橙花与先锋现代琥珀巧妙平衡。',
  },
  'prada-paradoxe-intense-edp': {
    EN: 'Heightened intensity of white florals and mossy woods leaving an unforgettable opulent trail.',
    FR: 'Intensité magnifiée de fleurs blanches et de mousse boisée au sillage inoubliable.',
    AR: 'كثافة مضاعفة من الأزهار البيضاء وطحلب الغابات تترك أثراً فاخراً لا يُنسى.',
    ZH: '更深邃浓烈的白花与橡苔木质交融，缔造难以磨灭的高定余韵。',
  },
  'gucci-flora-gorgeous-gardenia': {
    EN: 'Joyful white gardenia radiance sweetened playfully with brown sugar and pear blossom.',
    FR: 'Charme joyeux du gardénia blanc lumineux rayonant de douceur luxueuse.',
    AR: 'جاذبية زهرة الغاردينيا البيضاء المبهجة التي تشع بالسعادة والأنوثة.',
    ZH: '明快愉悦的白色栀子花香调，洋溢着甜美华贵的明媚欢欣感。',
  },
  'gucci-guilty-pour-homme-edt': {
    EN: 'Magnetic masculine charisma pairing aromatic French lavender, orange blossom, and dry cedarwood.',
    FR: 'Charisme masculin magnétique entre lavande aromatique, fleur d’oranger et bois de cèdre.',
    AR: 'جاذبية رجالية آسرة بمزيج الخزامى العطري وزهر البرتقال وخشب الأرز.',
    ZH: '极具吸引力的男士风尚，芳香薰衣草、橙花与干燥雪松木相映成趣。',
  },
  'valentino-uomo-born-in-roma': {
    EN: 'Modern Roman aristocracy anchored by mineral marine salt, violet leaf, and smoky vetiver.',
    FR: 'Aristocratie romaine contemporaine entre accord minéral salin, feuille de violette et vétiver fumé.',
    AR: 'أرستقراطية روما الحديثة بلمسات الملح المعدني وأوراق البنفسج ونجيل الهند المدخن.',
    ZH: '摩登罗马贵族气息，矿物海盐、紫罗兰叶与烟熏香根草彰显锐意风度。',
  },
  'valentino-uomo-green-stravaganza': {
    EN: 'Cool Roman garden dawn energy driven by zesty Calabrian bergamot and bold roasted coffee.',
    FR: 'Énergie matinale des jardins romains portée par la bergamote fraîche et le café corsé.',
    AR: 'حيوية حدائق روما عند الفجر بمزيج البرغموت المنعش والقهوة الدافئة الجريئة.',
    ZH: '黎明罗马园林的清冽活力，佛手柑邂逅浓郁烘焙咖啡绽放不羁风采。',
  },
  'valentino-uomo-intense': {
    EN: 'Celebratory Roman night magnetism driven by hypnotic bourbon vanilla and aromatic lavender.',
    FR: 'Aura nocturne festive de la Ville Éternelle portée par la vanille Bourbon et la lavande.',
    AR: 'هالة الاحتفال الليلية في روما بانفجار فانيليا بوربون والخزامى الجذاب.',
    ZH: '永恒之城欢庆之夜的迷人光晕，波旁香草与薰衣草带来令人沉醉的感官体验。',
  },
  'valentino-uomo-coral-fantasy': {
    EN: 'Golden Roman twilight skies captured in a charismatic accord of crisp red apple and cured tobacco leaf.',
    FR: 'Ciel doré du crépuscule romain capturé entre pomme rouge vive et feuille de tabac.',
    AR: 'غسق روما الذهبي في تناغم آسر بين التفاح الأحمر المنعش وأوراق التبغ.',
    ZH: '金色罗马暮色映照天际，脆爽红苹果与醇厚烟叶勾勒迷人张力。',
  },
  'valentino-donna-extradose': {
    EN: 'Ultra-intense Madagascar vanilla concentration laced with a glamorous splash of spiced rum.',
    FR: 'Concentration extra-intense de vanille de Madagascar sublimée par une touche de rhum ambré.',
    AR: 'تركيز فائق من فانيليا مدغشقر مع لمسة الروم الدافئة الساحرة.',
    ZH: '超高浓度马达加斯加香草精粹，佐以微醺暖意朗姆酒香，尽显奢华魅力。',
  },
  'valentino-donna-born-in-roma': {
    EN: 'Modern haute couture floriental uniting triple jasmine with sensual cashmere-vanilla woods.',
    FR: 'Floriental couture moderne unissant jasmin précieux et vanille boisée sensuelle.',
    AR: 'مزيج زهري شرقي عصري يجمع بين الياسمين الفاخر وفانيليا خشب الكشمير.',
    ZH: '现代高定东方花香典范，华美茉莉邂逅感性羊绒木与波旁香草。',
  },
  'chanel-chance-eau-tendre-edp': {
    EN: 'A deeper, more velvety Eau de Parfum expression graced with Parisian rose and poetic jasmine.',
    FR: 'Interprétation Eau de Parfum plus intense, veloutée et féminine à la rose et au jasmin poétiques.',
    AR: 'تفسير Eau de Parfum أكثر عمقاً ونعومة بأنوثة الورد والياسمين الباريسي الساحر.',
    ZH: '更显馥郁丝滑的 Eau de Parfum 浓香版，在法式玫瑰与诗意茉莉间绽放温柔魅力。',
  },
  'ysl-myslf-le-parfum': {
    EN: 'A darker, more intense Le Parfum edition dressed in matte black, pairing black pepper, orange blossom, and bourbon vanilla.',
    FR: 'Édition Le Parfum plus sombre et intense au flacon noir mat mêlant poivre noir, fleur d’oranger et vanille Bourbon.',
    AR: 'إصدار Le Parfum الأكثر عمقاً وكثافة بالفلفل الأسود وزهر البرتقال وفانيليا بوربون.',
    ZH: '哑光黑瓶呈现更深邃强烈的 Le Parfum 香精版，黑胡椒、橙花与波旁香草魅力尽现。',
  },
};

const LONGEVITY_TRANSLATIONS: Record<string, Record<NonIdLocale | 'ID', string>> = {
  'Refined & Radiant · Signature Trail': {
    ID: 'Halus & Bercahaya · Jejak Aroma Berkelas',
    EN: 'Refined & Radiant · Signature Trail',
    FR: 'Raffiné & Lumineux · Sillage Signature',
    AR: 'نقي ومشرق · أثر عطري مميز',
    ZH: '细腻澄澈 · 典范留香尾韵',
  },
  'Opulent & Majestic · Royal Sillage': {
    ID: 'Megah & Berwibawa · Jejak Aroma Istana',
    EN: 'Opulent & Majestic · Royal Sillage',
    FR: 'Opulent & Majestueux · Sillage Royal',
    AR: 'فاخر ومهيب · فوحان ملكي',
    ZH: '恢弘华贵 · 皇室级留香扩散',
  },
  'Deep & Magnetic · Evening Presence': {
    ID: 'Mendalam & Magnetis · Pesona Malam',
    EN: 'Deep & Magnetic · Evening Presence',
    FR: 'Profond & Magnétique · Présence Nocturne',
    AR: 'عميق وجذاب · حضور مسائي آسر',
    ZH: '深沉磁感 · 迷人夜色气场',
  },
  'Warm & Commanding · Noble Presence': {
    ID: 'Hangat & Berkarisma · Wibawa Bangsawan',
    EN: 'Warm & Commanding · Noble Presence',
    FR: 'Chaleureux & Impérial · Noblesse d’Allure',
    AR: 'دافئ ومهيب · حضور نبيل',
    ZH: '温暖威严 · 贵族气韵留香',
  },
  'Crisp & Luminous · Versatile Elegance': {
    ID: 'Segar & Bercahaya · Elegan Serbaguna',
    EN: 'Crisp & Luminous · Versatile Elegance',
    FR: 'Vif & Lumineux · Élégance Polyvalente',
    AR: 'منعش ومضيء · أناقة متعددة المناسبات',
    ZH: '清冽透亮 · 百搭雅致留香',
  },
  'Fresh & Luminous · Effortless Distinction': {
    ID: 'Segar & Jernih · Karisma Alami',
    EN: 'Fresh & Luminous · Effortless Distinction',
    FR: 'Frais & Lumineux · Distinction Naturelle',
    AR: 'منعش ومشرق · تميز طبيعي راقٍ',
    ZH: '清新明朗 · 浑然天成的高级感',
  },
  'Rich & Enveloping · Haute Extrait': {
    ID: 'Pekat & Memikat · Konsentrasi Haute Extrait',
    EN: 'Rich & Enveloping · Haute Extrait',
    FR: 'Riche & Enveloppant · Haute Concentration',
    AR: 'غني ومحيط · تركيز عالٍ فاخر',
    ZH: '醇厚包裹感 · 高定浓香精典藏',
  },
  'Radiant & Poetic · Signature Femme Presence': {
    ID: 'Bercahaya & Puitis · Pesona Feminin Ikonik',
    EN: 'Radiant & Poetic · Signature Femme Presence',
    FR: 'Radieux & Poétique · Signature Féminine',
    AR: 'مشرق وشاعري · حضور أنثوي أيقوني',
    ZH: '璀璨诗意 · 典范女性优雅存在感',
  },
  'Warm & Commanding · Evening Signature': {
    ID: 'Hangat & Berwibawa · Ikon Malam Hari',
    EN: 'Warm & Commanding · Evening Signature',
    FR: 'Chaleureux & Affirmé · Signature du Soir',
    AR: 'دافئ ومؤثر · توقيع مسائي فريد',
    ZH: '温暖深沉 · 专属晚宴签名香韵',
  },
};

const SEASONALITY_OVERRIDES: Record<string, Record<SupportedLocale, string>> = {
  'dior-miss-dior-edp': {
    ID: 'Romantis · Pesta Kebun · Couture Daytime',
    EN: 'Romantic Soirée · Garden Party · Couture Daytime',
    FR: 'Romantique · Garden-Party · Couture de Jour',
    AR: 'أمسيات رومانسية · حفلات الحدائق · أناقة نهارية',
    ZH: '浪漫约会 · 庄园派对 · 日间高定优雅',
  },
};

export function getLocalizedBrandPhilosophy(
  brandId: string,
  fallbackIdText: string,
  locale: SupportedLocale
): string {
  if (locale === 'ID') return fallbackIdText;
  return BRAND_PHILOSOPHY_TRANSLATIONS[brandId]?.[locale] || fallbackIdText;
}

export function getLocalizedEditorialDescription(
  fragranceId: string,
  fallbackIdText: string,
  locale: SupportedLocale
): string {
  if (locale === 'ID') return fallbackIdText;
  return FRAGRANCE_EDITORIAL_TRANSLATIONS[fragranceId]?.[locale] || fallbackIdText;
}

export function getLocalizedLongevity(
  value: string,
  locale: SupportedLocale
): string {
  return LONGEVITY_TRANSLATIONS[value]?.[locale] || value;
}

export function getLocalizedSeasonality(
  fragranceId: string,
  fallbackText: string,
  locale: SupportedLocale
): string {
  if (SEASONALITY_OVERRIDES[fragranceId]) {
    return SEASONALITY_OVERRIDES[fragranceId][locale];
  }
  return fallbackText;
}

export function getLocalizedGenderLabel(
  gender: GenderCategory,
  locale: SupportedLocale
): string {
  if (locale === 'AR') {
    if (gender === 'GENTLEMAN') return 'رجالي';
    if (gender === 'FEMME') return 'نسائي';
    return 'للجنسين';
  }
  if (locale === 'ZH') {
    if (gender === 'GENTLEMAN') return '男士 · GENTLEMAN';
    if (gender === 'FEMME') return '女士 · FEMME';
    return '中性 · UNISEX';
  }
  return gender;
}
