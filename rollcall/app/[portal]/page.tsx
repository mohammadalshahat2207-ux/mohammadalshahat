import {notFound} from 'next/navigation'
import Dashboard from '../dashboard'
export default async function Portal({params}:{params:Promise<{portal:string}>}){
 if(!['admin','app','student','parent'].includes((await params).portal))notFound()
 return <Dashboard/>
}