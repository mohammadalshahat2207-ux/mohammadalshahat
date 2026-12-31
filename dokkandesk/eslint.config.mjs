import next from 'eslint-config-next/core-web-vitals'
const config=[...next,{ignores:['out/**','demo/**']},{rules:{'@next/next/no-img-element':'off'}}]
export default config
