'use strict';
const original = {
  "revision": 0,
  "updatedAt": 0,
  "products": [
    {
      "id": 1,
      "name": "草莓糯米喵",
      "type": "squeeze",
      "price": 49,
      "feels": [
        1,
        3
      ],
      "fresh": true,
      "size": "约 8 cm",
      "sound": "安静",
      "desc": "一颗红草莓，稳稳顶在糯米喵的脑袋上。轻轻按住圆脸，再松开，看它一点一点变回胖乎乎的样子。",
      "bakery": false,
      "active": true,
      "discount": 10,
      "image": "../assets/p01.webp"
    },
    {
      "id": 2,
      "name": "桃桃珠珠球",
      "type": "ball",
      "price": 39,
      "feels": [
        2,
        6
      ],
      "size": "约 6.5 cm",
      "sound": "颗粒脆响",
      "desc": "一把粉白珠珠藏在透明的外皮里。用手掌慢慢推挤，感受珠子从指缝旁滚过，听一串细碎的咔嚓声。",
      "fresh": false,
      "bakery": false,
      "active": true,
      "discount": 10,
      "image": "../assets/p02.webp"
    },
    {
      "id": 3,
      "name": "紫梦星河史莱姆",
      "type": "slime",
      "price": 45,
      "feels": [
        4,
        5
      ],
      "fresh": true,
      "size": "约 120 ml",
      "sound": "轻微气泡声",
      "desc": "把一罐淡紫色的星空倒在手上。慢慢向两边拉开，金色小星星和细闪就像漂在透明的夜空里。",
      "bakery": false,
      "active": true,
      "discount": 10,
      "image": "../assets/p03.webp"
    },
    {
      "id": 4,
      "name": "早安黄油吐司",
      "type": "squeeze",
      "price": 35,
      "feels": [
        1,
        6
      ],
      "bakery": true,
      "size": "约 8 cm",
      "sound": "安静",
      "desc": "边缘烤成焦糖色的厚吐司，捏起来有一点扎实。按下松软的中间，再等笑脸慢慢鼓起来。",
      "fresh": false,
      "active": true,
      "discount": 10,
      "image": "../assets/p04.webp"
    },
    {
      "id": 5,
      "name": "蓝蓝海洋果冻球",
      "type": "ball",
      "price": 42,
      "feels": [
        4,
        3
      ],
      "size": "约 6 cm",
      "sound": "安静",
      "desc": "掌心里装着一小片浅海。透亮的蓝色球体随手变形，轻轻滚动就能看见里面的海洋小装饰。",
      "fresh": false,
      "bakery": false,
      "active": true,
      "discount": 10,
      "image": "../assets/p05.webp"
    },
    {
      "id": 6,
      "name": "奶油小星星",
      "type": "squeeze",
      "price": 29,
      "feels": [
        3,
        1
      ],
      "size": "约 7 cm",
      "sound": "安静",
      "desc": "五个圆嘟嘟的星角，一张永远在笑的小脸。软弹的手感很适合一边看剧，一边捏捏。",
      "fresh": false,
      "bakery": false,
      "active": true,
      "discount": 10,
      "image": "../assets/p06.webp"
    },
    {
      "id": 7,
      "name": "薄荷云朵史莱姆",
      "type": "slime",
      "price": 46,
      "feels": [
        5,
        1
      ],
      "size": "约 120 ml",
      "sound": "细微沙沙声",
      "desc": "薄荷绿和牛奶白绕成一朵云。反复揉合、拉开，看看两种颜色怎样慢慢变成柔和的浅绿色。",
      "fresh": false,
      "bakery": false,
      "active": true,
      "discount": 10,
      "image": "../assets/p07.webp"
    },
    {
      "id": 8,
      "name": "粉粉猫爪",
      "type": "squeeze",
      "price": 32,
      "feels": [
        3,
        1
      ],
      "fresh": true,
      "size": "约 7 cm",
      "sound": "安静",
      "desc": "白白的小爪子和一颗颗粉嫩的肉垫，可以轮流用指尖按压。每松开一颗，就看它弹回原位。",
      "bakery": false,
      "active": true,
      "discount": 10,
      "image": "../assets/p08.webp"
    },
    {
      "id": 9,
      "name": "葡萄啵啵球",
      "type": "ball",
      "price": 38,
      "feels": [
        2,
        6
      ],
      "size": "约 6.5 cm",
      "sound": "轻脆碰撞声",
      "desc": "饱满的小葡萄挤在一起。用掌心包住再收紧，密实的颗粒一颗颗挪动，手指也跟着活动起来。",
      "fresh": false,
      "bakery": false,
      "active": true,
      "discount": 10,
      "image": "../assets/p09.webp"
    },
    {
      "id": 10,
      "name": "草莓奶油蛋糕卷",
      "type": "squeeze",
      "price": 52,
      "feels": [
        1,
        3
      ],
      "bakery": true,
      "fresh": true,
      "size": "约 8 cm",
      "sound": "安静",
      "desc": "莓果粉的蛋糕裹着一圈奶油。用手指慢慢按扁柔软的卷心，松开后等它重新变圆。",
      "active": true,
      "discount": 10,
      "image": "../assets/p10.webp"
    },
    {
      "id": 11,
      "name": "橘子汽水史莱姆",
      "type": "slime",
      "price": 43,
      "feels": [
        4,
        5
      ],
      "size": "约 120 ml",
      "sound": "气泡轻响",
      "desc": "像刚打开的橘子汽水一样透亮。轻轻铺开，折进去一点空气，再用手指戳出小气泡。",
      "fresh": false,
      "bakery": false,
      "active": true,
      "discount": 10,
      "image": "../assets/p11.webp"
    },
    {
      "id": 12,
      "name": "焦糖布丁汪",
      "type": "squeeze",
      "price": 48,
      "feels": [
        3,
        6
      ],
      "bakery": true,
      "size": "约 7 cm",
      "sound": "安静",
      "desc": "头顶一层焦糖的小狗布丁。按下去有些阻力，松手时又弹得很干脆，适合喜欢反复抓握的人。",
      "fresh": false,
      "active": true,
      "discount": 10,
      "image": "../assets/p12.webp"
    }
  ],
  "banners": [
    {
      "id": 1,
      "image": "../assets/hero.webp",
      "active": true,
      "first": "捏一捏，",
      "second": "快乐冒泡！",
      "subtitle": "手作捏捏、解压球和史莱姆，等你来捏！",
      "category": "all",
      "button": "逛逛全部",
      "alt": "云朵上的草莓糯米猫、粉色珠珠解压球和奶黄星星捏捏",
      "sky": "#90dbfd",
      "accent": "#ffdf52"
    },
    {
      "id": 2,
      "image": "../assets/hero2.webp",
      "active": true,
      "first": "烘焙房，",
      "second": "软软开张！",
      "subtitle": "吐司、布丁、蛋糕卷，今天想捏哪一个？",
      "category": "bakery",
      "button": "逛烘焙房",
      "alt": "小岛烘焙房的甜点造型捏捏乐",
      "sky": "#fdd0d8",
      "accent": "#ffbdcb"
    },
    {
      "id": 3,
      "image": "../assets/hero3.webp",
      "active": true,
      "first": "拉一拉，",
      "second": "星光满手！",
      "subtitle": "把闪闪发亮的星河，揉进一罐史莱姆。",
      "category": "slime",
      "button": "逛史莱姆",
      "alt": "透明小罐和亮晶晶的彩色史莱姆",
      "sky": "#ddc4fa",
      "accent": "#e8ccff"
    }
  ],
  "categories": {
    "all": "全部商品",
    "squeeze": "捏捏乐",
    "ball": "解压球",
    "slime": "史莱姆",
    "new": "新品上岛",
    "bakery": "小岛烘焙房",
    "sale": "折扣专区"
  },
  "feelTypes": [
    [
      "绵绵软软",
      "轻轻捏，慢慢回弹",
      "#ffead8"
    ],
    [
      "咔嚓脆脆",
      "听颗粒碰撞的声音",
      "#ffdae7"
    ],
    [
      "Q 弹布丁",
      "弹一下，再弹一下",
      "#fff0af"
    ],
    [
      "冰冰透透",
      "清凉顺滑的触感",
      "#d6efff"
    ],
    [
      "拉丝软泥",
      "尽情拉伸揉捏",
      "#ebdfff"
    ],
    [
      "扎实有劲",
      "用力握才过瘾",
      "#d9f4df"
    ]
  ],
  "storeConfig": {
    "currency": "USD",
    "freeShipping": 99,
    "giftThreshold": 159,
    "shipping": 8
  }
};

// 从初始商品生成“恢复默认图”的数据，只需维护上面一份图片路径。
original.defaults = {
  products: original.products.map(({id, image}) => ({id, image})),
  banners: structuredClone(original.banners)
};
