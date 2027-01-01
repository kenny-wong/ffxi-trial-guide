// The Story tab: the main story of Final Fantasy XI in release order. Every text is [English, Traditional Chinese, Japanese].
// {Name} in a text is a name from NAMES: Japanese is added the first time a chapter uses it. Pictures: storypics.js.
// trial: 'yes' the trial can play it, 'part' its first missions, 'no' it needs the full game.
window.STORY = {
  // name: [Japanese, Chinese where there is a settled or plain word]
  names: {
    "Vana'diel": ['ヴァナ・ディール'], "Altana": ['アルタナ'], "Promathia": ['プロマシア'], "Crystal War": ['クリスタル戦争', '水晶大戰'],
    "Shadow Lord": ['闇の王', '闇王'], "Bastok": ['バストゥーク'], "San d'Oria": ['サンドリア'], "Windurst": ['ウィンダス'], "Jeuno": ['ジュノ'],
    "Lion": ['ライオン'], "Zeid": ['ザイド'], "Volker": ['フォルカー'], "Cornelia": ['コーネリア'], "Raogrimm": ['ラオグリム'], "Aldo": ['アルド'],
    "Gilgamesh": ['ギルガメッシュ'], "Kam'lanaut": ['カムラナート'], "Eald'narche": ['エルドナーシュ'], "Yve'noile": ['イヴノイル'],
    "Norg": ['ノーグ'], "Fei'Yin": ['フェ・イン'], "Castle Zvahl": ['ズヴァール城'], "Delkfutt's Tower": ['デルクフの塔'],
    "Zilart": ['ジラート'], "Selh'teus": ['セルテウス'], "Prishe": ['プリッシュ'], "Ulmia": ['ウルミア'], "Nag'molada": ['ナグモラーダ'],
    "Tenzen": ['テンゼン'], "Esha'ntarl": ['エシャンタール'], "Louverance": ['ルーヴランス'], "Bahamut": ['バハムート'], "Phoenix": ['フェニックス', '不死鳥'],
    "Promyvion": ['プロミヴォン'], "Tavnazia": ['タブナジア'], "Al'Taieu": ['アル・タユ'],
    "Aht Urhgan": ['アトルガン'], "Aphmau": ['アフマウ'], "Nashmeira": ['ナシュメラ'], "Razfahd": ['ラズファード'], "Luzaf": ['ルザフ'],
    "Naja Salaheem": ['ナジャ・サラヒム'], "Gessho": ['ゲッショー'], "Alexander": ['アレキサンダー'], "Odin": ['オーディン', '奧丁'],
    "Lilisette": ['リリゼット'], "Cait Sith": ['ケット・シー'], "Lady Lilith": ['リリス'], "Ragelise": ['ラジュリーズ'], "Portia": ['ポーシャ'], "Atomos": ['アトモス'],
    "Moogle": ['モーグリ', '莫古利'], "Shantotto": ['シャントット'], "Seed Crystal": [''], "Domina Shantotto": ['D.シャントット'],
    "Abyssea": ['アビセア'], "Joachim": ['ヨアヒム'], "Shinryu": ['神龍', '神龍'],
    "Adoulin": ['アドゥリン'], "Ulbuka": ['ウルブカ'], "Arciela": ['アシェラ'], "Ygnas": ['ユグナス'], "Teodor": ['テオドール'], "Morimar": ['モリマー'], "August": ['オーグスト'],
    "Darrcuiln": ['ダラクァルン'], "Balamor": ['バラモア'], "Hades": ['ハデス'], "Ra'Kaznar": ['ラ・カザナル'],
    "Iroha": ['イロハ'], "Cloud of Darkness": ['暗闇の雲', '暗闇之雲'], "Siren": ['セイレーン'], "Reisenjima": ['醴泉島'],
    "Gumbah": ['グンパ'], "Raebrimm": [''], "Gloom Phantom": [''], "Chaos": ['カオス']
  },
  chapters: [
    {id: 'world', year: '', trial: '', scene: 'tvr-sky', at: '50% 30%', figs: ['Altana'],
      name: ['The world before you', '你來到之前的世界', 'あなたが来る前の世界'], ja: '', en: '',
      line: ['A goddess cried, a god cursed, and the peoples have fought ever since.', '女神流淚，男神詛咒，從此人類與獸人爭戰不休。', '女神は涙を流し、男神は呪いをかけた。それ以来、人間と獣人は争い続けている。'],
      beats: [
        ['zitah', ['Long ago an ancient people, the {Zilart}, tried to build a road to paradise. It was destroyed, and their cities sank into the sea.', '遠古時代，古代民族 {Zilart} 想築一條通往樂園的路。路被摧毀，他們的城市沉入大海。', 'はるか昔、古代の民{Zilart}は楽園へ続く道を造ろうとした。道は壊され、彼らの都は海に沈んだ。']],
        ['bastok', ['The goddess {Altana} woke to a ruined world and wept five tears. They became the five peoples: Hume, Elvaan, Tarutaru, Mithra and Galka.', '女神 {Altana} 醒來，看見世界成了廢墟，流下五滴眼淚。淚水化成五個種族：Hume、Elvaan、Tarutaru、Mithra 和 Galka。', '目覚めた女神{Altana}は、荒れ果てた世界を見て五粒の涙をこぼした。涙はヒューム、エルヴァーン、タルタル、ミスラ、ガルカの五つの種族になった。']],
        ['lavaule', ['The god {Promathia} cursed them so they would always quarrel, and made the beastmen to fight them.', '男神 {Promathia} 詛咒他們永遠互相爭鬥，又造出獸人與他們為敵。', '男神{Promathia}は、彼らがいつまでも争い合うよう呪いをかけ、戦う相手として獣人を生み出した。']],
        ['zvahl', ['Twenty years before you arrive, the {Shadow Lord} led the beastmen in the {Crystal War}. {Bastok}, {San d\'Oria}, {Windurst} and {Jeuno} joined forces and beat him.', '在你到來的二十年前，{Shadow Lord} 率領獸人發動 {Crystal War}。{Bastok}、{San d\'Oria}、{Windurst} 和 {Jeuno} 聯手把他擊敗。', 'あなたが来る20年前、{Shadow Lord}が獣人を率いて{Crystal War}を起こした。{Bastok}、{San d\'Oria}、{Windurst}、{Jeuno}は力を合わせて打ち破った。']]
      ],
      cast: [['Altana', ['The Dawn Goddess. She made the five peoples and watches over them.', '黎明女神。創造五個種族，一直守護他們。', '暁の女神。五つの種族を生み、見守っている。']], ['Promathia', ['The Twilight God. His curse is still in every heart.', '黃昏男神。他的詛咒仍留在每個人心裡。', '黄昏の男神。その呪いは、今もすべての人の心に残っている。']]]},

    {id: 'original', year: '2002', trial: 'yes', scene: 'xarcabard-s', at: '50% 45%', figs: ['Shadow Lord', 'Zeid', 'Lion'],
      name: ['The Shadow Lord returns', '闇王復活', '闇の王の復活'], ja: 'ファイナルファンタジーXI', en: 'FINAL FANTASY XI',
      line: ['You are a new adventurer working for your nation. The beastmen are gathering again, and someone is waking their old master.', '你是為國家工作的新冒險者。獸人再次集結，有人正要喚醒他們從前的主人。', 'あなたは国に仕える新米の冒険者。獣人が再び集まり、何者かがかつての主を目覚めさせようとしている。'],
      beats: [
        ['bastok', ['{Bastok}, {San d\'Oria} and {Windurst} won the war but still don\'t trust each other. They send adventurers to do what their armies won\'t.', '{Bastok}、{San d\'Oria} 和 {Windurst} 雖然打贏了戰爭，卻互不信任，於是派冒險者去做軍隊不肯做的事。', '{Bastok}、{San d\'Oria}、{Windurst}は戦争に勝ったが、今も互いを信じていない。軍がやりたがらない仕事は、冒険者に回ってくる。']],
        ['jeuno', ['You save an ambassador, beat a dragon and reach {Jeuno}. Its ruler {Kam\'lanaut} thanks you and sends you for three magic stones.', '你救出大使、打敗巨龍，來到 {Jeuno}。統治者 {Kam\'lanaut} 向你道謝，又派你去找三塊魔石。', '大使を救い、竜を倒して{Jeuno}にたどり着く。統治者の{Kam\'lanaut}は礼を述べ、三つの魔晶石を探すよう命じる。']],
        ['feiyin', ['{Lion}, a pirate girl, and {Zeid}, a Galkan dark knight, keep crossing your path. At {Fei\'Yin} you find the seal on the {Shadow Lord} already broken.', '海盜少女 {Lion} 和 Galka 暗黑騎士 {Zeid} 不斷與你相遇。到了 {Fei\'Yin}，你發現封印 {Shadow Lord} 的結界已經被打破。', '海賊の娘{Lion}とガルカの暗黒騎士{Zeid}に、行く先々で出会う。{Fei\'Yin}に着くと、{Shadow Lord}の封印はすでに破られていた。']],
        ['xarcabard', ['All three nations point to one place: the throne room of {Castle Zvahl}, in the snow of the far north.', '三國的線索都指向同一個地方：極北雪地裡 {Castle Zvahl} 的王座。', '三国の手がかりはすべて同じ場所を指す。極北の雪の中、{Castle Zvahl}の王座の間だ。']]
      ],
      cast: [['Lion', ['A pirate\'s daughter from {Norg}. Brave, quick, and your first real friend.', '來自 {Norg} 的海盜之女。勇敢機靈，是你第一個真正的朋友。', '{Norg}の海賊の娘。勇敢で身軽な、あなたの最初の本当の友。']], ['Zeid', ['A dark knight who knows who the {Shadow Lord} once was.', '暗黑騎士，知道 {Shadow Lord} 的真正身分。', '{Shadow Lord}がかつて誰だったのかを知る暗黒騎士。']],
        ['Volker', ['The hero of {Bastok} who struck down the {Shadow Lord} in the war.', '{Bastok} 的英雄，大戰時擊倒 {Shadow Lord} 的人。', '大戦で{Shadow Lord}を討った{Bastok}の英雄。']], ['Cornelia', ['A Hume woman who was kind to the Galka. She died thirty years ago.', '善待 Galka 的 Hume 女子，三十年前去世。', 'ガルカに優しかったヒュームの女性。30年前に亡くなった。']], ['Shadow Lord', ['Lord of the beastmen, full of hate for every people.', '獸人之王，憎恨所有人類。', '獣人たちの王。すべての人間を憎んでいる。']]],
      end: ['throne', ['The {Shadow Lord} was once {Raogrimm}, a wise Galka. Thirty years ago a jealous companion betrayed him on an expedition. {Cornelia}, the woman he loved, died there, and his grief turned to hate. You beat him, and for a moment {Raogrimm} is himself again. But it was {Kam\'lanaut} and his brother who woke him.', '{Shadow Lord} 原本是睿智的 Galka {Raogrimm}。三十年前遠征時，他被嫉妒的同伴出賣，心愛的 {Cornelia} 也死在那裡，悲痛化成了仇恨。你打敗他，{Raogrimm} 在片刻間恢復了自我。然而喚醒他的，正是 {Kam\'lanaut} 和他的弟弟。', '{Shadow Lord}は、かつて{Raogrimm}という賢いガルカだった。30年前の遠征で、嫉妬した仲間に裏切られ、愛する{Cornelia}もそこで命を落とした。悲しみは憎しみに変わった。あなたが倒すと、{Raogrimm}はつかの間、自分を取り戻す。だが彼を目覚めさせたのは、{Kam\'lanaut}とその弟だった。']]},

    {id: 'zilart', year: '2003', trial: 'no', scene: 'zilart-art', at: '50% 66%', figs: ["Kam'lanaut", "Eald'narche"],
      name: ['The Gate of the Gods', '眾神之門', '神々への扉'], ja: 'ジラートの幻影', en: 'Rise of the Zilart',
      line: ['Two princes who slept for ten thousand years want to open the way to paradise, whatever it costs the world.', '沉睡了一萬年的兩位王子，不惜犧牲整個世界，也要打開通往樂園的大門。', '一万年の眠りから覚めた二人の王子が、世界を犠牲にしてでも楽園への道を開こうとする。'],
      beats: [
        ['norg', ['{Kam\'lanaut} and his brother {Eald\'narche} are princes of the ancient {Zilart}. The pirates of {Norg}, led by {Gilgamesh}, have watched them for years.', '{Kam\'lanaut} 和弟弟 {Eald\'narche} 其實是古代 {Zilart} 的王子。{Gilgamesh} 率領的 {Norg} 海盜，多年來一直監視他們。', '{Kam\'lanaut}と弟の{Eald\'narche}は、古代{Zilart}の王子だった。{Gilgamesh}率いる{Norg}の海賊は、長年彼らを見張ってきた。']],
        ['uggalepih', ['You cross southern jungles and temples to collect eight pieces of light. The spirit of {Yve\'noile}, a priestess of old, guides you.', '你穿越南方的叢林與神殿，收集八塊光之碎片。古代巫女 {Yve\'noile} 的靈魂為你引路。', '南のジャングルと神殿を巡り、八つの光のかけらを集める。古の巫女{Yve\'noile}の魂が道を示してくれる。']],
        ['delkfutt', ['The brothers take the sister of {Aldo}, who runs Jeuno\'s underworld. You fight {Kam\'lanaut} at the top of {Delkfutt\'s Tower}.', '兄弟倆擄走 {Aldo}（Jeuno 地下組織首領）的姊妹。你在 {Delkfutt\'s Tower} 頂層與 {Kam\'lanaut} 決戰。', '兄弟は、ジュノの裏社会を仕切る{Aldo}の妹をさらう。あなたは{Delkfutt\'s Tower}の頂上で{Kam\'lanaut}と戦う。']],
        ['gods', ['The way opens to an island in the sky. Five Ark Angels, copies of the five peoples, guard the gate.', '通往天空之島的路開啟了。五位以五個種族為原型的 Ark Angel 守著大門。', '空に浮かぶ島への道が開く。五つの種族を写した五人のアーク・ガーディアンが扉を守っている。']]
      ],
      cast: [["Kam'lanaut", ['Ruler of {Jeuno}, and the elder prince in secret.', '{Jeuno} 的統治者，真正身分是古代的兄長王子。', '{Jeuno}の統治者。その正体は古代の兄王子。']], ["Eald'narche", ['Looks like a boy, and is the real mind behind the plan.', '外表是少年，卻是整個計劃的主腦。', '少年の姿をしているが、計画の本当の黒幕。']], ['Gilgamesh', ['Chief of the pirates of {Norg}. {Lion} is his daughter.', '{Norg} 海盜首領，{Lion} 的父親。', '{Norg}の海賊の頭領。{Lion}の父。']], ['Aldo', ['Head of the Tenshodo in {Jeuno}.', '{Jeuno} 天晶堂的首領。', '{Jeuno}の天晶堂を率いる男。']], ["Yve'noile", ['The Dawnmaiden of ten thousand years ago. Her spirit still guards the world.', '一萬年前的黎明巫女，靈魂仍守護著世界。', '一万年前の暁の巫女。その魂は今も世界を守っている。']]],
      end: ['laloff', ['You defeat {Eald\'narche}, but the gate\'s power is about to destroy the world a second time. {Lion} gives herself to the crystal to stop it. The world is saved and she is gone, though some feel she is still alive.', '你打敗了 {Eald\'narche}，但大門的力量即將再次毀滅世界。{Lion} 把自己獻給水晶，阻止了災難。世界得救，她卻消失了，只是有人感覺她仍然活著。', '{Eald\'narche}を倒すが、扉の力が再び世界を滅ぼそうとする。{Lion}は自らをクリスタルに捧げてそれを止める。世界は救われ、彼女は消えた。だが、まだ生きていると感じる者もいる。']]},

    {id: 'cop', year: '2004', trial: 'no', scene: 'altaieu', at: '50% 60%', figs: ['Promathia', 'Bahamut'],
      name: ['The god inside every heart', '人心裡的神', 'すべての心に宿る神'], ja: 'プロマシアの呪縛', en: 'Chains of Promathia',
      line: ['An emptiness is eating the great crystals. A strange boy asks you to help him carry their light.', '虛無正在吞噬巨大的母水晶。一個神祕少年請你幫他承載水晶之光。', '「虚ろなる闇」が母なるクリスタルをむしばんでいく。不思議な少年が、その光を運ぶのを手伝ってほしいと頼む。'],
      beats: [
        ['promyvion', ['{Selh\'teus} shows you {Promyvion}, grey copies of the world where memory and feeling have run dry.', '{Selh\'teus} 帶你看見 {Promyvion}：記憶與情感都已枯竭的灰色世界。', '{Selh\'teus}は{Promyvion}を見せる。記憶も感情も枯れ果てた、灰色の世界だ。']],
        ['safehold', ['Under ruined {Tavnazia} you meet the survivors of the war: {Prishe}, loud and fearless, and her gentle friend {Ulmia}.', '在 {Tavnazia} 廢墟之下，你遇見大戰的倖存者：大膽率直的 {Prishe} 和她溫柔的朋友 {Ulmia}。', '廃墟となった{Tavnazia}の地下で、大戦の生き残りに出会う。声が大きく怖いもの知らずの{Prishe}と、心優しい友{Ulmia}だ。']],
        ['linn', ['{Bahamut}, king of dragons, says a beast of the end will wake and that mankind must die first. {Tenzen} has come from the Far East with the blade of {Phoenix} to stop the emptiness.', '龍王 {Bahamut} 說末日之獸即將甦醒，人類必須先滅亡。{Tenzen} 帶著 {Phoenix} 之刀從遠東而來，要阻止虛無。', '竜王{Bahamut}は、終わりの獣が目覚める前に人間が滅びなければならないと告げる。{Tenzen}は虚ろなる闇を止めるため、{Phoenix}の刀を携えて東の国から来た。']],
        ['altaieu', ['The trail leads beneath the sea to {Al\'Taieu}, the drowned capital of the ancients.', '線索指向海底的 {Al\'Taieu}：沉沒的古代都城。', '手がかりは海の底、{Al\'Taieu}へ続く。沈んだ古代の都だ。']]
      ],
      cast: [['Prishe', ['Raised in a church, cursed never to grow older. Punches first.', '在教會長大，受詛咒而不會變老。總是先動拳頭。', '教会で育ち、年を取らない呪いを受けた少女。まず拳が出る。']], ['Ulmia', ['A singer with a quiet strength, and Prishe\'s dearest friend.', '歌者，外柔內剛，Prishe 最好的朋友。', '静かな強さを持つ歌い手。プリッシュの一番の親友。']], ["Selh'teus", ['The boy with wings of light. Far older than he looks.', '擁有光之翼的少年，遠比外表古老。', '光の翼を持つ少年。見た目よりはるかに長く生きている。']], ['Tenzen', ['A samurai of the Far East, true to his mission whatever it asks.', '遠東的武士，無論代價，都忠於使命。', '東の国の侍。何を求められても使命に忠実。']], ["Esha'ntarl", ['One of the last of the ancients, hidden among the clergy.', '最後的古代人之一，隱身在教會之中。', '最後の古代の民の一人。聖職者の中に身を隠している。']], ['Louverance', ['A knight who says the cathedral of {San d\'Oria} sent him.', '自稱由 {San d\'Oria} 大聖堂派來的騎士。', '{San d\'Oria}の大聖堂から遣わされたと名乗る騎士。']]],
      end: ['paradox', ['{Nag\'molada}, who wanted the ancients\' power, frees {Promathia} and is swallowed by him. The god\'s death long ago had left his curse in every person. With the light of the great crystals you defeat him. {Prishe} can grow older again, and {Selh\'teus} stays behind to watch over the world.', '渴望古代力量的 {Nag\'molada} 釋放了 {Promathia}，反被他吞噬。這位神祇很久以前死去時，把詛咒留在每個人心中。你借助母水晶之光打敗了他。{Prishe} 重新能夠長大，{Selh\'teus} 則留下來守望世界。', '古代の力を求めた{Nag\'molada}は{Promathia}を解き放ち、のみ込まれてしまう。はるか昔に死んだこの神の呪いは、すべての人の中に残っていた。母なるクリスタルの光を借りて、あなたは神を倒す。{Prishe}は再び年を重ねられるようになり、{Selh\'teus}は世界を見守るために残る。']]},

    {id: 'toau', year: '2006', trial: 'no', scene: 'whitegate', at: '50% 50%', figs: ['Alexander', 'Odin'],
      name: ['The empress and the iron giant', '女皇與鐵巨人', '聖皇と鉄の巨人'], ja: 'アトルガンの秘宝', en: 'Treasures of Aht Urhgan',
      line: ['You sail east to a rich empire and sign up as a mercenary. Its young ruler is not who she says she is.', '你向東航行，來到富庶的帝國當傭兵。這裡的年輕統治者隱瞞了真正身分。', '東へ船を進め、豊かな皇国で傭兵になる。その若き君主は、正体を隠していた。'],
      beats: [
        ['whitegate', ['In {Aht Urhgan} you work for {Naja Salaheem}, who counts every coin. A shy puppeteer called {Aphmau} makes friends with you.', '在 {Aht Urhgan}，你替錙銖必較的 {Naja Salaheem} 打工，並與害羞的傀儡師 {Aphmau} 成為朋友。', '{Aht Urhgan}で、お金にうるさい{Naja Salaheem}の下で働く。内気なからくり士{Aphmau}と友だちになる。']],
        ['alzadaal', ['{Aphmau} is really the Empress {Nashmeira}. Her half-brother {Razfahd} runs the empire and is rebuilding {Alexander}, a giant war machine with a god inside.', '{Aphmau} 其實是女皇 {Nashmeira}。同父異母的兄長 {Razfahd} 掌管帝國，正在重建體內藏有神靈的巨型兵器 {Alexander}。', '{Aphmau}の正体は聖皇{Nashmeira}。腹違いの兄{Razfahd}が国を動かし、神を宿す巨大な兵器{Alexander}をよみがえらせようとしている。']],
        ['ashu-talif', ['A black ghost ship appears. Its captain {Luzaf} is the prince of a land the empire destroyed. He died two hundred years ago and has come back for revenge.', '黑色的幽靈船出現。船長 {Luzaf} 是被帝國滅亡的國家的王子，兩百年前死去，如今歸來復仇。', '黒い幽霊船が現れる。船長の{Luzaf}は、皇国に滅ぼされた国の王子。200年前に死に、復讐のために戻ってきた。']],
        ['hazhalm', ['His power comes from a pact with {Odin}, the dark rider. If {Odin} and {Alexander} meet, it means the end of the world.', '他的力量來自與黑暗騎士 {Odin} 的契約。{Odin} 與 {Alexander} 一旦相遇，就是世界末日。', '彼の力は、冥路の騎士{Odin}との契約によるもの。{Odin}と{Alexander}が出会えば、世界は終わる。']]
      ],
      cast: [['Aphmau', ['Empress in hiding, always with her two talking puppets.', '隱藏身分的女皇，總帶著兩個會說話的傀儡。', '正体を隠した聖皇。しゃべる二体の人形といつも一緒。']], ['Razfahd', ['Grand Vizier. Cold, but he wants to protect his sister.', '宰相。外表冷酷，卻想保護妹妹。', '宰相。冷たく見えるが、妹を守りたいと思っている。']], ['Luzaf', ['The undead pirate prince, caught between revenge and kindness.', '不死的海盜王子，在復仇與仁慈之間掙扎。', '不死の海賊王子。復讐と優しさの間で揺れる。']], ['Naja Salaheem', ['Your boss. Late is a fine, and so is everything else.', '你的老闆。遲到要罰款，其他事也要罰款。', 'あなたの雇い主。遅刻は罰金、ほかのことも全部罰金。']], ['Gessho', ['A bird-like spy from the Far East.', '來自遠東、外形像鳥的密探。', '東の国から来た、鳥のような姿の密偵。']]],
      end: ['nyzul', ['{Alexander} takes control of the machine and {Nashmeira} is killed. {Razfahd} gives his life to break the giant, and {Luzaf} gives his to bring her back. You defeat it together. {Nashmeira} is crowned under her own name and chooses peace instead of weapons.', '{Alexander} 奪去兵器的控制權，{Nashmeira} 被殺。{Razfahd} 犧牲自己制止巨人，{Luzaf} 獻出生命讓她復活，你們一起把它打敗。{Nashmeira} 以真名登基，選擇和平，放棄兵器。', '{Alexander}が兵器を乗っ取り、{Nashmeira}は殺される。{Razfahd}は命をかけて巨人を砕き、{Luzaf}は自分の命と引き換えに彼女をよみがえらせる。あなたは皆と共に巨人を倒す。{Nashmeira}は本当の名で即位し、兵器ではなく平和を選ぶ。']]},

    {id: 'wotg', year: '2007', trial: 'no', scene: 'zvahl-s', at: '50% 50%', figs: ['Lady Lilith', 'Lilisette'],
      name: ['Back into the Crystal War', '回到水晶大戰', '再び水晶大戦へ'], ja: 'アルタナの神兵', en: 'Wings of the Goddess',
      line: ['Strange mouths open across the land. Step in, and you are twenty years in the past, in the middle of the war.', '各地出現奇異的巨口。踏進去，你就回到二十年前的戰火之中。', '各地に不思議な口が開く。踏み込むと、そこは20年前、戦争のただ中だった。'],
      beats: [
        ['sandoria-s', ['You see the three nations at war, and help the young soldiers who will later be their leaders.', '你親眼看見戰爭中的三國，幫助那些日後成為領袖的年輕戰士。', '戦時下の三国を目にし、のちに指導者となる若い兵士たちを助ける。']],
        ['cait', ['{Cait Sith}, cats born from the goddess\'s tears, explain: history has split in two. In one future the war was won, in the other it was lost.', '由女神眼淚誕生的貓 {Cait Sith} 解釋：歷史已分裂成兩條。一個未來打贏了戰爭，另一個未來打輸了。', '女神の涙から生まれた猫{Cait Sith}が語る。歴史は二つに分かれた。戦争に勝った未来と、負けた未来だ。']],
        ['echoes', ['{Atomos}, the devourer, will swallow the future that is less likely. You and the dancer {Lilisette} fight to keep yours.', '吞噬者 {Atomos} 會吃掉可能性較低的那個未來。你與舞者 {Lilisette} 為守住自己的未來而戰。', '時を食らう{Atomos}は、可能性の低い未来をのみ込む。あなたと踊り子{Lilisette}は、自分たちの未来を守るために戦う。']],
        ['xarcabard-s', ['{Lady Lilith} leads the other side. For her people too, losing means they never existed.', '{Lady Lilith} 率領另一方。對她的人民來說，輸了同樣等於從未存在。', '相手を率いるのは{Lady Lilith}。彼女の民にとっても、負ければ初めからいなかったことになる。']]
      ],
      cast: [['Lilisette', ['A dancer from your own time. Cheerful, stubborn, never gives up.', '與你同一時代的舞者。開朗倔強，從不放棄。', 'あなたと同じ時代の踊り子。明るく頑固で、決してあきらめない。']], ['Cait Sith', ['Cats with one mission, and not always one opinion.', '同一個使命，意見卻不一定相同的貓。', '使命は一つ、意見は必ずしも一つではない猫たち。']], ['Lady Lilith', ['Queen of the dark future, with a familiar face.', '黑暗未來的女王，面孔似曾相識。', '闇の未来の女王。その顔には見覚えがある。']], ['Atomos', ['A giant mouth that eats time itself.', '吞食時間的巨口。', '時そのものを食らう巨大な口。']]],
      end: ['echoes', ['{Lady Lilith} is {Lilisette} herself, from the future where the war was lost. After you beat her, {Lilisette} decides to go to that dark future and lead its people, so both futures can live. The price: everyone forgets her. In the past, her parents marry and think "Lilisette" would be a lovely name.', '{Lady Lilith} 就是來自戰敗未來的 {Lilisette} 自己。打敗她之後，{Lilisette} 決定前往那個黑暗的未來帶領人民，讓兩個未來都能存在。代價是所有人都會忘記她。而在過去，她的父母結了婚，覺得「Lilisette」是個好聽的名字。', '{Lady Lilith}の正体は、戦争に負けた未来の{Lilisette}自身だった。彼女を倒したあと、{Lilisette}は闇の未来へ行き、その民を導くと決める。二つの未来が共に生きられるように。代わりに、皆が彼女を忘れる。過去の世界では彼女の両親が結婚し、「リリゼット」はすてきな名前だと思うのだった。']]},

    {id: 'addons', year: '2009', trial: 'no', scene: 'crystal-sky', at: '50% 50%', figs: ['Moogle', 'Shantotto'],
      name: ['Three short stories', '三個短篇故事', '三つの短い物語'], ja: '追加シナリオ', en: 'Add-on scenarios',
      line: ['Small adventures between the big ones, from strange to silly.', '大冒險之間的小故事，有的奇異，有的搞笑。', '大きな冒険の合間の小さな冒険。不思議なものから、ばかばかしいものまで。'],
      beats: [
        ['acp-art', ['<b>A Crystalline Prophecy</b> <span class="en" lang="ja">石の見る夢</span>. A giant crystal falls on {Jeuno} and begins to sing. {Aldo} and his past are part of the song.', '<b>石之夢</b> <span class="en" lang="ja">石の見る夢</span>。巨大水晶降臨 {Jeuno}，開始歌唱。{Aldo} 和他的過去也在這首歌裡。', '<b>石の見る夢</b> <span class="en" lang="en">A Crystalline Prophecy</span>。巨大なクリスタルが{Jeuno}に降り、歌い始める。{Aldo}とその過去も、歌の一部だった。']],
        ['amk-art', ['<b>A Moogle Kupo d\'Etat</b> <span class="en" lang="ja">戦慄！モグ祭りの夜</span>. Your {Moogle} says the roof is leaking. It ends in a plot to take over every Mog House.', '<b>戰慄！莫古祭之夜</b> <span class="en" lang="ja">戦慄！モグ祭りの夜</span>。你的 {Moogle} 說屋頂漏水，最後竟牽出奪取所有 Mog House 的陰謀。', '<b>戦慄！モグ祭りの夜</b> <span class="en" lang="en">A Moogle Kupo d\'Etat</span>。{Moogle}が雨漏りを訴える。話はやがて、すべてのモグハウスを乗っ取る陰謀へ。']],
        ['asa-art', ['<b>A Shantotto Ascension</b> <span class="en" lang="ja">シャントット帝国の陰謀</span>. A second {Shantotto} builds an empire of copies of herself. The first one is not pleased.', '<b>Shantotto 帝國的陰謀</b> <span class="en" lang="ja">シャントット帝国の陰謀</span>。另一個 {Shantotto} 用自己的複製人建立帝國。本尊非常不滿。', '<b>シャントット帝国の陰謀</b> <span class="en" lang="en">A Shantotto Ascension</span>。もう一人の{Shantotto}が、自分の分身たちの帝国を築く。本人はご立腹。']]
      ],
      cast: [['Moogle', ['Looks after your room. Usually.', '負責打理你的房間。大部分時候是。', 'あなたの部屋の世話係。だいたいは。']], ['Shantotto', ['A tiny former minister with enormous magic and a terrible laugh.', '身材嬌小的前任院長，魔力驚人，笑聲嚇人。', '小さな体にとてつもない魔力、そして恐ろしい高笑いの元院長。']], ['Domina Shantotto', ['The other one. Empress of a very short empire.', '另一個她。一個短命帝國的女帝。', 'もう一人の彼女。とても短命な帝国の女帝。']], ['Seed Crystal', ['The singing stone. Its song ends worlds.', '會唱歌的石頭，歌聲足以終結世界。', '歌う石。その歌は世界を終わらせる。']]],
      end: ['crystal-song', ['The crystal is silenced and its children are given back to life. The Mog Houses stay in {Moogle} hands. And when everyone in town has been turned into {Shantotto}, the real one undoes it herself, laughing.', '水晶沉默了，被它奪去的生命也歸來。Mog House 仍由 {Moogle} 管理。當全城的人都變成 {Shantotto} 時，本尊大笑著親手解除了法術。', 'クリスタルは沈黙し、奪われた命は戻される。モグハウスは{Moogle}たちの手に残る。そして町じゅうの人が{Shantotto}に変えられると、本物が笑いながら自分で元に戻すのだった。']]},

    {id: 'abyssea', year: '2010', trial: 'no', scene: 'abyssea-vunkerl', at: '50% 40%', figs: ['Phoenix'],
      name: ['A world where the hero failed', '英雄失敗了的世界', '英雄が敗れた世界'], ja: '禁断の地アビセア', en: 'Abyssea: Vision, Scars, Heroes',
      line: ['Behind a maw lies another Vana\'diel, under a red sky. There, nobody stopped the end.', '巨口後面是另一個 Vana\'diel，天空一片血紅。在那裡，沒有人阻止末日。', '大きな口の向こうに、赤い空のもう一つのヴァナ・ディールがある。そこでは、終わりを止めた者がいなかった。'],
      beats: [
        ['abyssea-konschtat', ['{Abyssea} looks like home, but giant monsters rule it and the last people live in small camps.', '{Abyssea} 看似家鄉，卻由巨大怪物統治，最後的人類住在小營地裡。', '{Abyssea}は故郷に似ているが、巨大な魔物に支配され、残った人々は小さな拠点で暮らしている。']],
        ['abyssea-vunkerl', ['{Joachim}, a traveller between worlds, asks you to help the survivors take their land back piece by piece.', '穿梭世界的旅人 {Joachim} 請你幫助倖存者，一片一片奪回土地。', '世界を渡る旅人{Joachim}が、生き残った人々が少しずつ土地を取り戻すのを手伝ってほしいと頼む。']],
        ['abyssea-paradox', ['You learn why it fell: this world had a hero too, another you, who lost the fight against {Promathia}.', '你得知這個世界淪陷的原因：這裡也有一位英雄，另一個你，在與 {Promathia} 的戰鬥中落敗。', '滅びた理由を知る。この世界にも英雄がいた。もう一人のあなただ。そして{Promathia}との戦いに敗れた。']]
      ],
      cast: [['Joachim', ['A bard with an eyepatch who knows every world\'s songs.', '戴眼罩的吟遊詩人，知道各個世界的歌。', 'あらゆる世界の歌を知る、眼帯の吟遊詩人。']], ['Prishe', ['The {Prishe} of this world, still fighting alone.', '這個世界的 {Prishe}，仍獨自奮戰。', 'この世界の{Prishe}。今も一人で戦っている。']], ['Shinryu', ['The dragon at the end of the red sky.', '血紅天空盡頭的巨龍。', '赤い空の果てにいる竜。']]],
      end: ['abyssea-paradox', ['The other you became the dragon {Shinryu}. With {Prishe} at your side you bring it down, and the red sky begins to clear. You go home. The {Prishe} of {Abyssea} stays behind to rebuild, and misses you.', '另一個你化成了巨龍 {Shinryu}。你與 {Prishe} 並肩把牠擊倒，血紅的天空開始放晴。你回到自己的世界，{Abyssea} 的 {Prishe} 則留下來重建家園，想念著你。', 'もう一人のあなたは、竜{Shinryu}になっていた。{Prishe}と並んで戦い、竜を倒すと、赤い空が晴れ始める。あなたは元の世界へ帰る。{Abyssea}の{Prishe}は復興のために残り、あなたを懐かしむ。']]},

    {id: 'adoulin', year: '2013', trial: 'no', scene: 'adoulin-city', at: '60% 40%', figs: ['Hades'],
      name: ['The princess of the western frontier', '西方開拓地的公主', '西の開拓地の姫'], ja: 'アドゥリンの魔境', en: 'Seekers of Adoulin',
      line: ['A city far to the west opens its gates and calls for pioneers. The jungle beyond does not want them.', '遙遠西方的城市打開大門，招募開拓者。但城外的叢林並不歡迎他們。', 'はるか西の都が門を開き、開拓者を募る。だがその先の密林は、彼らを歓迎しない。'],
      beats: [
        ['adoulin-city', ['{Adoulin} wants to settle the wild land of {Ulbuka} again. You join the pioneers and meet {Arciela}, a princess who likes sneaking out.', '{Adoulin} 想重新開拓荒野大陸 {Ulbuka}。你加入開拓者行列，認識了愛偷溜出宮的公主 {Arciela}。', '{Adoulin}は未開の地{Ulbuka}を再び開拓しようとしている。あなたは開拓者に加わり、抜け出すのが好きな姫{Arciela}と出会う。']],
        ['adoulin-council', ['Twelve noble houses run the city and hide its past. Her brother {Ygnas}, who leads them, is slowly turning into a plant.', '十二個名門統治城市，隱瞞著它的過去。{Arciela} 的哥哥 {Ygnas} 是他們的領袖，身體卻逐漸變成植物。', '都を治める十二名家は、過去を隠している。その長である兄{Ygnas}の体は、少しずつ植物に変わっていく。']],
        ['adoulin-jungle', ['In the forest you meet {Morimar}, the golden tiger {Darrcuiln}, and {Teodor}, who is far older than he looks.', '在森林裡，你遇見 {Morimar}、金虎 {Darrcuiln}，以及年紀遠比外表大的 {Teodor}。', '森で{Morimar}、金色の虎{Darrcuiln}、そして見た目よりはるかに長く生きている{Teodor}に出会う。']]
      ],
      cast: [['Arciela', ['The youngest of the royal house. She grows from runaway to leader.', '王室最年輕的一員，從離家少女成長為領袖。', '王家の末の姫。抜け出してばかりの少女から、人々を導く者へと成長する。']], ['August', ['The Founder King, gone for centuries. Or so they say.', '開國之王，據說幾百年前已經離世。', '何世紀も前に世を去った建国の王。そう言われている。']], ['Teodor', ['Charming, ancient, and full of stories about {Ulbuka}.', '風度翩翩，活了很久，熟知 {Ulbuka} 的一切。', '魅力的で、とても長く生き、{Ulbuka}の話に詳しい。']], ['Morimar', ['A beast tamer who knows the forest better than the city.', '馴獸師，對森林比對城市更熟悉。', '都よりも森に詳しい獣使い。']], ['Darrcuiln', ['The golden tiger, a noble beast of the forest.', '金色的猛虎，森林中的高貴之獸。', '金色の虎。森の気高い獣。']], ['Ygnas', ['The leader of the city, after the curse took hold.', '城市領袖，詛咒發作後的模樣。', '都の長。呪いが進んだあとの姿。']], ['Balamor', ['A demon who enjoys a good drama. Trust him at your own risk.', '愛看好戲的惡魔。信不信他，後果自負。', '面白い芝居が大好きな悪魔。信じるかどうかは自己責任で。']]],
      end: ['adoulin-jungle', ['{Hades}, lord of the dead, was hiding behind one of the city\'s own ministers. Deep in {Ra\'Kaznar} the Founder King {August} returns to fight him one last time and helps seal the gate to his realm. {Ygnas} is healed, and {Arciela} becomes the ruler of {Adoulin}.', '冥王 {Hades} 一直藏身於城中一位大臣體內。在 {Ra\'Kaznar} 深處，開國之王 {August} 歸來，與他作最後一戰，並協助封印通往冥界的大門。{Ygnas} 痊癒，{Arciela} 成為 {Adoulin} 的統治者。', '冥王{Hades}は、都の大臣の一人の陰に隠れていた。{Ra\'Kaznar}の奥深くで、建国の王{August}が戻り、最後の戦いに挑んで冥界の門を封じるのを助ける。{Ygnas}は癒え、{Arciela}が{Adoulin}を治める者となる。']]},

    {id: 'rhapsodies', year: '2015', trial: 'part', scene: 'rov-art', at: '50% 42%', figs: [],
      name: ['A pupil from the future', '來自未來的弟子', '未来から来た弟子'], ja: 'ヴァナ・ディールの星唄', en: "Rhapsodies of Vana'diel",
      line: ['A girl falls out of time and calls you Master. She has seen how everything ends.', '一個少女穿越時間而來，稱你為師父。她看過一切的結局。', '時を越えて落ちてきた少女が、あなたを師匠と呼ぶ。彼女はすべての終わりを見てきた。'],
      beats: [
        ['rov-art', ['{Iroha} comes from a future where everything is being swallowed by nothing. You were her teacher there, and she has come back to change it.', '{Iroha} 來自一切正被虛無吞噬的未來。你在那裡是她的師父，她回來就是為了改變未來。', '{Iroha}は、すべてが無にのみ込まれていく未来から来た。そこではあなたが彼女の師匠だった。彼女はそれを変えるために戻ってきた。']],
        ['qufim', ['To fill the world with light you travel through every earlier story again, with the friends you made in each.', '為了讓世界充滿光明，你與各個故事裡結識的朋友，再次走過從前的旅程。', '世界を光で満たすため、それぞれの物語で出会った仲間と、これまでの旅をもう一度たどる。']],
        ['reisenjima', ['On the sacred island of {Reisenjima}, and far beyond it, a masked man keeps standing in your way. He knows you very well.', '在聖地 {Reisenjima} 以及更遠的地方，一個蒙面人不斷擋在你面前。他非常了解你。', '聖なる島{Reisenjima}で、そしてそのはるか先で、仮面の男が何度も立ちはだかる。彼はあなたをよく知っている。']]
      ],
      cast: [['Iroha', ['Brave, polite, and always ready to shout "Master!"', '勇敢有禮，隨時準備大喊「師父！」', '勇敢で礼儀正しく、いつでも「師匠！」と叫ぶ準備ができている。']], ['Siren', ['An avatar of the wind. She does not choose whose side she is on.', '風之召喚獸。站在哪一邊，由不得她選擇。', '風の召喚獣。どちらの側につくかは、自分では選べない。']], ['Phoenix', ['The fire bird. Her blessing lives in {Iroha}.', '火之神鳥，把祝福留給了 {Iroha}。', '火の鳥。その加護は{Iroha}の中に生きている。']], ['Cloud of Darkness', ['The nothing at the end of everything.', '萬物盡頭的虛無。', 'すべての果てにある無。']]],
      end: ['rov-art', ['The masked man is the dark half of your own future self. Once he is beaten, the {Cloud of Darkness} itself comes. {Lion}, {Prishe}, {Aphmau}, {Lilisette} and {Arciela} all return to stand beside you, and together you drive it away. The future is safe. {Iroha} says goodbye to her Master and goes home.', '蒙面人是未來的你的黑暗半身。打敗他之後，{Cloud of Darkness} 親自降臨。{Lion}、{Prishe}、{Aphmau}、{Lilisette} 和 {Arciela} 全部歸來，與你並肩作戰，合力把它擊退。未來得救了，{Iroha} 向師父道別，回到自己的時代。', '仮面の男は、未来のあなた自身の闇の半身だった。彼を倒すと、{Cloud of Darkness}そのものが現れる。{Lion}、{Prishe}、{Aphmau}、{Lilisette}、{Arciela}が皆戻って並び立ち、力を合わせて追い払う。未来は守られた。{Iroha}は師匠に別れを告げ、自分の時代へ帰っていく。']]},

    {id: 'resurgence', year: '2020–2023', trial: 'no', scene: 'tvr-art', at: '50% 35%', figs: [],
      name: ['The egg that eats the world', '吞噬世界之卵', '世界を食らう卵'], ja: '蝕世のエンブリオ', en: 'The Voracious Resurgence',
      line: ['The newest and last main story so far. It starts in {Bastok}, with one missing Galkan child.', '目前最新、也是最後一個主線故事。起點是 {Bastok}，一個失蹤的 Galka 孩子。', '今のところ最新で最後のメインストーリー。{Bastok}で、ガルカの子供が一人いなくなるところから始まる。'],
      beats: [
        ['tvr-art', ['{Gumbah}, a young Galka of {Bastok}, asks for help to find {Raebrimm}, a child who has disappeared.', '{Bastok} 的年輕 Galka {Gumbah} 請你幫忙尋找失蹤的孩子 {Raebrimm}。', '{Bastok}の若いガルカ{Gumbah}が、姿を消した子供{Raebrimm}を探してほしいと頼む。']],
        ['tvr-egg', ['The search leads to an egg that feeds on the world itself. If it hatches, nothing is left.', '追查之下，你發現一顆以世界為食的卵。一旦孵化，一切都會消失。', '捜索の先にあったのは、世界そのものを食らう卵。かえれば、何も残らない。']],
        ['tvr-odin', ['A band called the Destiny Destroyers seems to be behind it. {Gloom Phantom}, a goblin, is one of them. In truth they are hunting the egg too.', '幕後似乎是一群自稱 Destiny Destroyers 的人，哥布林 {Gloom Phantom} 是其中一員。其實他們也在追獵那顆卵。', '裏にいるのは、ディスティニーデストロイヤー団という一団らしい。ゴブリンの{Gloom Phantom}もその一人。だが実は、彼らも卵を追っていた。']],
        ['tvr-all', ['People and beastmen, enemies since the first chapter, slowly learn to fight side by side.', '從第一章起就是敵人的人類與獸人，慢慢學會並肩作戰。', '最初の章から敵同士だった人間と獣人が、少しずつ並んで戦うことを学んでいく。']]
      ],
      cast: [['Gumbah', ['Young, kind, and the one who carries the Galka\'s memories.', '年輕善良，承載著 Galka 一族的記憶。', '若く優しい、ガルカの記憶を受け継ぐ者。']], ['Raebrimm', ['The missing child everything turns on.', '失蹤的孩子，一切的關鍵。', '行方不明の子供。すべての鍵を握る。']], ['Gloom Phantom', ['A masked goblin with a better heart than his name.', '蒙面哥布林，心地比名字善良。', '仮面のゴブリン。名前よりずっと心は優しい。']]],
      end: ['tvr-chaos', ['A mage of {Windurst} who died centuries ago is behind the egg. From it he wakes {Chaos}, an ancient dragon that lived on crystals and souls. You defeat it in {Castle Zvahl}, where the first story ended. {Odin} helps break the egg for good, and people and beastmen can begin to walk the same road.', '卵的幕後黑手，是數百年前已死去的 {Windurst} 魔道士。他從卵中喚醒以水晶和靈魂為食的古龍 {Chaos}。你在第一個故事落幕之地 {Castle Zvahl} 把牠打敗，{Odin} 協助徹底打碎了卵。人類與獸人終於可以開始走上同一條路。', '卵の裏にいたのは、何世紀も前に死んだ{Windurst}の魔道士だった。彼は卵から、クリスタルと魂を食らう古の竜{Chaos}を目覚めさせる。あなたは最初の物語が終わった{Castle Zvahl}で竜を倒す。{Odin}の助けで卵は完全に砕かれ、人間と獣人は同じ道を歩み始める。']]}
  ]
};
