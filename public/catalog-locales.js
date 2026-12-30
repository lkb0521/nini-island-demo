'use strict';

// Keep the IDs and texture order in sync with seed.js.
const catalogLocales = {
  en: {
    products: {
      1: {
        name: 'Strawberry Mochi Cat',
        desc: 'A little red strawberry sits on this kitty’s head. Press those round cheeks and watch them slowly plump back up.',
        size: 'About 8 cm', sound: 'Quiet'
      },
      2: {
        name: 'Peach Bead Ball',
        desc: 'Squeeze slowly and feel pink and white beads roll between your fingers. Listen for the tiny clicks as they tumble.',
        size: 'About 6.5 cm', sound: 'Bead clicks'
      },
      3: {
        name: 'Lavender Galaxy Slime',
        desc: 'Pour a lilac night sky into your palm. Stretch it wide to see tiny gold stars drift through the glitter.',
        size: 'About 120 ml', sound: 'Soft pops'
      },
      4: {
        name: 'Buttered Toast',
        desc: 'A thick slice of toast with firm, golden edges. Press the soft center and wait for that smile to puff back up.',
        size: 'About 8 cm', sound: 'Quiet'
      },
      5: {
        name: 'Ocean Jelly Ball',
        desc: 'Hold a little ocean in your hand. Roll this clear blue ball to see the tiny sea charms inside, then squeeze it into new shapes.',
        size: 'About 6 cm', sound: 'Quiet'
      },
      6: {
        name: 'Little Butter Star',
        desc: 'Five plump points and a sunny smile. This soft, springy star makes a sweet companion for movie night.',
        size: 'About 7 cm', sound: 'Quiet'
      },
      7: {
        name: 'Mint Cloud Slime',
        desc: 'A fluffy swirl of mint green and milky white. Fold and stretch the two colors until they blend into a soft pastel green.',
        size: 'About 120 ml', sound: 'Soft rustle'
      },
      8: {
        name: 'Pink Kitty Paw',
        desc: 'A snowy white paw with little pink toe beans. Press them one at a time and feel each one bounce right back.',
        size: 'About 7 cm', sound: 'Quiet'
      },
      9: {
        name: 'Grape Pop Ball',
        desc: 'A cluster of plump little grapes. Close your hand around the ball and feel the beads shift one by one with a gentle click.',
        size: 'About 6.5 cm', sound: 'Light clicks'
      },
      10: {
        name: 'Strawberry Cream Roll',
        desc: 'A swirl of cream wrapped in berry-pink sponge. Slowly flatten the soft center, then let go and watch it curl back into shape.',
        size: 'About 8 cm', sound: 'Quiet'
      },
      11: {
        name: 'Orange Soda Slime',
        desc: 'Clear and bright like freshly opened orange soda. Spread it out, fold in a little air and pop the bubbles with your fingertips.',
        size: 'About 120 ml', sound: 'Fizzy pops'
      },
      12: {
        name: 'Caramel Pudding Pup',
        desc: 'This little pudding pup wears a caramel cap. Give it a firm squeeze and feel it spring back as soon as you let go.',
        size: 'About 8 cm', sound: 'Quiet'
      }
    },
    banners: {
      1: {
        first: 'Squeeze', second: 'a smile!',
        subtitle: 'Handmade squishies, stress balls and slime.',
        button: 'Shop all',
        alt: 'A mochi cat, pink bead ball and yellow star floating on clouds'
      },
      2: {
        first: 'Bake Shop', second: 'Now Open!',
        subtitle: 'Pick a squishy toast, pudding or cake roll.',
        button: 'Bakery',
        alt: 'Soft dessert toys from the Nini Island bakery'
      },
      3: {
        first: 'Stretch', second: 'the stars!',
        subtitle: 'A sparkling galaxy in a jar of slime.',
        button: 'Shop slime',
        alt: 'Colorful glitter slime spilling from a clear jar'
      }
    },
    categories: {
      all: 'Shop all', squeeze: 'Squishies', ball: 'Stress balls', slime: 'Slime',
      new: 'New arrivals', bakery: 'Island bakery', sale: 'Sale'
    },
    feelTypes: [
      ['Soft', 'Slow to rise'],
      ['Crunchy', 'Tiny bead clicks'],
      ['Bouncy', 'Jiggles like jelly'],
      ['Silky', 'Cool and smooth'],
      ['Stretchy', 'Pull and fold'],
      ['Firm', 'A stronger squeeze']
    ]
  },
  ar: {
    products: {
      1: {
        name: 'قطة الموتشي بالفراولة',
        desc: 'تستقر حبة فراولة حمراء على رأس القطة. اضغط برفق على خدّيها ثم اتركهما وشاهدهما ينتفخان من جديد ببطء.',
        size: 'حوالي 8 سم', sound: 'هادئ'
      },
      2: {
        name: 'كرة خرز الخوخ',
        desc: 'اضغط على الكرة ببطء لتشعر بالخرز الوردي والأبيض يتدحرج بين أصابعك. أنصت لطقطقته الخفيفة مع كل ضغطة.',
        size: 'حوالي 6.5 سم', sound: 'طقطقة الخرز'
      },
      3: {
        name: 'سلايم المجرة البنفسجية',
        desc: 'اسكب في راحة يدك سماءً بنفسجية ومدّ السلايم برفق لترى النجوم الذهبية الصغيرة تسبح بين ذرات البريق.',
        size: 'حوالي 120 مل', sound: 'فرقعة خافتة'
      },
      4: {
        name: 'توست بالزبدة',
        desc: 'شريحة توست سميكة بحواف ذهبية متماسكة. اضغط على وسطها الطري وانتظر حتى تعود ابتسامتها شيئًا فشيئًا.',
        size: 'حوالي 8 سم', sound: 'هادئ'
      },
      5: {
        name: 'كرة البحر الهلامية',
        desc: 'بحر صغير في راحة يدك. دحرج الكرة الزرقاء الشفافة لتكتشف الزينة البحرية بداخلها وشكّلها كيفما تحب.',
        size: 'حوالي 6 سم', sound: 'هادئ'
      },
      6: {
        name: 'نجمة الكريمة',
        desc: 'خمسة أطراف مستديرة وابتسامة مشرقة. نجمة طرية ومرنة ترافقك وأنت تشاهد فيلمك المفضل.',
        size: 'حوالي 7 سم', sound: 'هادئ'
      },
      7: {
        name: 'سلايم غيمة النعناع',
        desc: 'غيمة بألوان النعناع والحليب. اطوِ السلايم ومدّه مرارًا حتى يمتزج اللونان ويتحوّلا إلى أخضر فاتح.',
        size: 'حوالي 120 مل', sound: 'حفيف خفيف'
      },
      8: {
        name: 'كف القطة الوردي',
        desc: 'كف أبيض صغير بوسائد وردية ناعمة. اضغط عليها بأطراف أصابعك واحدة تلو الأخرى وشاهد كل وسادة تعود إلى شكلها.',
        size: 'حوالي 7 سم', sound: 'هادئ'
      },
      9: {
        name: 'كرة حبات العنب',
        desc: 'عنقود صغير من حبات العنب الممتلئة. أطبق كفك حول الكرة لتشعر بالحبات تتحرك واحدة تلو الأخرى مع طقطقة خفيفة.',
        size: 'حوالي 6.5 سم', sound: 'طقطقة خفيفة'
      },
      10: {
        name: 'رول الفراولة بالكريمة',
        desc: 'طبقة كيك وردية تلتف حول الكريمة. اضغط على وسط اللفافة الطري ببطء ثم اتركها تستعيد شكلها الدائري.',
        size: 'حوالي 8 سم', sound: 'هادئ'
      },
      11: {
        name: 'سلايم صودا البرتقال',
        desc: 'شفاف وفوّار مثل صودا البرتقال. افرده برفق ثم اطوه ليحتبس قليل من الهواء في داخله وفرقع الفقاعات بأصابعك.',
        size: 'حوالي 120 مل', sound: 'فرقعة الفقاعات'
      },
      12: {
        name: 'جرو بودينغ الكراميل',
        desc: 'جرو صغير على شكل بودينغ تعلوه طبقة من الكراميل. يقاوم ضغطتك قليلًا ثم يرتدّ بسرعة حين ترخي قبضتك.',
        size: 'حوالي 8 سم', sound: 'هادئ'
      }
    },
    banners: {
      1: {
        first: 'اضغط', second: 'وابتسم!',
        subtitle: 'ألعاب سكويشي وكرات ضغط وسلايم مصنوعة يدويًا.',
        button: 'تسوّق الكل',
        alt: 'قطة الموتشي وكرة خرز وردية ونجمة صفراء تطفو فوق الغيوم'
      },
      2: {
        first: 'مخبزنا', second: 'فتح أبوابه!',
        subtitle: 'أي لعبة تفضّل اليوم، التوست أم البودينغ أم الكيك؟',
        button: 'المخبز',
        alt: 'ألعاب طرية على شكل حلويات من مخبز جزيرة نيني'
      },
      3: {
        first: 'مدّ السلايم', second: 'بين النجوم!',
        subtitle: 'مجرة متلألئة في علبة سلايم صغيرة.',
        button: 'السلايم',
        alt: 'سلايم لامع وملوّن ينساب من علبة شفافة'
      }
    },
    categories: {
      all: 'تسوّق الكل', squeeze: 'سكويشي', ball: 'كرات الضغط', slime: 'سلايم',
      new: 'وصل حديثًا', bakery: 'مخبز الجزيرة', sale: 'تخفيضات'
    },
    feelTypes: [
      ['طري', 'يعود ببطء لشكله'],
      ['مقرمش', 'طقطقة الخرز'],
      ['مرن', 'يهتز مثل الجيلي'],
      ['ناعم', 'بارد وانسيابي'],
      ['مطاطي', 'مدّه واطوه'],
      ['متماسك', 'لضغطة أقوى']
    ]
  },
  es: {
    products: {
      1: {
        name: 'Gatito mochi de fresa',
        desc: 'Este gatito lleva una fresa roja en la cabeza. Apriétale los mofletes y mira cómo vuelven a inflarse poquito a poco.',
        size: 'Unos 8 cm', sound: 'Silencioso'
      },
      2: {
        name: 'Pelota de melocotón',
        desc: 'Aprieta despacio y siente cómo ruedan las bolitas rosas y blancas entre tus dedos. ¿Oyes el clic que hacen al chocar?',
        size: 'Unos 6,5 cm', sound: 'Clics suaves'
      },
      3: {
        name: 'Slime galaxia lila',
        desc: 'Vierte un cielo de color lila en la palma de la mano. Estíralo y verás estrellitas doradas flotar entre destellos.',
        size: 'Unos 120 ml', sound: 'Burbujeo suave'
      },
      4: {
        name: 'Tostada con mantequilla',
        desc: 'Una rebanada gruesa de bordes dorados y firmes. Hunde el dedo en el centro esponjoso y espera a que vuelva a asomar la sonrisa.',
        size: 'Unos 8 cm', sound: 'Silencioso'
      },
      5: {
        name: 'Pelota gel océano',
        desc: 'Un trocito de mar en tu mano. Haz rodar esta pelota azul transparente para descubrir las figuritas marinas y dale la forma que quieras.',
        size: 'Unos 6 cm', sound: 'Silencioso'
      },
      6: {
        name: 'Estrellita de crema',
        desc: 'Cinco puntas redonditas y una sonrisa radiante. Esta estrella blandita y elástica te hará compañía mientras ves tu serie favorita.',
        size: 'Unos 7 cm', sound: 'Silencioso'
      },
      7: {
        name: 'Slime nube de menta',
        desc: 'Una nube de color verde menta y blanco leche. Dóblala y estírala hasta que los dos colores se fundan en un verde pastel.',
        size: 'Unos 120 ml', sound: 'Leve susurro'
      },
      8: {
        name: 'Patita de gato rosa',
        desc: 'Una patita blanca con almohadillas rosas. Presiónalas una a una con la punta de los dedos y mira cómo recuperan su forma.',
        size: 'Unos 7 cm', sound: 'Silencioso'
      },
      9: {
        name: 'Pelota de uvas',
        desc: 'Un racimo de uvas bien redondas. Cierra la mano y siente cómo se desplazan las bolitas una a una con un ligero chasquido.',
        size: 'Unos 6,5 cm', sound: 'Chasquidos'
      },
      10: {
        name: 'Rollito de fresa y nata',
        desc: 'Una espiral de nata envuelta en bizcocho rosa. Aplasta despacio el centro blandito y suéltalo para que vuelva a quedar redondo.',
        size: 'Unos 8 cm', sound: 'Silencioso'
      },
      11: {
        name: 'Slime de soda de naranja',
        desc: 'Tan brillante como un refresco de naranja recién abierto. Extiéndelo, dóblalo para atrapar un poco de aire y explota las burbujas con los dedos.',
        size: 'Unos 120 ml', sound: 'Burbujeo'
      },
      12: {
        name: 'Perrito de flan',
        desc: 'Este perrito de flan lleva un sombrero de caramelo. Ofrece un poco de resistencia al apretarlo y recupera su forma en cuanto lo sueltas.',
        size: 'Unos 8 cm', sound: 'Silencioso'
      }
    },
    banners: {
      1: {
        first: '¡Aprieta', second: 'y sonríe!',
        subtitle: 'Squishies, pelotas antiestrés y slime hechos a mano.',
        button: 'Ver todo',
        alt: 'Gatito mochi, pelota de bolitas rosas y estrella amarilla sobre las nubes'
      },
      2: {
        first: '¡Dulces', second: 'de juguete!',
        subtitle: 'Elige tu squishy de tostada, flan o rollito de fresa.',
        button: 'Pastelería',
        alt: 'Juguetes blanditos con forma de dulces de la pastelería de la isla'
      },
      3: {
        first: '¡Estira', second: 'la galaxia!',
        subtitle: 'Toda una galaxia brillante en un bote de slime.',
        button: 'Ver slime',
        alt: 'Slime de colores con destellos que sale de un bote transparente'
      }
    },
    categories: {
      all: 'Todos', squeeze: 'Squishies', ball: 'Antiestrés', slime: 'Slime',
      new: 'Novedades', bakery: 'Pastelería', sale: 'Ofertas'
    },
    feelTypes: [
      ['Blandito', 'Se infla despacio'],
      ['Crujiente', 'Bolitas que suenan'],
      ['Rebotón', 'Como gelatina'],
      ['Sedoso', 'Fresco y suave'],
      ['Elástico', 'Estira y amasa'],
      ['Firme', 'Aprieta con ganas']
    ]
  },
  fr: {
    products: {
      1: {
        name: 'Chat mochi à la fraise',
        desc: 'Ce chaton porte une fraise rouge sur la tête. Presse ses bonnes joues et regarde-les se regonfler tout doucement.',
        size: 'Env. 8 cm', sound: 'Silencieux'
      },
      2: {
        name: 'Balle pêche à perles',
        desc: 'Serre la balle tout doucement. Les petites perles roses et blanches roulent entre tes doigts et s’entrechoquent avec de petits clics.',
        size: 'Env. 6,5 cm', sound: 'Petits clics'
      },
      3: {
        name: 'Slime galaxie lilas',
        desc: 'Verse un ciel couleur lilas au creux de ta main. Étire-le pour voir les petites étoiles dorées flotter parmi les paillettes.',
        size: 'Env. 120 ml', sound: 'Petits pops'
      },
      4: {
        name: 'Tartine beurrée',
        desc: 'Une tranche bien épaisse aux bords fermes et dorés. Appuie sur le cœur moelleux et attends de voir le sourire réapparaître.',
        size: 'Env. 8 cm', sound: 'Silencieux'
      },
      5: {
        name: 'Balle gel océan',
        desc: 'Un petit bout de mer dans ta main. Fais rouler cette balle bleue translucide pour découvrir ses décors marins, puis déforme-la à volonté.',
        size: 'Env. 6 cm', sound: 'Silencieux'
      },
      6: {
        name: 'Étoile à la crème',
        desc: 'Cinq pointes rebondies et un grand sourire. Cette étoile toute douce et élastique te tient compagnie devant ta série préférée.',
        size: 'Env. 7 cm', sound: 'Silencieux'
      },
      7: {
        name: 'Slime nuage menthe',
        desc: 'Un nuage de vert menthe et de blanc laiteux. Plie-le et étire-le jusqu’à ce que les deux couleurs se fondent en un joli vert pastel.',
        size: 'Env. 120 ml', sound: 'Léger bruissement'
      },
      8: {
        name: 'Patte de chat rose',
        desc: 'Une patte blanche aux petits coussinets roses. Presse-les un par un du bout des doigts et regarde chacun reprendre sa forme.',
        size: 'Env. 7 cm', sound: 'Silencieux'
      },
      9: {
        name: 'Balle grappe de raisin',
        desc: 'Une grappe de raisin aux grains bien ronds. Referme la main et sens les billes glisser une à une avec un léger cliquetis.',
        size: 'Env. 6,5 cm', sound: 'Cliquetis'
      },
      10: {
        name: 'Roulé fraise et crème',
        desc: 'Une spirale de crème dans une génoise rose. Aplatis doucement le cœur moelleux, puis relâche pour le voir s’arrondir à nouveau.',
        size: 'Env. 8 cm', sound: 'Silencieux'
      },
      11: {
        name: 'Slime soda à l’orange',
        desc: 'Aussi pétillant qu’un soda à l’orange tout juste ouvert. Étale le slime, replie-le pour piéger de l’air et fais éclater les bulles du bout des doigts.',
        size: 'Env. 120 ml', sound: 'Pétillement'
      },
      12: {
        name: 'Chiot flan au caramel',
        desc: 'Un chiot en forme de flan coiffé de caramel. Il résiste un peu quand tu le serres et reprend aussitôt sa forme quand tu le lâches.',
        size: 'Env. 8 cm', sound: 'Silencieux'
      }
    },
    banners: {
      1: {
        first: 'Tout doux,', second: 'tout mou !',
        subtitle: 'Squishies, balles antistress et slime faits main.',
        button: 'Tout voir',
        alt: 'Chat mochi, balle à perles roses et étoile jaune sur des nuages'
      },
      2: {
        first: 'Gâteaux', second: 'à presser',
        subtitle: 'Quel squishy te tente ? Tartine, flan ou roulé ?',
        button: 'Pâtisserie',
        alt: 'Jouets tout doux en forme de desserts de la pâtisserie de l’île'
      },
      3: {
        first: 'Étire', second: 'les étoiles !',
        subtitle: 'Une galaxie scintillante dans un pot de slime.',
        button: 'Voir le slime',
        alt: 'Slime coloré et pailleté qui coule d’un pot transparent'
      }
    },
    categories: {
      all: 'Tout voir', squeeze: 'Squishies', ball: 'Balles antistress', slime: 'Slime',
      new: 'Nouveautés', bakery: 'Pâtisserie', sale: 'Promos'
    },
    feelTypes: [
      ['Moelleux', 'Se regonfle en douceur'],
      ['Craquant', 'Petits clics de billes'],
      ['Rebondi', 'Tremble comme un flan'],
      ['Soyeux', 'Frais et lisse'],
      ['Extensible', 'Étire et malaxe'],
      ['Ferme', 'Serre bien fort']
    ]
  }
};
