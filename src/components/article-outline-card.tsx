import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

export interface ArticleOutlineItem {
  id: string
  level: 1 | 2
  text: string
}

interface ArticleOutlineCardProps {
  items: ArticleOutlineItem[]
  onNavigate: (id: string) => void
}

export function ArticleOutlineCard({
  items,
  onNavigate,
}: ArticleOutlineCardProps) {
  return (
    <Card className="gap-0 overflow-hidden py-0 border-solid">
      <CardHeader className="px-4 py-3">
        <CardTitle className="text-sm font-semibold tracking-tight">
          文章大纲
        </CardTitle>
      </CardHeader>
      <Separator />
      <CardContent className="px-2 py-2 max-h-96 overflow-y-auto">
        <nav aria-label="文章大纲" className="flex flex-col gap-1">
          {items.map(item => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={cn(
                'rounded-md px-2 py-1.5 text-sm transition-colors outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                item.level === 1
                  ? 'font-medium text-foreground'
                  : 'pl-5 text-muted-foreground',
              )}
              title={item.text}
              onClick={event => {
                event.preventDefault()
                onNavigate(item.id)
              }}
            >
              <span className="block truncate">{item.text}</span>
            </a>
          ))}
        </nav>
      </CardContent>
    </Card>
  )
}
