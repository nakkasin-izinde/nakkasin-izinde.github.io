// 3B Oyun'daki konuşmalar. Hepsi oyun için yazıldı, alıntı değildir; bilgiler sitenin kendi metinlerine
// (kavram kartları, minyatür notları, Sûrnâme alıntıları) dayanır.
// selam: karşılama; gorev: verdiği iş (oner: iş açıkken, suruyor: sürerken [adıma göre dizi olabilir], bitti: bitince); sor: [soru, cevap]
export const KONUS = {
  cambaz: {
    ad: 'Cambazbaşı', selam: 'Hoş geldin. Burası Haliç; bugün gösteri suyun üstünde.',
    gorev: 'ip', oner: 'Hoş geldin. İpimiz gevşedi, gösteri durdu. Kıyıdaki dört kazığı çakacak birini arıyorum. Yardım eder misin?',
    suruyor: 'Kazıkların ikisi sol kıyıda, ikisi sağ kıyıda. Düm, tek, tek: üç vuruş yeter.', bitti: 'İp gergin, cambazlar yürüyor. Elin dert görmesin!',
    sor: [['İpler nereye gerili?', 'Gemi direklerinin arasına. Kimi ipte dans eder, kimi iki elinde kılıçla dengede durur. İpin üstünde ilerleyen bir at arabası bile var.'],
      ['Seyirciler nerede?', 'Kayıklarda, gemilerde, kıyıda. Şenlik günü Haliç yüzen bir sahneye döner.']],
  },
  cavus: {
    ad: 'Alay çavuşu', selam: 'Alay geçerken yolun kenarında dur, her şeyi görürsün.',
    gorev: 'yol', oner: 'Arabadan düşen yükler yolu kapattı. Fil yürüyemiyor, ardındaki nahıl da bekliyor. Beş yükü kenara iter misin?',
    suruyor: 'Yükler filin hemen önünde. Yanlarına varman yeter.', bitti: 'Yol açıldı! Önde fil, ardında omuzlarda nahıl.',
    sor: [['Bu fil gerçek mi?', 'Sûrnâme’de yapma bir fil anlatılır. Hortumuna bağlı urganla bir kaleyi çeker gibi yapar, kale de ardından yürür.'],
      ['Alaydan kimler geçer?', 'Esnaf loncaları kendi işini sergileyerek padişahın önünden geçer. Alaya bakan, şehrin nasıl çalıştığını da görür.']],
  },
  nahilci: {
    ad: 'Nahıl ustası', selam: 'Başını kaldır! Nahıl dediğin insandan kat kat yüksek olur.',
    sor: [['Nahıl nedir?', 'Balmumu, tel ve kâğıttan yapılan süslü bir tören ağacıdır. Üstüne meyveler, çiçekler, yaldızlı kâğıtlar dizilir. Bereketi ve gücü simgeler.'],
      ['Neden bu kadar büyük?', 'Şenliğin görkemi uzaktan da görülsün diye. Levnî de nahılları insanlardan kat kat yüksek çizdi.'],
      ['Nasıl taşınıyor?', 'Omuzlarda. Taşıyıcılar sırıkları birlikte kaldırır, ağır ağır yürür. Alaydakine bak, göreceksin.']],
  },
  tulumba: {
    ad: 'Tulumbacı', selam: 'Kandil çok, fişek çok. Biz de suyumuzla hazır bekleriz.',
    sor: [['İşiniz ne?', 'Yangına koşmak. Kandil ve fişekle dolu bir şenlikte önlem de gerekir.'],
      ['Minyatürde var mısınız?', 'Bu sayfada yokuz, oyuna sonradan eklendik. Ateşle suyun şenlikte yan yana gelişini gösteriyoruz.']],
  },
  erkan: {
    ad: 'Erkândan biri', selam: 'Köşkün önündesin. Törende herkes yerini bilir.',
    gorev: 'kese', oner: 'Halka saçılacak altınların keseleri avluya dağıldı. Beş keseyi bulup bana getirir misin?',
    suruyor: ['Beş kese avluda, kırmızı kırmızı duruyor. Hepsini toplayınca bana gel.', 'Keseleri bulmuşsun. Uzat, saçıyı başlatalım.'], bitti: 'Keseler tamam, saçı yapıldı. Bak, halk nasıl seviniyor.',
    sor: [['Saçı nedir?', 'Şenlikte halka saçılan paradır. Cömertliğin ve bereketin işareti sayılır.'],
      ['Başlığınız neden bu kadar yüksek?', 'Kaftan, kürk ve kavuk saraydaki makamı gösterir. Nakkaş bizi yüzümüzden çok giysimizle ayırır.']],
  },
  misafir: {
    ad: 'Saray misafiri', selam: 'Kubbenin altına, perdelerin kıvrımına baktın mı? Nakkaş hiçbirini atlamamış.',
    sor: [['Padişah nerede?', 'Törene kubbeli köşkten katılır.'],
      ['Bu köşk neden böyle çizilmiş?', 'Nakkaş yapıların önünü ve üstten görünüşünü bir arada çizer. Böylece hem süs hem düzen görünür.']],
  },
  cuval: {
    ad: 'Fişek taşıyıcısı', selam: 'Çuvalda fişek var, ateşten uzak duruyorum.',
    gorev: 'fisek', oner: 'Ateşçiler fişek bekliyor. Bizden alıp onlara götürür müsün? Bu gece gök ışıkla dolacak.',
    suruyor: 'Fişekleri aldıysan ateşçilere koş; kalenin önünde, iskelenin başındalar.', bitti: 'Çuvalımız hafifledi, gök aydınlandı.',
    sor: [['Ne kadar fişek var?', 'Vehbî, bin fişekle donatılmış bir yapının ateşlendiğini anlatır. Ardından yüzlercesi daha göğe atılmış.']],
  },
  ates: {
    ad: 'Ateşçi', selam: 'Biraz geride dur, çubuğumun ucu akkor.',
    sor: [['Bu yeşil yapı ne?', 'Fişek iskelesi. Her yanı fişekle donatılır; yanınca ışıktan bir dağa döner.'],
      ['Kale neden bekliyor?', 'O da bir maket, içi fişek dolu. Sırası gelince ışığını gösterecek.']],
  },
  neyzen: {
    ad: 'Neyzen', selam: 'Fişekler yansın, sonra bana uğra. Ejderhanın huyunu bilirim.',
    gorev: 'ejder', oner: 'Fişeklerin gürültüsü ejderhayı huzursuz etti. Ona kızılmaz, bir ezgi yeter. Ama neyim fişek iskelesinin orada düşmüş. Bulup ona çalar mısın?',
    suruyor: ['Neyim fişek iskelesinin yanında, çimenin üstünde duruyor olmalı.', 'Neyim fişek iskelesinin yanında, çimenin üstünde duruyor olmalı.', 'Bulmuşsun! Şimdi ejderhanın önüne geç. Ezgiyi ben mırıldanırım, sen neyle tekrarla.'],
    bitti: 'Dinledi ve duruldu. Yanına git, artık uysaldır.',
    sor: [['Ney nasıl bir çalgı?', 'Kamıştan yapılır, nefesle çalınır. Yumuşak sesiyle divan musikisinin sevilen çalgılarındandır.'],
      ['Ejderha gerçek mi?', 'Hayır, şenlik için yapılmış çok başlı bir maket. Minyatürde kalenin önünde durur. Huzursuzlanması bizim oyunumuz.']],
  },
  ejder: {
    ad: 'Ejderha', selam: 'Yedi baş birden sana doğru eğiliyor. Bir ezgi daha ister gibi.', ezgi: true,
    sor: [['Pullarına yakından bak', 'Benekli yeşil sırtı, boğum boğum karnı, alev gibi altın kanatları var. Hepsi minyatürdeki gibi.']],
  },
  seyirci_halic: { ad: 'Seyirci', selam: 'Buradan her şey görünüyor. Başını kaldır, cambazlar tepende!',
    sor: [['Gece de sürecek mi?', 'Vehbî, gece şenliğini seyretmek için Tersane’deki Sahil Sarayı’na geçildiğini yazar.']] },
  seyirci_fil: { ad: 'Seyirci', selam: 'Nahılı gördün mü? Tepesindeki hilale bakmaktan boynum tutuldu.',
    sor: [['Hep burada mı durursunuz?', 'Meydanda, tepelerde, kayıklarda: nerede yer bulursak. Levnî bizi birbirine dönüp konuşurken çizer.']] },
  seyirci_kale: { ad: 'Seyirci', selam: 'Fişekler yanınca lacivert gök altına boyanıyor.',
    sor: [['Kaledeki kuş ne?', 'Kulenin tepesinde bir leylek var. Minyatürde de aynı yerde durur.']] },
};
// figürün bilgi notu anahtarından konuşma anahtarına
export const KIM = { erkan: 'erkan', atesci: 'ates', tulumba: 'tulumba', ejder: 'ejder' };
