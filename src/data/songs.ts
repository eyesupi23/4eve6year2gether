export type Song = {
  /** ใช้เป็น key ในฐานข้อมูล ห้ามเปลี่ยนหลังเปิดเว็บแล้ว */
  id: string;
  title: string;
  /** ปีที่ปล่อย (ไม่ใส่ก็ได้) */
  year?: number;
  /** อัลบั้ม (ไม่ใส่ก็ได้) */
  album?: string;
  /**
   * ลิงก์ YouTube ของเพลง (ไม่ใส่ = เพลงนี้ไม่มีปุ่มเล่น)
   * วางได้ทั้งลิงก์ เช่น 'https://youtu.be/xxxxxxxxxxx' หรือ 'https://www.youtube.com/watch?v=xxxxxxxxxxx'
   * แนะนำลิงก์จากช่อง Official Audio / Topic (MV บางช่องปิดไม่ให้เล่นบนเว็บอื่น เพลงนั้นจะถูกข้ามอัตโนมัติ)
   */
  youtube?: string;
  /** เริ่มเล่นที่วินาทีไหน เช่น '0:12' (ไม่ใส่ = ตั้งแต่ต้น หรือใช้ &t= จากลิงก์) */
  start?: string | number;
};

/**
 * รายชื่อเพลงทั้งหมด 49 เพลง เรียงตามลำดับที่ปล่อย (เก่า → ใหม่)
 * เพลงที่ได้หัวใจเท่ากันจะเรียงตามลำดับนี้
 */
export const songs: Song[] = [
  {
    id: "song-01",
    title: "วัดป่ะหล่ะ? (TEST ME)",
    youtube: "https://youtu.be/zj4dW3_2mgo?si=PESdZ_P9-QpXb59Q",
  },
  {
    id: "song-02",
    title: "4EVER",
    youtube: "https://youtu.be/IvfFK3yb3NY?si=oVTuViCH1SyT8rlN",
  },
  {
    id: "song-03",
    title: "BOMB!",
    youtube: "https://youtu.be/U-DKzv2pekw?si=J2pcNrX3BblPO_XS",
  },
  {
    id: "song-04",
    title: "LIKE A BLING",
    youtube: "https://youtu.be/M78jpfB0cr4?si=WUvVb2t6gyeSpWhu",
  },
  {
    id: "song-05",
    title: "NO ONE",
    youtube: "https://youtu.be/dFHd5IjV3d8?si=fVsEc5t1PTOCxl09",
  },
  {
    id: "song-06",
    title: "CASUAL",
    youtube: "https://youtu.be/4q08dl6GgNY?si=8ZHvSf3HtExXOX9O",
  },
  {
    id: "song-07",
    title: "Oohlala! (一二三四)",
    youtube: "https://youtu.be/hdqlevtXF8M?si=_sRb49TsEdPoYWI_",
  },
  {
    id: "song-08",
    title: "Lookin Lookin (มองสิ มองสิ)",
    youtube: "https://youtu.be/vSDaOM-jE-Q?si=AtJRcrQ1nTpP67R9",
  },
  {
    id: "song-09",
    title: "วันแรกของวันที่เหลือ",
    youtube: "https://youtu.be/oepkAFelRQo?si=cH_WAdieawf6IGqm",
  },
  {
    id: "song-10",
    title: "Booty Bomb",
    youtube: "https://youtu.be/7umH6Ogt8K4?si=K8KggOTvwZW0WEXD",
  },
  {
    id: "song-11",
    title: "Trick or Treat",
    youtube: "https://youtu.be/grsZw5tHZno?si=rCJuND3jKfbWdEBX",
  },
  {
    id: "song-12",
    title: "ภาพหลอน (Reels)",
    youtube: "https://youtu.be/TuBB23yIK5w?si=hft2VSrfeWdRXi55",
  },
  {
    id: "song-13",
    title: "Nobody's Perfect",
    youtube: "https://youtu.be/lTpYdSQPQ9I?si=4nMhCJQJHIpTmTXj",
  },
  {
    id: "song-14",
    title: "ที่ปรึกษา",
    youtube: "https://youtu.be/ggbjnPE7m24?si=NkthP9PXb9O9CUBL",
  },
  {
    id: "song-15",
    title: "ข้อยกเว้น (Exeptional)",
    youtube: "https://youtu.be/FSBzxwCGyvE?si=ZoJVVLO4hOSY-1m1",
  },
  {
    id: "song-16",
    title: "Boutchya",
    youtube: "https://youtu.be/JonRazHwvc0?si=7DVEv-UVkYqk2lpM",
  },
  {
    id: "song-17",
    title: "Boutchya - Thai Version",
    youtube: "https://youtu.be/PcWWIyc7zuo?si=D3g9PnIwFTFSmUdr",
  },
  {
    id: "song-18",
    title: "สิ่งเล็กน้อย (LESS IS MORE)",
    youtube: "https://youtu.be/a4R36sCCZz8?si=FiHvwp3kX_YYtb5Q",
  },
  {
    id: "song-19",
    title: "Jackpot",
    youtube: "https://youtu.be/6mlKoykV3SU?si=6yNrOxioZlwYuJle",
  },
  {
    id: "song-20",
    title: "หยดน้ำตา (Tears)",
    youtube: "https://youtu.be/WT_tZuDUpn8?si=2vwgwxN7mwPf4YsO",
  },
  {
    id: "song-21",
    title: "Life Boy (พูดไปก็ไลฟ์บอย)",
    youtube: "https://youtu.be/xMcHIcXCybg?si=ZiZTMNtpvusrf4pf",
  },
  {
    id: "song-22",
    title: "LaLaLook",
    youtube: "https://youtu.be/9weOC6DO6bY?si=60klaU1BaLDk6oEc",
  },
  {
    id: "song-23",
    title: "I Like Boys",
    youtube: "https://youtu.be/PnjfdH5lGjE?si=xUFdjX8HJH3xS3Vg",
  },
  {
    id: "song-24",
    title: "ไปล้อเล่นไกลๆ (Not Kidding)",
    youtube: "https://youtu.be/uxR8VhGG9Pc?si=mjHrVKujLe6t4Oq9",
  },
  {
    id: "song-25",
    title: "VROOM VROOM",
    youtube: "https://youtu.be/Y0kAhwwjawc?si=JTwtYFxBdrzASovZ",
  },
  {
    id: "song-26",
    title: "หอมกวนใจ",
    youtube: "https://youtu.be/GzTE9dG3gic?si=2i58yLtvkCN0-n7z",
  },
  {
    id: "song-27",
    title: "HOT2HOT",
    youtube: "https://youtu.be/qGh94oGQziw?si=3ctEmQw0AsEVw32R",
  },
  {
    id: "song-28",
    title: "WIZ YOU (อยากมองเธอให้ใกล้กว่านี้)",
    youtube: "https://youtu.be/9frfVKd0be0?si=Lgr7WX3dmXMMXuDR",
  },
  {
    id: "song-29",
    title: "BRING YOU DOWN",
    youtube: "https://youtu.be/82oKuTmldlA?si=EtrntaJzSt34M6DW",
  },
  {
    id: "song-30",
    title: "Situationship",
    youtube: "https://youtu.be/aUs0Y0vGgW0?si=vPn2NAONWAY3hMA9",
  },
  {
    id: "song-31",
    title: "คิดคิด (Let Me Know)",
    youtube: "https://youtu.be/17hA48rfoG8?si=VGf34zFmyDPOQKSy",
  },
  {
    id: "song-32",
    title: "กักกั๊ก (GUGGUG)",
    youtube: "https://youtu.be/RbjuXKt4aoM?si=WxkINxjuE7nbvGvT",
  },
  {
    id: "song-33",
    title: "ติดแก(ลม) [Glamour Girl]",
    youtube: "https://youtu.be/FG27X6a_L24?si=dM0fNW7ZWkDQKYC8",
  },
  {
    id: "song-34",
    title: "Boys Love Girls",
    youtube: "https://youtu.be/GLMwJgxsXaQ?si=G5m4O_WqMCd6-AMC",
  },
  {
    id: "song-35",
    title: "Like You",
    youtube: "https://youtu.be/cJAyhWLcWzA?si=pyEDKwpivu8UUD34",
  },
  {
    id: "song-36",
    title: "Snooze",
    youtube: "https://youtu.be/kfduUMGOmoY?si=j79hWixUvIbTC9Hn",
  },
  {
    id: "song-37",
    title: "Keep a Secret",
    youtube: "https://youtu.be/j6q-ccH44jU?si=gop4WDgo4PVQUrVE",
  },
  {
    id: "song-38",
    title: "Life is a Movie",
    youtube: "https://youtu.be/9QPSnthBkbM?si=wk45u0l4go3gtll4",
  },
  {
    id: "song-39",
    title: "Starry Night",
    youtube: "https://youtu.be/s4pai0Nix7s?si=gxP_SRYJk3SQ09ft",
  },
  {
    id: "song-40",
    title: "Woh oh oh",
    youtube: "https://youtu.be/q3BQonyizkg?si=4jVpAJoOtN2akBta",
  },
  {
    id: "song-41",
    title: "Too Perfect for You (สวย เริ่ด เชิด)",
    youtube: "https://youtu.be/4VA7IRiiS8c?si=bLC2cCcUjVEVwD3V",
  },
  {
    id: "song-42",
    title: "Salsa No Drama",
    youtube: "https://youtu.be/JNnNvUoqsWk?si=Fwg1FsbCVTJcvwxN",
  },
  {
    id: "song-43",
    title: "รับจบ",
    youtube: "https://youtu.be/ebOeU3NYWSo?si=O8KjRi8v1Ks7XZ-y",
  },
  {
    id: "song-44",
    title: "เปิ๊ดสะก๊าด",
    youtube: "https://youtu.be/zKwMzHHJcDA?si=8kIA7WudmugkfPrB",
  },
  {
    id: "song-45",
    title: "Girls Like Me",
    youtube: "https://youtu.be/7PRzq5gNBSI?si=CvoynWGvkXHprU_Y",
  },
  {
    id: "song-46",
    title: "MY CHAINZ",
    youtube: "https://youtu.be/hnwGAz5Q4PA?si=h5o9iHtcoDaPeStp",
  },
  {
    id: "song-47",
    title: "TEA",
    youtube: "https://youtu.be/ESrzkf2lHSg?si=jQ9ZS5fD5oEUxTSn",
  },
  {
    id: "song-48",
    title: "เหงา...เข้าใจ",
    youtube: "https://youtu.be/HSJzqueYOxw?si=duGnVhyABqLKUQZw",
  },
  {
    id: "song-49",
    title: "มีอีกไหม",
    youtube: "https://youtu.be/RXFyKO8hGPE?si=BXX0Yq1YbMxCtyxd",
  },
];
