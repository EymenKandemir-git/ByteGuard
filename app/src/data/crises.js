// The daily "Zero-Day" crises: short incident stories. Everyone gets the same
// one on the same day (see shared/crisis.js). Each stage has three choices worth
// 3 (best), 1 (understandable but weak) or 0 (makes it worse) points.
// Texts are written in English, Turkish and French ({ en, tr, fr }); other
// languages show the English text. All names are invented.

export const CRISES = [
  {
    id: 'ransom',
    title: { en: 'Red screens in the library', tr: 'Kütüphanede kırmızı ekranlar', fr: 'Écrans rouges à la bibliothèque' },
    intro: {
      en: '08:12. Three library computers show a red screen: "Your files are encrypted. Pay 0.5 bitcoin to get them back."',
      tr: '08:12. Kütüphanedeki üç bilgisayarda kırmızı bir ekran var: "Dosyaların şifrelendi. Geri almak için 0,5 bitcoin öde."',
      fr: '08 h 12. Trois ordinateurs de la bibliothèque affichent un écran rouge : « Vos fichiers sont chiffrés. Payez 0,5 bitcoin pour les récupérer. »',
    },
    stages: [
      {
        situation: { en: 'What do you do first?', tr: 'İlk ne yaparsın?', fr: 'Que fais-tu en premier ?' },
        options: [
          {
            points: 3,
            text: { en: 'Unplug them from the network, but leave them switched on', tr: 'Ağ kablolarını çıkar ama açık bırak', fr: 'Les débrancher du réseau, mais les laisser allumés' },
            why: {
              en: 'Right: the infection cannot spread, and clues stay in the memory for the investigators.',
              tr: 'Doğru: bulaşma yayılamaz ve ipuçları inceleme için bellekte kalır.',
              fr: 'Bien : l’infection ne peut plus se propager et les indices restent en mémoire pour l’enquête.',
            },
          },
          {
            points: 1,
            text: { en: 'Turn them off and on again', tr: 'Kapatıp yeniden aç', fr: 'Les éteindre et les rallumer' },
            why: {
              en: 'It may pause the attack, but clues in the memory are lost and it can start again.',
              tr: 'Saldırıyı durdurabilir ama bellekteki ipuçları kaybolur ve yeniden başlayabilir.',
              fr: 'Cela peut freiner l’attaque, mais les indices en mémoire sont perdus et elle peut repartir.',
            },
          },
          {
            points: 0,
            text: { en: 'Pay, so the library can open on time', tr: 'Kütüphane zamanında açılsın diye öde', fr: 'Payer pour que la bibliothèque ouvre à l’heure' },
            why: {
              en: 'Paying funds criminals, and there is no promise you get the files back.',
              tr: 'Ödemek suçluları besler ve dosyaları geri alacağının garantisi yoktur.',
              fr: 'Payer finance les criminels, et rien ne garantit le retour des fichiers.',
            },
          },
        ],
      },
      {
        situation: {
          en: 'Files on the teachers’ shared drive are being renamed too.',
          tr: 'Öğretmenlerin ortak sürücüsündeki dosyalar da yeniden adlandırılıyor.',
          fr: 'Les fichiers du lecteur partagé des enseignants sont renommés eux aussi.',
        },
        options: [
          {
            points: 3,
            text: { en: 'Take the shared drive offline and check the last clean backup', tr: 'Ortak sürücüyü bağlantıdan çıkar ve son temiz yedeği kontrol et', fr: 'Mettre le lecteur hors ligne et vérifier la dernière sauvegarde saine' },
            why: {
              en: 'You stop the damage and find out what you can restore.',
              tr: 'Zararı durdurur ve neyi geri yükleyebileceğini öğrenirsin.',
              fr: 'Tu arrêtes les dégâts et sais ce que tu peux restaurer.',
            },
          },
          {
            points: 1,
            text: { en: 'Tell teachers to copy their work onto USB sticks', tr: 'Öğretmenlere çalışmalarını USB belleğe kopyalamalarını söyle', fr: 'Dire aux enseignants de copier leur travail sur clé USB' },
            why: {
              en: 'Well meant, but the sticks can carry the infection to other computers.',
              tr: 'İyi niyetli ama USB bellekler bulaşmayı başka bilgisayarlara taşıyabilir.',
              fr: 'Bien intentionné, mais les clés peuvent transporter l’infection ailleurs.',
            },
          },
          {
            points: 0,
            text: { en: 'Delete the strange files to make space', tr: 'Yer açmak için tuhaf dosyaları sil', fr: 'Supprimer les fichiers bizarres pour libérer de la place' },
            why: {
              en: 'Those are the teachers’ real files, now locked. Deleting them makes recovery harder.',
              tr: 'Onlar öğretmenlerin kilitlenmiş gerçek dosyaları. Silmek kurtarmayı zorlaştırır.',
              fr: 'Ce sont les vrais fichiers, verrouillés. Les supprimer complique la récupération.',
            },
          },
        ],
      },
      {
        situation: {
          en: 'Last night’s backup is clean. Parents are asking what happened.',
          tr: 'Dün geceki yedek temiz. Veliler ne olduğunu soruyor.',
          fr: 'La sauvegarde d’hier soir est saine. Les parents demandent ce qui s’est passé.',
        },
        options: [
          {
            points: 3,
            text: { en: 'Clean the computers, restore the backup, and explain honestly', tr: 'Bilgisayarları temizle, yedeği geri yükle ve dürüstçe açıkla', fr: 'Nettoyer les ordinateurs, restaurer la sauvegarde et expliquer honnêtement' },
            why: {
              en: 'A clean restore plus honest news keeps everyone’s trust.',
              tr: 'Temiz bir geri yükleme ve dürüst bilgi herkesin güvenini korur.',
              fr: 'Une restauration propre et une info honnête gardent la confiance de tous.',
            },
          },
          {
            points: 1,
            text: { en: 'Restore the backup straight onto the infected computers', tr: 'Yedeği doğrudan bulaşmış bilgisayarlara yükle', fr: 'Restaurer la sauvegarde directement sur les ordinateurs infectés' },
            why: {
              en: 'The malware may still be there and lock the files again.',
              tr: 'Zararlı yazılım hâlâ orada olabilir ve dosyaları yeniden kilitleyebilir.',
              fr: 'Le logiciel malveillant peut encore être là et tout rechiffrer.',
            },
          },
          {
            points: 0,
            text: { en: 'Say it was a power cut', tr: 'Elektrik kesintisi olduğunu söyle', fr: 'Dire que c’était une coupure de courant' },
            why: {
              en: 'Hiding an attack destroys trust when the truth comes out, and it usually does.',
              tr: 'Bir saldırıyı saklamak, gerçek ortaya çıkınca güveni yok eder; genelde de çıkar.',
              fr: 'Cacher une attaque détruit la confiance quand la vérité sort, et elle sort souvent.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'phishwave',
    title: { en: 'The fake login page', tr: 'Sahte giriş sayfası', fr: 'La fausse page de connexion' },
    intro: {
      en: '07:40. Twenty students received an e-mail: "Your school password expires today. Keep it here: school-login-portal.test".',
      tr: '07:40. Yirmi öğrenci bir e-posta aldı: "Okul şifrenin süresi bugün doluyor. Korumak için: school-login-portal.test".',
      fr: '07 h 40. Vingt élèves ont reçu un e-mail : « Ton mot de passe scolaire expire aujourd’hui. Garde-le ici : school-login-portal.test ».',
    },
    stages: [
      {
        situation: { en: 'What is your first move?', tr: 'İlk hamlen ne?', fr: 'Quel est ton premier geste ?' },
        options: [
          {
            points: 3,
            text: { en: 'Warn everyone not to click, and report the link so it gets blocked', tr: 'Herkesi tıklamamaları için uyar ve engellensin diye bağlantıyı bildir', fr: 'Prévenir tout le monde de ne pas cliquer et signaler le lien pour le bloquer' },
            why: {
              en: 'Fast warnings protect the people who have not opened it yet.',
              tr: 'Hızlı uyarılar e-postayı henüz açmamış kişileri korur.',
              fr: 'Prévenir vite protège ceux qui ne l’ont pas encore ouvert.',
            },
          },
          {
            points: 1,
            text: { en: 'Wait until more people report it', tr: 'Daha fazla kişinin bildirmesini bekle', fr: 'Attendre que plus de gens le signalent' },
            why: {
              en: 'Each minute of waiting gives the attacker more passwords.',
              tr: 'Beklenen her dakika saldırgana daha fazla şifre kazandırır.',
              fr: 'Chaque minute d’attente donne plus de mots de passe à l’attaquant.',
            },
          },
          {
            points: 0,
            text: { en: 'Open the link to see what it does', tr: 'Ne yaptığını görmek için bağlantıyı aç', fr: 'Ouvrir le lien pour voir ce qu’il fait' },
            why: {
              en: 'Testing a phishing link on a normal computer can infect it. Leave that to experts with safe tools.',
              tr: 'Oltalama bağlantısını normal bir bilgisayarda denemek ona bulaşabilir. Bunu güvenli araçları olan uzmanlara bırak.',
              fr: 'Tester un lien d’hameçonnage sur un ordinateur normal peut l’infecter. Laisse ça aux experts.',
            },
          },
        ],
      },
      {
        situation: {
          en: 'Two students admit they typed their password on the page.',
          tr: 'İki öğrenci şifrelerini o sayfaya yazdığını söylüyor.',
          fr: 'Deux élèves avouent avoir tapé leur mot de passe sur la page.',
        },
        options: [
          {
            points: 3,
            text: { en: 'Reset their passwords now and log them out everywhere', tr: 'Şifrelerini hemen sıfırla ve her yerden oturumlarını kapat', fr: 'Réinitialiser leurs mots de passe maintenant et les déconnecter partout' },
            why: {
              en: 'The stolen passwords stop working before the attacker can use them.',
              tr: 'Çalınan şifreler saldırgan kullanmadan önce geçersiz olur.',
              fr: 'Les mots de passe volés ne marchent plus avant que l’attaquant s’en serve.',
            },
          },
          {
            points: 1,
            text: { en: 'Ask them to change their passwords when they have time', tr: 'Zamanları olunca şifrelerini değiştirmelerini iste', fr: 'Leur demander de changer leur mot de passe quand ils ont le temps' },
            why: {
              en: 'Right idea, but "later" is too slow: attackers use stolen passwords within minutes.',
              tr: 'Fikir doğru ama "sonra" çok yavaş: saldırganlar çalınan şifreleri dakikalar içinde kullanır.',
              fr: 'Bonne idée, mais « plus tard » est trop lent : les attaquants agissent en minutes.',
            },
          },
          {
            points: 0,
            text: { en: 'Tell them off in front of the class', tr: 'Onları sınıfın önünde azarla', fr: 'Les gronder devant la classe' },
            why: {
              en: 'Shaming makes people hide mistakes next time. Thank them for telling you.',
              tr: 'Utandırmak, insanların bir dahaki sefere hatalarını saklamasına yol açar. Söyledikleri için teşekkür et.',
              fr: 'Humilier pousse à cacher ses erreurs. Remercie-les d’avoir prévenu.',
            },
          },
        ],
      },
      {
        situation: {
          en: 'One student’s account is now sending the same e-mail to its contacts.',
          tr: 'Bir öğrencinin hesabı şimdi aynı e-postayı kişilerine gönderiyor.',
          fr: 'Le compte d’un élève envoie maintenant le même e-mail à ses contacts.',
        },
        options: [
          {
            points: 3,
            text: { en: 'Lock the account, check its sign-in history, then turn on two-step verification', tr: 'Hesabı kilitle, giriş geçmişini incele, sonra iki adımlı doğrulamayı aç', fr: 'Bloquer le compte, vérifier l’historique de connexion, puis activer la validation en deux étapes' },
            why: {
              en: 'You stop the spread, learn what happened and make the account hard to take again.',
              tr: 'Yayılmayı durdurur, ne olduğunu öğrenir ve hesabın yeniden ele geçirilmesini zorlaştırırsın.',
              fr: 'Tu arrêtes la propagation, comprends ce qui s’est passé et protèges le compte.',
            },
          },
          {
            points: 1,
            text: { en: 'Delete the account', tr: 'Hesabı sil', fr: 'Supprimer le compte' },
            why: {
              en: 'It stops the e-mails, but the student loses their work and you lose the evidence.',
              tr: 'E-postaları durdurur ama öğrenci çalışmalarını, sen de kanıtları kaybedersin.',
              fr: 'Ça arrête les e-mails, mais l’élève perd son travail et toi les preuves.',
            },
          },
          {
            points: 0,
            text: { en: 'Ignore it: it is only one account', tr: 'Görmezden gel: sadece bir hesap', fr: 'Ignorer : ce n’est qu’un compte' },
            why: {
              en: 'One taken account can trick dozens of friends who trust it.',
              tr: 'Ele geçirilen tek bir hesap ona güvenen onlarca arkadaşı kandırabilir.',
              fr: 'Un seul compte piraté peut piéger des dizaines d’amis qui lui font confiance.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'leak',
    title: { en: 'The class list is public', tr: 'Sınıf listesi herkese açık', fr: 'La liste de classe est publique' },
    intro: {
      en: 'A parent found a link on a public forum. It opens a spreadsheet with students’ names and phone numbers.',
      tr: 'Bir veli herkese açık bir forumda bir bağlantı buldu. Bağlantı, öğrencilerin adlarını ve telefon numaralarını içeren bir tablo açıyor.',
      fr: 'Un parent a trouvé un lien sur un forum public. Il ouvre un tableur avec les noms et numéros de téléphone des élèves.',
    },
    stages: [
      {
        situation: { en: 'What do you do first?', tr: 'İlk ne yaparsın?', fr: 'Que fais-tu en premier ?' },
        options: [
          {
            points: 3,
            text: { en: 'Change the file’s sharing so only staff can open it', tr: 'Dosyanın paylaşımını sadece personel açabilecek şekilde değiştir', fr: 'Modifier le partage pour que seul le personnel puisse l’ouvrir' },
            why: {
              en: 'Closing the leak comes first: every minute it stays open, more people can see it.',
              tr: 'Önce sızıntıyı kapatmak gerekir: açık kaldığı her dakika daha çok kişi görebilir.',
              fr: 'D’abord fermer la fuite : chaque minute, d’autres peuvent la voir.',
            },
          },
          {
            points: 1,
            text: { en: 'Ask the forum to remove the post', tr: 'Forumdan gönderiyi kaldırmasını iste', fr: 'Demander au forum de retirer le message' },
            why: {
              en: 'Useful later, but the file itself is still open to anyone with the link.',
              tr: 'Sonra işe yarar ama dosyanın kendisi bağlantıya sahip herkese hâlâ açık.',
              fr: 'Utile ensuite, mais le fichier reste ouvert à quiconque a le lien.',
            },
          },
          {
            points: 0,
            text: { en: 'Delete the file and forget about it', tr: 'Dosyayı sil ve unut', fr: 'Supprimer le fichier et oublier' },
            why: {
              en: 'Copies may already exist, and you lose the record of who saw it.',
              tr: 'Kopyaları zaten olabilir ve kimin gördüğünün kaydını kaybedersin.',
              fr: 'Des copies existent peut-être déjà, et tu perds la trace de qui l’a vu.',
            },
          },
        ],
      },
      {
        situation: {
          en: 'The file’s history shows 40 views from unknown accounts.',
          tr: 'Dosya geçmişi bilinmeyen hesaplardan 40 görüntüleme gösteriyor.',
          fr: 'L’historique montre 40 consultations par des comptes inconnus.',
        },
        options: [
          {
            points: 3,
            text: { en: 'Write down what was in it, how long it was public, and who viewed it', tr: 'İçinde ne olduğunu, ne kadar süre açık kaldığını ve kimin gördüğünü not et', fr: 'Noter ce qu’il contenait, combien de temps il était public et qui l’a vu' },
            why: {
              en: 'These facts decide who must be told and how serious it is.',
              tr: 'Kime haber verileceğine ve durumun ne kadar ciddi olduğuna bu bilgiler karar verir.',
              fr: 'Ces faits décident qui prévenir et la gravité de la situation.',
            },
          },
          {
            points: 1,
            text: { en: 'Message the unknown viewers and ask them to delete it', tr: 'Bilinmeyen görüntüleyenlere yazıp silmelerini iste', fr: 'Écrire aux inconnus pour leur demander de le supprimer' },
            why: {
              en: 'Polite, but you cannot check that they did, and it may draw more attention.',
              tr: 'Kibar ama yapıp yapmadıklarını kontrol edemezsin ve daha çok dikkat çekebilir.',
              fr: 'Poli, mais invérifiable, et cela peut attirer plus d’attention.',
            },
          },
          {
            points: 0,
            text: { en: 'Assume nobody important saw it', tr: 'Önemli kimsenin görmediğini varsay', fr: 'Supposer que personne d’important ne l’a vu' },
            why: {
              en: 'Phone numbers of children are exactly what scammers look for.',
              tr: 'Çocukların telefon numaraları tam da dolandırıcıların aradığı şeydir.',
              fr: 'Les numéros d’enfants sont exactement ce que cherchent les escrocs.',
            },
          },
        ],
      },
      {
        situation: { en: 'Who needs to know?', tr: 'Kimin bilmesi gerekiyor?', fr: 'Qui doit être informé ?' },
        options: [
          {
            points: 3,
            text: { en: 'The school’s data-protection officer and the families concerned', tr: 'Okulun veri koruma sorumlusu ve ilgili aileler', fr: 'Le délégué à la protection des données de l’école et les familles concernées' },
            why: {
              en: 'Under the GDPR a risky leak must be reported within 72 hours, and families can then watch for scam calls.',
              tr: 'KVKK/GDPR’a göre riskli bir sızıntı 72 saat içinde bildirilmelidir; aileler de dolandırıcı aramalara karşı dikkatli olabilir.',
              fr: 'Selon le RGPD, une fuite à risque doit être signalée sous 72 heures, et les familles peuvent se méfier des appels.',
            },
          },
          {
            points: 1,
            text: { en: 'Only the teachers', tr: 'Sadece öğretmenler', fr: 'Seulement les enseignants' },
            why: {
              en: 'A start, but the people whose numbers leaked have a right to know.',
              tr: 'Bir başlangıç ama numaraları sızan kişilerin bilme hakkı var.',
              fr: 'Un début, mais les personnes concernées ont le droit de savoir.',
            },
          },
          {
            points: 0,
            text: { en: 'Nobody, to protect the school’s name', tr: 'Hiç kimse, okulun adını korumak için', fr: 'Personne, pour protéger le nom de l’école' },
            why: {
              en: 'Hiding a leak can break the law and leaves families unprotected.',
              tr: 'Bir sızıntıyı saklamak yasaya aykırı olabilir ve aileleri korumasız bırakır.',
              fr: 'Cacher une fuite peut être illégal et laisse les familles sans protection.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'wifi',
    title: { en: 'The free Wi-Fi at the science fair', tr: 'Bilim fuarındaki ücretsiz Wi-Fi', fr: 'Le Wi-Fi gratuit de l’expo-sciences' },
    intro: {
      en: 'During the science fair a new network appears: "School_Free_WiFi". The real guest network is "School-Guest".',
      tr: 'Bilim fuarı sırasında yeni bir ağ çıkıyor: "School_Free_WiFi". Gerçek misafir ağı "School-Guest".',
      fr: 'Pendant l’expo-sciences, un nouveau réseau apparaît : « School_Free_WiFi ». Le vrai réseau invité est « School-Guest ».',
    },
    stages: [
      {
        situation: { en: 'What do you do?', tr: 'Ne yaparsın?', fr: 'Que fais-tu ?' },
        options: [
          {
            points: 3,
            text: { en: 'Announce that only "School-Guest" is the school’s network', tr: 'Okulun ağının sadece "School-Guest" olduğunu duyur', fr: 'Annoncer que seul « School-Guest » est le réseau de l’école' },
            why: {
              en: 'A fake hotspot can watch or change what people do online. Warning visitors protects them at once.',
              tr: 'Sahte bir erişim noktası insanların çevrimiçi yaptıklarını izleyebilir veya değiştirebilir. Ziyaretçileri uyarmak onları hemen korur.',
              fr: 'Un faux point d’accès peut espionner ou modifier ce que font les gens. Prévenir les protège tout de suite.',
            },
          },
          {
            points: 1,
            text: { en: 'Mention it to the IT teacher after the fair', tr: 'Fuardan sonra bilişim öğretmenine söyle', fr: 'En parler au prof d’informatique après l’expo' },
            why: {
              en: 'Good to report, but by then many visitors may have connected.',
              tr: 'Bildirmek iyi ama o zamana kadar birçok ziyaretçi bağlanmış olabilir.',
              fr: 'Bien de le signaler, mais d’ici là beaucoup se seront connectés.',
            },
          },
          {
            points: 0,
            text: { en: 'Connect to it to test the speed', tr: 'Hızını denemek için bağlan', fr: 'S’y connecter pour tester la vitesse' },
            why: {
              en: 'You hand your own traffic to whoever runs it.',
              tr: 'Kendi trafiğini onu kim çalıştırıyorsa ona teslim edersin.',
              fr: 'Tu donnes ton propre trafic à celui qui le contrôle.',
            },
          },
        ],
      },
      {
        situation: {
          en: 'Behind the stage someone finds a small box with an antenna, plugged into a socket.',
          tr: 'Biri sahnenin arkasında prize takılı, antenli küçük bir kutu buluyor.',
          fr: 'Derrière la scène, quelqu’un trouve un petit boîtier avec une antenne, branché sur une prise.',
        },
        options: [
          {
            points: 3,
            text: { en: 'Photograph it, unplug its power and hand it to IT', tr: 'Fotoğrafını çek, fişini çek ve bilişime teslim et', fr: 'Le photographier, le débrancher et le remettre à l’informatique' },
            why: {
              en: 'The fake network stops, and the device is kept as evidence.',
              tr: 'Sahte ağ durur ve cihaz kanıt olarak saklanır.',
              fr: 'Le faux réseau s’arrête et l’appareil est gardé comme preuve.',
            },
          },
          {
            points: 1,
            text: { en: 'Leave it and keep an eye on it', tr: 'Bırak ve göz kulak ol', fr: 'Le laisser et le surveiller' },
            why: {
              en: 'Visitors stay at risk the whole time it runs.',
              tr: 'Çalıştığı sürece ziyaretçiler risk altında kalır.',
              fr: 'Les visiteurs restent en danger tant qu’il fonctionne.',
            },
          },
          {
            points: 0,
            text: { en: 'Plug it into a school laptop to look inside', tr: 'İçine bakmak için bir okul dizüstüne tak', fr: 'Le brancher sur un portable de l’école pour voir dedans' },
            why: {
              en: 'Unknown devices can attack the computer they are plugged into.',
              tr: 'Bilinmeyen cihazlar takıldıkları bilgisayara saldırabilir.',
              fr: 'Un appareil inconnu peut attaquer l’ordinateur où on le branche.',
            },
          },
        ],
      },
      {
        situation: {
          en: 'Some visitors logged in to their social apps on the fake network.',
          tr: 'Bazı ziyaretçiler sahte ağda sosyal uygulamalarına giriş yaptı.',
          fr: 'Certains visiteurs se sont connectés à leurs réseaux sociaux via le faux réseau.',
        },
        options: [
          {
            points: 3,
            text: { en: 'Tell them to change those passwords and turn on two-step verification', tr: 'O şifreleri değiştirmelerini ve iki adımlı doğrulamayı açmalarını söyle', fr: 'Leur dire de changer ces mots de passe et d’activer la validation en deux étapes' },
            why: {
              en: 'Even if a password was caught, it becomes useless.',
              tr: 'Bir şifre yakalanmış olsa bile işe yaramaz hale gelir.',
              fr: 'Même si un mot de passe a été capté, il devient inutile.',
            },
          },
          {
            points: 1,
            text: { en: 'Tell them it is fine because the apps use HTTPS', tr: 'Uygulamalar HTTPS kullandığı için sorun olmadığını söyle', fr: 'Leur dire que tout va bien grâce au HTTPS' },
            why: {
              en: 'HTTPS helps a lot, but a fake login page on the hotspot could still have caught passwords.',
              tr: 'HTTPS çok yardımcı olur ama erişim noktasındaki sahte bir giriş sayfası yine de şifreleri yakalamış olabilir.',
              fr: 'Le HTTPS aide beaucoup, mais une fausse page de connexion a pu capter des mots de passe.',
            },
          },
          {
            points: 0,
            text: { en: 'Say nothing, to avoid panic', tr: 'Panik olmasın diye bir şey söyleme', fr: 'Ne rien dire, pour éviter la panique' },
            why: {
              en: 'People cannot protect accounts they do not know are at risk.',
              tr: 'İnsanlar risk altında olduğunu bilmedikleri hesapları koruyamaz.',
              fr: 'On ne peut pas protéger un compte dont on ignore qu’il est en danger.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'voice',
    title: { en: 'The director’s urgent voice message', tr: 'Müdürün acil sesli mesajı', fr: 'Le message vocal urgent du directeur' },
    intro: {
      en: 'The school secretary gets a voice message that sounds exactly like the director: "Buy €500 of gift cards for a supplier. Urgent. Don’t tell anyone."',
      tr: 'Okul sekreteri, tam müdürün sesine benzeyen bir sesli mesaj alıyor: "Bir tedarikçi için 500 € hediye kartı al. Acil. Kimseye söyleme."',
      fr: 'La secrétaire reçoit un message vocal qui a exactement la voix du directeur : « Achetez 500 € de cartes cadeaux pour un fournisseur. Urgent. N’en parlez à personne. »',
    },
    stages: [
      {
        situation: { en: 'What should the secretary do?', tr: 'Sekreter ne yapmalı?', fr: 'Que doit faire la secrétaire ?' },
        options: [
          {
            points: 3,
            text: { en: 'Call the director back on the number already saved', tr: 'Müdürü zaten kayıtlı olan numaradan geri ara', fr: 'Rappeler le directeur au numéro déjà enregistré' },
            why: {
              en: 'Voices can be faked with AI. A call to a number you already trust cannot.',
              tr: 'Sesler yapay zekâyla taklit edilebilir. Zaten güvendiğin bir numarayı aramak taklit edilemez.',
              fr: 'Une voix peut être imitée par l’IA. Un appel à un numéro de confiance, non.',
            },
          },
          {
            points: 1,
            text: { en: 'Reply to the message: "Is this really you?"', tr: 'Mesaja yanıt ver: "Gerçekten sen misin?"', fr: 'Répondre au message : « C’est vraiment vous ? »' },
            why: {
              en: 'The scammer will simply say yes. Check through a different channel.',
              tr: 'Dolandırıcı sadece evet der. Farklı bir kanaldan kontrol et.',
              fr: 'L’escroc répondra simplement oui. Vérifie par un autre canal.',
            },
          },
          {
            points: 0,
            text: { en: 'Buy the cards: the voice sounds real', tr: 'Kartları al: ses gerçek gibi', fr: 'Acheter les cartes : la voix semble vraie' },
            why: {
              en: 'Urgency, secrecy and gift cards together are a classic scam.',
              tr: 'Aciliyet, gizlilik ve hediye kartları bir arada klasik bir dolandırıcılıktır.',
              fr: 'Urgence, secret et cartes cadeaux : c’est une arnaque classique.',
            },
          },
        ],
      },
      {
        situation: {
          en: 'The director never sent it. The same number is now calling other staff.',
          tr: 'Müdür bunu hiç göndermedi. Aynı numara şimdi diğer personeli arıyor.',
          fr: 'Le directeur n’a rien envoyé. Le même numéro appelle maintenant d’autres collègues.',
        },
        options: [
          {
            points: 3,
            text: { en: 'Warn all staff at once and share the number', tr: 'Tüm personeli hemen uyar ve numarayı paylaş', fr: 'Prévenir tout le personnel tout de suite et partager le numéro' },
            why: {
              en: 'Everyone can recognise the trick before it reaches them.',
              tr: 'Herkes hile kendisine ulaşmadan onu tanıyabilir.',
              fr: 'Chacun peut reconnaître la ruse avant d’être visé.',
            },
          },
          {
            points: 1,
            text: { en: 'Block the number on the secretary’s phone', tr: 'Numarayı sekreterin telefonunda engelle', fr: 'Bloquer le numéro sur le téléphone de la secrétaire' },
            why: {
              en: 'It protects one phone, but the others are still being called.',
              tr: 'Bir telefonu korur ama diğerleri hâlâ aranıyor.',
              fr: 'Cela protège un téléphone, mais les autres sont toujours appelés.',
            },
          },
          {
            points: 0,
            text: { en: 'Wait to see if anyone falls for it', tr: 'Birinin kanıp kanmayacağını görmek için bekle', fr: 'Attendre de voir si quelqu’un se fait avoir' },
            why: {
              en: 'Waiting turns a near-miss into a real loss.',
              tr: 'Beklemek, kıl payı atlatılan bir olayı gerçek bir kayba dönüştürür.',
              fr: 'Attendre transforme un incident évité en vraie perte.',
            },
          },
        ],
      },
      {
        situation: { en: 'How do you stop this next time?', tr: 'Bir dahaki sefere bunu nasıl önlersin?', fr: 'Comment l’éviter la prochaine fois ?' },
        options: [
          {
            points: 3,
            text: { en: 'Agree a rule: money requests are always checked by calling a known number', tr: 'Bir kural koy: para talepleri her zaman bilinen bir numara aranarak kontrol edilir', fr: 'Fixer une règle : toute demande d’argent est vérifiée en appelant un numéro connu' },
            why: {
              en: 'A simple habit beats even a perfect fake voice.',
              tr: 'Basit bir alışkanlık, kusursuz sahte bir sesi bile yener.',
              fr: 'Une simple habitude bat même une voix parfaitement imitée.',
            },
          },
          {
            points: 1,
            text: { en: 'Ban voice messages at school', tr: 'Okulda sesli mesajları yasakla', fr: 'Interdire les messages vocaux à l’école' },
            why: {
              en: 'The scam would just move to e-mail or texts. Checking is what works.',
              tr: 'Dolandırıcılık sadece e-postaya veya mesajlara taşınır. İşe yarayan kontrol etmektir.',
              fr: 'L’arnaque passerait aux e-mails ou SMS. C’est la vérification qui marche.',
            },
          },
          {
            points: 0,
            text: { en: 'Nothing: it did not work this time', tr: 'Hiçbir şey: bu sefer işe yaramadı', fr: 'Rien : ça n’a pas marché cette fois' },
            why: {
              en: 'Scammers try again, often with a better story.',
              tr: 'Dolandırıcılar tekrar dener, çoğu zaman daha iyi bir hikâyeyle.',
              fr: 'Les escrocs recommencent, souvent avec une meilleure histoire.',
            },
          },
        ],
      },
    ],
  },
]
