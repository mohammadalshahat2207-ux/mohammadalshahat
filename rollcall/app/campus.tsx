import React from 'react'

// Layered vector illustration for the welcome panel. All shapes scale with the card.
export function Campus(){
 return <svg className="campus" viewBox="0 0 560 370" aria-hidden="true" fill="none">
 <defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#115769" stopOpacity="0"/><stop offset="1" stopColor="#71cfc0"/></linearGradient>
  <linearGradient id="dome" x1="0" x2="1"><stop stopColor="#54baa9"/><stop offset=".5" stopColor="#298f8b"/><stop offset="1" stopColor="#165669"/></linearGradient>
  <linearGradient id="stone"><stop stopColor="#fff4d4"/><stop offset="1" stopColor="#edc293"/></linearGradient>
  <g id="palm">
   <path fill="#103d4c" d="M0 0Q4 79 -13 164H-2Q9 60 0 0"/>
   {[-1,1].map(k=><g key={k} transform={'scale('+k+' 1)'} fill="#103d4c">
    <path d="M0 2Q24 -37 57 -10Q42 -13 30 -7L30 -12L26 -6L17 -3L16 -7L13 -2Z"/>
    <path d="M2 2Q55 -11 59 42L48 30L49 26L44 28L39 22L40 17L36 20L30 14L29 9L25 13Z"/>
    <path d="M0 0Q35 11 24 52L17 37L19 32L15 33L10 22L11 17L8 19Z"/>
    <path d="M0 1Q-8 -29 27 -44Q13 -29 11 -18L7 -17L9 -14Z"/>
   </g>)}
  </g>
  <g id="window"><path d="M0 56V16Q0 5 11 0Q22 5 22 16V56Z" fill="#15495c"/><path d="M4 56V17Q4 7 12 4Q21 9 22 17V56Z" fill="#29687a"/><path d="M11 0V56M0 24H22" stroke="#dda777" strokeWidth="2"/></g>
  <g id="arch"><path d="M0 75V28Q0 8 19 0Q38 8 38 28V75" fill="#b47355"/><path d="M5 75V28Q5 10 22 3Q38 13 38 28V75Z" fill="#173f51"/><path d="M14 75V29Q14 16 27 9Q38 18 38 29V75Z" fill="#226075"/></g>
 </defs>
 <path fill="url(#sky)" d="M0 0H560V370H0Z"/>
 <circle cx="395" cy="111" r="79" fill="#ffcf83"/>
 <circle cx="395" cy="111" r="94" stroke="#ffdda5" strokeOpacity=".36"/>
 <path d="M0 207L85 130L137 177L178 137L254 214L392 151L458 190L560 122V311H0Z" fill="#83c4b2"/>
 <path d="M0 216L85 130L66 206M115 209L178 137L151 220M437 210L560 122V198" fill="#5da8a4"/>
 <g fill="#407f83"><path d="M0 182H53V218H86V184H126V226H181V290H0ZM420 223H445V183H474V199H505V164H544V187H560V300H420Z"/><path d="M493 221V145Q493 131 500 120Q507 131 507 145V221Z"/></g>
 <g stroke="#fef5d7" strokeLinecap="round" opacity=".75"><path d="M54 94H145M79 88H110M423 84H526M456 77H492"/><path d="M154 54q9 -4 14 4q3 -8 14 -8m14 22q7 -6 15 1q3 -8 13 -8m-105 -26q7 -5 12 2q6 -8 14 -6" strokeWidth="2.6"/></g>
 <path d="M89 185H483V315H89Z" fill="url(#stone)"/>
 <path d="M89 189H483V201H89Z" fill="#ce8c65"/>
 <path d="M83 181H487V190H83Z" fill="#fff1cb"/>
 {[106,144,182,358,396,434].map(x=><use key={x} href="#window" x={x} y={214}/>)}
 <path d="M94 282H475V291H94Z" fill="#bc775b"/>
 <path d="M275 100V43" stroke="#eac38b" strokeWidth="3"/><circle cx="275" cy="47" r="4" fill="#ffdb96"/>
 <path d="M213 154Q213 101 275 70Q337 101 337 154Z" fill="url(#dome)"/>
 <path d="M235 153Q235 99 275 70Q315 99 315 153M275 70V155" stroke="#d0eac8" strokeOpacity=".38" strokeWidth="2"/>
 <path d="M200 149H355V314H200Z" fill="#fff0c9"/><path d="M321 149H355V314H321Z" fill="#e7ac7d"/>
 <path d="M194 143H360V155H194Z" fill="#fbdfac"/><path d="M195 155H359V161H195Z" fill="#bd7659"/>
 <circle cx="265" cy="190" r="21" fill="#296978"/><circle cx="265" cy="190" r="17" fill="#fff2d7"/>
 <path d="M265 178V190L274 195" stroke="#194351" strokeWidth="3" strokeLinecap="round"/>
 <use href="#arch" x="212" y="228"/><use href="#arch" x="266" y="228"/>
 <path d="M0 309H560V370H0Z" fill="#f6cf99"/><path d="M0 303H560V312H0Z" fill="#bf7b5d"/>
 <path d="M220 312H305L392 370H133Z" fill="#fff0c8"/>
 <path d="M0 292Q87 258 208 315L143 370H0ZM560 283Q423 254 317 315L397 370H560Z" fill="#1f7572"/>
 <use href="#palm" transform="translate(73 128) scale(1.18)"/><use href="#palm" transform="translate(502 154) scale(.98)"/>
 <path d="M0 272Q20 247 48 279Q104 272 127 313Q162 319 168 346L122 370H0ZM560 237Q534 242 524 277Q472 251 452 299Q390 276 380 333L423 370H560Z" fill="#123e4b"/>
 <path d="M0 315Q28 268 65 328Q128 298 142 355L114 370H0ZM403 357Q423 312 461 332Q487 275 533 315L560 283V370H428Z" fill="#0a303f"/>
 <g stroke="#bf815c" strokeWidth="3"><path d="M210 319H314M194 331H332M168 349H357"/></g>
 </svg>
}
