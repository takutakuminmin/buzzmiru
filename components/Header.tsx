import { HiOutlineFire } from 'react-icons/hi'

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center gap-3">
          <HiOutlineFire className="w-8 h-8 text-orange-500" />
          <h1 className="text-2xl font-extrabold text-orange-600 font-[family-name:var(--font-mplus-rounded)]">
            バズミル
          </h1>
        </div>
      </div>
    </header>
  )
}
