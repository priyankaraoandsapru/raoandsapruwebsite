// Actor portraits, all from Wikimedia Commons (freely licensed). Each entry links its Commons file page,
// which holds the author and licence the credit must keep. Actors not listed here show initials instead.
import type { Cms } from "./cmsContent";
export type CastPhotos = Record<string, { src: string; source: string }>;
export const castPhotosFrom = (cms: Cms): CastPhotos =>
  cms.actors ? Object.fromEntries(cms.actors.flatMap((a) => (a.photo ? [[a.name, { src: a.photo.src, source: a.photoSource ?? "" }]] : []))) : builtinCastPhotos;

const builtinCastPhotos: CastPhotos = {
  "Harshvardhan Rane": { src: "/cast/harshvardhan-rane.jpg", source: "https://commons.wikimedia.org/wiki/File:Harshvardhan_Rane_graces_Vogue_Beauty_Awards_2017.jpg" },
  "Mawra Hocane": { src: "/cast/mawra-hocane.jpg", source: "https://commons.wikimedia.org/wiki/File:Mawra_Hocane_at_Launch_of_%27Tera_Chehra%27_at_Arijit_Singh%27s_concert01_%28cropped%29.jpg" },
  "Shraddha Das": { src: "/cast/shraddha-das.jpg", source: "https://commons.wikimedia.org/wiki/File:Shraddha_Das_at_Special-screening_of_Blue_Planet_II.jpg" },
  "Sudesh Berry": { src: "/cast/sudesh-berry.jpg", source: "https://commons.wikimedia.org/wiki/File:Sudesh_Berry_at_Chivas_Studio.jpg" },
  "Salman Khan": { src: "/cast/salman-khan.jpg", source: "https://commons.wikimedia.org/wiki/File:Salman_Khan_in_2023_%281%29_%28cropped%29.jpg" },
  "Sneha Ullal": { src: "/cast/sneha-ullal.jpg", source: "https://commons.wikimedia.org/wiki/File:Mahurat_of_kaash_mere_hote.jpg" },
  "Emraan Hashmi": { src: "/cast/emraan-hashmi.jpg", source: "https://commons.wikimedia.org/wiki/File:Emraan_Filmfare_Magazine_Launch.jpg" },
  "Yukti Thareja": { src: "/cast/yukti-thareja.jpg", source: "https://commons.wikimedia.org/wiki/File:Yukti-Thareja-celebrates-Emraan-Hashmi-birthday-with-the-team-of-Lut-Gaye.jpg" },
  "Divya Khosla Kumar": { src: "/cast/divya-khosla-kumar.jpg", source: "https://commons.wikimedia.org/wiki/File:Divya_Khosla_Kumar.jpg" },
  "Pearl V Puri": { src: "/cast/pearl-v-puri.jpg", source: "https://commons.wikimedia.org/wiki/File:Handsome_Pearl_V_Puri_Clicked_by_Sajid_Shahid_%2842093188620%29.jpg" },
  "Arjun Kapoor": { src: "/cast/arjun-kapoor.jpg", source: "https://commons.wikimedia.org/wiki/File:Arjun_Kapoor_at_film_promotions_of_Mubarakan.jpg" },
  "Rakul Preet Singh": { src: "/cast/rakul-preet-singh.jpg", source: "https://commons.wikimedia.org/wiki/File:Rakul_Preet_Singh_grace_the_Lokmat_Most_Stylish_Awards_2023_%282%29_%28cropped%29.jpg" },
  "Riya Sen": { src: "/cast/riya-sen.jpg", source: "https://commons.wikimedia.org/wiki/File:Riya_Sen_2007.jpg" },
  "Arjun Rampal": { src: "/cast/arjun-rampal.jpg", source: "https://commons.wikimedia.org/wiki/File:Arjun_Rampal_is_the_new_Gillette_brand_ambassador.jpg" },
  "Sunny Deol": { src: "/cast/sunny-deol.jpg", source: "https://commons.wikimedia.org/wiki/File:Sunny_Paaji_2024.jpg" },
  "Kangana Ranaut": { src: "/cast/kangana-ranaut.jpg", source: "https://commons.wikimedia.org/wiki/File:Kangana_Ranaut_at_Ira_Khan%27s_wedding_reception_%28cropped%29.jpg" },
  "Yash Dasgupta": { src: "/cast/yash-dasgupta.jpg", source: "https://commons.wikimedia.org/wiki/File:Yashdasgupta_P51.jpeg" },
  "Meezaan Jafri": { src: "/cast/meezaan-jafri.jpg", source: "https://commons.wikimedia.org/wiki/File:Meezaan_Jaffrey_Star_Screen_Awards_2019.jpg" },
  "Anaswara Rajan": { src: "/cast/anaswara-rajan.png", source: "https://commons.wikimedia.org/wiki/File:Anaswara_Rajan.png" },
  "Priya Prakash Varrier": { src: "/cast/priya-prakash-varrier.jpg", source: "https://commons.wikimedia.org/wiki/File:Priya_Prakash_Varrier_at_PCJ_Outlook_Social_Media_Awards_2018.jpg" },
  "Mithun Chakraborty": { src: "/cast/mithun-chakraborty.jpg", source: "https://commons.wikimedia.org/wiki/File:Shri_Mithun_Chakraborty%2C_Dadasaheb_Phalke_Awardee_2022_%28cropped%29.jpg" },
};
