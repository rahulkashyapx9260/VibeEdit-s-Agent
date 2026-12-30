export type SpeakerRole = "viewer" | "chalchitra" | "paid" | "host";

export interface CaptionChunk {
  id: string;
  startSec: number;
  endSec: number;
  speaker: SpeakerRole;
  words: string[];
  /** 1-2 keywords highlighted in muted editorial gold (#FFCC00 / #D4AF37) */
  highlights: string[];
}

/**
 * Real per-frame RMS amplitude digits (0-9) extracted via FFmpeg from
 * WhatsApp Audio 2026-12-28 at 9.51.11 PM.mp4 (2411 frames @ 30fps).
 * Used for deterministic audio-reactive lip-sync fallback (mouth open + head bob).
 */
const VOICE_RMS_PACKED =
  "00034677565432110000001355653676665200015445653012265555205556554665166410156666547835654211454344432100000000000000013577745765533663156531000000000000000003776674215544451016554543321000000000000067676158344442126545666555544433333421000000000000005653455234444226662035421100000001222113344444156413565533432211322100000023222455631166553100056556544321100000000000000000000000111111000000011005566544333231367643125544443555420000000000000000055554762016521013552116544224656566233000000043696443343221000000000000000002642005531000169886666654354276423555566666655542365311000000000000000000000000000000000000000000551000001112343111453153324755524544474363212652333465665456521454443465433221000000000000111164545323653115455300000025222223555775653144324455534210156424544431554424553322100000000001242330026655420023445544311156565335644665333323544100641027566542210000000036737652001233345655544544435544453355445433404753258544431055200566654322100000000000000000000111110000000001105763024321014555543102653212314653135444545551000000000000000025455257332367665554441355565205421135531664547674100000000000002458646233668853545334442165433100000000000001111000000000000002213656544106621014552106644106652000057631548565555565563353210000000000000001435255564544576445225410377775321055463301101121344665653223433453444575221543444235334533320044431453000023334556487545642454233553310453036210045310564445535346434644565114567773165334444333444532210000000000000027641454432235645542233310044444441123320025520000014221126533214553255435543324673144323445334110265202434431545443221122332036652000002456755755654366555553574342342221000000000344646544355643455303454000014322335643101233456554433546534664543556654333321000011133333377333465310001233365315552145645642544454443010104653345564100010532544224433445653345432211000000000376743676310111641023442242105431001123345443776100012142354205544101223344557654454444325544445743346432110000000000000000003623334455643000035655665327641002666655476554312465554455454431575456531246530012664310455100064424444425654376553210000000000048754320118566653322211000000002676214532422146666453421000001334537743327455545644355565444444344355443354211100000000000245666666666631111564275410234557664215567773146535555555542000000003334410056633345555542166554123543124333345442655556665433354320044410000000001216635659654521165564433564446465334422100";

export function getVoiceAmplitude(frame: number): number {
  const clamped = Math.max(0, Math.min(VOICE_RMS_PACKED.length - 1, Math.round(frame)));
  const a = VOICE_RMS_PACKED.charCodeAt(Math.max(0, clamped - 1)) - 48;
  const b = VOICE_RMS_PACKED.charCodeAt(clamped) - 48;
  const c =
    VOICE_RMS_PACKED.charCodeAt(Math.min(VOICE_RMS_PACKED.length - 1, clamped + 1)) - 48;
  const smoothed = (a * 0.25 + b * 0.5 + c * 0.25) / 9;
  return smoothed < 0.08 ? 0 : Math.min(1, smoothed);
}

/**
 * Hinglish caption chunks (2-4 words each) aligned to voiceover beats
 * in WhatsApp Audio 2026-12-28 at 9.51.11 PM.mp4 (80.364s total / 2411 frames).
 */
export const CHALCHITRA_CAPTIONS: CaptionChunk[] = [
  // Guy A (Viewer): 0.00 - 4.90s
  { id: "c01", startSec: 0.05, endSec: 1.45, speaker: "viewer", words: ["BHAI,", "MUJHE"], highlights: ["BHAI,"] },
  { id: "c02", startSec: 1.45, endSec: 2.55, speaker: "viewer", words: ["SHAH RUKH", "KHAN KI"], highlights: ["SHAH RUKH"] },
  { id: "c03", startSec: 2.55, endSec: 3.45, speaker: "viewer", words: ["LATEST MOVIE", "DEKHNI HAI"], highlights: ["LATEST MOVIE"] },
  { id: "c04", startSec: 3.85, endSec: 4.90, speaker: "viewer", words: ["MIL JAYEGI", "KYA?"], highlights: ["MIL JAYEGI"] },

  // Person 1 (Chalchitra): 4.90 - 12.30s
  { id: "c05", startSec: 4.95, endSec: 6.20, speaker: "chalchitra", words: ["ARRE", "HAAN SIR!"], highlights: ["HAAN SIR!"] },
  { id: "c06", startSec: 6.50, endSec: 7.90, speaker: "chalchitra", words: ["KING KI", "BAAT KAR RAHE?"], highlights: ["KING"] },
  { id: "c07", startSec: 8.20, endSec: 9.35, speaker: "chalchitra", words: ["HAMARE", "PAAS DEKHIYE"], highlights: ["HAMARE"] },
  { id: "c08", startSec: 9.35, endSec: 10.65, speaker: "chalchitra", words: ["BINA KISI", "AD KE"], highlights: ["AD KE"] },
  { id: "c09", startSec: 10.65, endSec: 12.15, speaker: "chalchitra", words: ["BILKUL", "FREE MEIN!"], highlights: ["FREE MEIN!"] },

  // Person 2 (Other OTTs): 12.30 - 20.40s
  { id: "c10", startSec: 12.50, endSec: 14.35, speaker: "paid", words: ["OYE", "BHEEKHMANGE!"], highlights: ["BHEEKHMANGE!"] },
  { id: "c11", startSec: 14.80, endSec: 16.85, speaker: "paid", words: ["PEHLE", "SUBSCRIPTION", "KHAREED!"], highlights: ["SUBSCRIPTION"] },
  { id: "c12", startSec: 17.35, endSec: 19.60, speaker: "paid", words: ["KOI MOVIE", "NAHI MILEGI!"], highlights: ["NAHI MILEGI!"] },

  // Person 1 (Chalchitra): 20.40 - 32.40s
  { id: "c13", startSec: 20.55, endSec: 23.25, speaker: "chalchitra", words: ["BURA MAT", "MANIYE SIR"], highlights: ["BURA MAT"] },
  { id: "c14", startSec: 23.60, endSec: 26.45, speaker: "chalchitra", words: ["SAARE OTT", "APPS KA CONTENT"], highlights: ["SAARE OTT"] },
  { id: "c15", startSec: 26.80, endSec: 28.85, speaker: "chalchitra", words: ["JO ACCHA", "LAGE DEKHO"], highlights: ["ACCHA LAGE"] },
  { id: "c16", startSec: 28.85, endSec: 30.35, speaker: "chalchitra", words: ["EVEN", "ANIME"], highlights: ["ANIME"] },
  { id: "c17", startSec: 30.35, endSec: 32.15, speaker: "chalchitra", words: ["AUR", "LIVE MATCHES!"], highlights: ["LIVE MATCHES!"] },

  // Person 2 (Other OTTs #2): 32.40 - 41.90s
  { id: "c18", startSec: 32.50, endSec: 34.70, speaker: "paid", words: ["JEB SE", "BHEEKHMANGE!"], highlights: ["BHEEKHMANGE!"] },
  { id: "c19", startSec: 35.15, endSec: 36.95, speaker: "paid", words: ["PEHLE", "SUBSCRIPTION LE!"], highlights: ["SUBSCRIPTION"] },
  { id: "c20", startSec: 37.25, endSec: 38.90, speaker: "paid", words: ["YAHIN KHADA", "HAI KYA?"], highlights: ["YAHIN KHADA"] },
  { id: "c21", startSec: 39.35, endSec: 41.70, speaker: "paid", words: ["BINA PAY", "KUCH NAHI!"], highlights: ["KUCH NAHI!"] },

  // Host VO Walkthrough: 41.90 - 65.60s
  { id: "c22", startSec: 42.00, endSec: 43.95, speaker: "host", words: ["MAZAK SE", "HATKE BHAI"], highlights: ["MAZAK SE"] },
  { id: "c23", startSec: 43.95, endSec: 46.20, speaker: "host", words: ["YEH APP", "DOWNLOAD KARO"], highlights: ["YEH APP"] },
  { id: "c24", startSec: 46.20, endSec: 48.75, speaker: "host", words: ["NO OTT", "SUBSCRIPTION!"], highlights: ["NO OTT"] },
  { id: "c25", startSec: 49.10, endSec: 51.95, speaker: "host", words: ["A-TO-Z", "OTT CONTENT"], highlights: ["A-TO-Z"] },
  { id: "c26", startSec: 51.95, endSec: 54.85, speaker: "host", words: ["BILKUL", "FREE MEIN!"], highlights: ["FREE MEIN!"] },
  { id: "c27", startSec: 55.10, endSec: 57.35, speaker: "host", words: ["SAARE", "ANIME AVAILABLE"], highlights: ["ANIME"] },
  { id: "c28", startSec: 57.35, endSec: 59.35, speaker: "host", words: ["4K", "QUALITY MEIN"], highlights: ["4K"] },
  { id: "c29", startSec: 59.35, endSec: 61.25, speaker: "host", words: ["HAR EK", "LANGUAGE!"], highlights: ["LANGUAGE!"] },
  { id: "c30", startSec: 61.50, endSec: 63.30, speaker: "host", words: ["EK BHI", "FALTU AD"], highlights: ["FALTU AD"] },
  { id: "c31", startSec: 63.30, endSec: 65.30, speaker: "host", words: ["NAHI", "MILEGI!"], highlights: ["NAHI"] },

  // Host VO CTA: 65.60 - 80.364s (holds through exact final frame 2410)
  { id: "c32", startSec: 65.65, endSec: 67.60, speaker: "host", words: ["FOLLOW +", "REPOST REEL"], highlights: ["FOLLOW +"] },
  { id: "c33", startSec: 67.60, endSec: 69.65, speaker: "host", words: ["COMMENT", "KAR DO"], highlights: ["COMMENT"] },
  { id: "c34", startSec: 69.65, endSec: 71.05, speaker: "host", words: ["\"4K\""], highlights: ["\"4K\""] },
  { id: "c35", startSec: 71.05, endSec: 73.70, speaker: "host", words: ["LINK SEEDHA", "DM MEIN!"], highlights: ["DM MEIN!"] },
  { id: "c36", startSec: 74.00, endSec: 76.20, speaker: "host", words: ["COMMENT", "NAHI KARNA?"], highlights: ["NAHI KARNA?"] },
  { id: "c37", startSec: 76.20, endSec: 78.65, speaker: "host", words: ["REEL KO", "DM BHEJO"], highlights: ["DM BHEJO"] },
  { id: "c38", startSec: 78.65, endSec: 80.365, speaker: "host", words: ["LINK", "MIL JAYEGA!"], highlights: ["MIL JAYEGA!"] },
];
