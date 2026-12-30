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
  }
};
