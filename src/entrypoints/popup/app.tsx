// Popup 设置界面

import { Button } from '@/components/ui/button'
import { Settings2 } from 'lucide-react'

function App() {
  const handleOpenOptions = async () => {
    await browser.runtime.openOptionsPage()
  }

  return (
    <div className='w-80 p-4'>
      <div className='space-y-2'>
        <h1 className='text-base font-semibold'>Lovex</h1>
        <p className='text-xs leading-5 text-muted-foreground'>
          Popup 仅保留设置入口。知识库和服务功能敬请期待，当前可在设置页管理浏览增强开关。
        </p>
      </div>

      <div className='mt-4'>
        <Button className='w-full' onClick={handleOpenOptions}>
          <Settings2 className='size-4' />
          打开设置页
        </Button>
      </div>
    </div>
  )
}

export default App
