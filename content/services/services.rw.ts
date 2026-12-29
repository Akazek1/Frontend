// Kinyarwanda copy for the service pages — DRAFT, NOT YET NATIVE-REVIEWED.
//
// Every entry is `reviewed: false`, so its page is served with noindex and is
// left out of the sitemap until a native speaker has checked the wording and
// set `reviewed: true`. The exact search phrases from the brief are used as
// given (e.g. "Umukozi wo mu rugo i Kigali"). Terms the brief did not provide
// (e.g. "umupilombe" for plumber) must be checked by the reviewer.

import type { ServiceCopy, ServiceFaq } from "./services";

export interface RwServiceCopy {
  reviewed: boolean;
  copy: ServiceCopy;
}

// Questions added to every Kinyarwanda page (draft — needs native review, like
// the rest of this file). Same two questions as the English pages.
const COMMON_RW: ServiceFaq[] = [
  {
    q: "Nshobora gute kuvugana n'umukozi?",
    a: "Fungura umwirondoro w'umukozi muri porogaramu ya Huza, maze umwandikire. Ubutumwa bunyura muri porogaramu, bityo hakaba hari inyandiko.",
  },
  {
    q: "Kwinjira kuri Huza bisaba kwishyura?",
    a: "Oya. Kwiyandikisha ni ubuntu.",
  },
];

const RW_SERVICE_COPY_BASE: Record<string, RwServiceCopy> = {
  "house-cleaning-kigali": {
    reviewed: false,
    copy: {
      title: "Umukozi ukora amasuku i Kigali | Huza.app",
      metaDescription:
        "Shakisha umukozi ukora amasuku i Kigali. Reba imyirondoro y'abakozi kuri Huza, uvugane na bo mwumvikane ku kazi mutaziguye.",
      h1: "Shakisha umukozi ukora amasuku i Kigali",
      intro:
        "Huza ifasha ingo zo mu Kigali kubona umukozi ukora amasuku buri gihe cyangwa rimwe gusa. Reba imyirondoro y'abakozi muri porogaramu, ubutumwe abo ushaka, maze mwumvikane ku kazi namwe ubwanyu.",
      includes:
        "Umukozi ukora amasuku ashobora gukora imirimo wifuza: hasi, igikoni, ubwiherero n'isuku rusange. Mbere y'akazi ka mbere, mwumvikane ku mirimo n'amasaha, kugira ngo mwembi mumenye icyo mutegereje.",
      whoFor:
        "Ingo zo mu Kigali zishaka ubufasha bw'isuku buri gihe, amasaha make mu cyumweru, cyangwa isuku rimwe mbere yo kwimuka cyangwa mu birori.",
      faqs: [
        {
          q: "Nshobora gushaka umukozi w'isuku rimwe gusa?",
          a: "Yego. Bwira umukozi mu butumwa niba yemera akazi k'isuku rimwe.",
        },
        {
          q: "Ikimenyetso cya Verified gisobanura iki?",
          a: "Abakozi bafite ikimenyetso cya Verified batanze indangamuntu yabo, Huza iyisuzuma. Gusuzuma indangamuntu si isuzuma ry'ibyaha.",
        },
        {
          q: "Nkwiye kumvikana ku giciro mbere?",
          a: "Yego. Mwumvikane ku giciro n'amasaha mbere y'uko umukozi atangira akazi.",
        },
      ],
    },
  },
  "domestic-helper-kigali": {
    reviewed: false,
    copy: {
      title: "Umukozi wo mu rugo i Kigali | Huza.app",
      metaDescription:
        "Shakisha umukozi wo mu rugo i Kigali ufasha mu mirimo ya buri munsi. Reba imyirondoro kuri Huza, ubutumwe abakozi maze mwumvikane ku kazi.",
      h1: "Shakisha umukozi wo mu rugo i Kigali",
      intro:
        "Umukozi wo mu rugo afasha urugo mu mirimo ya buri munsi. Kuri Huza, ushobora kugereranya uburambe n'igihe abakozi bafite mbere yo guhitamo, hanyuma mukumvikana ku kazi mutaziguye.",
      includes:
        "Umukozi wo mu rugo ashobora gukora imirimo ya buri munsi nk'isuku, gufura, gutunganya urugo n'inshingano zo hanze. Andika imirimo ukeneye n'amasaha ushobora gutanga, uyisangize mu butumwa bwa mbere kugira ngo umukozi yemeze.",
      whoFor:
        "Imiryango yo mu Kigali ikeneye umukozi buri gihe ku mirimo ya buri munsi.",
      faqs: [
        {
          q: "Umukozi wo mu rugo akora iki?",
          a: "Imirimo iterwa n'ibyo mwumvikanyeho n'umukozi, nk'isuku, gufura, gutunganya urugo n'inshingano zo hanze. Mwumvikane ku rutonde rwawe mbere y'umunsi wa mbere.",
        },
        {
          q: "Nshobora kumvikana ku masaha ahoraho?",
          a: "Yego. Mwumvikane ku minsi n'amasaha mu butumwa.",
        },
        {
          q: "Ikimenyetso cya Verified ni isuzuma ry'ibyaha?",
          a: "Oya. Abakozi bafite ikimenyetso cya Verified batanze indangamuntu yabo, Huza iyisuzuma. Gusuzuma indangamuntu si isuzuma ry'ibyaha, rero baza umukozi n'abamuhamya.",
        },
      ],
    },
  },
  "cooking-kigali": {
    reviewed: false,
    copy: {
      title: "Umuteka wo mu rugo i Kigali | Huza.app",
      metaDescription:
        "Shakisha umuteka wo mu rugo i Kigali ku mafunguro ya buri munsi cyangwa ibirori bito. Reba imyirondoro kuri Huza maze mwumvikane mu butumwa.",
      h1: "Shakisha umuteka wo mu rugo i Kigali",
      intro:
        "Huza ifasha ingo zo mu Kigali kubona umuteka utegura amafunguro mu rugo. Reba imyirondoro, usangize ifunguro ushaka, maze mwumvikane ku kazi mu butumwa.",
      includes:
        "Umuteka wo mu rugo atekera mu gikoni cyawe, kuva ku mafunguro ya buri munsi kugeza ku mafunguro y'ibirori bito. Bwira umuteka umubare w'abantu, ibyo badakunda kurya n'inshuro ukeneye amafunguro.",
      whoFor:
        "Ingo zo mu Kigali zishaka amafunguro ateguwe mu rugo buri gihe, cyangwa ubufasha bwo guteka ku birori bito.",
      faqs: [
        {
          q: "Umuteka ashobora gutegura ibiryo mu birori?",
          a: "Abateka bamwe bemera ibirori bito kimwe n'amafunguro ya buri gihe. Baza umuteka mu buryo butaziguye muri porogaramu.",
        },
        {
          q: "Ni nde utanga ibikoresho byo guteka?",
          a: "Mwumvikane mbere y'uko umuteka atangira, kugira ngo igiciro n'uburyo bwo kugura bisobanuke ku mpande zombi.",
        },
        {
          q: "Nshobora gushaka umuteka w'amafunguro buri gihe?",
          a: "Yego. Hitamo abateka bahuje ibyo ukeneye, hanyuma mwumvikane ku minsi, umubare w'amafunguro n'igiciro mu butumwa.",
        },
      ],
    },
  },
  "home-tutor-kigali": {
    reviewed: false,
    copy: {
      title: "Umwarimu wo mu rugo i Kigali | Huza.app",
      metaDescription:
        "Shakisha umwarimu wo mu rugo i Kigali ku masomo y'ishuri n'ubufasha bwo kwitegura ibizamini. Reba imyirondoro kuri Huza maze mwumvikane ku masomo.",
      h1: "Shakisha umwarimu wo mu rugo i Kigali",
      intro:
        "Huza ifasha imiryango yo mu Kigali kubona umwarimu uza mu rugo kwigisha. Reba imyirondoro, ubutumwe abarimu ushaka, maze mwumvikane ku masomo, ku masaha n'igiciro.",
      includes:
        "Umwarimu wo mu rugo afasha mu masomo y'ishuri no mu mikoro, haba mu masomo ahoraho cyangwa mbere y'ibizamini. Bwira umwarimu isomo, urwego rw'ishuri n'umubare w'amasomo ukeneye, kugira ngo akubwire niba ashobora gufasha.",
      whoFor:
        "Ababyeyi mu Kigali bashaka umwarimu uza mu rugo ku masomo ahoraho cyangwa yo kwitegura ibizamini.",
      faqs: [
        {
          q: "Ni amasomo ahe umwarimu ashobora kwigisha?",
          a: "Biterwa n'umwarimu. Reba amasomo buri mwarimu agaragaza ku myirondoro, hanyuma umubaze kugira ngo wemeze.",
        },
        {
          q: "Amasomo abera he?",
          a: "Iyi paji ireba abarimu bazana amasomo mu rugo. Mwumvikane ku aderesi n'amasaha mbere y'isomo rya mbere.",
        },
        {
          q: "Ikimenyetso cya Verified gisobanura iki?",
          a: "Abakozi bafite ikimenyetso cya Verified batanze indangamuntu yabo, Huza iyisuzuma. Ntigenzura impamyabumenyi z'uburezi, rero baza umwarimu uburambe bwe.",
        },
      ],
    },
  },
  "plumbing-kigali": {
    reviewed: false,
    copy: {
      title: "Umupilombe i Kigali | Huza.app",
      metaDescription:
        "Shakisha umupilombe i Kigali ku mazi atonyanga, imiyoboro ifunze n'ibindi bisanwa. Reba imyirondoro kuri Huza, sobanura ikibazo maze mwumvikane ku giciro.",
      h1: "Shakisha umupilombe i Kigali",
      intro:
        "Huza ifasha ingo zo mu Kigali kubona umupilombe. Reba imyirondoro, sobanura ikibazo, maze mwumvikane ku kazi n'igiciro mutaziguye.",
      includes:
        "Umupilombe ashobora gusana amazi atonyanga, imiyoboro ifunze, ubwiherero n'imiyoboro, cyangwa gushyiraho ibikoresho bishya. Sobanura ikibazo n'aho kiri mu butumwa, kugira ngo akubwire ibyo akeneye kubona cyangwa kuzana.",
      whoFor:
        "Ba nyiri amazu n'abapangayi i Kigali bafite akazi ko gusana cyangwa gushyiraho ikintu gishya.",
      faqs: [
        {
          q: "Ni akazi ke k'umupilombe nshobora kwandika?",
          a: "Harimo gusana imiyoboro, amazi atonyanga, ibikoresho by'amazi n'ubwiherero. Sobanura akazi mu butumwa bwawe.",
        },
        {
          q: "Nkwiye kumvikana ku giciro mbere?",
          a: "Yego. Mwumvikane ku giciro mbere y'uko atangira akazi.",
        },
        {
          q: "Ikimenyetso cya Verified gisobanura iki?",
          a: "Abakozi bafite ikimenyetso cya Verified batanze indangamuntu yabo, Huza iyisuzuma. Ntigenzura ubumenyi bw'umwuga, rero baza ibikorwa yakoze mbere.",
        },
      ],
    },
  },
  "electrician-kigali": {
    reviewed: false,
    copy: {
      title: "Umuhanga mu mashanyarazi i Kigali | Huza.app",
      metaDescription:
        "Shakisha umuhanga mu mashanyarazi i Kigali ku matara, sokete n'ibibazo by'insinga. Reba imyirondoro kuri Huza, sobanura ikibazo maze mwumvikane ku kazi.",
      h1: "Shakisha umuhanga mu mashanyarazi i Kigali",
      intro:
        "Huza ifasha ingo n'abaturage bo mu Kigali kubona umuhanga mu mashanyarazi. Reba imyirondoro, sobanura ikibazo, maze mwumvikane ku kazi n'igiciro na we mutaziguye.",
      includes:
        "Umuhanga mu mashanyarazi ashobora gufasha ku matara, sokete, ibikoresho byo gucana n'ibibazo by'insinga mu rugo. Sobanura ikibazo n'igihe cyatangiriye. Niba unuka umuriro cyangwa ubona amashanyarazi arasa, zimya umuriro mbere y'uko umuntu aza.",
      whoFor:
        "Ba nyiri amazu n'abapangayi i Kigali bafite ikibazo cy'amashanyarazi, ishyirwaho rishya, cyangwa itara cyangwa sokete bikeneye gushyirwaho.",
      faqs: [
        {
          q: "Nshobora kubona umuhanga mu mashanyarazi byihutirwa?",
          a: "Biterwa n'umukozi. Reba igihe buri muntu aboneka ku myirondoro, kandi umubaze mu butumwa niba ashobora kuza vuba.",
        },
        {
          q: "Namenya gute ko umuhanga mu mashanyarazi afite ubumenyi?",
          a: "Huza ntigenzura impamyabumenyi z'umwuga. Baza uburambe bwe n'akazi yakoze mbere yo kumukoresha.",
        },
        {
          q: "Ikimenyetso cya Verified gisobanura iki?",
          a: "Abakozi bafite ikimenyetso cya Verified batanze indangamuntu yabo, Huza iyisuzuma. Gusuzuma indangamuntu si isuzuma ry'ibyaha.",
        },
      ],
    },
  },
};

// Every page gets the common questions after its own, up to 5 in total.
export const RW_SERVICE_COPY: Record<string, RwServiceCopy> = Object.fromEntries(
  Object.entries(RW_SERVICE_COPY_BASE).map(([slug, s]) => {
    const faqs = [...s.copy.faqs];
    for (const f of COMMON_RW) {
      if (faqs.length >= 5) break;
      if (!faqs.some((x) => x.q === f.q)) faqs.push({ ...f });
    }
    return [slug, { ...s, copy: { ...s.copy, faqs } }];
  }),
);
