/** Adinkra symbols used across the site. The drawings are in public/images/adinkra and are credited at /credits. */
export const adinkra = {
  "gye-nyame": { name: "Gye Nyame", meaning: "Except for God", by: "kasahorow", licence: "CC0", file: "Gye_Nyame_(Adinkra_Symbol).svg" },
  nkyinkyim: { name: "Nkyinkyim", meaning: "Life's journey twists and turns", by: "Pablo Busatto", licence: "CC BY-SA 4.0", file: "Nkyinkyim.svg" },
  aban: { name: "Aban", meaning: "The fortress, strength you can rely on", by: "Pablo Busatto", licence: "WTFPL", file: "Aban_-_Adinkra_symbol.svg" },
  "boa-me": { name: "Boa me na me mmoa wo", meaning: "Help me and let me help you", by: "Pablo Busatto", licence: "Public domain", file: "Boa_me_na_me_boa_wo_-_Adinkra.svg" },
  dwennimmen: { name: "Dwennimmen", meaning: "Strength with humility", by: "Pablo Busatto", licence: "Public domain", file: "Dwennimmen.svg" },
  adinkrahene: { name: "Adinkrahene", meaning: "Chief of the Adinkra symbols", by: "Pablo Busatto", licence: "Public domain", file: "Adinkrahene.svg" },
  "abusua-pa": { name: "Abusua pa", meaning: "The good family", by: "Pablo Busatto", licence: "Public domain", file: "Abusua_pa.svg" },
  "owo-foro-adobe": { name: "Owo foro adobe", meaning: "Steady effort, even on the hard climb", by: "GeorgesMbakop", licence: "CC0", file: "Owo_Foro_Adobe.svg" },
} as const;
export type AdinkraName = keyof typeof adinkra;
