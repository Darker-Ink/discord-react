/** Each country with the number to dial it. A country with several numbers is in here once for each. */
const DIAL_CODES = `
  AC247 AD376 AE971 AF93 AG1-268 AI1-264 AL355 AM374 AN599 AO244 AQ672 AR54 AS1-684 AT43 AU61 AW297
  AX358 AZ994 BA387 BB1-246 BD880 BE32 BF226 BG359 BH973 BI257 BJ229 BL590 BM1-441 BN673 BO591 BQ599
  BR55 BS1-242 BT975 BV55 BW267 BY375 BZ501 CA1 CC61 CD243 CF236 CG242 CH41 CI225 CK682 CL56 CM237
  CN86 CO57 CR506 CU53 CV238 CW599 CX61 CY357 CZ420 DE49 DG246 DJ253 DK45 DM1-767 DO1-809 DO1-829
  DO1-849 DZ213 EC593 EE372 EG20 EH212 ER291 ES34 ET251 FI358 FJ679 FK500 FM691 FO298 FR33 GA241 GB44
  GD1-473 GE995 GF594 GG44 GH233 GI350 GL299 GM220 GN224 GP590 GQ240 GR30 GS500 GT502 GU1-671 GW245
  GY592 HK852 HM672 HN504 HR385 HT509 HU36 ID62 IE353 IL972 IM44 IN91 IO246 IQ964 IR98 IS354 IT39 JE44
  JM1-876 JO962 JP81 KE254 KG996 KH855 KI686 KM269 KN1-869 KP850 KR82 KW965 KY1-345 KZ7 LA856 LB961
  LC1-758 LI423 LK94 LR231 LS266 LT370 LU352 LV371 LY218 MA212 MC377 MD373 ME382 MF590 MG261 MH692
  MI1-808 MK389 ML223 MM95 MN976 MO853 MP1-670 MQ596 MR222 MS1664 MT356 MU230 MV960 MW265 MX52 MY60
  MZ258 NA264 NC687 NE227 NF672 NG234 NI505 NL31 NO47 NP977 NR674 NU683 NZ64 OM968 PA507 PE51 PF689
  PG675 PH63 PK92 PL48 PM508 PN64 PR1-787 PS970 PT351 PW680 PY595 QA974 RE262 RO40 RS381 RU7 RW250
  SA966 SB677 SC248 SD249 SE46 SG65 SH290 SI386 SJ47 SK421 SL232 SM378 SN221 SO252 SR597 SS211 ST239
  SV503 SX1-721 SY963 SZ268 TC1-649 TD235 TF262 TG228 TH66 TJ992 TK690 TL670 TM993 TN216 TO676 TR90
  TT1-868 TV688 TW886 TZ255 UA380 UG256 UM1 US1 UY598 UZ998 VA39 VC1-784 VE58 VG1-284 VI1-340 VN84
  VU678 WF681 WS685 XK383 YE967 YT262 ZA27 ZM260 ZW263
`;

export interface DialCode {
  id: string;

  /** Two letters, like US. */
  country: string;

  /** Like "+44" or "+1 684". */
  code: string;

  /** Can be searched for in every language. */
  englishName: string;

  flag: string;
}

const REGIONAL_INDICATOR_OFFSET = 127397;

const getFlag = (country: string) => {
  const letters = [...country].map((letter) => REGIONAL_INDICATOR_OFFSET + letter.charCodeAt(0));

  return String.fromCodePoint(...letters);
};

const countryNames = new Intl.DisplayNames(['en'], { type: 'region' });

export const dialCodes: DialCode[] = DIAL_CODES.trim()
  .split(/\s+/)
  .map((id) => {
    const country = id.slice(0, 2);

    return {
      id,
      country,
      code: `+${id.slice(2).replace('-', ' ')}`,
      englishName: countryNames.of(country) ?? country,
      flag: getFlag(country),
    };
  });

/** The one for the language of the browser, or the United States. */
export const getDefaultDialCode = () => {
  const { region } = new Intl.Locale(navigator.language).maximize();
  const find = (country?: string) => dialCodes.find((dialCode) => dialCode.country === country);

  return (find(region) ?? find('US'))!;
};
