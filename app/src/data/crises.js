// The daily "Zero-Day" crises: short incident stories. Everyone gets the same
// one on the same day (see shared/crisis.js). Each stage has three choices worth
// 3 (best), 1 (understandable but weak) or 0 (makes it worse) points.
// Texts are written in English, Turkish, French, German, Spanish and Russian
// ({ en, tr, fr, de, es, ru }); other languages show English. All names are invented.

export const CRISES = [
  {
    id: 'ransom',
    title: { en: 'Red screens in the library', tr: 'Kütüphanede kırmızı ekranlar', fr: 'Écrans rouges à la bibliothèque', de: 'Rote Bildschirme in der Bibliothek', es: 'Pantallas rojas en la biblioteca', ru: 'Красные экраны в библиотеке' },
    intro: {
      en: '08:12. Three library computers show a red screen: "Your files are encrypted. Pay 0.5 bitcoin to get them back."',
      tr: '08:12. Kütüphanedeki üç bilgisayarda kırmızı bir ekran var: "Dosyaların şifrelendi. Geri almak için 0,5 bitcoin öde."',
      fr: '08 h 12. Trois ordinateurs de la bibliothèque affichent un écran rouge : « Vos fichiers sont chiffrés. Payez 0,5 bitcoin pour les récupérer. »',
      de: '08:12 Uhr. Drei Bibliothekscomputer zeigen einen roten Bildschirm: „Deine Dateien sind verschlüsselt. Zahle 0,5 Bitcoin, um sie zurückzubekommen.“',
      es: '08:12. Tres ordenadores de la biblioteca muestran una pantalla roja: «Tus archivos están cifrados. Paga 0,5 bitcoin para recuperarlos».',
      ru: '08:12. На трёх компьютерах в библиотеке красный экран: «Ваши файлы зашифрованы. Заплатите 0,5 биткоина, чтобы вернуть их».',
    },
    stages: [
      {
        situation: { en: 'What do you do first?', tr: 'İlk ne yaparsın?', fr: 'Que fais-tu en premier ?', de: 'Was tust du zuerst?', es: '¿Qué haces primero?', ru: 'Что вы сделаете в первую очередь?' },
        options: [
          {
            points: 3,
            text: { en: 'Unplug them from the network, but leave them switched on', tr: 'Ağ kablolarını çıkar ama açık bırak', fr: 'Les débrancher du réseau, mais les laisser allumés', de: 'Vom Netzwerk trennen, aber eingeschaltet lassen', es: 'Desconectarlos de la red, pero dejarlos encendidos', ru: 'Отключить их от сети, но оставить включёнными' },
            why: {
              en: 'Right: the infection cannot spread, and clues stay in the memory for the investigators.',
              tr: 'Doğru: bulaşma yayılamaz ve ipuçları inceleme için bellekte kalır.',
              fr: 'Bien : l’infection ne peut plus se propager et les indices restent en mémoire pour l’enquête.',
              de: 'Richtig: Die Infektion kann sich nicht ausbreiten, und Spuren bleiben für die Ermittler im Arbeitsspeicher.',
              es: 'Bien: la infección no se puede extender y las pistas siguen en la memoria para la investigación.',
              ru: 'Верно: заражение не распространится, а улики останутся в памяти для расследования.',
            },
          },
          {
            points: 1,
            text: { en: 'Turn them off and on again', tr: 'Kapatıp yeniden aç', fr: 'Les éteindre et les rallumer', de: 'Aus- und wieder einschalten', es: 'Apagarlos y volver a encenderlos', ru: 'Выключить и снова включить' },
            why: {
              en: 'It may pause the attack, but clues in the memory are lost and it can start again.',
              tr: 'Saldırıyı durdurabilir ama bellekteki ipuçları kaybolur ve yeniden başlayabilir.',
              fr: 'Cela peut freiner l’attaque, mais les indices en mémoire sont perdus et elle peut repartir.',
              de: 'Das bremst den Angriff vielleicht, aber Spuren im Speicher gehen verloren und er kann wieder starten.',
              es: 'Puede frenar el ataque, pero se pierden las pistas de la memoria y puede volver a empezar.',
              ru: 'Это может приостановить атаку, но улики в памяти пропадут, и она может начаться снова.',
            },
          },
          {
            points: 0,
            text: { en: 'Pay, so the library can open on time', tr: 'Kütüphane zamanında açılsın diye öde', fr: 'Payer pour que la bibliothèque ouvre à l’heure', de: 'Zahlen, damit die Bibliothek pünktlich öffnet', es: 'Pagar para que la biblioteca abra a tiempo', ru: 'Заплатить, чтобы библиотека открылась вовремя' },
            why: {
              en: 'Paying funds criminals, and there is no promise you get the files back.',
              tr: 'Ödemek suçluları besler ve dosyaları geri alacağının garantisi yoktur.',
              fr: 'Payer finance les criminels, et rien ne garantit le retour des fichiers.',
              de: 'Zahlen finanziert Kriminelle, und niemand garantiert, dass du die Dateien zurückbekommst.',
              es: 'Pagar financia a delincuentes y nadie garantiza que recuperes los archivos.',
              ru: 'Оплата финансирует преступников, и никто не гарантирует, что файлы вернут.',
            },
          },
        ],
      },
      {
        situation: {
          en: 'Files on the teachers’ shared drive are being renamed too.',
          tr: 'Öğretmenlerin ortak sürücüsündeki dosyalar da yeniden adlandırılıyor.',
          fr: 'Les fichiers du lecteur partagé des enseignants sont renommés eux aussi.',
          de: 'Auch Dateien auf dem gemeinsamen Laufwerk der Lehrkräfte werden umbenannt.',
          es: 'También se están renombrando los archivos de la unidad compartida del profesorado.',
          ru: 'Файлы на общем диске учителей тоже переименовываются.',
        },
        options: [
          {
            points: 3,
            text: { en: 'Take the shared drive offline and check the last clean backup', tr: 'Ortak sürücüyü bağlantıdan çıkar ve son temiz yedeği kontrol et', fr: 'Mettre le lecteur hors ligne et vérifier la dernière sauvegarde saine', de: 'Das gemeinsame Laufwerk vom Netz nehmen und das letzte saubere Backup prüfen', es: 'Desconectar la unidad compartida y revisar la última copia de seguridad limpia', ru: 'Отключить общий диск и проверить последнюю чистую резервную копию' },
            why: {
              en: 'You stop the damage and find out what you can restore.',
              tr: 'Zararı durdurur ve neyi geri yükleyebileceğini öğrenirsin.',
              fr: 'Tu arrêtes les dégâts et sais ce que tu peux restaurer.',
              de: 'Du stoppst den Schaden und weißt, was du wiederherstellen kannst.',
              es: 'Frenas el daño y sabes qué puedes recuperar.',
              ru: 'Вы останавливаете ущерб и узнаёте, что можно восстановить.',
            },
          },
          {
            points: 1,
            text: { en: 'Tell teachers to copy their work onto USB sticks', tr: 'Öğretmenlere çalışmalarını USB belleğe kopyalamalarını söyle', fr: 'Dire aux enseignants de copier leur travail sur clé USB', de: 'Den Lehrkräften sagen, sie sollen ihre Arbeit auf USB-Sticks kopieren', es: 'Decir al profesorado que copie su trabajo en memorias USB', ru: 'Попросить учителей скопировать свою работу на флешки' },
            why: {
              en: 'Well meant, but the sticks can carry the infection to other computers.',
              tr: 'İyi niyetli ama USB bellekler bulaşmayı başka bilgisayarlara taşıyabilir.',
              fr: 'Bien intentionné, mais les clés peuvent transporter l’infection ailleurs.',
              de: 'Gut gemeint, aber die Sticks können die Infektion auf andere Computer tragen.',
              es: 'Con buena intención, pero las memorias pueden llevar la infección a otros ordenadores.',
              ru: 'Из лучших побуждений, но флешки могут перенести заражение на другие компьютеры.',
            },
          },
          {
            points: 0,
            text: { en: 'Delete the strange files to make space', tr: 'Yer açmak için tuhaf dosyaları sil', fr: 'Supprimer les fichiers bizarres pour libérer de la place', de: 'Die seltsamen Dateien löschen, um Platz zu schaffen', es: 'Borrar los archivos raros para liberar espacio', ru: 'Удалить странные файлы, чтобы освободить место' },
            why: {
              en: 'Those are the teachers’ real files, now locked. Deleting them makes recovery harder.',
              tr: 'Onlar öğretmenlerin kilitlenmiş gerçek dosyaları. Silmek kurtarmayı zorlaştırır.',
              fr: 'Ce sont les vrais fichiers, verrouillés. Les supprimer complique la récupération.',
              de: 'Das sind die echten, jetzt gesperrten Dateien der Lehrkräfte. Löschen erschwert die Wiederherstellung.',
              es: 'Son los archivos reales del profesorado, ahora bloqueados. Borrarlos dificulta la recuperación.',
              ru: 'Это настоящие файлы учителей, теперь заблокированные. Удаление усложнит восстановление.',
            },
          },
        ],
      },
      {
        situation: {
          en: 'Last night’s backup is clean. Parents are asking what happened.',
          tr: 'Dün geceki yedek temiz. Veliler ne olduğunu soruyor.',
          fr: 'La sauvegarde d’hier soir est saine. Les parents demandent ce qui s’est passé.',
          de: 'Das Backup von letzter Nacht ist sauber. Eltern fragen, was passiert ist.',
          es: 'La copia de anoche está limpia. Las familias preguntan qué ha pasado.',
          ru: 'Резервная копия прошлой ночи чистая. Родители спрашивают, что случилось.',
        },
        options: [
          {
            points: 3,
            text: { en: 'Clean the computers, restore the backup, and explain honestly', tr: 'Bilgisayarları temizle, yedeği geri yükle ve dürüstçe açıkla', fr: 'Nettoyer les ordinateurs, restaurer la sauvegarde et expliquer honnêtement', de: 'Die Computer säubern, das Backup einspielen und ehrlich erklären', es: 'Limpiar los ordenadores, restaurar la copia y explicarlo con sinceridad', ru: 'Очистить компьютеры, восстановить копию и честно всё объяснить' },
            why: {
              en: 'A clean restore plus honest news keeps everyone’s trust.',
              tr: 'Temiz bir geri yükleme ve dürüst bilgi herkesin güvenini korur.',
              fr: 'Une restauration propre et une info honnête gardent la confiance de tous.',
              de: 'Eine saubere Wiederherstellung und ehrliche Infos erhalten das Vertrauen aller.',
              es: 'Una restauración limpia y una explicación sincera mantienen la confianza de todos.',
              ru: 'Чистое восстановление и честные новости сохраняют доверие.',
            },
          },
          {
            points: 1,
            text: { en: 'Restore the backup straight onto the infected computers', tr: 'Yedeği doğrudan bulaşmış bilgisayarlara yükle', fr: 'Restaurer la sauvegarde directement sur les ordinateurs infectés', de: 'Das Backup direkt auf die infizierten Computer einspielen', es: 'Restaurar la copia directamente en los ordenadores infectados', ru: 'Восстановить копию прямо на заражённые компьютеры' },
            why: {
              en: 'The malware may still be there and lock the files again.',
              tr: 'Zararlı yazılım hâlâ orada olabilir ve dosyaları yeniden kilitleyebilir.',
              fr: 'Le logiciel malveillant peut encore être là et tout rechiffrer.',
              de: 'Die Malware kann noch da sein und die Dateien erneut sperren.',
              es: 'El malware puede seguir ahí y volver a bloquear los archivos.',
              ru: 'Вредоносная программа может всё ещё быть там и снова заблокировать файлы.',
            },
          },
          {
            points: 0,
            text: { en: 'Say it was a power cut', tr: 'Elektrik kesintisi olduğunu söyle', fr: 'Dire que c’était une coupure de courant', de: 'Sagen, es war ein Stromausfall', es: 'Decir que fue un corte de luz', ru: 'Сказать, что отключили электричество' },
            why: {
              en: 'Hiding an attack destroys trust when the truth comes out, and it usually does.',
              tr: 'Bir saldırıyı saklamak, gerçek ortaya çıkınca güveni yok eder; genelde de çıkar.',
              fr: 'Cacher une attaque détruit la confiance quand la vérité sort, et elle sort souvent.',
              de: 'Einen Angriff zu verschweigen zerstört Vertrauen, wenn die Wahrheit herauskommt, und das tut sie meistens.',
              es: 'Ocultar un ataque destruye la confianza cuando sale la verdad, y casi siempre sale.',
              ru: 'Сокрытие атаки разрушает доверие, когда правда всплывает, а она обычно всплывает.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'phishwave',
    title: { en: 'The fake login page', tr: 'Sahte giriş sayfası', fr: 'La fausse page de connexion', de: 'Die gefälschte Anmeldeseite', es: 'La página de inicio de sesión falsa', ru: 'Поддельная страница входа' },
    intro: {
      en: '07:40. Twenty students received an e-mail: "Your school password expires today. Keep it here: school-login-portal.test".',
      tr: '07:40. Yirmi öğrenci bir e-posta aldı: "Okul şifrenin süresi bugün doluyor. Korumak için: school-login-portal.test".',
      fr: '07 h 40. Vingt élèves ont reçu un e-mail : « Ton mot de passe scolaire expire aujourd’hui. Garde-le ici : school-login-portal.test ».',
      de: '07:40 Uhr. Zwanzig Schüler haben eine E-Mail bekommen: „Dein Schulpasswort läuft heute ab. Behalte es hier: school-login-portal.test“.',
      es: '07:40. Veinte alumnos han recibido un correo: «Tu contraseña del colegio caduca hoy. Consérvala aquí: school-login-portal.test».',
      ru: '07:40. Двадцать учеников получили письмо: «Срок действия школьного пароля истекает сегодня. Сохраните его здесь: school-login-portal.test».',
    },
    stages: [
      {
        situation: { en: 'What is your first move?', tr: 'İlk hamlen ne?', fr: 'Quel est ton premier geste ?', de: 'Was ist dein erster Schritt?', es: '¿Cuál es tu primer paso?', ru: 'Каким будет ваш первый шаг?' },
        options: [
          {
            points: 3,
            text: { en: 'Warn everyone not to click, and report the link so it gets blocked', tr: 'Herkesi tıklamamaları için uyar ve engellensin diye bağlantıyı bildir', fr: 'Prévenir tout le monde de ne pas cliquer et signaler le lien pour le bloquer', de: 'Alle warnen, nicht zu klicken, und den Link melden, damit er gesperrt wird', es: 'Avisar a todos de que no hagan clic y denunciar el enlace para que lo bloqueen', ru: 'Предупредить всех не нажимать и сообщить о ссылке, чтобы её заблокировали' },
            why: {
              en: 'Fast warnings protect the people who have not opened it yet.',
              tr: 'Hızlı uyarılar e-postayı henüz açmamış kişileri korur.',
              fr: 'Prévenir vite protège ceux qui ne l’ont pas encore ouvert.',
              de: 'Schnelle Warnungen schützen alle, die die Mail noch nicht geöffnet haben.',
              es: 'Avisar rápido protege a quienes aún no lo han abierto.',
              ru: 'Быстрое предупреждение защищает тех, кто ещё не открыл письмо.',
            },
          },
          {
            points: 1,
            text: { en: 'Wait until more people report it', tr: 'Daha fazla kişinin bildirmesini bekle', fr: 'Attendre que plus de gens le signalent', de: 'Warten, bis mehr Leute es melden', es: 'Esperar a que más gente lo denuncie', ru: 'Подождать, пока об этом сообщат другие' },
            why: {
              en: 'Each minute of waiting gives the attacker more passwords.',
              tr: 'Beklenen her dakika saldırgana daha fazla şifre kazandırır.',
              fr: 'Chaque minute d’attente donne plus de mots de passe à l’attaquant.',
              de: 'Jede Minute Warten bringt dem Angreifer mehr Passwörter.',
              es: 'Cada minuto de espera le da más contraseñas al atacante.',
              ru: 'Каждая минута ожидания приносит злоумышленнику новые пароли.',
            },
          },
          {
            points: 0,
            text: { en: 'Open the link to see what it does', tr: 'Ne yaptığını görmek için bağlantıyı aç', fr: 'Ouvrir le lien pour voir ce qu’il fait', de: 'Den Link öffnen, um zu sehen, was er macht', es: 'Abrir el enlace para ver qué hace', ru: 'Открыть ссылку, чтобы посмотреть, что она делает' },
            why: {
              en: 'Testing a phishing link on a normal computer can infect it. Leave that to experts with safe tools.',
              tr: 'Oltalama bağlantısını normal bir bilgisayarda denemek ona bulaşabilir. Bunu güvenli araçları olan uzmanlara bırak.',
              fr: 'Tester un lien d’hameçonnage sur un ordinateur normal peut l’infecter. Laisse ça aux experts.',
              de: 'Einen Phishing-Link auf einem normalen Computer zu testen kann ihn infizieren. Überlass das Profis mit sicheren Werkzeugen.',
              es: 'Probar un enlace de phishing en un ordenador normal puede infectarlo. Déjalo a expertos con herramientas seguras.',
              ru: 'Проверка фишинговой ссылки на обычном компьютере может его заразить. Оставьте это специалистам с безопасными инструментами.',
            },
          },
        ],
      },
      {
        situation: {
          en: 'Two students admit they typed their password on the page.',
          tr: 'İki öğrenci şifrelerini o sayfaya yazdığını söylüyor.',
          fr: 'Deux élèves avouent avoir tapé leur mot de passe sur la page.',
          de: 'Zwei Schüler geben zu, ihr Passwort auf der Seite eingegeben zu haben.',
          es: 'Dos alumnos reconocen que escribieron su contraseña en la página.',
          ru: 'Двое учеников признаются, что ввели пароль на этой странице.',
        },
        options: [
          {
            points: 3,
            text: { en: 'Reset their passwords now and log them out everywhere', tr: 'Şifrelerini hemen sıfırla ve her yerden oturumlarını kapat', fr: 'Réinitialiser leurs mots de passe maintenant et les déconnecter partout', de: 'Ihre Passwörter sofort zurücksetzen und sie überall abmelden', es: 'Cambiar sus contraseñas ya y cerrar sus sesiones en todas partes', ru: 'Сразу сбросить их пароли и завершить все их сеансы' },
            why: {
              en: 'The stolen passwords stop working before the attacker can use them.',
              tr: 'Çalınan şifreler saldırgan kullanmadan önce geçersiz olur.',
              fr: 'Les mots de passe volés ne marchent plus avant que l’attaquant s’en serve.',
              de: 'Die gestohlenen Passwörter funktionieren nicht mehr, bevor der Angreifer sie nutzen kann.',
              es: 'Las contraseñas robadas dejan de funcionar antes de que el atacante las use.',
              ru: 'Украденные пароли перестают работать раньше, чем злоумышленник успеет ими воспользоваться.',
            },
          },
          {
            points: 1,
            text: { en: 'Ask them to change their passwords when they have time', tr: 'Zamanları olunca şifrelerini değiştirmelerini iste', fr: 'Leur demander de changer leur mot de passe quand ils ont le temps', de: 'Sie bitten, ihr Passwort zu ändern, wenn sie Zeit haben', es: 'Pedirles que cambien la contraseña cuando tengan tiempo', ru: 'Попросить их сменить пароль, когда будет время' },
            why: {
              en: 'Right idea, but "later" is too slow: attackers use stolen passwords within minutes.',
              tr: 'Fikir doğru ama "sonra" çok yavaş: saldırganlar çalınan şifreleri dakikalar içinde kullanır.',
              fr: 'Bonne idée, mais « plus tard » est trop lent : les attaquants agissent en minutes.',
              de: 'Richtige Idee, aber „später“ ist zu langsam: Angreifer nutzen gestohlene Passwörter innerhalb von Minuten.',
              es: 'Buena idea, pero «más tarde» es demasiado lento: los atacantes usan las contraseñas robadas en minutos.',
              ru: 'Идея верная, но «потом» — слишком поздно: злоумышленники используют украденные пароли за считаные минуты.',
            },
          },
          {
            points: 0,
            text: { en: 'Tell them off in front of the class', tr: 'Onları sınıfın önünde azarla', fr: 'Les gronder devant la classe', de: 'Sie vor der Klasse ausschimpfen', es: 'Regañarles delante de la clase', ru: 'Отчитать их перед классом' },
            why: {
              en: 'Shaming makes people hide mistakes next time. Thank them for telling you.',
              tr: 'Utandırmak, insanların bir dahaki sefere hatalarını saklamasına yol açar. Söyledikleri için teşekkür et.',
              fr: 'Humilier pousse à cacher ses erreurs. Remercie-les d’avoir prévenu.',
              de: 'Bloßstellen führt dazu, dass Leute Fehler beim nächsten Mal verstecken. Danke ihnen fürs Melden.',
              es: 'Avergonzar hace que la gente esconda sus errores la próxima vez. Dales las gracias por avisar.',
              ru: 'Стыд заставляет людей в следующий раз скрывать ошибки. Поблагодарите их за то, что сказали.',
            },
          },
        ],
      },
      {
        situation: {
          en: 'One student’s account is now sending the same e-mail to its contacts.',
          tr: 'Bir öğrencinin hesabı şimdi aynı e-postayı kişilerine gönderiyor.',
          fr: 'Le compte d’un élève envoie maintenant le même e-mail à ses contacts.',
          de: 'Das Konto eines Schülers verschickt jetzt dieselbe E-Mail an seine Kontakte.',
          es: 'La cuenta de un alumno está enviando ahora el mismo correo a sus contactos.',
          ru: 'Аккаунт одного ученика теперь рассылает то же письмо его контактам.',
        },
        options: [
          {
            points: 3,
            text: { en: 'Lock the account, check its sign-in history, then turn on two-step verification', tr: 'Hesabı kilitle, giriş geçmişini incele, sonra iki adımlı doğrulamayı aç', fr: 'Bloquer le compte, vérifier l’historique de connexion, puis activer la validation en deux étapes', de: 'Das Konto sperren, den Anmeldeverlauf prüfen und dann die Bestätigung in zwei Schritten einschalten', es: 'Bloquear la cuenta, revisar su historial de inicios de sesión y activar la verificación en dos pasos', ru: 'Заблокировать аккаунт, проверить историю входов, затем включить двухэтапную проверку' },
            why: {
              en: 'You stop the spread, learn what happened and make the account hard to take again.',
              tr: 'Yayılmayı durdurur, ne olduğunu öğrenir ve hesabın yeniden ele geçirilmesini zorlaştırırsın.',
              fr: 'Tu arrêtes la propagation, comprends ce qui s’est passé et protèges le compte.',
              de: 'Du stoppst die Ausbreitung, erfährst, was passiert ist, und machst das Konto schwer angreifbar.',
              es: 'Frenas la propagación, sabes qué pasó y haces que la cuenta sea difícil de robar otra vez.',
              ru: 'Вы останавливаете распространение, узнаёте, что произошло, и защищаете аккаунт от повторного взлома.',
            },
          },
          {
            points: 1,
            text: { en: 'Delete the account', tr: 'Hesabı sil', fr: 'Supprimer le compte', de: 'Das Konto löschen', es: 'Borrar la cuenta', ru: 'Удалить аккаунт' },
            why: {
              en: 'It stops the e-mails, but the student loses their work and you lose the evidence.',
              tr: 'E-postaları durdurur ama öğrenci çalışmalarını, sen de kanıtları kaybedersin.',
              fr: 'Ça arrête les e-mails, mais l’élève perd son travail et toi les preuves.',
              de: 'Die Mails hören auf, aber der Schüler verliert seine Arbeit und du die Beweise.',
              es: 'Se acaban los correos, pero el alumno pierde su trabajo y tú las pruebas.',
              ru: 'Письма прекратятся, но ученик потеряет свою работу, а вы — улики.',
            },
          },
          {
            points: 0,
            text: { en: 'Ignore it: it is only one account', tr: 'Görmezden gel: sadece bir hesap', fr: 'Ignorer : ce n’est qu’un compte', de: 'Ignorieren: Es ist nur ein Konto', es: 'Ignorarlo: es solo una cuenta', ru: 'Не обращать внимания: это всего один аккаунт' },
            why: {
              en: 'One taken account can trick dozens of friends who trust it.',
              tr: 'Ele geçirilen tek bir hesap ona güvenen onlarca arkadaşı kandırabilir.',
              fr: 'Un seul compte piraté peut piéger des dizaines d’amis qui lui font confiance.',
              de: 'Ein einziges übernommenes Konto kann Dutzende Freunde täuschen, die ihm vertrauen.',
              es: 'Una sola cuenta robada puede engañar a decenas de amigos que confían en ella.',
              ru: 'Один взломанный аккаунт может обмануть десятки друзей, которые ему доверяют.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'leak',
    title: { en: 'The class list is public', tr: 'Sınıf listesi herkese açık', fr: 'La liste de classe est publique', de: 'Die Klassenliste ist öffentlich', es: 'La lista de clase es pública', ru: 'Список класса в открытом доступе' },
    intro: {
      en: 'A parent found a link on a public forum. It opens a spreadsheet with students’ names and phone numbers.',
      tr: 'Bir veli herkese açık bir forumda bir bağlantı buldu. Bağlantı, öğrencilerin adlarını ve telefon numaralarını içeren bir tablo açıyor.',
      fr: 'Un parent a trouvé un lien sur un forum public. Il ouvre un tableur avec les noms et numéros de téléphone des élèves.',
      de: 'Ein Elternteil hat einen Link in einem öffentlichen Forum gefunden. Er öffnet eine Tabelle mit Namen und Telefonnummern von Schülern.',
      es: 'Una madre ha encontrado un enlace en un foro público. Abre una hoja de cálculo con nombres y teléfonos de alumnos.',
      ru: 'Один из родителей нашёл ссылку на открытом форуме. Она открывает таблицу с именами и номерами телефонов учеников.',
    },
    stages: [
      {
        situation: { en: 'What do you do first?', tr: 'İlk ne yaparsın?', fr: 'Que fais-tu en premier ?', de: 'Was tust du zuerst?', es: '¿Qué haces primero?', ru: 'Что вы сделаете в первую очередь?' },
        options: [
          {
            points: 3,
            text: { en: 'Change the file’s sharing so only staff can open it', tr: 'Dosyanın paylaşımını sadece personel açabilecek şekilde değiştir', fr: 'Modifier le partage pour que seul le personnel puisse l’ouvrir', de: 'Die Freigabe der Datei so ändern, dass nur das Personal sie öffnen kann', es: 'Cambiar cómo se comparte el archivo para que solo el personal pueda abrirlo', ru: 'Изменить доступ к файлу, чтобы его могли открыть только сотрудники' },
            why: {
              en: 'Closing the leak comes first: every minute it stays open, more people can see it.',
              tr: 'Önce sızıntıyı kapatmak gerekir: açık kaldığı her dakika daha çok kişi görebilir.',
              fr: 'D’abord fermer la fuite : chaque minute, d’autres peuvent la voir.',
              de: 'Zuerst das Leck schließen: Jede Minute, die es offen bleibt, können mehr Leute es sehen.',
              es: 'Primero cerrar la fuga: cada minuto que sigue abierta, más gente puede verla.',
              ru: 'Сначала закройте утечку: каждую минуту файл может увидеть кто-то ещё.',
            },
          },
          {
            points: 1,
            text: { en: 'Ask the forum to remove the post', tr: 'Forumdan gönderiyi kaldırmasını iste', fr: 'Demander au forum de retirer le message', de: 'Das Forum bitten, den Beitrag zu entfernen', es: 'Pedir al foro que retire la publicación', ru: 'Попросить форум удалить сообщение' },
            why: {
              en: 'Useful later, but the file itself is still open to anyone with the link.',
              tr: 'Sonra işe yarar ama dosyanın kendisi bağlantıya sahip herkese hâlâ açık.',
              fr: 'Utile ensuite, mais le fichier reste ouvert à quiconque a le lien.',
              de: 'Später nützlich, aber die Datei selbst ist immer noch für jeden mit dem Link offen.',
              es: 'Útil después, pero el archivo sigue abierto para cualquiera que tenga el enlace.',
              ru: 'Пригодится позже, но сам файл всё ещё открыт для всех, у кого есть ссылка.',
            },
          },
          {
            points: 0,
            text: { en: 'Delete the file and forget about it', tr: 'Dosyayı sil ve unut', fr: 'Supprimer le fichier et oublier', de: 'Die Datei löschen und vergessen', es: 'Borrar el archivo y olvidarse', ru: 'Удалить файл и забыть' },
            why: {
              en: 'Copies may already exist, and you lose the record of who saw it.',
              tr: 'Kopyaları zaten olabilir ve kimin gördüğünün kaydını kaybedersin.',
              fr: 'Des copies existent peut-être déjà, et tu perds la trace de qui l’a vu.',
              de: 'Vielleicht gibt es schon Kopien, und du verlierst die Aufzeichnung, wer sie gesehen hat.',
              es: 'Puede que ya haya copias y pierdes el registro de quién lo vio.',
              ru: 'Копии могут уже существовать, а вы потеряете данные о том, кто его видел.',
            },
          },
        ],
      },
      {
        situation: {
          en: 'The file’s history shows 40 views from unknown accounts.',
          tr: 'Dosya geçmişi bilinmeyen hesaplardan 40 görüntüleme gösteriyor.',
          fr: 'L’historique montre 40 consultations par des comptes inconnus.',
          de: 'Der Verlauf der Datei zeigt 40 Aufrufe von unbekannten Konten.',
          es: 'El historial del archivo muestra 40 visitas de cuentas desconocidas.',
          ru: 'История файла показывает 40 просмотров с неизвестных аккаунтов.',
        },
        options: [
          {
            points: 3,
            text: { en: 'Write down what was in it, how long it was public, and who viewed it', tr: 'İçinde ne olduğunu, ne kadar süre açık kaldığını ve kimin gördüğünü not et', fr: 'Noter ce qu’il contenait, combien de temps il était public et qui l’a vu', de: 'Aufschreiben, was drinstand, wie lange sie öffentlich war und wer sie angesehen hat', es: 'Anotar qué contenía, cuánto tiempo estuvo público y quién lo vio', ru: 'Записать, что в нём было, сколько он был открыт и кто его смотрел' },
            why: {
              en: 'These facts decide who must be told and how serious it is.',
              tr: 'Kime haber verileceğine ve durumun ne kadar ciddi olduğuna bu bilgiler karar verir.',
              fr: 'Ces faits décident qui prévenir et la gravité de la situation.',
              de: 'Diese Fakten entscheiden, wer informiert werden muss und wie ernst es ist.',
              es: 'Estos datos deciden a quién hay que avisar y lo grave que es.',
              ru: 'Эти факты определяют, кого нужно уведомить и насколько всё серьёзно.',
            },
          },
          {
            points: 1,
            text: { en: 'Message the unknown viewers and ask them to delete it', tr: 'Bilinmeyen görüntüleyenlere yazıp silmelerini iste', fr: 'Écrire aux inconnus pour leur demander de le supprimer', de: 'Den unbekannten Betrachtern schreiben und sie bitten, sie zu löschen', es: 'Escribir a los desconocidos y pedirles que lo borren', ru: 'Написать неизвестным зрителям и попросить удалить файл' },
            why: {
              en: 'Polite, but you cannot check that they did, and it may draw more attention.',
              tr: 'Kibar ama yapıp yapmadıklarını kontrol edemezsin ve daha çok dikkat çekebilir.',
              fr: 'Poli, mais invérifiable, et cela peut attirer plus d’attention.',
              de: 'Höflich, aber du kannst nicht prüfen, ob sie es getan haben, und es kann mehr Aufmerksamkeit erregen.',
              es: 'Educado, pero no puedes comprobar que lo hicieron y puede llamar más la atención.',
              ru: 'Вежливо, но проверить это нельзя, а внимание может только вырасти.',
            },
          },
          {
            points: 0,
            text: { en: 'Assume nobody important saw it', tr: 'Önemli kimsenin görmediğini varsay', fr: 'Supposer que personne d’important ne l’a vu', de: 'Annehmen, dass es niemand Wichtiges gesehen hat', es: 'Suponer que nadie importante lo vio', ru: 'Решить, что никто важный его не видел' },
            why: {
              en: 'Phone numbers of children are exactly what scammers look for.',
              tr: 'Çocukların telefon numaraları tam da dolandırıcıların aradığı şeydir.',
              fr: 'Les numéros d’enfants sont exactement ce que cherchent les escrocs.',
              de: 'Telefonnummern von Kindern sind genau das, wonach Betrüger suchen.',
              es: 'Los teléfonos de menores son justo lo que buscan los estafadores.',
              ru: 'Номера телефонов детей — именно то, что ищут мошенники.',
            },
          },
        ],
      },
      {
        situation: { en: 'Who needs to know?', tr: 'Kimin bilmesi gerekiyor?', fr: 'Qui doit être informé ?', de: 'Wer muss Bescheid wissen?', es: '¿Quién tiene que saberlo?', ru: 'Кого нужно уведомить?' },
        options: [
          {
            points: 3,
            text: { en: 'The school’s data-protection officer and the families concerned', tr: 'Okulun veri koruma sorumlusu ve ilgili aileler', fr: 'Le délégué à la protection des données de l’école et les familles concernées', de: 'Der Datenschutzbeauftragte der Schule und die betroffenen Familien', es: 'El delegado de protección de datos del colegio y las familias afectadas', ru: 'Ответственного за защиту данных в школе и затронутые семьи' },
            why: {
              en: 'Under the GDPR a risky leak must be reported within 72 hours, and families can then watch for scam calls.',
              tr: 'KVKK/GDPR’a göre riskli bir sızıntı 72 saat içinde bildirilmelidir; aileler de dolandırıcı aramalara karşı dikkatli olabilir.',
              fr: 'Selon le RGPD, une fuite à risque doit être signalée sous 72 heures, et les familles peuvent se méfier des appels.',
              de: 'Nach der DSGVO muss ein riskantes Datenleck innerhalb von 72 Stunden gemeldet werden, und Familien können dann auf Betrugsanrufe achten.',
              es: 'Según el RGPD, una fuga de riesgo debe notificarse en 72 horas, y así las familias pueden estar atentas a llamadas fraudulentas.',
              ru: 'По GDPR о рискованной утечке нужно сообщить в течение 72 часов, а семьи смогут остерегаться мошеннических звонков.',
            },
          },
          {
            points: 1,
            text: { en: 'Only the teachers', tr: 'Sadece öğretmenler', fr: 'Seulement les enseignants', de: 'Nur die Lehrkräfte', es: 'Solo el profesorado', ru: 'Только учителей' },
            why: {
              en: 'A start, but the people whose numbers leaked have a right to know.',
              tr: 'Bir başlangıç ama numaraları sızan kişilerin bilme hakkı var.',
              fr: 'Un début, mais les personnes concernées ont le droit de savoir.',
              de: 'Ein Anfang, aber die Menschen, deren Nummern geleakt wurden, haben ein Recht darauf, es zu erfahren.',
              es: 'Es un comienzo, pero las personas cuyos números se filtraron tienen derecho a saberlo.',
              ru: 'Это начало, но люди, чьи номера утекли, имеют право знать.',
            },
          },
          {
            points: 0,
            text: { en: 'Nobody, to protect the school’s name', tr: 'Hiç kimse, okulun adını korumak için', fr: 'Personne, pour protéger le nom de l’école', de: 'Niemanden, um den Ruf der Schule zu schützen', es: 'Nadie, para proteger el nombre del colegio', ru: 'Никого, чтобы защитить репутацию школы' },
            why: {
              en: 'Hiding a leak can break the law and leaves families unprotected.',
              tr: 'Bir sızıntıyı saklamak yasaya aykırı olabilir ve aileleri korumasız bırakır.',
              fr: 'Cacher une fuite peut être illégal et laisse les familles sans protection.',
              de: 'Ein Datenleck zu verschweigen kann gegen das Gesetz verstoßen und lässt Familien ungeschützt.',
              es: 'Ocultar una fuga puede ser ilegal y deja a las familias sin protección.',
              ru: 'Сокрытие утечки может нарушать закон и оставляет семьи без защиты.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'wifi',
    title: { en: 'The free Wi-Fi at the science fair', tr: 'Bilim fuarındaki ücretsiz Wi-Fi', fr: 'Le Wi-Fi gratuit de l’expo-sciences', de: 'Das kostenlose WLAN auf der Wissenschaftsmesse', es: 'El Wi-Fi gratis de la feria de ciencias', ru: 'Бесплатный Wi-Fi на научной ярмарке' },
    intro: {
      en: 'During the science fair a new network appears: "School_Free_WiFi". The real guest network is "School-Guest".',
      tr: 'Bilim fuarı sırasında yeni bir ağ çıkıyor: "School_Free_WiFi". Gerçek misafir ağı "School-Guest".',
      fr: 'Pendant l’expo-sciences, un nouveau réseau apparaît : « School_Free_WiFi ». Le vrai réseau invité est « School-Guest ».',
      de: 'Während der Wissenschaftsmesse taucht ein neues Netzwerk auf: „School_Free_WiFi“. Das echte Gästenetz heißt „School-Guest“.',
      es: 'Durante la feria de ciencias aparece una red nueva: «School_Free_WiFi». La red de invitados de verdad es «School-Guest».',
      ru: 'Во время научной ярмарки появляется новая сеть: «School_Free_WiFi». Настоящая гостевая сеть называется «School-Guest».',
    },
    stages: [
      {
        situation: { en: 'What do you do?', tr: 'Ne yaparsın?', fr: 'Que fais-tu ?', de: 'Was tust du?', es: '¿Qué haces?', ru: 'Что вы сделаете?' },
        options: [
          {
            points: 3,
            text: { en: 'Announce that only "School-Guest" is the school’s network', tr: 'Okulun ağının sadece "School-Guest" olduğunu duyur', fr: 'Annoncer que seul « School-Guest » est le réseau de l’école', de: 'Ansagen, dass nur „School-Guest“ das Netz der Schule ist', es: 'Anunciar que solo «School-Guest» es la red del colegio', ru: 'Объявить, что сеть школы — только «School-Guest»' },
            why: {
              en: 'A fake hotspot can watch or change what people do online. Warning visitors protects them at once.',
              tr: 'Sahte bir erişim noktası insanların çevrimiçi yaptıklarını izleyebilir veya değiştirebilir. Ziyaretçileri uyarmak onları hemen korur.',
              fr: 'Un faux point d’accès peut espionner ou modifier ce que font les gens. Prévenir les protège tout de suite.',
              de: 'Ein gefälschter Hotspot kann beobachten oder verändern, was Leute online tun. Eine Warnung schützt die Besucher sofort.',
              es: 'Un punto de acceso falso puede espiar o cambiar lo que la gente hace en internet. Avisar a los visitantes les protege al momento.',
              ru: 'Поддельная точка доступа может следить за тем, что люди делают в сети, или подменять это. Предупреждение сразу защищает посетителей.',
            },
          },
          {
            points: 1,
            text: { en: 'Mention it to the IT teacher after the fair', tr: 'Fuardan sonra bilişim öğretmenine söyle', fr: 'En parler au prof d’informatique après l’expo', de: 'Es nach der Messe dem Informatiklehrer sagen', es: 'Comentárselo al profe de informática después de la feria', ru: 'Сказать учителю информатики после ярмарки' },
            why: {
              en: 'Good to report, but by then many visitors may have connected.',
              tr: 'Bildirmek iyi ama o zamana kadar birçok ziyaretçi bağlanmış olabilir.',
              fr: 'Bien de le signaler, mais d’ici là beaucoup se seront connectés.',
              de: 'Gut, es zu melden, aber bis dahin haben sich vielleicht viele Besucher verbunden.',
              es: 'Bien por avisar, pero para entonces muchos visitantes se habrán conectado.',
              ru: 'Сообщить правильно, но к тому времени многие посетители уже подключатся.',
            },
          },
          {
            points: 0,
            text: { en: 'Connect to it to test the speed', tr: 'Hızını denemek için bağlan', fr: 'S’y connecter pour tester la vitesse', de: 'Sich verbinden, um die Geschwindigkeit zu testen', es: 'Conectarse para probar la velocidad', ru: 'Подключиться, чтобы проверить скорость' },
            why: {
              en: 'You hand your own traffic to whoever runs it.',
              tr: 'Kendi trafiğini onu kim çalıştırıyorsa ona teslim edersin.',
              fr: 'Tu donnes ton propre trafic à celui qui le contrôle.',
              de: 'Du gibst deinen eigenen Datenverkehr dem, der es betreibt.',
              es: 'Entregas tu propio tráfico a quien la controle.',
              ru: 'Вы отдаёте свой трафик тому, кто управляет этой сетью.',
            },
          },
        ],
      },
      {
        situation: {
          en: 'Behind the stage someone finds a small box with an antenna, plugged into a socket.',
          tr: 'Biri sahnenin arkasında prize takılı, antenli küçük bir kutu buluyor.',
          fr: 'Derrière la scène, quelqu’un trouve un petit boîtier avec une antenne, branché sur une prise.',
          de: 'Hinter der Bühne findet jemand eine kleine Box mit Antenne, die in einer Steckdose steckt.',
          es: 'Detrás del escenario alguien encuentra una cajita con antena enchufada a la corriente.',
          ru: 'За сценой кто-то находит маленькую коробку с антенной, включённую в розетку.',
        },
        options: [
          {
            points: 3,
            text: { en: 'Photograph it, unplug its power and hand it to IT', tr: 'Fotoğrafını çek, fişini çek ve bilişime teslim et', fr: 'Le photographier, le débrancher et le remettre à l’informatique', de: 'Sie fotografieren, den Stecker ziehen und sie der IT übergeben', es: 'Fotografiarla, desenchufarla y entregarla a informática', ru: 'Сфотографировать её, выдернуть из розетки и передать в ИТ-отдел' },
            why: {
              en: 'The fake network stops, and the device is kept as evidence.',
              tr: 'Sahte ağ durur ve cihaz kanıt olarak saklanır.',
              fr: 'Le faux réseau s’arrête et l’appareil est gardé comme preuve.',
              de: 'Das falsche Netz verschwindet, und das Gerät bleibt als Beweis erhalten.',
              es: 'La red falsa se apaga y el aparato se guarda como prueba.',
              ru: 'Поддельная сеть пропадает, а устройство сохраняется как улика.',
            },
          },
          {
            points: 1,
            text: { en: 'Leave it and keep an eye on it', tr: 'Bırak ve göz kulak ol', fr: 'Le laisser et le surveiller', de: 'Sie dort lassen und im Auge behalten', es: 'Dejarla ahí y vigilarla', ru: 'Оставить её и присматривать' },
            why: {
              en: 'Visitors stay at risk the whole time it runs.',
              tr: 'Çalıştığı sürece ziyaretçiler risk altında kalır.',
              fr: 'Les visiteurs restent en danger tant qu’il fonctionne.',
              de: 'Die Besucher bleiben in Gefahr, solange sie läuft.',
              es: 'Los visitantes siguen en peligro mientras funcione.',
              ru: 'Пока она работает, посетители в опасности.',
            },
          },
          {
            points: 0,
            text: { en: 'Plug it into a school laptop to look inside', tr: 'İçine bakmak için bir okul dizüstüne tak', fr: 'Le brancher sur un portable de l’école pour voir dedans', de: 'Sie an einen Schullaptop anschließen, um hineinzuschauen', es: 'Conectarla a un portátil del colegio para ver qué tiene', ru: 'Подключить её к школьному ноутбуку, чтобы посмотреть, что внутри' },
            why: {
              en: 'Unknown devices can attack the computer they are plugged into.',
              tr: 'Bilinmeyen cihazlar takıldıkları bilgisayara saldırabilir.',
              fr: 'Un appareil inconnu peut attaquer l’ordinateur où on le branche.',
              de: 'Unbekannte Geräte können den Computer angreifen, an den sie angeschlossen werden.',
              es: 'Los aparatos desconocidos pueden atacar el ordenador al que se conectan.',
              ru: 'Неизвестные устройства могут атаковать компьютер, к которому их подключили.',
            },
          },
        ],
      },
      {
        situation: {
          en: 'Some visitors logged in to their social apps on the fake network.',
          tr: 'Bazı ziyaretçiler sahte ağda sosyal uygulamalarına giriş yaptı.',
          fr: 'Certains visiteurs se sont connectés à leurs réseaux sociaux via le faux réseau.',
          de: 'Einige Besucher haben sich über das falsche Netz in ihre sozialen Apps eingeloggt.',
          es: 'Algunos visitantes entraron en sus redes sociales desde la red falsa.',
          ru: 'Некоторые посетители вошли в свои соцсети через поддельную сеть.',
        },
        options: [
          {
            points: 3,
            text: { en: 'Tell them to change those passwords and turn on two-step verification', tr: 'O şifreleri değiştirmelerini ve iki adımlı doğrulamayı açmalarını söyle', fr: 'Leur dire de changer ces mots de passe et d’activer la validation en deux étapes', de: 'Ihnen sagen, sie sollen diese Passwörter ändern und die Bestätigung in zwei Schritten einschalten', es: 'Decirles que cambien esas contraseñas y activen la verificación en dos pasos', ru: 'Сказать им сменить эти пароли и включить двухэтапную проверку' },
            why: {
              en: 'Even if a password was caught, it becomes useless.',
              tr: 'Bir şifre yakalanmış olsa bile işe yaramaz hale gelir.',
              fr: 'Même si un mot de passe a été capté, il devient inutile.',
              de: 'Selbst wenn ein Passwort abgefangen wurde, wird es nutzlos.',
              es: 'Aunque se haya capturado una contraseña, deja de servir.',
              ru: 'Даже если пароль перехватили, он станет бесполезным.',
            },
          },
          {
            points: 1,
            text: { en: 'Tell them it is fine because the apps use HTTPS', tr: 'Uygulamalar HTTPS kullandığı için sorun olmadığını söyle', fr: 'Leur dire que tout va bien grâce au HTTPS', de: 'Ihnen sagen, es sei alles in Ordnung, weil die Apps HTTPS nutzen', es: 'Decirles que no pasa nada porque las apps usan HTTPS', ru: 'Сказать, что всё в порядке, потому что приложения используют HTTPS' },
            why: {
              en: 'HTTPS helps a lot, but a fake login page on the hotspot could still have caught passwords.',
              tr: 'HTTPS çok yardımcı olur ama erişim noktasındaki sahte bir giriş sayfası yine de şifreleri yakalamış olabilir.',
              fr: 'Le HTTPS aide beaucoup, mais une fausse page de connexion a pu capter des mots de passe.',
              de: 'HTTPS hilft sehr, aber eine gefälschte Anmeldeseite im Hotspot könnte trotzdem Passwörter abgefangen haben.',
              es: 'HTTPS ayuda mucho, pero una página de inicio de sesión falsa en ese punto de acceso pudo capturar contraseñas.',
              ru: 'HTTPS очень помогает, но поддельная страница входа в этой сети всё равно могла перехватить пароли.',
            },
          },
          {
            points: 0,
            text: { en: 'Say nothing, to avoid panic', tr: 'Panik olmasın diye bir şey söyleme', fr: 'Ne rien dire, pour éviter la panique', de: 'Nichts sagen, um Panik zu vermeiden', es: 'No decir nada para evitar el pánico', ru: 'Ничего не говорить, чтобы не было паники' },
            why: {
              en: 'People cannot protect accounts they do not know are at risk.',
              tr: 'İnsanlar risk altında olduğunu bilmedikleri hesapları koruyamaz.',
              fr: 'On ne peut pas protéger un compte dont on ignore qu’il est en danger.',
              de: 'Niemand kann Konten schützen, von denen er nicht weiß, dass sie in Gefahr sind.',
              es: 'Nadie puede proteger cuentas si no sabe que están en peligro.',
              ru: 'Нельзя защитить аккаунт, если не знаешь, что он под угрозой.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'voice',
    title: { en: 'The director’s urgent voice message', tr: 'Müdürün acil sesli mesajı', fr: 'Le message vocal urgent du directeur', de: 'Die dringende Sprachnachricht des Direktors', es: 'El mensaje de voz urgente del director', ru: 'Срочное голосовое сообщение директора' },
    intro: {
      en: 'The school secretary gets a voice message that sounds exactly like the director: "Buy €500 of gift cards for a supplier. Urgent. Don’t tell anyone."',
      tr: 'Okul sekreteri, tam müdürün sesine benzeyen bir sesli mesaj alıyor: "Bir tedarikçi için 500 € hediye kartı al. Acil. Kimseye söyleme."',
      fr: 'La secrétaire reçoit un message vocal qui a exactement la voix du directeur : « Achetez 500 € de cartes cadeaux pour un fournisseur. Urgent. N’en parlez à personne. »',
      de: 'Die Schulsekretärin bekommt eine Sprachnachricht, die genau wie der Direktor klingt: „Kaufen Sie Geschenkkarten für 500 € für einen Lieferanten. Dringend. Sagen Sie es niemandem.“',
      es: 'La secretaria del colegio recibe un mensaje de voz que suena igual que el director: «Compre 500 € en tarjetas regalo para un proveedor. Es urgente. No se lo diga a nadie».',
      ru: 'Секретарь школы получает голосовое сообщение точь-в-точь голосом директора: «Купите подарочные карты на 500 € для поставщика. Срочно. Никому не говорите».',
    },
    stages: [
      {
        situation: { en: 'What should the secretary do?', tr: 'Sekreter ne yapmalı?', fr: 'Que doit faire la secrétaire ?', de: 'Was sollte die Sekretärin tun?', es: '¿Qué debería hacer la secretaria?', ru: 'Что должна сделать секретарь?' },
        options: [
          {
            points: 3,
            text: { en: 'Call the director back on the number already saved', tr: 'Müdürü zaten kayıtlı olan numaradan geri ara', fr: 'Rappeler le directeur au numéro déjà enregistré', de: 'Den Direktor unter der bereits gespeicherten Nummer zurückrufen', es: 'Llamar al director al número que ya tiene guardado', ru: 'Перезвонить директору по уже сохранённому номеру' },
            why: {
              en: 'Voices can be faked with AI. A call to a number you already trust cannot.',
              tr: 'Sesler yapay zekâyla taklit edilebilir. Zaten güvendiğin bir numarayı aramak taklit edilemez.',
              fr: 'Une voix peut être imitée par l’IA. Un appel à un numéro de confiance, non.',
              de: 'Stimmen lassen sich mit KI fälschen. Ein Anruf bei einer Nummer, der du schon vertraust, nicht.',
              es: 'Las voces se pueden falsificar con IA. Una llamada a un número de confianza, no.',
              ru: 'Голос можно подделать с помощью ИИ. Звонок на номер, которому вы уже доверяете, — нельзя.',
            },
          },
          {
            points: 1,
            text: { en: 'Reply to the message: "Is this really you?"', tr: 'Mesaja yanıt ver: "Gerçekten sen misin?"', fr: 'Répondre au message : « C’est vraiment vous ? »', de: 'Auf die Nachricht antworten: „Sind Sie das wirklich?“', es: 'Responder al mensaje: «¿De verdad es usted?»', ru: 'Ответить на сообщение: «Это правда вы?»' },
            why: {
              en: 'The scammer will simply say yes. Check through a different channel.',
              tr: 'Dolandırıcı sadece evet der. Farklı bir kanaldan kontrol et.',
              fr: 'L’escroc répondra simplement oui. Vérifie par un autre canal.',
              de: 'Der Betrüger sagt einfach Ja. Prüfe es über einen anderen Weg.',
              es: 'El estafador simplemente dirá que sí. Compruébalo por otro canal.',
              ru: 'Мошенник просто ответит «да». Проверяйте через другой канал.',
            },
          },
          {
            points: 0,
            text: { en: 'Buy the cards: the voice sounds real', tr: 'Kartları al: ses gerçek gibi', fr: 'Acheter les cartes : la voix semble vraie', de: 'Die Karten kaufen: Die Stimme klingt echt', es: 'Comprar las tarjetas: la voz parece real', ru: 'Купить карты: голос звучит по-настоящему' },
            why: {
              en: 'Urgency, secrecy and gift cards together are a classic scam.',
              tr: 'Aciliyet, gizlilik ve hediye kartları bir arada klasik bir dolandırıcılıktır.',
              fr: 'Urgence, secret et cartes cadeaux : c’est une arnaque classique.',
              de: 'Eile, Geheimhaltung und Geschenkkarten zusammen sind ein klassischer Betrug.',
              es: 'Prisa, secreto y tarjetas regalo juntos son una estafa clásica.',
              ru: 'Спешка, секретность и подарочные карты вместе — классическое мошенничество.',
            },
          },
        ],
      },
      {
        situation: {
          en: 'The director never sent it. The same number is now calling other staff.',
          tr: 'Müdür bunu hiç göndermedi. Aynı numara şimdi diğer personeli arıyor.',
          fr: 'Le directeur n’a rien envoyé. Le même numéro appelle maintenant d’autres collègues.',
          de: 'Der Direktor hat sie nie geschickt. Dieselbe Nummer ruft jetzt anderes Personal an.',
          es: 'El director nunca lo envió. El mismo número está llamando ahora a otros compañeros.',
          ru: 'Директор ничего не отправлял. Тот же номер теперь звонит другим сотрудникам.',
        },
        options: [
          {
            points: 3,
            text: { en: 'Warn all staff at once and share the number', tr: 'Tüm personeli hemen uyar ve numarayı paylaş', fr: 'Prévenir tout le personnel tout de suite et partager le numéro', de: 'Sofort das ganze Personal warnen und die Nummer weitergeben', es: 'Avisar a todo el personal enseguida y compartir el número', ru: 'Сразу предупредить всех сотрудников и сообщить номер' },
            why: {
              en: 'Everyone can recognise the trick before it reaches them.',
              tr: 'Herkes hile kendisine ulaşmadan onu tanıyabilir.',
              fr: 'Chacun peut reconnaître la ruse avant d’être visé.',
              de: 'So kann jeder den Trick erkennen, bevor er ihn erreicht.',
              es: 'Así todos pueden reconocer el truco antes de que les llegue.',
              ru: 'Так каждый узнает уловку раньше, чем она до него доберётся.',
            },
          },
          {
            points: 1,
            text: { en: 'Block the number on the secretary’s phone', tr: 'Numarayı sekreterin telefonunda engelle', fr: 'Bloquer le numéro sur le téléphone de la secrétaire', de: 'Die Nummer auf dem Telefon der Sekretärin sperren', es: 'Bloquear el número en el teléfono de la secretaria', ru: 'Заблокировать номер на телефоне секретаря' },
            why: {
              en: 'It protects one phone, but the others are still being called.',
              tr: 'Bir telefonu korur ama diğerleri hâlâ aranıyor.',
              fr: 'Cela protège un téléphone, mais les autres sont toujours appelés.',
              de: 'Das schützt ein Telefon, aber die anderen werden weiter angerufen.',
              es: 'Protege un teléfono, pero a los demás les siguen llamando.',
              ru: 'Это защитит один телефон, но другим продолжат звонить.',
            },
          },
          {
            points: 0,
            text: { en: 'Wait to see if anyone falls for it', tr: 'Birinin kanıp kanmayacağını görmek için bekle', fr: 'Attendre de voir si quelqu’un se fait avoir', de: 'Abwarten, ob jemand darauf hereinfällt', es: 'Esperar a ver si alguien pica', ru: 'Подождать и посмотреть, попадётся ли кто-нибудь' },
            why: {
              en: 'Waiting turns a near-miss into a real loss.',
              tr: 'Beklemek, kıl payı atlatılan bir olayı gerçek bir kayba dönüştürür.',
              fr: 'Attendre transforme un incident évité en vraie perte.',
              de: 'Abwarten macht aus einem Beinahe-Vorfall einen echten Verlust.',
              es: 'Esperar convierte un susto en una pérdida real.',
              ru: 'Ожидание превращает почти предотвращённый случай в настоящую потерю.',
            },
          },
        ],
      },
      {
        situation: { en: 'How do you stop this next time?', tr: 'Bir dahaki sefere bunu nasıl önlersin?', fr: 'Comment l’éviter la prochaine fois ?', de: 'Wie verhinderst du das beim nächsten Mal?', es: '¿Cómo lo evitas la próxima vez?', ru: 'Как предотвратить это в следующий раз?' },
        options: [
          {
            points: 3,
            text: { en: 'Agree a rule: money requests are always checked by calling a known number', tr: 'Bir kural koy: para talepleri her zaman bilinen bir numara aranarak kontrol edilir', fr: 'Fixer une règle : toute demande d’argent est vérifiée en appelant un numéro connu', de: 'Eine Regel vereinbaren: Geldanfragen werden immer durch einen Anruf bei einer bekannten Nummer geprüft', es: 'Acordar una norma: las peticiones de dinero siempre se comprueban llamando a un número conocido', ru: 'Ввести правило: просьбы о деньгах всегда проверяются звонком на известный номер' },
            why: {
              en: 'A simple habit beats even a perfect fake voice.',
              tr: 'Basit bir alışkanlık, kusursuz sahte bir sesi bile yener.',
              fr: 'Une simple habitude bat même une voix parfaitement imitée.',
              de: 'Eine einfache Gewohnheit schlägt sogar eine perfekt gefälschte Stimme.',
              es: 'Un hábito sencillo gana incluso a una voz falsa perfecta.',
              ru: 'Простая привычка побеждает даже идеально подделанный голос.',
            },
          },
          {
            points: 1,
            text: { en: 'Ban voice messages at school', tr: 'Okulda sesli mesajları yasakla', fr: 'Interdire les messages vocaux à l’école', de: 'Sprachnachrichten an der Schule verbieten', es: 'Prohibir los mensajes de voz en el colegio', ru: 'Запретить голосовые сообщения в школе' },
            why: {
              en: 'The scam would just move to e-mail or texts. Checking is what works.',
              tr: 'Dolandırıcılık sadece e-postaya veya mesajlara taşınır. İşe yarayan kontrol etmektir.',
              fr: 'L’arnaque passerait aux e-mails ou SMS. C’est la vérification qui marche.',
              de: 'Der Betrug würde einfach zu E-Mails oder SMS wechseln. Was wirkt, ist Nachprüfen.',
              es: 'La estafa simplemente pasaría al correo o a los SMS. Lo que funciona es comprobar.',
              ru: 'Мошенники просто перейдут на почту или SMS. Работает именно проверка.',
            },
          },
          {
            points: 0,
            text: { en: 'Nothing: it did not work this time', tr: 'Hiçbir şey: bu sefer işe yaramadı', fr: 'Rien : ça n’a pas marché cette fois', de: 'Nichts: Diesmal hat es ja nicht geklappt', es: 'Nada: esta vez no ha funcionado', ru: 'Ничего: в этот раз не сработало' },
            why: {
              en: 'Scammers try again, often with a better story.',
              tr: 'Dolandırıcılar tekrar dener, çoğu zaman daha iyi bir hikâyeyle.',
              fr: 'Les escrocs recommencent, souvent avec une meilleure histoire.',
              de: 'Betrüger versuchen es wieder, oft mit einer besseren Geschichte.',
              es: 'Los estafadores lo vuelven a intentar, a menudo con una historia mejor.',
              ru: 'Мошенники пробуют снова, часто с более убедительной историей.',
            },
          },
        ],
      },
    ],
  },
]
