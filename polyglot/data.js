/* ゼロから5言語：フレーズデータ
   1行 = 同じ日本語を5言語で。zh=簡体字+拼音 / tw=台湾語(台語)の漢字+台羅(Tâi-lô)
   note は言語ごとの補足（男女で形が変わる など） */
window.PG_LANGS = [
  { id:"en", name:"英語",   short:"EN", flag:"🇺🇸", tts:"en-US", sr:"en-US" },
  { id:"zh", name:"中国語", short:"中", flag:"🇨🇳", tts:"zh-CN", sr:"zh-CN" },
  { id:"tw", name:"台湾語", short:"台", flag:"🇹🇼", tts:null,    sr:null },
  { id:"es", name:"スペイン語", short:"ES", flag:"🇪🇸", tts:"es-ES", sr:"es-ES" },
  { id:"de", name:"ドイツ語", short:"DE", flag:"🇩🇪", tts:"de-DE", sr:"de-DE" }
];

window.PG_UNITS = [
  { id:"g", title:"あいさつ", icon:"👋" },
  { id:"s", title:"自己紹介", icon:"🙂" },
  { id:"h", title:"困ったとき", icon:"🆘" },
  { id:"f", title:"食事・買い物", icon:"🍜" },
  { id:"e", title:"気持ち・日常", icon:"💬" },
  { id:"n", title:"数字・時間", icon:"🔢" }
];

/* t: [本文, 読み(中・台のみ)] */
window.PG_PHRASES = [
  // あいさつ
  { id:"g1", u:"g", ja:"こんにちは", en:["Hello."], zh:["你好。","nǐ hǎo"], tw:["你好。","Lí hó."], es:["Hola."], de:["Hallo."] },
  { id:"g2", u:"g", ja:"おはようございます", en:["Good morning."], zh:["早上好。","zǎoshang hǎo"], tw:["敖早。","Gâu-tsá."], es:["Buenos días."], de:["Guten Morgen."] },
  { id:"g3", u:"g", ja:"ありがとう", en:["Thank you."], zh:["谢谢。","xièxie"], tw:["多謝。","To-siā."], es:["Gracias."], de:["Danke."] },
  { id:"g4", u:"g", ja:"どういたしまして", en:["You're welcome."], zh:["不客气。","bú kèqi"], tw:["免客氣。","Bián khè-khì."], es:["De nada."], de:["Bitte schön."] },
  { id:"g5", u:"g", ja:"すみません（ごめんなさい）", en:["I'm sorry."], zh:["不好意思。","bù hǎoyìsi"], tw:["歹勢。","Pháinn-sè."], es:["Perdón."], de:["Entschuldigung."] },
  { id:"g6", u:"g", ja:"さようなら", en:["Goodbye."], zh:["再见。","zàijiàn"], tw:["再會。","Tsài-huē."], es:["Adiós."], de:["Tschüss."] },
  { id:"g7", u:"g", ja:"はい、そうです", en:["Yes, that's right."], zh:["对，是的。","duì, shì de"], tw:["著，是按呢。","Tio̍h, sī án-ne."], es:["Sí, así es."], de:["Ja, genau."] },
  { id:"g8", u:"g", ja:"いいえ、違います", en:["No, that's not right."], zh:["不，不是。","bù, bú shì"], tw:["毋是。","M̄-sī."], es:["No, no es así."], de:["Nein, das stimmt nicht."] },
  { id:"g9", u:"g", ja:"大丈夫です", en:["It's okay."], zh:["没关系。","méi guānxi"], tw:["無要緊。","Bô-iàu-kín."], es:["Está bien."], de:["Kein Problem."] },
  { id:"g10", u:"g", ja:"ご飯食べた？（あいさつ）", en:["Have you eaten yet?"], zh:["你吃饭了吗？","nǐ chīfàn le ma"], tw:["食飽未？","Tsia̍h-pá--buē?"], es:["¿Ya comiste?"], de:["Hast du schon gegessen?"],
    note:{ tw:"台湾では定番のあいさつ。「食飽矣（Tsia̍h-pá--ah. 食べたよ）」と返す" } },

  // 自己紹介
  { id:"s1", u:"s", ja:"はじめまして", en:["Nice to meet you."], zh:["很高兴认识你。","hěn gāoxìng rènshi nǐ"], tw:["真歡喜熟似你。","Tsin huann-hí si̍k-sāi lí."], es:["Mucho gusto."], de:["Freut mich."] },
  { id:"s2", u:"s", ja:"お名前は？", en:["What's your name?"], zh:["你叫什么名字？","nǐ jiào shénme míngzi"], tw:["你叫啥物名？","Lí kiò siánn-mih miâ?"], es:["¿Cómo te llamas?"], de:["Wie heißt du?"] },
  { id:"s3", u:"s", ja:"私の名前は＿＿です", en:["My name is ___."], zh:["我叫＿＿。","wǒ jiào ___"], tw:["我叫做＿＿。","Guá kiò-tsò ___."], es:["Me llamo ___."], de:["Ich heiße ___."],
    note:{ all:"＿＿に自分の名前を入れて言う" } },
  { id:"s4", u:"s", ja:"日本人です", en:["I'm Japanese."], zh:["我是日本人。","wǒ shì Rìběnrén"], tw:["我是日本人。","Guá sī Ji̍t-pún-lâng."], es:["Soy japonés."], de:["Ich bin Japaner."],
    note:{ es:"女性なら japonesa", de:"女性なら Japanerin" } },
  { id:"s5", u:"s", ja:"日本から来ました", en:["I'm from Japan."], zh:["我来自日本。","wǒ láizì Rìběn"], tw:["我對日本來的。","Guá uì Ji̍t-pún lâi--ê."], es:["Soy de Japón."], de:["Ich komme aus Japan."] },
  { id:"s6", u:"s", ja:"どこから来たの？", en:["Where are you from?"], zh:["你是哪里人？","nǐ shì nǎlǐ rén"], tw:["你是佗位的人？","Lí sī tó-uī ê lâng?"], es:["¿De dónde eres?"], de:["Woher kommst du?"] },
  { id:"s7", u:"s", ja:"私は医者です", en:["I'm a doctor."], zh:["我是医生。","wǒ shì yīshēng"], tw:["我是醫生。","Guá sī i-sing."], es:["Soy médico."], de:["Ich bin Arzt."],
    note:{ es:"女性なら médica", de:"女性なら Ärztin" } },
  { id:"s8", u:"s", ja:"（この言葉）を勉強しています", en:["I'm learning English."], zh:["我在学中文。","wǒ zài xué Zhōngwén"], tw:["我咧學台語。","Guá teh o̍h Tâi-gí."], es:["Estoy aprendiendo español."], de:["Ich lerne Deutsch."] },
  { id:"s9", u:"s", ja:"少しだけ話せます", en:["I can speak a little."], zh:["我会说一点儿。","wǒ huì shuō yìdiǎnr"], tw:["我會曉講一屑仔。","Guá ē-hiáu kóng tsi̍t-sut-á."], es:["Hablo un poco."], de:["Ich spreche ein bisschen."] },

  // 困ったとき
  { id:"h1", u:"h", ja:"わかりません（聞き取れない）", en:["Sorry, I don't understand."], zh:["我听不懂。","wǒ tīng bu dǒng"], tw:["我聽無。","Guá thiann-bô."], es:["No entiendo."], de:["Ich verstehe nicht."] },
  { id:"h2", u:"h", ja:"もう一度言ってください", en:["Could you say that again?"], zh:["请再说一遍。","qǐng zài shuō yí biàn"], tw:["請閣講一擺。","Tshiánn koh kóng tsi̍t-pái."], es:["¿Puede repetir, por favor?"], de:["Noch einmal, bitte."] },
  { id:"h3", u:"h", ja:"ゆっくり話してください", en:["Please speak slowly."], zh:["请说慢一点儿。","qǐng shuō màn yìdiǎnr"], tw:["請講較慢咧。","Tshiánn kóng khah bān--leh."], es:["Más despacio, por favor."], de:["Bitte langsamer."] },
  { id:"h4", u:"h", ja:"トイレはどこですか？", en:["Where is the restroom?"], zh:["洗手间在哪里？","xǐshǒujiān zài nǎlǐ"], tw:["便所佇佗位？","Piān-sóo tī tó-uī?"], es:["¿Dónde está el baño?"], de:["Wo ist die Toilette?"] },
  { id:"h5", u:"h", ja:"これは何ですか？", en:["What is this?"], zh:["这是什么？","zhè shì shénme"], tw:["這是啥物？","Tse sī siánn-mih?"], es:["¿Qué es esto?"], de:["Was ist das?"] },
  { id:"h6", u:"h", ja:"これは（この言葉）で何と言いますか？", en:["How do you say this in English?"], zh:["这个用中文怎么说？","zhège yòng Zhōngwén zěnme shuō"], tw:["這台語按怎講？","Tse Tâi-gí án-tsuánn kóng?"], es:["¿Cómo se dice esto en español?"], de:["Wie sagt man das auf Deutsch?"] },
  { id:"h7", u:"h", ja:"日本語を話せますか？", en:["Do you speak Japanese?"], zh:["你会说日语吗？","nǐ huì shuō Rìyǔ ma"], tw:["你會曉講日語無？","Lí ē-hiáu kóng Ji̍t-gí--bô?"], es:["¿Hablas japonés?"], de:["Sprichst du Japanisch?"] },
  { id:"h8", u:"h", ja:"手伝ってください", en:["Could you help me?"], zh:["请帮帮我。","qǐng bāngbang wǒ"], tw:["請共我鬥相共。","Tshiánn kā guá tàu-sann-kāng."], es:["¿Me puede ayudar?"], de:["Können Sie mir helfen?"] },

  // 食事・買い物
  { id:"f1", u:"f", ja:"これをください", en:["I'll have this, please."], zh:["我要这个。","wǒ yào zhège"], tw:["我欲這个。","Guá beh tsit-ê."], es:["Quiero esto, por favor."], de:["Ich nehme das hier, bitte."] },
  { id:"f2", u:"f", ja:"いくらですか？", en:["How much is it?"], zh:["多少钱？","duōshao qián"], tw:["偌濟錢？","Guā-tsē tsînn?"], es:["¿Cuánto cuesta?"], de:["Wie viel kostet das?"] },
  { id:"f3", u:"f", ja:"おいしい！", en:["It's delicious!"], zh:["很好吃！","hěn hǎochī"], tw:["真好食！","Tsin hó-tsia̍h!"], es:["¡Está delicioso!"], de:["Das ist lecker!"] },
  { id:"f4", u:"f", ja:"お水をください", en:["Can I have some water, please?"], zh:["请给我一杯水。","qǐng gěi wǒ yì bēi shuǐ"], tw:["請予我一杯水。","Tshiánn hōo guá tsi̍t pue tsuí."], es:["Agua, por favor."], de:["Ein Wasser, bitte."] },
  { id:"f5", u:"f", ja:"メニューをください", en:["Can I see the menu?"], zh:["请给我菜单。","qǐng gěi wǒ càidān"], tw:["請予我菜單。","Tshiánn hōo guá tshài-tuann."], es:["La carta, por favor."], de:["Die Speisekarte, bitte."] },
  { id:"f6", u:"f", ja:"お会計をお願いします", en:["Check, please."], zh:["买单。","mǎidān"], tw:["我欲算數。","Guá beh sǹg-siàu."], es:["La cuenta, por favor."], de:["Die Rechnung, bitte."] },
  { id:"f7", u:"f", ja:"乾杯！", en:["Cheers!"], zh:["干杯！","gānbēi"], tw:["乾杯！","Kan-poe!"], es:["¡Salud!"], de:["Prost!"] },
  { id:"f8", u:"f", ja:"お腹すいた", en:["I'm hungry."], zh:["我饿了。","wǒ è le"], tw:["我腹肚枵矣。","Guá pak-tóo iau--ah."], es:["Tengo hambre."], de:["Ich habe Hunger."] },

  // 気持ち・日常
  { id:"e1", u:"e", ja:"楽しい！", en:["This is fun!"], zh:["真好玩！","zhēn hǎowán"], tw:["真心適！","Tsin sim-sik!"], es:["¡Qué divertido!"], de:["Das macht Spaß!"] },
  { id:"e2", u:"e", ja:"疲れた", en:["I'm tired."], zh:["我累了。","wǒ lèi le"], tw:["我真忝。","Guá tsin thiám."], es:["Estoy cansado."], de:["Ich bin müde."],
    note:{ es:"女性なら cansada" } },
  { id:"e3", u:"e", ja:"これ好き", en:["I like this."], zh:["我很喜欢这个。","wǒ hěn xǐhuan zhège"], tw:["我真佮意這个。","Guá tsin kah-ì tsit-ê."], es:["Me gusta esto."], de:["Das gefällt mir."] },
  { id:"e4", u:"e", ja:"いいね！", en:["Sounds good!"], zh:["太好了！","tài hǎo le"], tw:["真好！","Tsin hó!"], es:["¡Qué bien!"], de:["Super!"] },
  { id:"e5", u:"e", ja:"本当に？", en:["Really?"], zh:["真的吗？","zhēn de ma"], tw:["敢有影？","Kám ū-iánn?"], es:["¿En serio?"], de:["Wirklich?"] },
  { id:"e6", u:"e", ja:"今日は暑いね", en:["It's hot today."], zh:["今天很热。","jīntiān hěn rè"], tw:["今仔日真熱。","Kin-á-ji̍t tsin jua̍h."], es:["Hoy hace calor."], de:["Heute ist es heiß."] },
  { id:"e7", u:"e", ja:"また明日", en:["See you tomorrow."], zh:["明天见。","míngtiān jiàn"], tw:["明仔載見。","Bîn-á-tsài kìnn."], es:["Hasta mañana."], de:["Bis morgen."] },
  { id:"e8", u:"e", ja:"おやすみなさい", en:["Good night."], zh:["晚安。","wǎn'ān"], tw:["暗安。","Àm-an."], es:["Buenas noches."], de:["Gute Nacht."] },

  // 数字・時間
  { id:"n1", u:"n", ja:"1・2・3・4・5", en:["One, two, three, four, five."], zh:["一、二、三、四、五","yī, èr, sān, sì, wǔ"], tw:["一、二、三、四、五","tsi̍t, nn̄g, sann, sì, gōo"], es:["Uno, dos, tres, cuatro, cinco."], de:["Eins, zwei, drei, vier, fünf."],
    note:{ zh:"数えるときの「2」は èr、ものの数は 两 liǎng（两个）", tw:"これは物の数え方。番号を読むときは 一 it・二 jī…と読み方が変わる" } },
  { id:"n2", u:"n", ja:"6・7・8・9・10", en:["Six, seven, eight, nine, ten."], zh:["六、七、八、九、十","liù, qī, bā, jiǔ, shí"], tw:["六、七、八、九、十","la̍k, tshit, peh, káu, tsa̍p"], es:["Seis, siete, ocho, nueve, diez."], de:["Sechs, sieben, acht, neun, zehn."] },
  { id:"n3", u:"n", ja:"今、何時？", en:["What time is it?"], zh:["现在几点？","xiànzài jǐ diǎn"], tw:["這馬幾點？","Tsit-má kuí tiám?"], es:["¿Qué hora es?"], de:["Wie spät ist es?"] },
  { id:"n4", u:"n", ja:"今日", en:["today"], zh:["今天","jīntiān"], tw:["今仔日","kin-á-ji̍t"], es:["hoy"], de:["heute"] },
  { id:"n5", u:"n", ja:"明日", en:["tomorrow"], zh:["明天","míngtiān"], tw:["明仔載","bîn-á-tsài"], es:["mañana"], de:["morgen"] }
];

/* 発音のきほん（言語ごと）。say はタップで読み上げる例 */
window.PG_SOUNDS = {
  en: { lead:"英語はカタカナとの違いを知るのが近道。完璧より「通じる」が目標。",
    items:[
      { h:"強く・弱くのリズム", p:"大事な語を強く長く、それ以外は弱く短く。日本語のように全部を同じ強さで言わない。", say:["I WANT to GO HOME."] },
      { h:"L と R", p:"L は舌先を上の歯ぐきにつける。R は舌をどこにもつけず、少し奥に引く。", say:["light","right","glass","grass"] },
      { h:"TH", p:"舌先を上の歯に軽く当てて息を出す。「ス」「ズ」で代用しない。", say:["think","this","thank you"] },
      { h:"音がつながる", p:"単語の終わりの子音と次の母音はつなげて言う。", say:["Check it out.","Can I have some water?"] }
    ]},
  zh: { lead:"中国語は声調（音の高さの動き）で意味が変わる。最初の1〜2週間は声調にいちばん時間を使う価値がある。",
    items:[
      { h:"4つの声調", p:"1声：高く平ら ／ 2声：下から上へ ／ 3声：低く抑える ／ 4声：上から一気に下げる。", say:["妈","麻","马","骂"] },
      { h:"3声が続くと", p:"3声＋3声は、前が2声に変わる（你好 nǐ hǎo → ní hǎo のように聞こえる）。", say:["你好","很好"] },
      { h:"そり舌音 zh ch sh r", p:"舌先を少し上に反らせて言う。z c s（舌は平ら）と区別する。", say:["知道","吃饭","是","日本"] },
      { h:"ü と x q j", p:"ü は「イ」の口で「ウ」。x q j の後の u は ü の音。", say:["绿","去","学"] }
    ]},
  tw: { lead:"台湾語（台語）はブラウザの読み上げ音声がないため、このアプリでは文字と台羅（ローマ字）で覚えます。音は下の辞典やYouTubeで耳から入れて、まねて声に出すのがおすすめ。",
    items:[
      { h:"声調が7つ", p:"台羅は記号で声調を表す：a（1声）á（2）à（3）ah（4）â（5）ā（7）a̍h（8）。", say:[] },
      { h:"変調（後ろ以外は調子が変わる）", p:"ことばの最後の音節以外は声調が決まった形に変わる。例：好食 hó-tsia̍h の hó は変調して読む。最初は「最後の音節だけ本来の声調」と覚える。", say:[] },
      { h:"鼻にかかる音 nn", p:"台羅の nn は前の母音を鼻に抜く印（例：sann 三、tsînn 錢）。", say:[] },
      { h:"ts / tsh / ph / th / kh", p:"h が付くと息を強く出す（有気音）。ts は「ツ」、tsh は息の強い「ツ」。", say:[] }
    ],
    links:[ { t:"教育部 臺灣台語常用詞辭典（音声あり）", u:"https://sutian.moe.edu.tw/" } ] },
  es: { lead:"スペイン語はほぼローマ字読みでOK。日本人にとって発音のハードルが低い言語。",
    items:[
      { h:"アクセントの位置", p:"母音・n・s で終わる語は後ろから2番目、それ以外は最後を強く。例外はアクセント記号（á）が付く。", say:["hola","español","japonés"] },
      { h:"r と rr", p:"r は舌を1回はじく（日本語のラ行に近い）。rr と語頭の r は舌を震わせる巻き舌。", say:["pero","perro","Roma"] },
      { h:"j と g", p:"j は喉の奥の強い「ハ」。ge, gi も同じ音。", say:["Japón","gente"] },
      { h:"ll と ñ", p:"ll はおおむね「ジャ／ヤ」、ñ は「ニャ」。", say:["me llamo","mañana","España"] }
    ]},
  de: { lead:"ドイツ語も書いたとおりに読む規則がはっきりしていて、ルールを覚えれば初めての単語も読める。",
    items:[
      { h:"ä ö ü", p:"ä は「エ」、ö は「エ」の口で「オ」、ü は「イ」の口で「ウ」。", say:["Käse","schön","müde"] },
      { h:"ei と ie", p:"ei は「アイ」、ie は「イー」。逆にしない。", say:["drei","Bier","Wien"] },
      { h:"ch", p:"a o u の後は喉の奥の「ハ」、それ以外は「ヒ」に近い音。", say:["acht","ich","Milch"] },
      { h:"語末の b d g", p:"語末では p t k の音になる（Tag はターク）。w は「ヴ」、v は「フ」、z は「ツ」。", say:["Tag","Abend","Wasser","zehn"] }
    ]}
};
