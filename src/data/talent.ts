// RSF Music roster as listed on the old raoandsapru.com ("Our Talent"). Confirm representation before launch.
import type { Img } from "./projects";

export const talentIntro =
  "At Rao & Sapru Films, we represent a carefully curated roster of male and female actors and singers across devotional, pop, and cinematic formats. From powerful screen performers with commanding presence to versatile vocalists and multi-hyphenate artists who act, sing, and perform live, our talent pool reflects both emerging promise and established excellence. Through a 360° development approach—spanning content creation, music production, visual storytelling, and brand positioning—we don’t just manage artists; we build enduring, scalable artistic identities.";

// Optional fields, to be supplied by the company (the detail page shows "pending" until they are):
// bio, since (first year as a professional artist) and videos shot with Rao & Sapru (YouTube URLs).
export type Talent = {
  name: string;
  group: "male" | "female";
  instagram: string;
  image: Img;
  bio?: string;
  since?: number; // the year they started, or (under 100) their years of experience
  rsfProjects?: number; // projects with Rao & Sapru, when set in the admin (else the videos are counted)
  videos?: { title: string; url: string }[];
};

export const builtinTalent: Talent[] = [
  {
    "name": "Rameez Sabri",
    "group": "male",
    "instagram": "https://www.instagram.com/rameezsabri_/",
    "image": {
      "src": "/talent/rameez-sabri.webp",
      "alt": "Portrait of Rameez Sabri",
      "width": 557,
      "height": 637
    }
  },
  {
    "name": "Sohail Sabri",
    "group": "male",
    "instagram": "https://www.instagram.com/sohailsabri_/",
    "image": {
      "src": "/talent/sohail-sabri.webp",
      "alt": "Portrait of Sohail Sabri",
      "width": 502,
      "height": 645
    }
  },
  {
    "name": "Divyanck",
    "group": "male",
    "instagram": "https://www.instagram.com/divyanck/",
    "image": {
      "src": "/talent/divyanck.webp",
      "alt": "Portrait of Divyanck",
      "width": 545,
      "height": 750
    }
  },
  {
    "name": "Raahi",
    "group": "male",
    "instagram": "https://www.instagram.com/raahii.x/",
    "image": {
      "src": "/talent/raahi.webp",
      "alt": "Portrait of Raahi",
      "width": 637,
      "height": 656
    }
  },
  {
    "name": "Aditya Rana",
    "group": "male",
    "instagram": "https://www.instagram.com/aditya_raana/",
    "image": {
      "src": "/talent/aditya-rana.webp",
      "alt": "Portrait of Aditya Rana",
      "width": 592,
      "height": 640
    }
  },
  {
    "name": "Shreya Awasthi",
    "group": "female",
    "instagram": "https://www.instagram.com/imshreyaawasthi/",
    "image": {
      "src": "/talent/shreya-awasthi.webp",
      "alt": "Portrait of Shreya Awasthi",
      "width": 505,
      "height": 662
    }
  },
  {
    "name": "Deepshikha Raina",
    "group": "female",
    "instagram": "https://www.instagram.com/deepshikharainaofficial/",
    "image": {
      "src": "/talent/deepshikha-raina.webp",
      "alt": "Portrait of Deepshikha Raina",
      "width": 512,
      "height": 643
    }
  },
  {
    "name": "Shilpa Surroch",
    "group": "female",
    "instagram": "https://www.instagram.com/shilpasurroch/",
    "image": {
      "src": "/talent/shilpa-surroch.webp",
      "alt": "Portrait of Shilpa Surroch",
      "width": 460,
      "height": 643
    }
  },
  {
    "name": "Sejal Keshari",
    "group": "female",
    "instagram": "https://www.instagram.com/sejalkeshariofficial/",
    "image": {
      "src": "/talent/sejal-keshari.webp",
      "alt": "Portrait of Sejal Keshari",
      "width": 497,
      "height": 658
    }
  },
  {
    "name": "Anjali Gaikwad",
    "group": "female",
    "instagram": "https://www.instagram.com/anjaligaikwadofficial/",
    "image": {
      "src": "/talent/anjali-gaikwad.webp",
      "alt": "Portrait of Anjali Gaikwad",
      "width": 800,
      "height": 1000
    }
  },
  {
    "name": "Esha Gaur",
    "group": "female",
    "instagram": "https://www.instagram.com/singer_esha_gaur/",
    "image": {
      "src": "/talent/esha-gaur.webp",
      "alt": "Portrait of Esha Gaur",
      "width": 506,
      "height": 650
    }
  },
  {
    "name": "Pratigya",
    "group": "female",
    "instagram": "https://www.instagram.com/pratigyamusic/",
    "image": {
      "src": "/talent/pratigya.webp",
      "alt": "Portrait of Pratigya",
      "width": 438,
      "height": 708
    }
  }
];
