import React from 'react'

// Two clothbound volumes, drawn as a two-colour textbook plate.
export function Books(){
 const ink='#143e36',paper='#fff9e5',red='#cd4b2c',gold='#ffcc70'
 return <svg className="books" aria-hidden="true" viewBox="0 0 440 268" fill="none" stroke={ink} strokeLinejoin="round" strokeLinecap="round" strokeWidth="2">
  <g strokeWidth="1.1">
   {Array.from({length:18},(_,i)=><path key={i} d={`M${16+i*8} ${191+i*3}l${85+i*1.6} -18`}/>)}
   <path d="M113 246l193 -29m-173 32l147 -23m-166 13l252 -40m-188 49l93 -14"/>
  </g>
  <path fill={red} d="M48 150L293 113L384 162Q375 182 385 204L145 243Q128 246 117 238L43 193Q28 180 38 158Q40 152 48 150Z"/>
  <path fill={paper} d="M138 197L380 162Q371 181 381 199L139 238Q128 223 138 197Z"/>
  <path strokeWidth="1.1" d="M139 207l237 -38m-241 44l120 -20m-107 26l218 -36m-231 41l58 -10m-55 17l239 -38m-76 -8l72 -12"/>
  <path fill="#fa8051" d="M44 152L288 111L385 158L140 201Q130 203 122 199Z"/>
  <path d="M56 159q-13 12 -6 38m15 -32q-12 14 -6 36m55 -7q-15 10 -9 36m17 -32q-15 13 -9 37" stroke={paper} strokeWidth="3"/>
  <path d="M35 173l90 53m-85 -41l87 51m-86 -75l81 47" strokeWidth=".9"/>
  <path fill={red} d="M255 202l30 -5q-8 19 9 48l-18 -7l-13 14q-17 -28 -8 -50Z"/>
  <path fill={ink} d="M64 100L273 25L360 78Q347 107 362 142L158 191Q147 195 135 189L59 154Q42 143 52 112Z"/>
  <path fill={paper} d="M151 132L354 84Q344 106 357 136L155 185Q140 160 151 132Z"/>
  <path strokeWidth="1" d="M151 144l197 -48m-199 55l89 -22m25 -6l83 -20m-197 54l147 -36m-136 40l189 -46m-199 56l62 -15m-56 22l197 -48m-84 14l76 -19"/>
  <path fill="#206454" d="M58 104L269 27L361 78L154 139Q145 142 134 138L58 110Q53 108 58 104Z"/>
  <path fill="#206454" d="M58 104L260 47L361 78L151 137Z" stroke="none"/>
  <g stroke={gold}>
   <path d="M80 101L267 35L342 78L148 132Z" strokeWidth="1.5"/>
   <path d="M97 106l183 -64M67 116q-11 20 -3 35m11 -32q-11 18 -3 36m56 -16q-11 19 -2 40m10 -38q-11 20 -2 42" strokeWidth="2"/>
   <path d="M83 140l29 12m-30 -6l13 6M79 128l36 15"/>
  </g>
  <g transform="matrix(.98 -.31 .84 .39 213 83)" stroke={gold} strokeWidth="2">
   <circle r="51"/><circle r="46" strokeWidth=".9"/>
   <path d="M0 -48L42 24H-42ZM0 0L0 48M-41 -24L41 24M41 -24L-41 24M-41 -24L41 -24L0 48Z"/>
   <circle r="14"/>
  </g>
  <path fill={gold} d="M180 138L209 131Q205 149 221 168L203 165L193 179Q176 157 180 138Z"/>
  <g transform="translate(39 74) rotate(-18)">
   <path d="M0 0L27 -9H205Q212 -8 212 0T205 9H27Z" fill={paper}/>
   <path d="M27 -9H188V9H27L32 3L27 0L32 -4Z" fill={gold}/>
   <path d="M33 3H188V8H29Z" fill={red} stroke="none"/>
   <path d="M32 -4H188M32 3H188M180 -9V9M185 -9V9" strokeWidth="1.3"/>
   <path d="M0 0L11 -4V4Z" fill={ink}/>
   <path d="M193 -9H205Q212 -8 212 0T205 9H193Z" fill={red}/>
  </g>
  <g strokeWidth="1.6">
   <path d="M361 55L396 15L423 100ZM396 15L384 75M386 68l6 4 -3 6"/>
   <path d="M371 44a12 12 0 0 1 4 20M373 40a17 17 0 0 1 7 27" stroke={red}/>
   <path d="M369 115q24 -6 45 -4M382 122l24 -2M13 118l19 6M22 100l13 9M14 145l16 -3"/>
  </g>
 </svg>
}
