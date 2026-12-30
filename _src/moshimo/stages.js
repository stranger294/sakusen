/* 12の世界×8ステージ。
   acts：[名前, やらなかったときの失敗, いらないのにやったときの失敗, うまくいったとき]
   st：[題, 見る特ちょう, 正しい対応（条件:行動）, 選べる行動, 設定, わかったこと]
   設定：n=ルールの数 op=and/or/any first=上から順 els=それ以外 pre=はじめから入っているルール C=選べる条件 lead=説明 */
const road=(d,a,std)=>{
  if(a.back)return[0,.12,'引き返して、届かなかった'];
  if(d.rain&&a.fast)return[0,.24,'ぬれた道ですべって転んだ'];
  if(d.rain&&!a.cover&&!std)return[0,.26,'荷物が雨でぬれた'];
  if((a.stop||[]).some(c=>c!=='red=1'))return[0,.36,'ずっと止まったままで、届かなかった'];
  if(d.red&&!a.stop)return[0,.54,'赤信号なのに進んでしまった'];
  if(d.away){if(a.box)return[1,1,'宅配ボックスに入れて、届いた'];if(a.later)return[1,1,'出直して、わたせた'];return[0,.95,a.ring?'鳴らし続けても、だれも出なかった':'だれも出ず、わたせなかった']}
  if(a.box)return[0,1,'家にいるのに、手わたしできなかった'];
  if(a.later)return[0,.9,'家にいるのに、帰ってしまった'];
  if(a.ring)return[0,.95,'何度も鳴らして、おどろかせた'];
  return[1,1,a.stop?'青になってから進んで、届いた':a.cover&&!d.rain?'届いた（カバーは出番なし）':'届いた'];
};
const WORLDS=[
{id:'town',name:'配達タウン',skill:'もし〜なら、の作り方',how:'失敗した日にだけあるものを、「もし」に入れよう。',bpm:112,col:'#3f9fd8',unit:'日目',newN:'はじめての日',
 attrs:{rain:['晴れ','雨','晴れている','雨がふっている'],red:['青信号','赤信号','信号が青','信号が赤'],time:['朝','夕方','朝','夕方'],away:['家にいる','留守','家の人がいる','家の人が留守'],egg:['荷物は本','荷物はたまご','荷物が本','荷物がたまご'],bump:['平らな道','でこぼこ道','道が平ら','道がでこぼこ'],low:['電池が多い','電池が少ない','電池が多い','電池が少ない'],far:['近い家','遠い家','家が近い','家が遠い'],work:['近道は通れる','近道は工事中','近道が通れる','近道が工事中']},
 acts:{cover:['カバーをかける'],fast:['速く走る'],stop:['その場で止まる'],back:['引き返す'],box:['宅配ボックスに入れる'],later:['メモを残して出直す'],ring:['呼び鈴を鳴らし続ける'],slow:['ゆっくり進む'],cush:['クッションを入れる'],charge:['充電してから行く'],half:['荷物を半分おいていく'],short:['近道を行く'],long:['回り道を行く']},
 road:[
 {t:'雨の日の荷物',lead:'3日間、同じように配達します。まずはルールなしで見てみよう。',V:[{rain:0},{rain:1},{rain:0}],X:{rain:1,time:1},conds:['rain=1','rain=0'],use:['cover','fast'],n:1,j:(d,a)=>road(d,a),key:'rain=1',w:'失敗した日だけにあった「雨」を選んだから、晴れの日のじゃまをしなかった。'},
 {t:'原因はどっち？',lead:'雨カバーは、もうついています。今度の失敗は、何が原因？',std:1,V:[{rain:0,red:0},{rain:1,red:1},{rain:1,red:0}],X:{rain:0,red:1},conds:['rain=1','red=1','red=0'],use:['stop','fast','back'],n:1,j:(d,a)=>road(d,a,1),key:'red=1',w:'雨でも成功した日がある。だから、雨は原因ではないとわかる。'},
 {t:'だれも出ない',lead:'家の人に荷物をわたします。うまくいかない日は、何がちがう？',V:[{time:0,away:0},{time:1,away:0},{time:0,away:1}],X:{time:1,away:1},conds:['time=0','time=1','away=1'],use:['box','ring','later'],n:1,j:(d,a)=>road(d,a),key:'away=1',w:'同じ原因でも、対策は1つとはかぎらない。',alt:'「宅配ボックスに入れる」でも「メモを残して出直す」でも成功する。'},
 {t:'われたたまご',lead:'でこぼこ道でも、本は無事でした。たまごは、いつわれる？',std:1,V:[{egg:0,bump:1},{egg:1,bump:0},{egg:1,bump:1}],X:{egg:1,bump:1,rain:1},conds:['egg=1','bump=1','egg=0'],use:['slow','fast','cush'],n:1,j:(d,a)=>a.fast&&(d.bump||d.egg)?[0,.36,'急いで、荷物を落とした']:d.egg&&d.bump&&!a.slow&&!a.cush?[0,.4,'ガタガタゆれて、たまごがわれた']:[1,1,a.cush?'クッションに守られて、届いた':a.slow?'ゆっくり進んで、届いた':'届いた'],key:'bump=1',w:'原因が2つ重なっているときは、片方に手を打つだけでも防げる。',alt:'「もし」は「荷物がたまご」でも「道がでこぼこ」でも成功する。'},
 {t:'2つの失敗',lead:'失敗する日が2つあります。ルールも2つまで作れます。',V:[{rain:0,red:0},{rain:1,red:0},{rain:0,red:1}],X:{rain:1,red:1},conds:['rain=1','red=1','rain=0'],use:['cover','stop','fast'],n:2,j:(d,a)=>road(d,a),key:'rain=1',w:'大きな問題も、1つずつ分けると対策が作れる。'},
 {t:'止まったロボ',lead:'とちゅうで動けなくなる日があります。でも、充電には時間がかかります。',std:1,V:[{low:0,far:1},{low:1,far:0},{low:1,far:1}],X:{low:1,far:1,rain:1},conds:['far=1','low=1','far=0'],use:['charge','fast','half'],n:1,j:(d,a)=>a.half?[0,1,'荷物が半分しか届かなかった']:a.charge&&!d.low?[0,.7,'電池はあるのに充電して、約束におくれた']:a.fast&&d.low?[0,.4,'急いだら、電池が早く切れた']:d.low&&d.far&&!a.charge?[0,.62,'とちゅうで電池が切れた']:[1,1,a.charge?'充電してから出発して、届いた':'届いた'],key:'low=1',w:'対策は、必要なときだけ動くようにするのがコツ。'},
 {t:'それ以外なら？',lead:'いつもの回り道だと、約束におくれます。工事の日だけは、お客さんが長く待ってくれます。',std:1,els:['short','long'],elsName:'いつもの回り道',V:[{rain:0,work:0},{rain:0,work:1},{rain:1,work:0}],X:{rain:1,work:1},conds:['work=1','rain=1','work=0'],use:['short','long'],n:1,j:(d,a,e)=>{const w=a.short?'short':a.long?'long':e||'long';return w==='short'?d.work?[0,.5,'近道は工事中で、行き止まりだった',w]:[1,1,'近道で、約束に間に合った',w]:d.work?[1,1,'回り道で届いた。待っていてくれた',w]:[0,.82,'回り道で、約束におくれた',w]},key:'work=1',w:'「もし〜なら」と「それ以外なら」を組にすると、どんな日でも行動が決まる。',alt:'「もし近道が通れるなら近道、それ以外なら回り道」と、逆から作っても成功する。'},
 {t:'まとめの配達',lead:'ルールは3つまで。直しても、また別の失敗が見つかるかもしれません。',V:[{rain:0,red:0,away:0},{rain:1,red:0,away:1},{rain:1,red:1,away:0}],X:{rain:0,red:1,away:1},conds:['rain=1','red=1','away=1'],use:['cover','stop','box','later'],n:3,j:(d,a)=>road(d,a),key:'rain=1',w:'直したら、かくれていた次の失敗が見えた。前より先に進めているなら、それは前進。'}]},

{id:'jelly',name:'ぷるぷるゼリー工場',skill:'ちがいを見つける',how:'特ちょうがふえても、失敗したときだけにあるものは1つ。',bpm:120,col:'#ff7d8b',fine:'ぷるんと出荷！',
 attrs:{color:['赤い','青い','色が赤','色が青'],size:['小さい','大きい','小さい','大きい'],sleep:['起きている','ねている','起きている','ねている'],cherry:['さくらんぼなし','さくらんぼつき','さくらんぼがない','さくらんぼがある']},
 acts:{wake:['くすぐって起こす','いびきをかいたまま出荷された','起きているのに、笑いすぎてくずれた','目をさまして、元気に出荷！'],box:['大きい箱に入れる','小さい箱から、ぷにっとはみ出した','箱が大きすぎて、中でころがった','大きい箱に、すっぽり！'],sugar:['砂糖をふる','すっぱすぎて、返品された','あますぎて、べたべたになった','ちょうどいいあまさ！'],cher:['さくらんぼをのせる','頭がさびしくて、しょんぼりした','さくらんぼが2つになって、落ちた','さくらんぼがのって、とくいげ！']},
 st:[['ねぼうゼリー','sleep,color','sleep=1:wake','wake,sugar',{},'「起こす」が必要なのは、ねているときだけ。'],
 ['はみ出すゼリー','size,color','size=1:box','box,wake',{},'箱を変えるのは、大きいときだけでよかった。'],
 ['すっぱい顔','color,size,sleep','color=0:sugar','sugar,box,wake',{},'3つの特ちょうがあっても、失敗と関係するのは色だけだった。'],
 ['さびしい頭','cherry,color,size','cherry=0:cher','cher,sugar,box',{},'「ある」だけでなく、「ない」ことが原因になる場合もある。'],
 ['そっくりな3人','size,sleep,cherry','sleep=1:wake','wake,box,cher',{},'見た目がにていても、くらべると原因がわかる。'],
 ['4つのちがい','color,size,sleep,cherry','size=1:box','box,sugar,wake,cher',{},'特ちょうが多いときは、成功したものに「あったか」を1つずつ確かめる。'],
 ['あやしいのはどれ','color,size,sleep,cherry','color=0:sugar','sugar,cher,wake,box',{},'目立つものが原因とはかぎらない。'],
 ['工場長テスト','color,size,sleep,cherry','cherry=0:cher','cher,box,sugar,wake',{},'4つの中から、自分で原因を1つにしぼれた。']]},

{id:'ghost',name:'おばけホテル',skill:'分けて考える',how:'失敗1つに、ルール1つ。当てはまるルールは、全部動くよ。',bpm:104,col:'#7a6bd8',fine:'ふわりと、ごゆっくり。',
 attrs:{cold:['へいきな顔','ふるえている','へいきな顔','ふるえている'],hungry:['おなかいっぱい','おなかグー','おなかがいっぱい','おなかが鳴っている'],bag:['手ぶら','大きな荷物','手ぶら','荷物が大きい'],shy:['にこにこ','もじもじ','にこにこしている','もじもじしている']},
 acts:{blanket:['毛布をわたす','寒くて、カチカチにこおった','あつくて、とけてしまった','毛布にくるまって、ほかほか'],snack:['おやつを出す','おなかがへって、まくらをかじった','食べすぎて、ゆかにしずんだ','おやつで、ふっかつ！'],carry:['荷物を運ぶ','荷物に引っぱられて、動けなくなった','何も持っていないのに、手を引っぱられた','荷物といっしょに、すいすい'],quiet:['静かな部屋へ案内する','はずかしくて、カーテンにかくれた','話し相手がいなくて、さびしがった','静かな部屋で、ほっとした']},
 st:[['ふるえるお客','cold,hungry','cold=1:blanket;hungry=1:snack','blanket,snack',{n:2},'2つの困りごとに、ルールを1つずつ作ればよかった。'],
 ['荷物とおなか','bag,hungry','bag=1:carry;hungry=1:snack','carry,snack,blanket',{n:2},'困りごとが2つ同時でも、別々のルールがそれぞれ動く。'],
 ['もじもじさん','shy,cold,bag','shy=1:quiet;cold=1:blanket','quiet,blanket,carry',{n:2},'関係のない特ちょうは、ルールに入れなくてよい。'],
 ['全部使う？','shy,hungry,bag','bag=1:carry','carry,snack,quiet',{n:2},'ルールは多ければよいわけではない。1つで足りることもある。'],
 ['3つのお願い','cold,hungry,bag','cold=1:blanket;hungry=1:snack;bag=1:carry','blanket,snack,carry',{n:3},'3つでも、分ければ1つずつの小さな問題になる。'],
 ['夜中のお客','hungry,shy,bag','hungry=1:snack;shy=1:quiet;bag=1:carry','snack,quiet,carry,blanket',{n:3},'全部を一度に直そうとせず、1つずつ直していけばよい。'],
 ['まぎらわしい荷物','cold,shy,hungry,bag','cold=1:blanket;shy=1:quiet;hungry=1:snack','blanket,quiet,snack,carry',{n:3},'失敗と関係のない「荷物」を見ぬいた。'],
 ['満室の夜','cold,hungry,bag,shy','cold=1:blanket;hungry=1:snack;bag=1:carry;shy=1:quiet','blanket,snack,carry,quiet',{n:4},'4つのルールが力を合わせて、どんなお客にも対応できた。']]},

{id:'mole',name:'もぐら音楽隊',skill:'それ以外なら、で全部決める',how:'「もし」に当てはまらないときは、全部「それ以外なら」が動くよ。',bpm:128,col:'#e08a2e',fine:'♪',
 attrs:{flag:['赤い旗','白い旗','青い旗','旗が赤','旗が白','旗が青'],moon:['昼の公演','夜の公演','昼','夜'],hat:['帽子なし','帽子あり','帽子がない','帽子がある'],baby:['赤ちゃんなし','赤ちゃんがいる','赤ちゃんがいない','赤ちゃんがいる']},
 acts:{don:['ドンとたたく','たいこの出番をのがした','','ドン！ ばっちり'],shan:['シャンと鳴らす','すずの出番をのがした','','シャン！ きまった'],rest:['シーッと合図する','合図がなくて、客席がざわざわした','','シーッ… 客席が、しずまった'],soft:['小さく鳴らす','大きすぎて、近所の犬がほえた','','やさしい音で、うっとり'],loud:['大きく鳴らす','小さすぎて、だれも気づかなかった','','遠くまで、ひびいた！']},
 st:[['赤か、白か','flag:01,hat','flag=0:don;flag=1:shan','don,shan',{n:1,els:1},'2つに分かれるときは、「もし」と「それ以外」の1組で決まる。'],
 ['昼と夜','moon,hat','moon=1:soft;moon=0:loud','soft,loud',{n:1,els:1},'「もし夜なら」でも「もし昼なら」でも、同じことが表せる。'],
 ['赤ちゃん来場','baby,flag:01','baby=1:rest;baby=0:don','rest,don,shan',{n:1,els:1},'目立つ旗ではなく、赤ちゃんを見て決めるのが正解だった。'],
 ['3色の旗','flag,hat','flag=0:don;flag=1:shan;flag=2:rest','don,shan,rest',{n:2,els:1},'3つに分かれても、ルール2つと「それ以外」で足りる。'],
 ['帽子の合図','hat,moon,flag:01','hat=1:shan;hat=0:don','shan,don,rest',{n:1,els:1},'合図が3つあっても、本当に見るのは1つだけ。'],
 ['青だけ特別','flag,moon','flag=2:rest;flag=0:don;flag=1:don','rest,don,shan',{n:1,els:1},'特別なものだけ「もし」に入れると、残りは「それ以外」にまとめられる。'],
 ['ねむる赤ちゃん','baby,moon,flag','baby=1:soft;baby=0:loud','soft,loud,rest',{n:1,els:1},'関係のない合図が多くても、2つに分けて考えられた。'],
 ['アンコール','flag,hat,moon','flag=0:shan;flag=1:rest;flag=2:don','shan,rest,don',{n:2,els:1},'前と合図がちがっても、くらべれば新しいルールを作れる。']]},

{id:'ramen',name:'宇宙ラーメン屋',skill:'「かつ」でしぼる',how:'「かつ」は、2つが両方そろったときだけ動くよ。',bpm:132,col:'#2fae7d',fine:'ズズッ、完食！',
 attrs:{hot:['ふつうの舌','ねこ舌','ふつうの舌','ねこ舌'],rush:['のんびり','急いでいる','のんびりしている','急いでいる'],eyes:['目が1つ','目が3つ','目が1つ','目が3つ'],kid:['大人','子ども','大人','子ども']},
 acts:{ice:['氷を1つ入れる','あちち！と、いすごと飛びはねた','スープがぬるくなって、しょんぼりした','ちょうどいい熱さで、すぐ完食'],bowl:['小さい皿をつける','どんぶりに、顔が入ってしまった','皿があまって、頭にのせた','小さい皿で、上手に食べた'],glass:['くもらないメガネを貸す','湯気で、目の前がまっ白になった','いらないメガネで、前が見えなくなった','湯気の中でも、よく見えた'],quick:['先に出す','ロケットの時間に間に合わなかった','まだ席についていなかった','食べ終えて、ロケットに間に合った']},
 st:[['あついし、急ぐし','hot,rush','hot=1&rush=1:ice','ice,quick',{op:'and'},'ねこ舌でも、のんびりなら自分で冷ませた。困るのは2つがそろったとき。'],
 ['小さなお客','kid,hot','kid=1&hot=1:bowl','bowl,ice',{op:'and'},'片方だけだと、うまくいっていたお客のじゃまをしてしまう。'],
 ['3つ目の湯気','eyes,hot,rush','eyes=1&hot=1:glass','glass,ice,quick',{op:'and'},'3つの中から、重なると困る2つを見つけた。'],
 ['ロケット前','rush,kid,eyes','rush=1&kid=0:quick','quick,bowl,glass',{op:'and',lead:'子どものお客には、宇宙船がむかえに来ます。間に合わないのは、どんなお客？'},'「〜ではない」ことも、条件の1つになる。'],
 ['2つの作戦','hot,rush,kid','hot=1&rush=1:ice;kid=1:bowl','ice,bowl,quick',{n:2,op:'and'},'「かつ」が必要なルールと、1つの条件で足りるルールを使い分けた。'],
 ['メガネはだれに？','eyes,rush,hot,kid','eyes=1&rush=1:glass','glass,quick,bowl,ice',{op:'and'},'特ちょうが4つでも、重なりを見れば原因にたどり着ける。'],
 ['満員のカウンター','hot,rush,kid,eyes','hot=1&rush=1:ice;kid=1&eyes=1:glass','ice,glass,bowl',{n:2,op:'and'},'別々の重なりには、別々のルールを作る。'],
 ['店長テスト','rush,kid,hot','rush=1&kid=1:quick;hot=1&rush=0:ice','quick,ice,bowl',{n:2,op:'and',lead:'今日は、急いでいる人のスープが先に冷ましてあります。'},'同じ特ちょうが、2つのルールでちがう役目をした。']]},

{id:'penguin',name:'ペンギン空港',skill:'「または」でまとめる',how:'「または」は、どちらか1つでも当てはまれば動くよ。',bpm:116,col:'#2f8fc4',fine:'すいーっと、出発！',
 attrs:{wet:['かわいている','ぬれている','かわいている','ぬれている'],fish:['服が入っている','魚が入っている','中身が服','中身が魚'],heavy:['軽い','重い','軽い','重い'],tag:['名札あり','名札なし','名札がある','名札がない']},
 acts:{wipe:['タオルでふく','床がつるつるになり、全員すべった','かわいているのにふいて、列が止まった','ふいたら、ぴかぴか！'],cart:['台車にのせる','持ち上げようとして、いっしょに転がった','台車がいきおいよく走り、かばんが飛んだ','台車で、らくらく'],cool:['保冷箱に入れる','空港じゅうが、魚のにおいになった','中身が、カチカチにこおった','ひんやり、新鮮なまま'],call:['放送で呼ぶ','かばんが、だれにも会えずに3周した','持ち主は、目の前にいた','放送で、持ち主が見つかった']},
 st:[['ぬれる理由','wet,fish','wet=1|fish=1:wipe','wipe,cool',{op:'or'},'ちがう原因でも、同じ対策で防げるなら「または」でまとめられる。'],
 ['持てないかばん','heavy,fish,wet','heavy=1|fish=1:cart','cart,wipe,cool',{op:'or',lead:'魚は、氷といっしょに入っているようです。'},'魚のかばんも、氷のせいで重かった。原因を2つとも見つけた。'],
 ['迷子のかばん','tag,wet,heavy','tag=1|wet=1:call','call,wipe,cart',{op:'or',lead:'ぬれると、名札の字は消えてしまいます。'},'名札がないときも、字が消えたときも、困ることは同じだった。'],
 ['すべる床','wet,heavy,tag,fish','wet=1|fish=1:wipe','wipe,cart,call,cool',{op:'or'},'4つの特ちょうから、関係のある2つだけを選べた。'],
 ['2つの係','wet,fish,heavy','wet=1|fish=1:wipe;heavy=1:cart','wipe,cart,cool',{n:2,op:'or'},'まとめられるものと、分けるものを区別できた。'],
 ['案内放送','tag,heavy,wet','tag=1|heavy=1:call','call,cart,wipe',{op:'or',lead:'重いかばんは、持ち主にも手伝ってもらう決まりです。'},'決まりが変われば、正しい対策も変わる。'],
 ['大いそがしの朝','wet,fish,tag,heavy','wet=1|fish=1:cool;tag=1|heavy=1:call','cool,call,wipe',{n:2,op:'or',mm:[['wet=1&fish=0&tag=0&heavy=0','ぬれたかばんで、係の人がびしょぬれ']],lead:'今日は、ぬれたかばんも保冷箱でかわかします。'},'「または」を2つ使って、4つの困りごとを2つのルールにまとめた。'],
 ['空港長テスト','heavy,fish,wet,tag','heavy=1|fish=1:cart;wet=1:wipe;tag=1:call','cart,wipe,call',{n:3,op:'or'},'まとめるルールと、1つずつのルールを組み合わせた。']]},

{id:'ninja',name:'どたばた忍者道場',skill:'順番を決める',how:'上から見て、最初に当てはまった1つだけが動くよ。▲で順番を変えられる。',bpm:140,col:'#c9473d',fine:'シュタッと、前進！',
 attrs:{arrow:['矢はない','矢が飛んでくる','矢がない','矢が飛んでくる'],hole:['穴はない','落とし穴','穴がない','落とし穴がある'],boss:['師匠はいない','師匠がいる','師匠がいない','師匠がいる'],gold:['宝はない','宝がある','宝がない','宝がある']},
 acts:{duck:['ふせる','吸盤の矢が、おでこにくっついた','何もないのにふせて、おいていかれた','矢が頭の上を通りすぎた'],jump:['とぶ','落とし穴に、すぽっと入った','何もないのにとんで、天井に頭をぶつけた','ひらりと、とびこえた'],bow:['おじぎする','あいさつを忘れて、修行が最初からになった','だれもいない壁に、おじぎした','師匠が、にっこりした'],grab:['宝をひろう','宝の前を、かっこよく通りすぎた','空気をつかんで、ひっくり返った','宝を手に入れた！']},
 st:[['矢と落とし穴','arrow,hole','arrow=1:duck;arrow=0&hole=1:jump','duck,jump',{n:2,first:1,lead:'一度にできる動きは1つ。矢と穴が両方あるときは、ふせれば穴の手前で止まれます。'},'両方が起きたとき、どちらを先にするかを順番で決めた。'],
 ['矢と師匠','arrow,boss','arrow=1:duck;arrow=0&boss=1:bow','duck,bow',{n:2,first:1},'あいさつも大切。でも、先に身を守る。'],
 ['師匠と宝','boss,gold','boss=1:bow;boss=0&gold=1:grab','bow,grab,duck',{n:2,first:1},'やりたいことより、先にやることを上に置いた。'],
 ['宝の前の穴','hole,gold,boss','hole=1:jump;hole=0&gold=1:grab','jump,grab,bow',{n:2,first:1},'あわてて宝を取りに行くと、穴に落ちる。'],
 ['3つの修行','arrow,hole,gold','arrow=1:duck;arrow=0&hole=1:jump;arrow=0&hole=0&gold=1:grab','duck,jump,grab',{n:3,first:1},'3つでも、大事な順にならべれば迷わない。'],
 ['礼よりジャンプ','boss,hole,arrow','hole=1:jump;hole=0&boss=1:bow','jump,bow,duck',{n:2,first:1,lead:'今日の矢は、当たらない練習用です。'},'見なくてよいものを外してから、順番を考えた。'],
 ['礼が先','arrow,boss,gold','boss=1:bow;boss=0&arrow=1:duck;boss=0&arrow=0&gold=1:grab','bow,duck,grab',{n:3,first:1,lead:'今日は、おじぎをすると矢もよけられます。'},'状況が変わると、大事な順番も変わる。'],
 ['免許皆伝','arrow,hole,boss,gold','arrow=1:duck;arrow=0&hole=1:jump;arrow=0&hole=0&boss=1:bow;arrow=0&hole=0&boss=0&gold=1:grab','duck,jump,bow,grab',{n:4,first:1},'4つの順番を、自分で決められた。']]},

{id:'repair',name:'ロボ修理室',skill:'まちがいを直す',how:'はじめからルールが入っているよ。どこを変えれば直る？',bpm:108,col:'#6b7a8f',fine:'ピコン！ 絶好調',
 attrs:{low:['電池が多い','電池が少ない','電池が多い','電池が少ない'],squeak:['なめらか','ギギギと鳴る','なめらか','ギギギと鳴る'],dust:['きれい','ほこりだらけ','きれい','ほこりだらけ'],dark:['画面が明るい','画面がまっくら','画面が明るい','画面がまっくら']},
 acts:{charge:['充電する','とちゅうで、ぱたんとねてしまった','充電しすぎて、目がギラギラした','じゅうでん完了！'],oil:['油をさす','ギギギと鳴って、みんな耳をふさいだ','油でつるつる、すべり続けた','すいすい動いた'],clean:['ほこりをはらう','くしゃみが止まらなくなった','くすぐったくて、にげ出した','ぴかぴかになった'],boot:['電源を入れ直す','まっくらのまま、壁に進んだ','動いていたのに、止めてしまった','画面がついて、にっこり']},
 st:[['条件ちがい','low,squeak','low=1:charge','charge,oil',{pre:'squeak=1:charge'},'行動は合っていた。直すのは「もし」のほうだけでよかった。'],
 ['行動ちがい','dust,dark','dark=1:boot','boot,clean,charge',{pre:'dark=1:clean'},'「もし」は合っていた。直すのは「なら」のほうだけでよかった。'],
 ['どっちが変？','low,dust','low=1:charge;dust=1:clean','charge,clean,oil',{n:2,pre:'low=1:charge;dust=1:oil'},'うまく動いているルールは残し、だめなほうだけを直した。'],
 ['広すぎるルール','low,dark,squeak','low=1&dark=1:charge','charge,boot,oil',{op:'and',pre:'dark=1:charge'},'余計なときにも動くルールは、「かつ」でしぼると直る。'],
 ['せますぎるルール','squeak,dust,low','squeak=1|dust=1:oil','oil,clean,charge',{op:'or',pre:'squeak=1:oil',mm:[['dust=1&squeak=0','ほこりで、歯車がガリガリ鳴った']],lead:'今日の油には、ほこりを落とす力もあります。'},'動いてほしいときに動かないルールは、「または」で広げると直る。'],
 ['順番ちがい','low,dark','low=1:charge;low=0&dark=1:boot','charge,boot',{n:2,first:1,pre:'dark=1:boot;low=1:charge',lead:'上から見て、最初に当てはまった1つだけが動きます。電池が少ないと、電源は入れ直せません。'},'中身は正しくても、順番がちがうと失敗する。'],
 ['さかさまルール','dark,dust,squeak','dark=1:boot;dark=0:charge','boot,charge,clean',{n:1,els:1,pre:'dark=1:charge/boot',lead:'今日は点検の日。だれにも、どちらか1つの手当てをします。'},'「もし」と「それ以外」が入れかわっていた。'],
 ['3つのまちがい','low,squeak,dust','low=1:charge;squeak=1:oil;dust=1:clean','charge,oil,clean',{n:3,pre:'low=0:charge;squeak=1:clean;dust=1:oil'},'まちがいが3つあっても、1つ直すたびに、ためせばよい。']]},

{id:'monkey',name:'サルの温泉',skill:'数で線を引く',how:'「〜以上」「〜以下」は、ちょうどその数もふくむよ。',bpm:100,col:'#d9705a',fine:'いい湯だな〜',
 attrs:{temp:{u:'度',d:[36,38,40,42,43,45],p:'お湯が'},men:{u:'ひき',d:[2,5,8,10,12],p:'サルが'},snow:['雪はない','雪がふっている','雪がふっていない','雪がふっている']},
 acts:{water:['水を足す','あつすぎて、おしりがまっ赤になった','ぬるくなって、くしゃみが出た','ちょうどいい湯かげん'],wood:['まきを足す','ぬるくて、歯がカチカチ鳴った','ぐつぐつして、全員飛び出した','ほかほかに、あたたまった'],open:['となりのふろも開ける','ぎゅうぎゅうで、お湯がなくなった','広すぎて、さびしくなった','ゆったり、足がのばせた'],kasa:['かさを配る','頭に雪がつもって、雪だるまになった','かさが重なって、前が見えなくなった','かさのおかげで、ぬくぬく']},
 st:[['あつい湯の線','temp','temp>=43:water','water,wood',{C:'temp>=40,temp>=43,temp>=45'},'だいじょうぶだった一番高い温度と、だめだった一番低い温度の間に線がある。'],
 ['ぬるい湯の線','temp,snow','temp<=38:wood','wood,water',{C:'temp<=36,temp<=38,temp<=40,snow=1'},'雪ではなく、お湯の温度を見ればよかった。'],
 ['ちょうどいい湯','temp','temp>=43:water;temp<=38:wood','water,wood',{n:2,C:'temp>=42,temp>=43,temp<=38,temp<=40'},'上と下に線を引くと、真ん中の「ちょうどいい」が決まる。'],
 ['ぎゅうぎゅう','men,snow','men>=10:open','open,kasa',{C:'men>=5,men>=8,men>=10,snow=1'},'「たくさん」を数で決めると、だれが見ても同じ判断になる。'],
 ['雪の日のお湯','temp,snow','temp>=43&snow=0:water','water,wood,kasa',{op:'and',C:'temp>=42,temp>=43,temp>=45,snow=0,snow=1',lead:'雪の日は、あついお湯も自然に冷めます。'},'数の条件も、「かつ」でしぼれる。'],
 ['混む日、冷える日','men,temp','men>=8:open;temp<=38:wood','open,wood,water',{n:2,C:'men>=5,men>=8,men>=10,temp<=36,temp<=38,temp<=40'},'2種類の数を、別々のルールで見た。'],
 ['雪とあつい湯','snow,temp','snow=1:kasa;temp>=45:water','kasa,water,wood',{n:2,C:'snow=0,snow=1,temp>=42,temp>=43,temp>=45'},'前は43度だった線が、今日は45度。思いこまずに確かめた。'],
 ['湯守りテスト','temp,men','temp>=43:water;temp<=38:wood;men>=10:open','water,wood,open',{n:3,C:'temp>=42,temp>=43,temp<=38,temp<=40,men>=8,men>=10'},'3本の線で、いつでもちょうどいい温泉になった。']]},

{id:'morning',name:'朝のバタバタ劇場',skill:'前もって防ぐ',how:'失敗したあとではなく、起きる前にできる対策を考えよう。',bpm:124,col:'#f0a51f',fine:'いってきまーす！',
 attrs:{rain:['晴れの予報','雨の予報','予報が晴れ','予報が雨'],pe:['体育なし','体育あり','体育がない','体育がある'],late:['早くねた','ねるのがおそい','早くねた','ねるのがおそくなった'],paper:['提出物なし','提出物あり','提出物がない','提出物がある']},
 acts:{umb:['前の夜に傘を出す','びしょぬれで、くつがキュッと鳴った','晴れの日に、傘と散歩した','傘をさして、すいすい登校'],gym:['体そう服をげんかんに置く','体そう服がなくて、ジャージを借りた','使わない体そう服で、かばんがぱんぱん','体そう服をつかんで、出発！'],clock:['目覚ましを2つにする','パンをくわえたまま、2度ねした','2つも鳴って、近所のにわとりまで起きた','2つ目で、ぱっと起きた'],file:['提出物を先に入れる','提出物が、机の上で留守番していた','白い紙をかばんに入れて、首をかしげた','提出物も、いっしょに登校'],big:['大きいかばんにする','荷物が、腕から5つ落ちた','かばんが大きすぎて、ドアにはさまった','全部入って、両手があいた']},
 st:[['雨の予報','rain,pe','rain=1:umb','umb,gym',{},'ぬれてから困るより、前の夜に準備するほうが楽だった。'],
 ['机の上の留守番','paper,late,rain','paper=1:file','file,clock,umb',{},'忘れる原因は「注意が足りない」ではなく、入れるタイミングがないこと。'],
 ['2つの準備','rain,pe,paper','rain=1:umb;pe=1:gym','umb,gym,file',{n:2},'「気をつける」よりも、置く場所を決めるほうが確実。'],
 ['ねぼうできない日','late,paper,rain','late=1&paper=1:clock','clock,file,umb',{op:'and',lead:'提出物の日だけは、早めに学校へ行きます。'},'本当に困る日だけ、対策を強くすればよい。'],
 ['荷物が多い日','rain,pe,late','rain=1|pe=1:big','big,umb,clock',{op:'or',lead:'傘も体そう服も、手に持つと荷物がふえます。'},'困ることが同じなら、対策も1つにまとめられる。'],
 ['先にやること','late,paper,pe','late=1:clock;late=0&paper=1:file','clock,file,gym',{n:2,first:1,lead:'ねる前にできることは、1つだけ。上から見て、最初に当てはまったものが動きます。'},'全部できないときは、大事な順に決めておくと迷わない。'],
 ['こわれた準備表','rain,pe,paper','rain=1:umb;pe=1:gym;paper=1:file','umb,gym,file',{n:3,pre:'rain=0:umb;pe=1:file;paper=1:gym'},'うまくいかない準備表は、作り直さずに直せばよい。'],
 ['完ぺきな朝','late,pe,paper,rain','late=1:clock;pe=1:gym;paper=1:file','clock,gym,file,umb',{n:3},'3つの対策で、バタバタが「いってきます」に変わった。']]},

{id:'after',name:'放課後クエスト',skill:'本当の原因をさがす',how:'「気持ち」よりも、起きた場面のちがいに注目しよう。',bpm:118,col:'#4c9a4f',fine:'宿題、かんりょう！',
 attrs:{phone:['スマホは別の部屋','スマホが机の上','スマホが別の部屋','スマホが机の上'],tired:['元気','つかれている','元気','つかれている'],many:['宿題が少ない','宿題が多い','宿題が少ない','宿題が多い'],inv:['さそいなし','友だちのさそい','さそいがない','友だちにさそわれた']},
 acts:{away:['スマホを別の部屋に置く','動画1本のつもりが、夜になった','もうないのに、部屋じゅうさがした','目の前にないと、気にならなかった'],nap:['10分だけ休む','問題集をまくらに、ねてしまった','元気なのに休んで、夕方になった','休んだら、すっきり進んだ'],split:['2つに分けてやる','量を見て、石のように固まった','少ない宿題を、1文字ずつ分けてしまった','半分ずつなら、すいすい'],end:['終わる時間を決める','気づいたら、外がまっくらだった','時計ばかり見て、進まなかった','時間どおりに、すぱっと終えた']},
 st:[['進まない理由','phone,tired','phone=1:away','away,nap',{},'つかれている日でも進んだ。本当の原因は、スマホの置き場所だった。'],
 ['石になる日','many,phone,tired','many=1:split','split,away,nap',{},'「やる気がない」のではなく、量が大きすぎて始められなかった。'],
 ['つかれた日の宿題','tired,many,inv','tired=1&many=1:nap','nap,split,end',{op:'and'},'つかれていても、少なければできた。2つが重なる日だけ対策する。'],
 ['2つのじゃま','phone,inv,many','phone=1:away;inv=1:end','away,end,split',{n:2},'原因がちがえば、対策もちがう。'],
 ['先に休む？','tired,many,phone','tired=1:nap;tired=0&many=1:split','nap,split,away',{n:2,first:1,lead:'一度にできることは1つ。上から見て、最初に当てはまったものが動きます。'},'自分の状態を先に見ると、次にすることが決まる。'],
 ['時間がとける','inv,phone,tired','inv=1|phone=1:end','end,away,nap',{op:'or'},'理由は2つでも、「時間がとける」のは同じだった。'],
 ['作戦の修理','tired,many,phone','tired=1&many=1:nap;phone=1:away','nap,away,split',{n:2,op:'and',pre:'tired=1:nap;phone=0:away'},'うまくいかない作戦も、一部を直せば使える。'],
 ['自分の作戦表','phone,many,inv,tired','phone=1:away;many=1:split;inv=1:end','away,split,end,nap',{n:3},'3つの原因に、3つの対策。自分だけの作戦表ができた。']]},

{id:'final',name:'もしも大作戦会議',skill:'全部を組み合わせる',how:'今までの考え方を、自分で選んで使おう。',bpm:136,col:'#7747dd',
 st:[['ゼリー工場から救助要請','color,size,sleep','color=0&size=1:sugar;sleep=1:wake','sugar,wake,box',{b:'jelly',n:2,op:'and',lead:'小さいゼリーは、もう味つけがすんでいます。'},'しぼるルールと、しぼらないルールを自分で選んだ。'],
 ['おばけの行列','cold,hungry,bag','cold=1:blanket;cold=0&hungry=1:snack;cold=0&hungry=0&bag=1:carry','blanket,snack,carry',{b:'ghost',n:3,first:1,lead:'行列が長いので、1人に1つだけ。上から見て、最初に当てはまったものが動きます。'},'前の世界と同じ困りごとでも、決まりが変われば作戦も変わる。'],
 ['まぼろしの演奏会','flag,moon,hat','flag=0:shan;flag=1:don;flag=2:rest','shan,don,rest,soft',{b:'mole',n:2,els:1},'「それ以外」に何をまかせるかを、自分で決めた。'],
 ['銀河のラーメン大会','hot,rush,kid,eyes','hot=1&rush=1:ice;kid=1|eyes=1:bowl','ice,bowl,quick',{b:'ramen',n:2,op:'any',lead:'3つ目のお客も、今日は小さい皿がほしいようです。'},'「かつ」と「または」を、場面で使い分けた。'],
 ['空港の大そうじ','wet,heavy,fish,tag','wet=1&heavy=1:cart;fish=1|tag=1:call','cart,call,wipe',{b:'penguin',n:2,op:'any',lead:'今日のかばんは、いつもと決まりがちがいます。前の作戦を思いこまずに、見て考えよう。'},'前の答えを思い出すより、目の前の結果をくらべるほうが確実。'],
 ['温泉の大混雑','temp,men','temp>=43&men>=8:open;temp<=38:wood','open,wood,water',{b:'monkey',n:2,op:'and',C:'temp>=42,temp>=43,men>=8,men>=10,temp<=38,temp<=40'},'数の線と「かつ」を組み合わせた。'],
 ['修理室の大事件','low,dark,squeak,dust','low=1&dark=1:charge;squeak=1|dust=1:oil','charge,oil,clean',{b:'repair',n:2,op:'any',mm:[['dust=1&squeak=0&low=0','ほこりで、歯車がガリガリ鳴った'],['dust=1&squeak=0&dark=0','ほこりで、歯車がガリガリ鳴った']],pre:'low=1|dark=1:charge;squeak=1&dust=1:oil'},'「かつ」と「または」が逆になっていた。1文字のちがいで、結果は大きく変わる。'],
 ['最後の修行','hole,arrow,boss,gold','hole=1:jump;hole=0&arrow=1:duck;hole=0&arrow=0&boss=1:bow;hole=0&arrow=0&boss=0&gold=1:grab','jump,duck,bow,grab',{b:'ninja',n:4,first:1,lead:'今日の矢は、とべばよけられます。どの順番なら、全部うまくいく？'},'気づく、くらべる、もし〜なら、ためす、見直す。5つの型は、もう自分のもの。']]}
];
/* 書きやすい形から、使いやすい形へ */
const WBY={};WORLDS.forEach(w=>WBY[w.id]=w);
const parseRule=t=>{const[w,a]=t.split(':'),op=w.includes('|')?'or':'and',[c,c2]=w.split(/[|&]/);return{c,c2:c2||'',op,a}};
const domain=(W,k)=>{const a=W.attrs[k];return Array.isArray(a)?a.length===6?[0,1,2]:[0,1]:a.d};
WORLDS.forEach((w,wi)=>{w.fine=w.fine||'';w.list=w.road?w.road.map(s=>({...s,W:w})):w.st.map(([t,k,nd,use,o,ins])=>{
  const W=o.b?WBY[o.b]:w,dom={};k.split(',').forEach(x=>{const[y,z]=x.split(':');dom[y]=z?[...z].map(Number):domain(W,y)});
  const[pr,pe]=(o.pre||'').split('/');
  const conds=o.C?o.C.split(','):Object.keys(dom).flatMap(y=>dom[y].map(v=>y+'='+v));
  const needs=nd.split(';').map(x=>{const[q,a]=x.split(':');return{w:q,ok:a.split('/')}});
  return{t,W,dom,conds,needs,use:use.split(','),n:o.n||1,op:o.op||'',first:o.first||0,els:o.els?use.split(','):null,pre:pr?pr.split(';').map(parseRule):null,preEls:pe||'',mm:o.mm||null,lead:o.lead||'',w:ins,key:needs[0].w.split(/[|&]/).pop()}});
  w.list.forEach((s,i)=>{s.id=wi*8+i;s.wi=wi;s.i=i})});
const ALL=WORLDS.flatMap(w=>w.list);
if(typeof module!=='undefined')module.exports={WORLDS,ALL};
