import './globals.css'
export const metadata={title:'Rollcall | Tutoring center',description:'Attendance, cash and assignments for your tutoring center.'}
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="en"><body className="min-h-screen bg-slate-50 text-slate-950 antialiased">{children}</body></html>
}