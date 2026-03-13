import { Menu, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { useAuth } from '@/hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import MobileNav from './MobileNav'

export default function Header() {
  const { signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <header className="flex h-14 items-center justify-between border-b border-warm-200 bg-white px-4 md:justify-end">
      <Sheet>
        <SheetTrigger className="inline-flex items-center justify-center rounded-md p-2 text-warm-700 hover:bg-warm-100 md:hidden">
          <Menu className="h-5 w-5" />
        </SheetTrigger>
        <SheetContent side="left" className="w-60 p-0">
          <MobileNav />
        </SheetContent>
      </Sheet>

      <Button
        variant="ghost"
        size="sm"
        onClick={handleSignOut}
        className="text-warm-500 hover:text-warm-700"
      >
        <LogOut className="mr-2 h-4 w-4" />
        Sign out
      </Button>
    </header>
  )
}
